import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const unit = req.nextUrl.searchParams.get("unit");
    const where = unit ? { unit } : {};
    const data = await prisma.fundExpenditure.findMany({ where, orderBy: { date: "desc" } });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch expenditures" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const record = await prisma.fundExpenditure.create({ data: { ...body, date: new Date(body.date) } });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create expenditure" }, { status: 500 });
  }
}
