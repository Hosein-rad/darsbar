import { hasLocale } from "next-intl";
import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale, locales } from "./i18n/locales";

const preference = "NEXT_LOCALE";

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  const saved = request.cookies.get(preference)?.value;
  if (url.pathname === "/") {
    url.pathname = "/" + (hasLocale(locales, saved) ? saved : defaultLocale);
    return NextResponse.redirect(url, {
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  const response = NextResponse.next();
  const locale = url.pathname.split("/")[1];
  // Only document navigation should change the preference, never a prefetch.
  if (
    hasLocale(locales, locale) &&
    locale !== saved &&
    request.method === "GET" &&
    !request.headers.has("purpose") &&
    (request.headers.get("sec-fetch-dest") ?? "document") === "document"
  ) {
    response.cookies.set(preference, locale, {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      maxAge: 31536000,
    });
  }
  return response;
}

export const config = { matcher: ["/", "/fa/:path*", "/en/:path*"] };
