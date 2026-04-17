import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "FundDemand", "approve");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const body = await req.json();
    const old = await prisma.fundDemand.findUnique({ where: { id } });
    const record = await prisma.fundDemand.update({ where: { id }, data: body });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: body.status ? "APPROVE" : "UPDATE", module: "FundDemand", recordId: id, detail: `Fund demand ${body.status ?? record.status} by ${auth.user.name}`, oldValue: old, newValue: record });
    return NextResponse.json(record);
  } catch (err) { console.error(err); return NextResponse.json({ error: "Failed to update" }, { status: 500 }); }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "FundDemand", "write");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const old = await prisma.fundDemand.findUnique({ where: { id } });
    await prisma.fundDemand.delete({ where: { id } });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "DELETE", module: "FundDemand", recordId: id, detail: `Deleted fund demand`, oldValue: old });
    return NextResponse.json({ success: true });
  } catch (err) { console.error(err); return NextResponse.json({ error: "Failed to delete" }, { status: 500 }); }
}
