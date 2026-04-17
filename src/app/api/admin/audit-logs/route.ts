import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/serverAuth";

export async function GET(req: NextRequest) {
  const auth = requirePermission(req, "AuditLog", "read");
  if ("error" in auth) return auth.error;
  try {
    const { searchParams } = req.nextUrl;
    const module = searchParams.get("module");
    const actor = searchParams.get("actor");
    const action = searchParams.get("action");
    const from = searchParams.get("from");
    const to = searchParams.get("to");
    const page = parseInt(searchParams.get("page") ?? "1");
    const limit = 50;

    const where: Record<string, unknown> = {};
    if (module && module !== "All") where.module = module;
    if (actor) where.actor = { contains: actor, mode: "insensitive" };
    if (action && action !== "All") where.action = action;
    if (from || to) {
      where.createdAt = {
        ...(from ? { gte: new Date(from) } : {}),
        ...(to ? { lte: new Date(to + "T23:59:59") } : {}),
      };
    }

    const [data, total] = await Promise.all([
      prisma.auditLog.findMany({ where, orderBy: { createdAt: "desc" }, skip: (page - 1) * limit, take: limit }),
      prisma.auditLog.count({ where }),
    ]);

    return NextResponse.json({ data, total, page, pages: Math.ceil(total / limit) });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Failed to fetch audit logs" }, { status: 500 });
  }
}
