import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/session";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (pathname.startsWith("/whoami/dashboard") && !session) {
    return NextResponse.redirect(new URL("/whoami", request.url));
  }

  if (pathname === "/whoami" && session) {
    return NextResponse.redirect(new URL("/whoami/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/whoami", "/whoami/:path*"],
};
