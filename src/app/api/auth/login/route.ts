import { NextRequest, NextResponse } from "next/server";
import { validateCredentials, SESSION_COOKIE } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
  const { username, password, coords } = await req.json();

  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "unknown";
  const userAgent = req.headers.get("user-agent") ?? undefined;

  // 1. Check hardcoded demo users first
  const demoUser = validateCredentials(username, password);
  if (demoUser) {
    // Best-effort DB updates — never let these crash the login
    let sessionId: string | undefined;
    try {
      await prisma.member.updateMany({
        where: { username },
        data: { lastLogin: new Date(), lastLoginIp: ip, ...(coords ? { lastLoginLat: coords.lat, lastLoginLng: coords.lng } : {}) },
      });
    } catch { /* non-fatal — demo user may not be in DB */ }

    try {
      const session = await prisma.userSession.create({
        data: { username: demoUser.username, name: demoUser.name, role: demoUser.role, ip, userAgent },
      });
      sessionId = session.id;
    } catch { /* non-fatal */ }

    const sessionData = { name: demoUser.name, role: demoUser.role, username: demoUser.username, sid: sessionId };
    const res = NextResponse.json({ success: true, user: { name: demoUser.name, role: demoUser.role, username: demoUser.username } });
    res.cookies.set(SESSION_COOKIE, JSON.stringify(sessionData), {
      httpOnly: true, path: "/", maxAge: 60 * 60 * 8, sameSite: "lax",
    });
    return res;
  }

  // 2. Check DB members (must be Active)
  const member = await prisma.member.findUnique({ where: { username } });
  if (!member || !member.password) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }
  if (member.status !== "Active") {
    return NextResponse.json({ error: member.status === "Inactive" ? "Account pending approval" : "Account rejected" }, { status: 403 });
  }
  const valid = await bcrypt.compare(password, member.password);
  if (!valid) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  await prisma.member.update({
    where: { username },
    data: { lastLogin: new Date(), lastLoginIp: ip, ...(coords ? { lastLoginLat: coords.lat, lastLoginLng: coords.lng } : {}) },
  });

  const session = await prisma.userSession.create({
    data: { username: member.username, name: member.name, role: member.role, ip, userAgent },
  }).catch(() => null);

  await prisma.auditLog.create({ data: { actor: member.username, actorRole: member.role, action: "LOGIN", module: "Auth", detail: `Login from ${ip}`, ip } }).catch(() => {});

  const sessionData = { name: member.name, role: member.role, username: member.username, sid: session?.id };
  const res = NextResponse.json({ success: true, user: { name: member.name, role: member.role, username: member.username } });
  res.cookies.set(SESSION_COOKIE, JSON.stringify(sessionData), {
    httpOnly: true, path: "/", maxAge: 60 * 60 * 8, sameSite: "lax",
  });
  return res;
}
