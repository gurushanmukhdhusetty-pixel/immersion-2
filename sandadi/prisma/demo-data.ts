/* Demo data for the SANDADI MVP. All people and businesses below are fictional. */
import { PrismaClient } from "@prisma/client";
import { buildMatchesWith } from "./seed-helpers";

const day = 86_400_000;
const daysFromNow = (n: number) => new Date(Date.now() + n * day);
const pick = <T,>(arr: T[], i: number) => arr[i % arr.length]!;

const ZONE: Record<string, string> = {
  Gachibowli: "West", Madhapur: "West", "Hitech City": "West", Kondapur: "West", Manikonda: "West", Kokapet: "West",
  "Banjara Hills": "Central", "Jubilee Hills": "Central", Somajiguda: "Central", Ameerpet: "Central", Begumpet: "Central", Himayatnagar: "Central",
  Kukatpally: "North", Miyapur: "North", Kompally: "North", Secunderabad: "North", Alwal: "North",
  Uppal: "East", Dilsukhnagar: "East", "LB Nagar": "East", Nacharam: "East",
  Attapur: "South", Mehdipatnam: "South", Shamshabad: "South", Charminar: "South",
};

type Seed = {
  name: string; phone: string; slug: string; headline: string; bio: string; styles: string[]; events: string[];
  years: number; locality: string; price: number; team: number; hue: number; langs: string[]; status?: "PENDING" | "VERIFIED";
  pastWork: string; response: number;
};

const CHOREOS: Seed[] = [
  { name: "Arjun Rao", phone: "9000000101", slug: "arjun-rao", hue: 330, headline: "Sangeeth showstopper · family medleys that even uncles can nail", bio: "I turn nervous families into a stage-ready crew in 6–8 sessions. Simplified steps for elders, high-energy hook steps for cousins, and one big finale that gets the whole hall up.", styles: ["Bollywood", "Tollywood", "Couple dance"], events: ["Sangeeth", "Wedding", "Family group dance", "Couple dance"], years: 9, locality: "Jubilee Hills", price: 45000, team: 4, langs: ["Telugu", "Hindi", "English"], pastWork: "120+ Sangeeths across Hyderabad and Vizag. Lead choreographer for two destination weddings in Goa (2025).", response: 12 },
  { name: "Meghana Kasturi", phone: "9000000102", slug: "meghana-kasturi", hue: 280, headline: "Semi-classical grace for brides & bridal entries", bio: "Trained in Kuchipudi for 15 years. I design bridal entries and mother-daughter pieces that feel graceful, rooted and photograph beautifully.", styles: ["Semi-classical", "Kuchipudi", "Tollywood"], events: ["Wedding", "Sangeeth", "Engagement"], years: 11, locality: "Banjara Hills", price: 38000, team: 2, langs: ["Telugu", "English"], pastWork: "Bridal entry choreography for 80+ weddings. Faculty at a Kuchipudi academy in Himayatnagar.", response: 25 },
  { name: "Rohit 'Ro' Desai", phone: "9000000103", slug: "rohit-desai", hue: 20, headline: "Hip-hop meets Bollywood — groom squad specialist", bio: "Groom's gang, friends' battle, surprise flash entries. I bring street-style energy without making it hard to learn.", styles: ["Hip-hop", "Bollywood", "Freestyle"], events: ["Sangeeth", "Reception", "Family group dance"], years: 7, locality: "Gachibowli", price: 35000, team: 5, langs: ["Hindi", "English", "Telugu"], pastWork: "Runner-up, a national dance reality show crew round (2022). 60+ wedding crews.", response: 18 },
  { name: "Sravani Gudla", phone: "9000000104", slug: "sravani-gudla", hue: 45, headline: "Folk & Kolatam for haldi, mehendi and Bathukamma-style celebrations", bio: "Rooted Telangana folk with colourful props and live-dhol friendly routines. Perfect for big families who want everyone dancing together.", styles: ["Folk & Kolatam", "Tollywood", "Semi-classical"], events: ["Wedding", "Family group dance", "Engagement"], years: 8, locality: "Kukatpally", price: 25000, team: 6, langs: ["Telugu"], pastWork: "Led 200-person Kolatam at a community festival in Kukatpally (2024). 70+ family events.", response: 30 },
  { name: "Kabir Malhotra", phone: "9000000105", slug: "kabir-malhotra", hue: 260, headline: "Couple dances that tell your love story", bio: "First dances, proposal recreations and couple medleys. I build choreography around your story, your songs and your comfort level.", styles: ["Couple dance", "Contemporary", "Bollywood"], events: ["Couple dance", "Reception", "Sangeeth", "Engagement"], years: 6, locality: "Madhapur", price: 30000, team: 2, langs: ["Hindi", "English"], pastWork: "150+ couples choreographed, including several viral first-dance reels.", response: 10 },
  { name: "Lakshmi Prasanna", phone: "9000000106", slug: "lakshmi-prasanna", hue: 350, headline: "Grand Sangeeth productions with full stage planning", bio: "I plan the whole Sangeeth running order — 10 to 25 performances, transitions, mixes and stage cues — so your night flows like a show.", styles: ["Bollywood", "Tollywood", "Semi-classical", "Contemporary"], events: ["Sangeeth", "Wedding", "Reception", "Family group dance"], years: 14, locality: "Somajiguda", price: 90000, team: 8, langs: ["Telugu", "Hindi", "English"], pastWork: "Produced Sangeeths for 300+ guest weddings at major Hyderabad venues. Team of 8 assistant choreographers.", response: 40 },
  { name: "Vamsi Krishna", phone: "9000000107", slug: "vamsi-krishna", hue: 200, headline: "Tollywood mass steps — high energy, easy to learn", bio: "If you want the crowd whistling, I'm your guy. Mass hook-steps from the latest Telugu hits, simplified for every age.", styles: ["Tollywood", "Freestyle", "Hip-hop"], events: ["Sangeeth", "Family group dance", "Reception"], years: 5, locality: "Dilsukhnagar", price: 18000, team: 3, langs: ["Telugu"], pastWork: "90+ events across east Hyderabad. Assistant choreographer on two Telugu film songs.", response: 15 },
  { name: "Ananya Iyer", phone: "9000000108", slug: "ananya-iyer", hue: 170, headline: "Contemporary storytelling for modern weddings", bio: "Fluid, emotional pieces for sisters, best friends and couples. Clean lines, meaningful moments, and no cringe.", styles: ["Contemporary", "Couple dance", "Semi-classical"], events: ["Sangeeth", "Couple dance", "Engagement"], years: 7, locality: "Kondapur", price: 32000, team: 2, langs: ["English", "Tamil", "Hindi"], pastWork: "Contemporary trained in Bengaluru. 70+ wedding pieces; studio workshops every weekend.", response: 22 },
  { name: "Harpreet Sandhu", phone: "9000000109", slug: "harpreet-sandhu", hue: 30, headline: "Bhangra & Punjabi wedding energy in Hyderabad", bio: "Dhol-ready Bhangra for mehendi and baraat, plus Bollywood-Punjabi mashups for the Sangeeth.", styles: ["Bhangra", "Bollywood"], events: ["Sangeeth", "Wedding", "Family group dance"], years: 10, locality: "Secunderabad", price: 28000, team: 4, langs: ["Punjabi", "Hindi", "English"], pastWork: "Performed and choreographed at 100+ Punjabi and inter-cultural weddings.", response: 35 },
  { name: "Divya Teja", phone: "9000000110", slug: "divya-teja", hue: 310, headline: "Kids & family choreography with patience and fun", bio: "Nieces, nephews, grandparents — I make sure everyone has a moment. Short, sweet, joyful routines.", styles: ["Bollywood", "Tollywood", "Folk & Kolatam"], events: ["Family group dance", "Sangeeth", "Engagement"], years: 6, locality: "Miyapur", price: 20000, team: 3, langs: ["Telugu", "Hindi"], pastWork: "Kids' dance teacher at two schools in Miyapur. 60+ family Sangeeths.", response: 20 },
  { name: "Imran Sheikh", phone: "9000000111", slug: "imran-sheikh", hue: 240, headline: "Reception performances & surprise flash entries", bio: "Surprise flash entries, reception showpieces and synced lighting cues with your DJ.", styles: ["Bollywood", "Hip-hop", "Freestyle"], events: ["Reception", "Sangeeth", "Couple dance"], years: 8, locality: "Mehdipatnam", price: 26000, team: 6, langs: ["Hindi", "Urdu", "English"], pastWork: "Flash entries at 50+ receptions; collaborated with leading wedding DJs in the old city.", response: 28 },
  { name: "Keerthi Reddy", phone: "9000000112", slug: "keerthi-reddy", hue: 0, headline: "Bridal squad & bride-and-bridesmaids choreography", bio: "Bride tribe routines that look polished on camera. Rehearsal plans that fit around office schedules.", styles: ["Bollywood", "Contemporary", "Tollywood"], events: ["Sangeeth", "Wedding", "Engagement"], years: 5, locality: "Manikonda", price: 24000, team: 2, langs: ["Telugu", "English"], pastWork: "70+ bridal squads. Weekend-only rehearsal programs for working professionals.", response: 14 },
  { name: "Suresh Babu", phone: "9000000113", slug: "suresh-babu", hue: 120, headline: "Classical depth — Bharatanatyam & devotional pieces", bio: "For families who want a classical blessing piece, a Ganesh vandana opener, or a traditional mother-daughter performance.", styles: ["Bharatanatyam", "Semi-classical", "Kuchipudi"], events: ["Wedding", "Engagement", "Family group dance"], years: 18, locality: "Uppal", price: 35000, team: 3, langs: ["Telugu", "Tamil"], pastWork: "18 years of classical teaching; 40+ wedding opening pieces.", response: 45 },
  { name: "Nikhil Varma", phone: "9000000114", slug: "nikhil-varma", hue: 280, headline: "Budget-friendly Sangeeth packages for small families", bio: "Great Sangeeths don't need big budgets. 4-session packages for 4–10 performers.", styles: ["Bollywood", "Tollywood"], events: ["Sangeeth", "Family group dance"], years: 4, locality: "LB Nagar", price: 12000, team: 2, langs: ["Telugu", "Hindi"], pastWork: "45+ Sangeeths in LB Nagar, Vanasthalipuram and Uppal.", response: 16 },
  // Pending verification (for the admin queue)
  { name: "Tanvi Joshi", phone: "9000000115", slug: "tanvi-joshi", hue: 190, status: "PENDING", headline: "Contemporary & lyrical for engagements", bio: "Lyrical and contemporary choreographer recently moved from Pune to Hyderabad.", styles: ["Contemporary", "Couple dance"], events: ["Engagement", "Couple dance"], years: 4, locality: "Kokapet", price: 22000, team: 1, langs: ["Hindi", "Marathi", "English"], pastWork: "30+ events in Pune (2022–2025).", response: 30 },
  { name: "Pavan Kalyan Goud", phone: "9000000116", slug: "pavan-goud", hue: 60, status: "PENDING", headline: "Folk & mass numbers for big family crews", bio: "Telangana folk and Tollywood mass numbers for crews of 20+.", styles: ["Folk & Kolatam", "Tollywood"], events: ["Family group dance", "Sangeeth"], years: 6, locality: "Alwal", price: 15000, team: 4, langs: ["Telugu"], pastWork: "Community events in Alwal and Bolarum.", response: 30 },
];

const PORTFOLIO_TITLES: Record<string, string[]> = {
  Sangeeth: ["Family finale medley", "Cousins' crew opener", "Bride's side vs groom's side face-off"],
  Wedding: ["Bridal entry", "Varmala moment piece", "Mother–daughter dance"],
  Engagement: ["Ring ceremony surprise", "Couple's first performance"],
  Reception: ["Flash entry", "Reception showpiece"],
  "Family group dance": ["Grandparents' special", "Three-generation medley"],
  "Couple dance": ["First dance", "Proposal recreation"],
};

const REVIEW_TEXT = [
  "Our family had zero dance experience and we still pulled off a full medley. Patient, punctual and so much fun.",
  "Planned everything around our office timings. The finale got a standing ovation from the whole hall.",
  "Elders were nervous but the simplified steps made everyone confident. Totally worth it.",
  "Very professional — shared rehearsal videos after every session. Booking through SANDADI felt safe.",
  "Exactly the energy we wanted for the groom's squad. Our guests are still talking about it.",
  "Beautiful bridal entry. The photographer said it was the easiest entry he has ever shot.",
  "Kept the budget transparent from day one. No surprise charges. Highly recommend.",
  "The kids loved every session. Choreography was age-appropriate and super cute on stage.",
];

const REVIEWERS = [
  "Sneha Kapoor", "Aditya Menon", "Ravi Teja", "Pooja Agarwal", "Srikanth Naidu", "Fatima Khan", "Vikram Chowdary",
  "Neha Jain", "Karthik Subramanian", "Anusha Rao", "Manoj Kumar", "Bhavana Reddy", "Sanjay Gupta", "Harika Devi",
  "Deepak Yadav", "Ritu Saxena", "Chaitanya Varma", "Swathi Kiran", "Arvind Pillai", "Mounika Rao",
];

export async function seedDemo(db: PrismaClient) {
  console.log("Resetting demo data…");
  await db.$transaction([
    db.report.deleteMany(), db.review.deleteMany(), db.payment.deleteMany(), db.booking.deleteMany(),
    db.message.deleteMany(), db.quote.deleteMany(), db.conversation.deleteMany(), db.match.deleteMany(),
    db.requirement.deleteMany(), db.portfolioItem.deleteMany(), db.choreographerProfile.deleteMany(),
    db.session.deleteMany(), db.otpCode.deleteMany(), db.waitlist.deleteMany(), db.user.deleteMany(),
  ]);

  // ── Core demo accounts ──
  const priya = await db.user.create({ data: { name: "Priya Reddy", phone: "9000000001", email: "priya.demo@example.com", role: "CUSTOMER", locality: "Jubilee Hills", hue: 330 } });
  const rahul = await db.user.create({ data: { name: "Rahul Varma", phone: "9000000002", email: "rahul.demo@example.com", role: "CUSTOMER", locality: "Gachibowli", hue: 210 } });
  await db.user.create({ data: { name: "SANDADI Ops", phone: "9000000999", email: "ops@sandadi.demo", role: "ADMIN", locality: "Banjara Hills", hue: 270 } });

  // ── Choreographers ──
  const profiles: (Awaited<ReturnType<typeof db.choreographerProfile.create>> & { user: { id: string }; seed: Seed })[] = [];
  for (const [i, c] of CHOREOS.entries()) {
    const user = await db.user.create({
      data: { name: c.name, phone: c.phone, email: `${c.slug}@example.com`, role: "CHOREOGRAPHER", locality: c.locality, hue: c.hue },
    });
    const verified = c.status !== "PENDING";
    const profile = await db.choreographerProfile.create({
      data: {
        userId: user.id, slug: c.slug, headline: c.headline, bio: c.bio, instagram: `@${c.slug.replace(/-/g, ".")}.dance`,
        styles: c.styles, eventTypes: c.events, languages: c.langs, experienceYears: c.years, pastWork: c.pastWork,
        locality: c.locality, zone: ZONE[c.locality] ?? "Central", startingPrice: c.price, teamSize: c.team,
        phoneAlt: "90000" + String(10000 + i * 37).padStart(5, "0"), emailPrimary: `${c.slug}@example.com`, emailAlt: `${c.slug}.bookings@example.com`,
        clientReferences: ["Client reference 1 — Sangeeth, 2025 (phone on file)", "Client reference 2 — Wedding, 2024 (phone on file)"],
        status: verified ? "VERIFIED" : "PENDING", verifiedAt: verified ? daysFromNow(-90 + i) : null, responseMins: c.response,
        createdAt: verified ? daysFromNow(-120 + i) : daysFromNow(-2 + i * 0.1),
      },
    });
    const items = c.events.flatMap((e) => (PORTFOLIO_TITLES[e] ?? []).slice(0, 2).map((t) => ({ e, t })));
    await db.portfolioItem.createMany({
      data: items.slice(0, 6).map(({ e, t }, k) => ({
        profileId: profile.id, kind: k % 2 === 0 ? "VIDEO" : "PHOTO", title: t, eventType: e,
        caption: `${pick(["Novotel HICC", "a farmhouse in Shamshabad", "a banquet in Kukatpally", "a lawn in Jubilee Hills", "a resort in Gandipet", "a convention hall in Madhapur"], i + k)} · ${pick(c.styles, k)}`,
        hue: (c.hue + k * 28) % 360, year: 2026 - (k % 3),
      })),
    });
    profiles.push({ ...profile, user, seed: c });
  }
  const verified = profiles.filter((p) => p.status === "VERIFIED");
  const bySlug = (s: string) => profiles.find((p) => p.slug === s)!;

  // ── Historical completed bookings with verified reviews ──
  let reviewerIdx = 0;
  let codeN = 1040;
  for (const [i, p] of verified.entries()) {
    const n = 2 + (i % 3);
    for (let k = 0; k < n; k++) {
      const rName = REVIEWERS[reviewerIdx++ % REVIEWERS.length]!;
      const cust = await db.user.create({
        data: { name: rName, phone: "91" + String(10000000 + reviewerIdx * 7919 + i).slice(0, 8), role: "CUSTOMER", locality: pick(Object.keys(ZONE), reviewerIdx), hue: (reviewerIdx * 47) % 360 },
      });
      const eventType = pick(p.eventTypes, k);
      const total = Math.round((p.startingPrice * (1 + (k % 3) * 0.25)) / 500) * 500;
      const adv = Math.round(total * 0.25);
      const eventDate = daysFromNow(-20 - k * 25 - i * 3);
      const convo = await db.conversation.create({ data: { customerId: cust.id, profileId: p.id, createdAt: daysFromNow(-60 - k * 25) } });
      const quote = await db.quote.create({ data: { conversationId: convo.id, amount: total, advancePct: 25, details: `${eventType} choreography package`, eventDate, eventType, status: "ACCEPTED" } });
      const booking = await db.booking.create({
        data: {
          code: `SND-${codeN++}`, quoteId: quote.id, customerId: cust.id, profileId: p.id, eventType, eventDate,
          totalAmount: total, advanceAmount: adv, commissionPct: 12, status: "COMPLETED", details: quote.details,
          completedAt: new Date(eventDate.getTime() + day), createdAt: daysFromNow(-55 - k * 25),
        },
      });
      await db.payment.createMany({
        data: [
          { bookingId: booking.id, kind: "ADVANCE", amount: adv, method: "UPI", reference: `pay_demo_${booking.code}_A`, createdAt: booking.createdAt },
          { bookingId: booking.id, kind: "BALANCE", amount: total - adv, method: "UPI", reference: `pay_demo_${booking.code}_B`, createdAt: booking.completedAt! },
        ],
      });
      const rating = (i + k) % 5 === 3 ? 4 : 5;
      await db.review.create({
        data: { bookingId: booking.id, profileId: p.id, customerId: cust.id, rating, body: pick(REVIEW_TEXT, i * 3 + k), createdAt: booking.completedAt! },
      });
    }
  }
  for (const p of profiles) {
    const agg = await db.review.aggregate({ where: { profileId: p.id }, _avg: { rating: true }, _count: true });
    const completed = await db.booking.count({ where: { profileId: p.id, status: "COMPLETED" } });
    await db.choreographerProfile.update({ where: { id: p.id }, data: { ratingAvg: agg._avg.rating ?? 0, reviewCount: agg._count, completedBookings: completed } });
  }

  // ── Priya's live journey ──
  const req = await db.requirement.create({
    data: {
      customerId: priya.id, eventType: "Sangeeth", eventDate: daysFromNow(46), locality: "Jubilee Hills", budgetMin: 40000, budgetMax: 80000,
      dancers: 14, styles: ["Bollywood", "Tollywood"], notes: "My sister's Sangeeth. 14 family members, ages 9 to 65. Want one big family finale plus a couple dance for the bride and groom.",
      createdAt: daysFromNow(-3),
    },
  });
  await buildMatchesWith(db, req.id);

  const arjun = bySlug("arjun-rao");
  const c1 = await db.conversation.create({ data: { customerId: priya.id, profileId: arjun.id, requirementId: req.id, createdAt: daysFromNow(-3) } });
  const t0 = Date.now() - 3 * day;
  const msgs: [string | null, string, number][] = [
    [null, "Enquiry started for Sangeeth on " + daysFromNow(46).toDateString() + ". Contact details unlock once the advance is paid.", 0],
    [priya.id, "Hi Arjun! Loved your family finale reels. We're 14 people, ages 9 to 65 — is that doable in about 6 sessions?", 5],
    [arjun.userId, "Hi Priya! Absolutely — that's my favourite kind of crew 😄 I'd plan 6 sessions at your place: a family finale, a bride–groom couple piece and a short cousins' number.", 32],
    [priya.id, "Perfect. Can you come to Jubilee Hills for the rehearsals?", 40],
    [arjun.userId, "Yes, I'm based in Jubilee Hills, so no travel charge. Sending you a quote now — includes song mixing and a final stage rehearsal at the venue.", 55],
  ];
  for (const [sender, body, mins] of msgs) {
    await db.message.create({ data: { conversationId: c1.id, senderId: sender, body, kind: sender ? "TEXT" : "SYSTEM", createdAt: new Date(t0 + mins * 60_000) } });
  }
  const q1 = await db.quote.create({
    data: { conversationId: c1.id, amount: 64000, advancePct: 25, eventType: "Sangeeth", eventDate: req.eventDate, createdAt: new Date(t0 + 56 * 60_000),
      details: "6 home rehearsals (2 hrs each) · family finale (14 people) · bride–groom couple dance · cousins' number · song mixing · venue stage rehearsal" },
  });
  await db.message.create({ data: { conversationId: c1.id, senderId: arjun.userId, kind: "QUOTE", quoteId: q1.id, body: "Quote sent", createdAt: new Date(t0 + 56 * 60_000) } });

  const meghana = bySlug("meghana-kasturi");
  const c2 = await db.conversation.create({ data: { customerId: priya.id, profileId: meghana.id, requirementId: req.id, createdAt: daysFromNow(-2) } });
  await db.message.createMany({
    data: [
      { conversationId: c2.id, kind: "SYSTEM", body: "Enquiry started for Sangeeth. Contact details unlock once the advance is paid.", createdAt: daysFromNow(-2) },
      { conversationId: c2.id, senderId: priya.id, body: "Hi Meghana, do you also do a semi-classical bridal entry as part of a Sangeeth package?", createdAt: new Date(Date.now() - 2 * day + 60_000) },
      { conversationId: c2.id, senderId: meghana.userId, body: "Hello Priya! Yes, I do. A bridal entry is usually 2 sessions. Shall I add it to a quote, or would you like just the entry?", createdAt: new Date(Date.now() - 2 * day + 50 * 60_000) },
    ],
  });

  // Priya's earlier engagement: confirmed + event done → ready for "pay balance" + review
  const keerthi = bySlug("keerthi-reddy");
  const c3 = await db.conversation.create({ data: { customerId: priya.id, profileId: keerthi.id, createdAt: daysFromNow(-40) } });
  const q3 = await db.quote.create({ data: { conversationId: c3.id, amount: 28000, advancePct: 25, eventType: "Engagement", eventDate: daysFromNow(-2), details: "Bride & bridesmaids routine · 4 sessions · 1 venue run-through", status: "ACCEPTED", createdAt: daysFromNow(-38) } });
  await db.message.createMany({
    data: [
      { conversationId: c3.id, kind: "SYSTEM", body: "Enquiry started for Engagement.", createdAt: daysFromNow(-40) },
      { conversationId: c3.id, senderId: priya.id, body: "Hi Keerthi, need a bride-and-bridesmaids routine for my cousin's engagement.", createdAt: daysFromNow(-40) },
      { conversationId: c3.id, senderId: keerthi.userId, kind: "QUOTE", quoteId: q3.id, body: "Quote sent", createdAt: daysFromNow(-38) },
      { conversationId: c3.id, kind: "SYSTEM", body: "Advance of ₹7,000 paid. Booking SND-2001 confirmed — contact details are now unlocked.", createdAt: daysFromNow(-37) },
      { conversationId: c3.id, senderId: keerthi.userId, body: "Thank you! Sharing the rehearsal plan on chat. See you Saturday 🙌", createdAt: daysFromNow(-37) },
    ],
  });
  const b3 = await db.booking.create({ data: { code: "SND-2001", quoteId: q3.id, customerId: priya.id, profileId: keerthi.id, eventType: "Engagement", eventDate: q3.eventDate, totalAmount: 28000, advanceAmount: 7000, commissionPct: 12, status: "CONFIRMED", details: q3.details, createdAt: daysFromNow(-37) } });
  await db.payment.create({ data: { bookingId: b3.id, kind: "ADVANCE", amount: 7000, method: "UPI", reference: "pay_demo_SND-2001_A", createdAt: daysFromNow(-37) } });

  // ── Rahul's enquiry with Arjun (choreographer demo: send a quote) ──
  const req2 = await db.requirement.create({
    data: { customerId: rahul.id, eventType: "Reception", eventDate: daysFromNow(24), locality: "Gachibowli", budgetMin: 20000, budgetMax: 45000, dancers: 6, styles: ["Bollywood", "Hip-hop"], notes: "Groom's friends want a surprise flash entry at the reception.", createdAt: daysFromNow(-1) },
  });
  await buildMatchesWith(db, req2.id);
  const c4 = await db.conversation.create({ data: { customerId: rahul.id, profileId: arjun.id, requirementId: req2.id, createdAt: daysFromNow(-1) } });
  await db.message.createMany({
    data: [
      { conversationId: c4.id, kind: "SYSTEM", body: "Enquiry started for Reception. Contact details unlock once the advance is paid.", createdAt: daysFromNow(-1) },
      { conversationId: c4.id, senderId: rahul.id, body: "Hey Arjun! 6 of us want to do a surprise flash entry for my brother's reception. Can you share a quote?", createdAt: new Date(Date.now() - day + 120_000) },
      { conversationId: c4.id, senderId: rahul.id, body: "Also, can I just call you? My number is 98480 12345", createdAt: new Date(Date.now() - day + 180_000) },
    ],
  });
  // demonstrate contact masking on the seeded message
  await db.message.updateMany({ where: { conversationId: c4.id, body: { contains: "98480" } }, data: { body: "Also, can I just call you? My number is [number hidden until booking]", masked: true } });

  // ── An open dispute for the admin panel ──
  const anyCompleted = await db.booking.findFirst({ where: { status: "COMPLETED", profileId: bySlug("vamsi-krishna").id }, include: { customer: true } });
  if (anyCompleted) {
    await db.report.create({ data: { bookingId: anyCompleted.id, reporterId: anyCompleted.customerId, reason: "Session timing", details: "Two rehearsals started 45 minutes late. Requesting a partial refund of the balance.", createdAt: daysFromNow(-1) } });
  }

  await db.waitlist.createMany({
    data: [
      { category: "Hiring Dancers", name: "Event Co. Hyderabad", phone: "9000044444" },
      { category: "Complete Event Management", name: "Ananya S", phone: "9000055555" },
    ],
  });

  console.log(`Seeded ${profiles.length} choreographers, ${await db.booking.count()} bookings, ${await db.review.count()} reviews.`);
  console.log("Demo logins (OTP 123456): customer 9000000001 · choreographer 9000000101 · admin 9000000999");
}

