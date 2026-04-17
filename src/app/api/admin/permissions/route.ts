import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function GET(req: NextRequest) {
  const auth = requirePermission(req, "Member", "read");
  if ("error" in auth) return auth.error;
  try {
    const username = req.nextUrl.searchParams.get("username");
    const where = username ? { username } : {};
    const data = await prisma.permission.findMany({ where, orderBy: [{ username: "asc" }, { module: "asc" }] });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = requirePermission(req, "Member", "approve");
  if ("error" in auth) return auth.error;
  try {
    const { username, module, canRead, canWrite, canApprove } = await req.json();
    const record = await prisma.permission.upsert({
      where: { username_module: { username, module } },
      update: { canRead, canWrite, canApprove, grantedBy: auth.user.username },
      create: { username, module, canRead, canWrite, canApprove, grantedBy: auth.user.username },
    });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "UPDATE", module: "Permission", detail: `Permissions updated for ${username} on ${module}`, newValue: record });
    return NextResponse.json(record);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const auth = requirePermission(req, "Member", "approve");
  if ("error" in auth) return auth.error;
  try {
    const { username, module } = await req.json();
    await prisma.permission.deleteMany({ where: { username, module } });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "DELETE", module: "Permission", detail: `Permissions reset for ${username} on ${module}` });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
