import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { forwardedClientIp } from "@/lib/auth/forwardedClientIp";
import { SESSION_COOKIE_NAME } from "@/lib/auth/sessionCookie";

function nextWithForwardedClientIp(request: NextRequest) {
  const requestHeaders = new Headers(request.headers);
  const clientIp = forwardedClientIp(request.headers);
  if (clientIp) {
    requestHeaders.set("x-forwarded-for", clientIp);
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasSessionCookie = request.cookies.has(SESSION_COOKIE_NAME);

  if (pathname.startsWith("/api/") || pathname === "/api") {
    return nextWithForwardedClientIp(request);
  }

  const isPublicAuthPath =
    pathname === "/login" ||
    pathname === "/signup" ||
    pathname === "/confirm-email" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  if (isPublicAuthPath) {
    return NextResponse.next();
  }

  if (!hasSessionCookie) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all pathnames except:
     * - _next/static, _next/image
     * - favicon and files with an extension
     * /api is included so Rails can see the browser IP.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)",
    "/api/:path*",
  ],
};
