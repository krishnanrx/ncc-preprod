import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { const { id } = await params; return NextResponse.json(await prisma.codeHead.update({ where: { id }, data: await req.json() })); }
  catch (err) { console.error(err); return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try { const { id } = await params; await prisma.codeHead.delete({ where: { id } }); return NextResponse.json({ success: true }); }
  catch (err) { console.error(err); return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
