import { auth } from "@/lib/auth/server";

export default auth.middleware({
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


export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
