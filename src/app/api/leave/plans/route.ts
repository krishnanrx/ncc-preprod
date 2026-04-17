import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const data = await prisma.leavePlan.findMany({ orderBy: { dateFrom: "asc" } });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch leave plans" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const record = await prisma.leavePlan.create({
      data: { ...body, dateFrom: new Date(body.dateFrom), dateTo: new Date(body.dateTo), choiceNo: +body.choiceNo },
    });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create leave plan" }, { status: 500 });
  }
}
