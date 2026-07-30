import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import jwt from "jsonwebtoken";

const JWT_SECRET =
  process.env.JWT_SECRET || "your-super-secret-key-change-this";

export function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  // 1. Public paths (exact match)
  const isPublic =
    path === "/student" ||
    path === "/student/signup" ||
    path === "/api/auth/login" ||
    path === "/api/auth/signup";

  if (isPublic) {
    return NextResponse.next();
  }

  // 2. Get the JWT token from cookies
  const token = req.cookies.get("token")?.value;

  // 3. No token → redirect to landing page
  if (!token) {
    return NextResponse.redirect(new URL("/student", req.url));
  }

  // 4. Verify the token and extract the user's role
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as {
      id: string;
      role: string;
    };
    const role = decoded.role;

    // 5. Role-Based Access Control (RBAC)

    // --- Admin Routes ---
    if (path.startsWith("/admin") || path.startsWith("/api/admin")) {
      if (role !== "ADMIN") {
        return NextResponse.redirect(new URL("/student", req.url));
      }
      return NextResponse.next(); // ADMIN allowed
    }

    // --- Teacher Routes ---
    if (path.startsWith("/teacher")) {
      if (role !== "TEACHER" && role !== "ADMIN") {
        return NextResponse.redirect(new URL("/student", req.url));
      }
      return NextResponse.next(); // TEACHER or ADMIN allowed
    }

    // --- Student Routes (protected dashboards, profile, etc.) ---
    if (path.startsWith("/student")) {
      // This covers /student/dashboard, /student/profile, etc.
      if (role !== "STUDENT" && role !== "ADMIN") {
        // If a teacher tries to access student dashboard → redirect to teacher dashboard
        if (role === "TEACHER") {
          return NextResponse.redirect(new URL("/teacher/dashboard", req.url));
        }
        // Fallback (should not happen)
        return NextResponse.redirect(new URL("/student", req.url));
      }
      return NextResponse.next(); // STUDENT or ADMIN allowed
    }

    // 6. For any other protected route (e.g., /api/auth/logout), just allow if token is valid
    return NextResponse.next();
  } catch (error) {
    // Token is invalid or expired
    console.error("JWT Verification Error:", error);
    const response = NextResponse.redirect(new URL("/student", req.url));
    response.cookies.delete("token"); // Clear the invalid cookie
    return response;
  }
}

// The matcher determines which routes trigger this middleware
export const config = {
  matcher: [
    "/student/:path*", // All student pages (except public ones like /student and /student/signup, which are handled above)
    "/teacher/:path*", // All teacher pages
    "/admin/:path*", // All admin pages
    "/api/admin/:path*", // All admin API routes
    "/api/auth/logout", // Logout requires authentication
  ],
};
