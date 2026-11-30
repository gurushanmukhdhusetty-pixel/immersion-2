import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
// Neon's pooled endpoint runs PgBouncer in transaction mode → tell Prisma.
function url() {
  const u = process.env.DATABASE_URL;
  if (!u || !u.includes("-pooler") || u.includes("pgbouncer=")) return u;
  return u + (u.includes("?") ? "&" : "?") + "pgbouncer=true";
}
export const db = g.prisma ?? new PrismaClient({ datasourceUrl: url() });
if (process.env.NODE_ENV !== "production") g.prisma = db;
