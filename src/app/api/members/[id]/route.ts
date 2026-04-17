import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "Member", "approve");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const body = await req.json();
    const old = await prisma.member.findUnique({ where: { id } });
    const record = await prisma.member.update({ where: { id }, data: body });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: body.status ? "APPROVE" : "UPDATE", module: "Member", recordId: id, detail: body.status ? `Member ${record.name} status set to ${body.status}` : `Member ${record.name} updated`, oldValue: old, newValue: record });
    return NextResponse.json(record);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update member" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "Member", "write");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const old = await prisma.member.findUnique({ where: { id } });
    await prisma.member.delete({ where: { id } });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "DELETE", module: "Member", recordId: id, detail: `Member ${old?.name} deleted`, oldValue: old });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete member" }, { status: 500 });
  }
}
