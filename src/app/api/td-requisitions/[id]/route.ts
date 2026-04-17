import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "TDRequisition", "approve");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const body = await req.json();
    const old = await prisma.tDRequisition.findUnique({ where: { id } });
    const record = await prisma.tDRequisition.update({ where: { id }, data: body });
    const isApproval = body.status || body.aoAction || body.cdrStatus;
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: isApproval ? "APPROVE" : "UPDATE", module: "TDRequisition", recordId: id, detail: isApproval ? `Status updated to ${body.status ?? record.status}` : "TD requisition updated", oldValue: old, newValue: record });
    return NextResponse.json(record);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "TDRequisition", "write");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const old = await prisma.tDRequisition.findUnique({ where: { id } });
    await prisma.tDRequisition.delete({ where: { id } });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "DELETE", module: "TDRequisition", recordId: id, detail: `Deleted TD request for ${old?.name}`, oldValue: old });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
