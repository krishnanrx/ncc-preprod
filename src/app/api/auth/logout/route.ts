import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const cookie = req.cookies.get(SESSION_COOKIE);
  if (cookie) {
    try {
      const session = JSON.parse(cookie.value);
      if (session.sid) {
        await prisma.userSession.update({
          where: { id: session.sid },
          data: { active: false, logoutAt: new Date() },
        }).catch(() => {});
      }
      await prisma.auditLog.create({
        data: { actor: session.username ?? "unknown", actorRole: session.role ?? "unknown", action: "LOGOUT", module: "Auth", detail: "User logged out" },
      }).catch(() => {});
    } catch { /* non-fatal */ }
  }
  const res = NextResponse.json({ success: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
