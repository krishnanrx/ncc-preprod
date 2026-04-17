import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission, audit } from "@/lib/serverAuth";

export async function GET(req: NextRequest) {
  const auth = requirePermission(req, "LeaveApplication", "read");
  if ("error" in auth) return auth.error;
  try {
    const status = req.nextUrl.searchParams.get("status");
    const where = status && status !== "All" ? { status } : {};
    const data = await prisma.leaveApplication.findMany({ where, orderBy: { createdAt: "desc" } });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch leave applications" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const auth = requirePermission(req, "LeaveApplication", "write");
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const record = await prisma.leaveApplication.create({
      data: { ...body, dateFrom: new Date(body.dateFrom), dateTo: new Date(body.dateTo) },
    });
    await audit({ req, actor: auth.user.username, actorRole: auth.user.role, action: "CREATE", module: "LeaveApplication", recordId: record.id, detail: `Leave application submitted by ${record.officerName}`, newValue: record });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create leave application" }, { status: 500 });
  }
}
