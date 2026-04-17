import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "ChargeHandover", "approve");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const body = await req.json();
    const old = await prisma.chargeHandover.findUnique({ where: { id } });
    const record = await prisma.chargeHandover.update({
      where: { id },
      data: { ...body, ...(body.transferDate ? { transferDate: new Date(body.transferDate) } : {}) },
    });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: body.status ? "APPROVE" : "UPDATE", module: "ChargeHandover", recordId: id, detail: `Charge handover ${body.status ?? record.status}`, oldValue: old, newValue: record });
    return NextResponse.json(record);
  } catch (err) { console.error(err); return NextResponse.json({ error: "Failed to update" }, { status: 500 }); }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "ChargeHandover", "write");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const old = await prisma.chargeHandover.findUnique({ where: { id } });
    await prisma.chargeHandover.delete({ where: { id } });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "DELETE", module: "ChargeHandover", recordId: id, detail: `Charge handover deleted`, oldValue: old });
    return NextResponse.json({ success: true });
  } catch (err) { console.error(err); return NextResponse.json({ error: "Failed to delete" }, { status: 500 }); }
}
