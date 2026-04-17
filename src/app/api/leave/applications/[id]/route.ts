import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "LeaveApplication", "approve");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const body = await req.json();
    const old = await prisma.leaveApplication.findUnique({ where: { id } });
    const record = await prisma.leaveApplication.update({ where: { id }, data: body });
    const isApproval = body.status || body.coApproval || body.supdtApproval || body.gpAoApproval || body.gpCdrApproval;
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: isApproval ? "APPROVE" : "UPDATE", module: "LeaveApplication", recordId: id, detail: isApproval ? `Leave ${body.status ?? record.status} by ${auth.user.name}` : "Leave application updated", oldValue: old, newValue: record });
    return NextResponse.json(record);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to update" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = requirePermission(req, "LeaveApplication", "write");
  if ("error" in auth) return auth.error;
  try {
    const { id } = await params;
    const old = await prisma.leaveApplication.findUnique({ where: { id } });
    await prisma.leaveApplication.delete({ where: { id } });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "DELETE", module: "LeaveApplication", recordId: id, detail: `Deleted leave application for ${old?.officerName}`, oldValue: old });
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to delete" }, { status: 500 });
  }
}
