import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function GET(req: NextRequest) {
  const auth = requirePermission(req, "CampBudget", "read");
  if ("error" in auth) return auth.error;
  try {
    const status = req.nextUrl.searchParams.get("status");
    const where = status && status !== "All" ? { status } : {};
    const data = await prisma.campBudget.findMany({ where, include: { camp: true }, orderBy: { submittedOn: "desc" } });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch camp budgets" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = requirePermission(req, "CampBudget", "write");
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const record = await prisma.campBudget.create({ data: body, include: { camp: true } });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "CREATE", module: "CampBudget", recordId: record.id, detail: `Camp budget submitted for ${record.unit} ₹${record.amount}`, newValue: record });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create camp budget" }, { status: 500 });
  }
}
