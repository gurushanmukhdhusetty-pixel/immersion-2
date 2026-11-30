import type { PrismaClient } from "@prisma/client";
import { scoreProfile } from "../src/lib/scoring";

export async function buildMatchesWith(db: PrismaClient, requirementId: string, count = 5) {
  const r = await db.requirement.findUniqueOrThrow({ where: { id: requirementId } });
  const profiles = await db.choreographerProfile.findMany({ where: { status: "VERIFIED" } });
  const ranked = profiles.map((p) => ({ p, ...scoreProfile(p, r) })).sort((a, b) => b.score - a.score).slice(0, count);
  await db.match.deleteMany({ where: { requirementId } });
  await db.match.createMany({ data: ranked.map((m) => ({ requirementId, profileId: m.p.id, score: m.score, reasons: m.reasons })) });
}
