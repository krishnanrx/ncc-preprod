import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
export async function GET() {
  try { return NextResponse.json({ data: await prisma.codeHead.findMany({ orderBy: { code: "asc" } }) }); }
  catch (err) { console.error(err); return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
export async function POST(req: NextRequest) {
  try { return NextResponse.json(await prisma.codeHead.create({ data: await req.json() }), { status: 201 }); }
  catch (err) { console.error(err); return NextResponse.json({ error: "Failed" }, { status: 500 }); }
}
