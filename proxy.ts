import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Every page is private except /login.
export function proxy(request: NextRequest) {
  // Check for the backend-issued HttpOnly access or refresh token
  const hasAuthToken =
    request.cookies.has("access_token") || request.cookies.has("refresh_token");
  const isLoginPage = request.nextUrl.pathname === "/login";

  if (!hasAuthToken && !isLoginPage) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if (hasAuthToken && isLoginPage) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Skip Next internals and static files
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
