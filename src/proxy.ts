import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";

interface Session { role: string; username: string; name: string }

// Routes that require specific minimum roles
const ROLE_ROUTES: { pattern: RegExp; roles: string[] }[] = [
  { pattern: /^\/admin\/audit-trail/,    roles: ["Admin"] },
  { pattern: /^\/admin\/access-control/, roles: ["Admin"] },
  { pattern: /^\/admin\/users/,          roles: ["Admin"] },
  { pattern: /^\/admin\/inactive-users/, roles: ["Admin"] },
  { pattern: /^\/admin\/members/,        roles: ["Admin"] },
  { pattern: /^\/admin\/charge-handover/,roles: ["Admin", "AO"] },
  { pattern: /^\/master/,                roles: ["Admin", "AO", "CO"] },
  { pattern: /^\/funds\/add/,            roles: ["Admin", "AO"] },
  { pattern: /^\/funds\/distribute/,     roles: ["Admin", "AO"] },
  { pattern: /^\/funds\/approve/,        roles: ["Admin", "AO"] },
  { pattern: /^\/funds\/demand-process/, roles: ["Admin", "AO"] },
  { pattern: /^\/funds\/gp-hq/,          roles: ["Admin", "AO"] },
];

export function proxy(req: NextRequest) {
  const session = req.cookies.get(SESSION_COOKIE);
  const { pathname } = req.nextUrl;

  // Public routes
  if (pathname === "/login" || pathname === "/signup" || pathname.startsWith("/api/auth")) {
    if (session && (pathname === "/login" || pathname === "/signup")) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }
    return NextResponse.next();
  }

  // Must be authenticated
  if (!session) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // Role-based route protection
  let user: Session | null = null;
  try { user = JSON.parse(session.value); } catch { /* invalid session */ }

  if (user) {
    for (const { pattern, roles } of ROLE_ROUTES) {
      if (pattern.test(pathname) && !roles.includes(user.role)) {
        return NextResponse.redirect(new URL("/dashboard", req.url));
      }
    }
  }

  // Add security headers
  const res = NextResponse.next();
  res.headers.set("X-Frame-Options", "DENY");
  res.headers.set("X-Content-Type-Options", "nosniff");
  res.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  res.headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
