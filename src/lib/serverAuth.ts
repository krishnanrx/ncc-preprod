import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export interface SessionUser {
  name: string;
  role: string;
  username: string;
}

// Role hierarchy
export const ROLE_RANK: Record<string, number> = {
  Viewer: 0, CO: 1, Supdt: 2, AO: 2, Admin: 10,
};

// Default role-based permissions (fallback when no DB override exists)
export const ROLE_PERMISSIONS: Record<string, Record<string, string[]>> = {
  TDRequisition:    { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["CO","Supdt","AO","Admin"], approve: ["CO","Supdt","AO","Admin"] },
  GCITDRequisition: { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["CO","Supdt","AO","Admin"], approve: ["CO","Supdt","AO","Admin"] },
  LeaveApplication: { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["CO","Supdt","AO","Admin"], approve: ["CO","Supdt","AO","Admin"] },
  FundDemand:       { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["CO","Supdt","AO","Admin"], approve: ["Supdt","AO","Admin"] },
  FundDistribution: { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["Supdt","AO","Admin"],      approve: ["Supdt","AO","Admin"] },
  CampBudget:       { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["CO","Supdt","AO","Admin"], approve: ["Supdt","AO","Admin"] },
  Camp:             { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["CO","Supdt","AO","Admin"], approve: ["Supdt","AO","Admin"] },
  Member:           { read: ["Admin"],                            write: ["Admin"],                   approve: ["Admin"] },
  MasterData:       { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["Admin"],                   approve: ["Admin"] },
  ChargeHandover:   { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["CO","Supdt","AO","Admin"], approve: ["Admin"] },
  Ticket:           { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["Viewer","CO","Supdt","AO","Admin"], approve: ["CO","Supdt","AO","Admin"] },
  Message:          { read: ["Viewer","CO","Supdt","AO","Admin"], write: ["CO","Supdt","AO","Admin"], approve: ["CO","Supdt","AO","Admin"] },
  AuditLog:         { read: ["Admin"],                            write: [],                          approve: [] },
  Permission:       { read: ["Admin"],                            write: ["Admin"],                   approve: ["Admin"] },
};

export function getSessionFromRequest(req: NextRequest): SessionUser | null {
  const cookie = req.cookies.get(SESSION_COOKIE);
  if (!cookie) return null;
  try { return JSON.parse(cookie.value); } catch { return null; }
}

// Check role-based default permission
export function canByRole(user: SessionUser, module: string, action: "read" | "write" | "approve"): boolean {
  const perms = ROLE_PERMISSIONS[module];
  if (!perms) return user.role === "Admin";
  return perms[action]?.includes(user.role) ?? false;
}

// Check DB permission override (async)
export async function canByPermission(username: string, module: string, action: "read" | "write" | "approve"): Promise<boolean | null> {
  try {
    const perm = await prisma.permission.findUnique({ where: { username_module: { username, module } } });
    if (!perm) return null; // no override — fall back to role
    if (action === "read") return perm.canRead;
    if (action === "write") return perm.canWrite;
    if (action === "approve") return perm.canApprove;
    return null;
  } catch { return null; }
}

export function requireAuth(req: NextRequest): { user: SessionUser } | { error: NextResponse } {
  const user = getSessionFromRequest(req);
  if (!user) return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  return { user };
}

// Checks DB permission first, falls back to role default
export async function requirePermissionAsync(
  req: NextRequest, module: string, action: "read" | "write" | "approve"
): Promise<{ user: SessionUser } | { error: NextResponse }> {
  const auth = requireAuth(req);
  if ("error" in auth) return auth;

  // Admin always passes
  if (auth.user.role === "Admin") return { user: auth.user };

  // Check DB override first
  const dbPerm = await canByPermission(auth.user.username, module, action);
  if (dbPerm !== null) {
    if (!dbPerm) return { error: NextResponse.json({ error: "Forbidden — permission denied" }, { status: 403 }) };
    return { user: auth.user };
  }

  // Fall back to role default
  if (!canByRole(auth.user, module, action)) {
    return { error: NextResponse.json({ error: "Forbidden — insufficient role" }, { status: 403 }) };
  }
  return { user: auth.user };
}

// Sync version (role-only, for routes that don't need DB check)
export function requirePermission(
  req: NextRequest, module: string, action: "read" | "write" | "approve"
): { user: SessionUser } | { error: NextResponse } {
  const auth = requireAuth(req);
  if ("error" in auth) return auth;
  if (auth.user.role === "Admin") return { user: auth.user };
  if (!canByRole(auth.user, module, action)) {
    return { error: NextResponse.json({ error: "Forbidden — insufficient permissions" }, { status: 403 }) };
  }
  return { user: auth.user };
}

export async function audit(params: {
  req: NextRequest;
  actor: string;
  actorRole: string;
  action: string;
  module: string;
  recordId?: string;
  detail?: string;
  oldValue?: unknown;
  newValue?: unknown;
}) {
  const ip =
    params.req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    params.req.headers.get("x-real-ip") ||
    "unknown";
  try {
    await prisma.auditLog.create({
      data: {
        actor: params.actor,
        actorRole: params.actorRole,
        action: params.action,
        module: params.module,
        recordId: params.recordId,
        detail: params.detail,
        oldValue: params.oldValue ? JSON.stringify(params.oldValue) : undefined,
        newValue: params.newValue ? JSON.stringify(params.newValue) : undefined,
        ip,
      },
    });
  } catch { /* non-fatal */ }
}
