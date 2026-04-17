import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function GET(req: NextRequest) {
  const auth = requirePermission(req, "ChargeHandover", "read");
  if ("error" in auth) return auth.error;
  try {
    const status = req.nextUrl.searchParams.get("status");
    const where = status && status !== "All" ? { status } : {};
    const data = await prisma.chargeHandover.findMany({ where, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch charge handovers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = requirePermission(req, "ChargeHandover", "write");
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const record = await prisma.chargeHandover.create({
      data: { ...body, transferDate: new Date(body.transferDate) },
    });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "CREATE", module: "ChargeHandover", recordId: record.id, detail: `Charge handover from ${record.fromAppt} to ${record.toAppt}`, newValue: record });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create charge handover" }, { status: 500 });
  }
}
