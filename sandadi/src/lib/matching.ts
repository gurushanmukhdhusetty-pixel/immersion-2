import { db } from "./db";
import { CONFIG } from "./config";
import { scoreProfile } from "./scoring";

export async function buildMatches(requirementId: string) {
  const r = await db.requirement.findUniqueOrThrow({ where: { id: requirementId } });
  const profiles = await db.choreographerProfile.findMany({ where: { status: "VERIFIED" } });
  const ranked = profiles
    .map((p) => ({ p, ...scoreProfile(p, r) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, CONFIG.matchCount);
  await db.match.deleteMany({ where: { requirementId } });
  await db.match.createMany({
    data: ranked.map((m) => ({ requirementId, profileId: m.p.id, score: m.score, reasons: m.reasons })),
  });
}

export async function refreshRating(profileId: string) {
  const agg = await db.review.aggregate({ where: { profileId }, _avg: { rating: true }, _count: true });
  const completed = await db.booking.count({ where: { profileId, status: "COMPLETED" } });
  await db.choreographerProfile.update({
    where: { id: profileId },
    data: { ratingAvg: agg._avg.rating ?? 0, reviewCount: agg._count, completedBookings: completed },
  });
}
