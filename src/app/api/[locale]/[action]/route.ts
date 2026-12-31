import { hasLocale } from "next-intl";
import { locales } from "@/i18n/locales";
import { cookies } from "next/headers";
import {
  beginLogin,
  confirm,
  cancel,
  fingerprint,
  receipt,
  logout,
  settings,
} from "@/features/auth/service";

export async function POST(
  request: Request,
  { params }: RouteContext<"/api/[locale]/[action]">,
) {
  const { locale, action } = await params;
  if (!hasLocale(locales, locale) || !["login", "logout"].includes(action))
    return new Response(null, { status: 404 });
  const { baseURL, local } = settings();
  if (request.headers.get("origin") !== baseURL)
    return new Response(null, { status: 403 });
  const redirect = (path: string, cookies: string[] = []) => {
    const headers = new Headers({
      Location: `/${locale}/${path}`,
      "Cache-Control": "no-store",
    });
    for (const cookie of cookies) headers.append("set-cookie", cookie);
    return new Response(null, { status: 303, headers });
  };
  try {
    const headers = new Headers({
      cookie: request.headers.get("cookie") ?? "",
    });
    const options =
      "; Path=/; HttpOnly; SameSite=Strict" + (local ? "" : "; Secure");
    const forget = "feedback=; Max-Age=0" + options;
    if (action === "logout")
      return redirect("login", [forget, ...(await logout(headers))]);
    // Non-local deployments must be behind a proxy overwriting X-Real-IP.
    const ip = local ? "127.0.0.1" : (request.headers.get("x-real-ip") ?? "");
    if (
      request.headers.get("content-type")?.split(";")[0] !==
        "application/x-www-form-urlencoded" ||
      Number(request.headers.get("content-length") ?? Infinity) > 4096
    )
      return redirect("login?error=1");
    const data = await request.formData();
    const pending = (await cookies()).get("replacement")?.value;
    const clear = "replacement=; Max-Age=0" + options;
    const password = String(data.get("password") ?? "");
    if (data.has("challenge")) {
      if (!pending || fingerprint(pending) !== data.get("challenge"))
        return redirect("login?error=1");
      if (data.get("decision") === "cancel") {
        await cancel(pending);
        return redirect("login", [clear, forget]);
      }
      if (data.get("decision") !== "replace") return redirect("login?error=1");
      const result = await confirm(pending, password, ip);
      if (result?.cookies)
        return redirect("session", [clear, forget, ...result.cookies]);
      return redirect("login?error=1", [clear]);
    }
    const name = String(data.get("username") ?? "");
    if (!name || name.length > 64) return redirect("login?error=1", [forget]);
    const result = await beginLogin(name, password, ip);
    const remember = "feedback=" + receipt(name) + "; Max-Age=1800" + options;
    if (result?.failed) return redirect("login?error=1", [clear, remember]);
    if (result?.challenge)
      return redirect("login?replace=1", [
        remember,
        "replacement=" + result.challenge + "; Max-Age=120" + options,
      ]);
    if (result?.cookies)
      return redirect("session", [clear, forget, ...result.cookies]);
    return redirect("login?error=1", [forget]);
  } catch {
    // Do not surface adapter details, credentials or account state.
    if (action === "logout") return new Response(null, { status: 503 });
  }
  return redirect("login?error=1");
}
