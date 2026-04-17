import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function GET(req: NextRequest) {
  const auth = requirePermission(req, "TDRequisition", "read");
  if ("error" in auth) return auth.error;
  try {
    const status = req.nextUrl.searchParams.get("status");
    const where = status && status !== "All" ? { status } : {};
    const data = await prisma.tDRequisition.findMany({ where, orderBy: { createdAt: "desc" } });
    const [total, pending, disposed, completed] = await Promise.all([
      prisma.tDRequisition.count(),
      prisma.tDRequisition.count({ where: { status: "Pending" } }),
      prisma.tDRequisition.count({ where: { status: "Disposed" } }),
      prisma.tDRequisition.count({ where: { status: "Completed" } }),
    ]);
    return NextResponse.json({ data, stats: { total, pending, disposed, completed } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch TD requisitions" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = requirePermission(req, "TDRequisition", "write");
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const record = await prisma.tDRequisition.create({ data: body });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "CREATE", module: "TDRequisition", recordId: record.id, detail: `TD request created for ${record.name}`, newValue: record });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create TD requisition" }, { status: 500 });
  }
}
