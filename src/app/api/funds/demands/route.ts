import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function GET(req: NextRequest) {
  const auth = requirePermission(req, "FundDemand", "read");
  if ("error" in auth) return auth.error;
  try {
    const status = req.nextUrl.searchParams.get("status");
    const where = status && status !== "All" ? { status } : {};
    const data = await prisma.fundDemand.findMany({ where, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch fund demands" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = requirePermission(req, "FundDemand", "write");
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const record = await prisma.fundDemand.create({ data: body });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "CREATE", module: "FundDemand", recordId: record.id, detail: `Fund demand created by ${record.unit} for ₹${record.amount}`, newValue: record });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create fund demand" }, { status: 500 });
  }
}
