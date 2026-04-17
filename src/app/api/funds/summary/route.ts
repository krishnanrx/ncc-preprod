import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const allotments = await prisma.fundAllotment.findMany();
    const distributions = await prisma.fundDistribution.findMany();
    const expenditures = await prisma.fundExpenditure.findMany();

    const totalAllotted = allotments.reduce((s, a) => s + a.amount, 0);
    const totalDistributed = distributions.filter(d => d.status === "Approved").reduce((s, d) => s + d.amount, 0);
    const totalExpended = expenditures.reduce((s, e) => s + e.amountSpent, 0);
    const balance = totalAllotted - totalExpended;

    const byCodeHead: Record<string, { allotted: number; distributed: number; expended: number }> = {};
    for (const a of allotments) {
      if (!byCodeHead[a.codeHead]) byCodeHead[a.codeHead] = { allotted: 0, distributed: 0, expended: 0 };
      byCodeHead[a.codeHead].allotted += a.amount;
    }
    for (const d of distributions.filter(d => d.status === "Approved")) {
      if (!byCodeHead[d.codeHead]) byCodeHead[d.codeHead] = { allotted: 0, distributed: 0, expended: 0 };
      byCodeHead[d.codeHead].distributed += d.amount;
    }
    for (const e of expenditures) {
      if (!byCodeHead[e.codeHead]) byCodeHead[e.codeHead] = { allotted: 0, distributed: 0, expended: 0 };
      byCodeHead[e.codeHead].expended += e.amountSpent;
    }

    const byUnit: Record<string, { allotted: number; expended: number }> = {};
    for (const d of distributions.filter(d => d.status === "Approved")) {
      if (!byUnit[d.unit]) byUnit[d.unit] = { allotted: 0, expended: 0 };
      byUnit[d.unit].allotted += d.amount;
    }
    for (const e of expenditures) {
      if (!byUnit[e.unit]) byUnit[e.unit] = { allotted: 0, expended: 0 };
      byUnit[e.unit].expended += e.amountSpent;
    }

    return NextResponse.json({ totalAllotted, totalDistributed, totalExpended, balance, byCodeHead, byUnit });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch funds summary" }, { status: 500 });
  }
}
