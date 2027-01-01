import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Hanya mengarahkan lebih cepat. Yang menjaga data adalah requireOwner().
export function proxy(request: NextRequest) {
  if (!getSessionCookie(request)) return NextResponse.redirect(new URL("/login", request.url));
}

export const config = { matcher: ["/studio", "/studio/:path*"] };
