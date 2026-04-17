import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function GET(req: NextRequest) {
  const auth = requirePermission(req, "Member", "read");
  if ("error" in auth) return auth.error;
  try {
    const active = req.nextUrl.searchParams.get("active");
    const where = active === "true" ? { active: true } : active === "false" ? { active: false } : {};
    const data = await prisma.userSession.findMany({ where, orderBy: { loginAt: "desc" }, take: 100 });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = requirePermission(req, "Member", "approve");
  if ("error" in auth) return auth.error;
  try {
    const { sessionId } = await req.json();
    const session = await prisma.userSession.update({
      where: { id: sessionId },
      data: { active: false, logoutAt: new Date() },
    });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "DELETE", module: "Auth", recordId: sessionId, detail: `Force logout: ${session.username}` });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
