// Draft business numbers. Every value here is still "to finalise" in docs/CONCEPT.md §17.
export const CONFIG = {
  commissionPct: 12, // concept: ~10–15% from choreographer
  defaultAdvancePct: 25, // concept: ~20–30%
  minAdvancePct: 20,
  maxAdvancePct: 30,
  demoOtp: "123456",
  matchCount: 5,
  // Draft cancellation tiers (concept §13): refund share of advance by days before event
  cancellation: [
    { minDays: 15, refundPct: 100, label: "More than 15 days before" },
    { minDays: 7, refundPct: 50, label: "7 to 15 days before" },
    { minDays: 0, refundPct: 0, label: "Less than 7 days before" },
  ],
};

export const ZONES: Record<string, string[]> = {
  West: ["Gachibowli", "Madhapur", "Hitech City", "Kondapur", "Manikonda", "Kokapet"],
  Central: ["Banjara Hills", "Jubilee Hills", "Somajiguda", "Ameerpet", "Begumpet", "Himayatnagar"],
  North: ["Kukatpally", "Miyapur", "Kompally", "Secunderabad", "Alwal"],
  East: ["Uppal", "Dilsukhnagar", "LB Nagar", "Nacharam"],
  South: ["Attapur", "Mehdipatnam", "Shamshabad", "Charminar"],
};
export const LOCALITIES = Object.values(ZONES).flat().sort();
export function zoneOf(locality: string) {
  return Object.entries(ZONES).find(([, l]) => l.includes(locality))?.[0] ?? "Central";
}

export const STYLES = [
  "Bollywood",
  "Tollywood",
  "Contemporary",
  "Hip-hop",
  "Semi-classical",
  "Kuchipudi",
  "Bharatanatyam",
  "Folk & Kolatam",
  "Bhangra",
  "Couple dance",
  "Freestyle",
];

// Phase 1 event types (concept §7)
export const EVENT_TYPES = ["Sangeeth", "Wedding", "Engagement", "Reception", "Family group dance", "Couple dance"];
export const COMING_EVENT_TYPES = [
  { name: "College fest", phase: 2 },
  { name: "School annual day", phase: 2 },
  { name: "Flash mob", phase: 2 },
  { name: "Dance classes & Zumba", phase: 3 },
];
