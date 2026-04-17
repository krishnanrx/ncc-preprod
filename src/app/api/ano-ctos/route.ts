import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const data = await prisma.anoCto.findMany({
      include: { institution: { select: { name: true, unit: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ data });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch ANO/CTOs" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const record = await prisma.anoCto.create({ data: body, include: { institution: { select: { name: true } } } });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to create ANO/CTO" }, { status: 500 });
  }
}
