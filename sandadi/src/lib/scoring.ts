import { zoneOf } from "./config";
import type { ChoreographerProfile, Requirement } from "@prisma/client";

// Concept §11 step 2: show 3–5 matched, verified choreographers.
export function scoreProfile(p: ChoreographerProfile, r: Requirement) {
  let score = 0;
  const reasons: string[] = [];
  const styleHits = r.styles.filter((s) => p.styles.includes(s));
  if (styleHits.length) {
    score += 18 * styleHits.length;
    reasons.push(`Does ${styleHits.slice(0, 2).join(" & ")}`);
  }
  if (p.eventTypes.includes(r.eventType)) {
    score += 25;
    reasons.push(`${r.eventType} specialist`);
  }
  if (p.locality === r.locality) {
    score += 20;
    reasons.push(`Based in ${p.locality}`);
  } else if (p.zone === zoneOf(r.locality)) {
    score += 12;
    reasons.push(`Nearby · ${p.zone} Hyderabad`);
  }
  if (p.startingPrice <= r.budgetMax) {
    score += 20;
    if (p.startingPrice >= r.budgetMin * 0.6) reasons.push("Fits your budget");
  } else {
    score -= Math.min(30, Math.round(((p.startingPrice - r.budgetMax) / r.budgetMax) * 40));
  }
  if (p.teamSize >= Math.min(r.dancers, 6) / 3) score += 5;
  score += Math.round(p.ratingAvg * 3) + Math.min(10, p.completedBookings);
  if (p.ratingAvg >= 4.7 && p.reviewCount >= 3) reasons.push(`Rated ${p.ratingAvg.toFixed(1)}★`);
  return { score: Math.max(0, Math.min(100, score)), reasons: reasons.slice(0, 3) };
}

