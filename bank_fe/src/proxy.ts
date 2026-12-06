import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const loggedIn = Boolean(request.cookies.get("vnb_token")?.value);
  const role = request.cookies.get("vnb_role")?.value;
  const home = role === "ADMIN" ? "/admin" : "/";

  if (PUBLIC.includes(pathname)) {
    return loggedIn ? NextResponse.redirect(new URL(home, request.url)) : NextResponse.next();
  }
  if (!loggedIn) {
    const login = new URL("/login", request.url);
    if (pathname !== "/") login.searchParams.set("next", pathname);
    return NextResponse.redirect(login);
  }
  const isAdminArea = pathname === "/admin" || pathname.startsWith("/admin/");
  if (isAdminArea !== (role === "ADMIN")) {
    return NextResponse.redirect(new URL(home, request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!bff|session|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
