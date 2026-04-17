import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "CampBudget", "approve");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const body = await req.json();
    const old = await prisma.campBudget.findUnique({ where: { id } });
    const record = await prisma.campBudget.update({ where: { id }, data: body });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: body.status ? "APPROVE" : "UPDATE", module: "CampBudget", recordId: id, detail: `Camp budget ${body.status ?? record.status} by ${auth.user.name}`, oldValue: old, newValue: record });
    return NextResponse.json(record);
  } catch (err) { console.error(err); return NextResponse.json({ error: "Failed to update" }, { status: 500 }); }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "CampBudget", "write");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    await prisma.campBudget.delete({ where: { id } });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "DELETE", module: "CampBudget", recordId: id, detail: "Camp budget deleted" });
    return NextResponse.json({ success: true });
  } catch (err) { console.error(err); return NextResponse.json({ error: "Failed to delete" }, { status: 500 }); }
}
