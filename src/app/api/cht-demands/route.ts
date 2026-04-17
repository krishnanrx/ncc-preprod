import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const status = req.nextUrl.searchParams.get("status");
    const where = status && status !== "All" ? { status } : {};
    const [data, total, pending, disposed, completed] = await Promise.all([
      prisma.cHTDemand.findMany({ where, orderBy: { createdAt: "desc" } }),
      prisma.cHTDemand.count(),
      prisma.cHTDemand.count({ where: { status: "Pending" } }),
      prisma.cHTDemand.count({ where: { status: "Disposed" } }),
      prisma.cHTDemand.count({ where: { status: "Completed" } }),
    ]);
    return NextResponse.json({ data, stats: { total, pending, disposed, completed } });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch CHT demands" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const record = await prisma.cHTDemand.create({ data: { ...body, dateRequired: new Date(body.dateRequired) } });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create CHT demand" }, { status: 500 });
  }
}
