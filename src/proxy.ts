import { NextRequest, NextResponse } from "next/server";
import { JWTPayload } from "@/types/auth";

const COOKIE_NAME = process.env.COOKIE_NAME || "career-lens-token";

// Routes that require authentication
const protectedRoutes = ["/dashboard", "/api/resume"];

// Routes that should redirect to dashboard if already authenticated
const authRoutes = ["/login", "/register"];

/**
 * Verify JWT token without using jsonwebtoken in Edge Runtime
 */
function verifyTokenEdge(token: string): JWTPayload | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const payload = JSON.parse(
      Buffer.from(parts[1], "base64url").toString("utf-8")
    );

    if (payload.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }

    return {
      userId: payload.userId,
      email: payload.email,
      iat: payload.iat,
      exp: payload.exp,
    };
  } catch {
    return null;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE_NAME)?.value;

  const isProtectedRoute = protectedRoutes.some((route) =>
    pathname.startsWith(route)
  );
  const isAuthRoute = authRoutes.some((route) => pathname.startsWith(route));

  const decoded = token ? verifyTokenEdge(token) : null;
  const isAuthenticated = !!decoded;

  // Redirect to login if accessing protected route without auth
  if (isProtectedRoute && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect to dashboard if accessing auth routes while authenticated
  if (isAuthRoute && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // For API routes, return 401 instead of redirecting
  if (pathname.startsWith("/api/resume") && !isAuthenticated) {
    return NextResponse.json(
      { success: false, message: "Authentication required" },
      { status: 401 }
    );
  }

  const response = NextResponse.next();

  // Attach user info to headers for API routes
  if (decoded && pathname.startsWith("/api/")) {
    response.headers.set("x-user-id", decoded.userId);
    response.headers.set("x-user-email", decoded.email);
  }

  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public|api/auth).*)",
  ],
};
