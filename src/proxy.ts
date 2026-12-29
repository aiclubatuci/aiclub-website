import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth/server";
import { getSafeRedirectTo } from "@/lib/auth/redirect";

const neonProxy = auth.middleware({
  loginUrl: "/auth/sign-in",
  publicRoutes: [
    "/",
    "/about",
    "/events",
    "/projects",
    "/contact",
    "/api/subscribe",
    "/auth/sign-in",
    "/auth/sign-out",
    "/auth/callback",
  ],
});

export async function proxy(request: NextRequest) {
  const response = await neonProxy(request);
  const location = response.headers.get("location");
  if (!location) return response;

  const redirectUrl = new URL(location, request.url);
  if (redirectUrl.pathname !== "/auth/sign-in") {
    return response;
  }
  if (redirectUrl.searchParams.has("redirectTo")) {
    return response;
  }

  const returnTo = `${request.nextUrl.pathname}${request.nextUrl.search}`;
  const safeReturnTo = getSafeRedirectTo(returnTo, "");
  if (!safeReturnTo || safeReturnTo.startsWith("/auth/sign-in")) {
    return response;
  }

  redirectUrl.searchParams.set("redirectTo", safeReturnTo);
  const redirected = NextResponse.redirect(redirectUrl);
  for (const cookie of response.headers.getSetCookie()) {
    redirected.headers.append("Set-Cookie", cookie);
  }
  return redirected;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|img/|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico|jfif|json|txt|xml|woff2?)$).*)",
  ],
};
