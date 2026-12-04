import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";

// Not a security check: it only sees that a session cookie exists. The dashboard layout validates the session.
export function middleware(request: NextRequest) {
    if (getSessionCookie(request)) {
        return NextResponse.next();
    }
    const { pathname, search } = request.nextUrl;
    const signInUrl = new URL("/sign-in", request.url);
    signInUrl.searchParams.set("redirectTo", `${pathname}${search}`);
    return NextResponse.redirect(signInUrl);
}

export const config = {
    matcher: ["/dashboard", "/dashboard/:path*"],
};
