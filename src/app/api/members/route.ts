import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function GET(req: NextRequest) {
  const auth = requirePermission(req, "Member", "read");
  if ("error" in auth) return auth.error;
  try {
    const status = req.nextUrl.searchParams.get("status");
    const unit = req.nextUrl.searchParams.get("unit");
    const search = req.nextUrl.searchParams.get("search");
    const where: Record<string, unknown> = {};
    if (status && status !== "All") where.status = status;
    if (unit && unit !== "All") where.unit = unit;
    if (search) where.name = { contains: search, mode: "insensitive" };
    const data = await prisma.member.findMany({ where, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch members" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = requirePermission(req, "Member", "write");
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const record = await prisma.member.create({ data: body });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "CREATE", module: "Member", recordId: record.id, detail: `Member ${record.name} created` });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create member" }, { status: 500 });
  }
}
