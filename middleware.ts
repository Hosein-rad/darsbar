import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const authCookie = req.cookies.get("auth");
  const path = req.nextUrl.clone().pathname;

  if (path === "/student" || path === "/student/signup") {
    return NextResponse.next();
  }

  if (authCookie?.value !== "true") {
    return NextResponse.redirect(new URL("/student", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/student/:path*"],
};
