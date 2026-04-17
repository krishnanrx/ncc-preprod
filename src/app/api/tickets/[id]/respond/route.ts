import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const { content, respondedBy } = await req.json();
    const record = await prisma.ticketResponse.create({ data: { ticketId: id, content, respondedBy } });
    return NextResponse.json(record, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to add response" }, { status: 500 });
  }
}
