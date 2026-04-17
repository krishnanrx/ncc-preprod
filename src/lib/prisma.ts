import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

// Re-export types for convenience
export type { Permission, AuditLog, UserSession, Member } from "@prisma/client";

declare global {
  // eslint-disable-next-line no-var
  var _prismaPool: pg.Pool | undefined;
  // eslint-disable-next-line no-var
  var _prismaClient: PrismaClient | undefined;
}

function getPool(): pg.Pool {
  if (!global._prismaPool) {
    const connectionString = process.env.DIRECT_URL ?? process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL or DIRECT_URL env var is required");
    global._prismaPool = new pg.Pool({ connectionString, max: 10 });
  }
  return global._prismaPool;
}

function getClient(): PrismaClient {
  if (!global._prismaClient) {
    const adapter = new PrismaPg(getPool());
    global._prismaClient = new PrismaClient({ adapter });
  }
  return global._prismaClient;
}

export const prisma: PrismaClient = getClient();
