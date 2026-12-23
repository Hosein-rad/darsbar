import { hasLocale } from "next-intl";
import { locales } from "@/i18n/locales";
import { login, logout, settings } from "@/features/auth/service";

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
    if (action === "logout") return redirect("login", await logout(headers));
    // Non-local deployments must be behind a proxy overwriting X-Real-IP.
    const ip = local ? "127.0.0.1" : (request.headers.get("x-real-ip") ?? "");
    if (
      request.headers.get("content-type")?.split(";")[0] !==
        "application/x-www-form-urlencoded" ||
      Number(request.headers.get("content-length") ?? Infinity) > 4096
    )
      return redirect("login?error=1");
    const data = await request.formData();
    const cookies = await login(
      String(data.get("username") ?? ""),
      String(data.get("password") ?? ""),
      ip,
    );
    if (cookies?.length) return redirect("session", cookies);
  } catch {
    // Do not surface adapter details, credentials or account state.
    if (action === "logout") return new Response(null, { status: 503 });
  }
  return redirect("login?error=1");
}
