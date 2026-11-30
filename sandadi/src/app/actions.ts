"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { currentUser, endSession, requireUser, startSession } from "@/lib/auth";
import { CONFIG, zoneOf } from "@/lib/config";
import { buildMatches, refreshRating } from "@/lib/matching";
import { daysUntil, inr, scrubContacts } from "@/lib/format";
import { seedDemo } from "../../prisma/demo-data";

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => Number(f.get(k) ?? 0) || 0;
const normPhone = (p: string) => p.replace(/\D/g, "").slice(-10);

async function fileToDataUrl(f: FormData, key: string) {
  const file = f.get(key);
  if (!file || typeof file === "string" || file.size === 0) return null;
  if (!file.type.startsWith("image/") || file.size > 1_500_000) return null;
  const buf = Buffer.from(await file.arrayBuffer());
  return `data:${file.type};base64,${buf.toString("base64")}`;
}

function nextBookingCode() {
  return "SND-" + Math.floor(3000 + Math.random() * 6999);
}

/* ───────────── Auth: phone + OTP (demo OTP is shown on screen) ───────────── */

export async function requestOtp(fd: FormData) {
  const phone = normPhone(str(fd, "phone"));
  const next = str(fd, "next") || "/";
  if (!/^[6-9]\d{9}$/.test(phone)) redirect(`/login?err=phone&next=${encodeURIComponent(next)}`);
  await db.otpCode.create({ data: { phone, code: CONFIG.demoOtp, expiresAt: new Date(Date.now() + 10 * 60_000) } });
  redirect(`/login?step=otp&phone=${phone}&next=${encodeURIComponent(next)}`);
}

export async function verifyOtp(fd: FormData) {
  const phone = normPhone(str(fd, "phone"));
  const code = str(fd, "code");
  const next = str(fd, "next") || "/";
  const otp = await db.otpCode.findFirst({ where: { phone, used: false, expiresAt: { gt: new Date() } }, orderBy: { createdAt: "desc" } });
  if (!otp || otp.code !== code) redirect(`/login?step=otp&phone=${phone}&err=otp&next=${encodeURIComponent(next)}`);
  await db.otpCode.update({ where: { id: otp.id }, data: { used: true } });
  let user = await db.user.findUnique({ where: { phone } });
  if (!user) {
    const name = str(fd, "name");
    if (!name) redirect(`/login?step=otp&phone=${phone}&err=name&next=${encodeURIComponent(next)}`);
    user = await db.user.create({ data: { name, phone, email: str(fd, "email") || null, locality: str(fd, "locality") || null, hue: Math.floor(Math.random() * 360) } });
  }
  await startSession(user.id);
  redirect(next);
}

export async function demoLogin(fd: FormData) {
  const user = await db.user.findUnique({ where: { phone: str(fd, "phone") } });
  if (!user) redirect("/login");
  await startSession(user.id);
  const home = user.role === "ADMIN" ? "/admin" : user.role === "CHOREOGRAPHER" ? "/dashboard" : "/bookings";
  redirect(str(fd, "next") || home);
}

export async function logout() {
  await endSession();
  redirect("/");
}

/* ───────────── Customer: requirement → matches ───────────── */

export async function postRequirement(fd: FormData) {
  const user = await requireUser(undefined, "/post");
  const styles = fd.getAll("styles").map(String);
  const budgetMin = num(fd, "budgetMin");
  const budgetMax = Math.max(num(fd, "budgetMax"), budgetMin);
  const req = await db.requirement.create({
    data: {
      customerId: user.id,
      eventType: str(fd, "eventType") || "Sangeeth",
      eventDate: new Date(str(fd, "eventDate") || Date.now() + 30 * 86_400_000),
      locality: str(fd, "locality") || "Jubilee Hills",
      budgetMin, budgetMax,
      dancers: Math.max(1, num(fd, "dancers")),
      styles: styles.length ? styles : ["Bollywood"],
      notes: scrubContacts(str(fd, "notes")).text || null,
      referenceImage: await fileToDataUrl(fd, "reference"),
    },
  });
  if (!user.locality) await db.user.update({ where: { id: user.id }, data: { locality: req.locality } });
  await buildMatches(req.id);
  redirect(`/requirements/${req.id}`);
}

/* ───────────── Chat ───────────── */

export async function startChat(fd: FormData) {
  const profileId = str(fd, "profileId");
  const requirementId = str(fd, "requirementId") || null;
  const user = await requireUser(undefined, str(fd, "back") || "/choreographers");
  const profile = await db.choreographerProfile.findUniqueOrThrow({ where: { id: profileId } });
  if (profile.userId === user.id) redirect("/dashboard");
  let convo = await db.conversation.findUnique({ where: { customerId_profileId: { customerId: user.id, profileId } } });
  if (!convo) {
    const req = requirementId ? await db.requirement.findUnique({ where: { id: requirementId } }) : null;
    convo = await db.conversation.create({ data: { customerId: user.id, profileId, requirementId: req?.id ?? null } });
    await db.message.create({
      data: {
        conversationId: convo.id, kind: "SYSTEM",
        body: req
          ? `Enquiry started for ${req.eventType} on ${req.eventDate.toDateString()} · ${req.dancers} dancers · budget ${inr(req.budgetMin)}–${inr(req.budgetMax)}. Contact details unlock once the advance is paid.`
          : "Enquiry started. Contact details unlock once the advance is paid.",
      },
    });
  } else if (requirementId && !convo.requirementId) {
    await db.conversation.update({ where: { id: convo.id }, data: { requirementId } });
  }
  redirect(`/chat/${convo.id}`);
}

async function convoForUser(conversationId: string) {
  const user = await requireUser(undefined, `/chat/${conversationId}`);
  const convo = await db.conversation.findUniqueOrThrow({ where: { id: conversationId }, include: { profile: true } });
  const isCustomer = convo.customerId === user.id;
  const isChoreo = convo.profile.userId === user.id;
  if (!isCustomer && !isChoreo && user.role !== "ADMIN") throw new Error("Not your conversation");
  return { user, convo, isCustomer, isChoreo };
}

export async function sendMessage(fd: FormData) {
  const { user, convo } = await convoForUser(str(fd, "conversationId"));
  const raw = str(fd, "body").slice(0, 2000);
  if (!raw) return;
  const unlocked = await db.booking.findFirst({ where: { customerId: convo.customerId, profileId: convo.profileId, status: { in: ["CONFIRMED", "COMPLETED", "DISPUTED"] } } });
  const { text, masked } = unlocked ? { text: raw, masked: false } : scrubContacts(raw);
  await db.message.create({ data: { conversationId: convo.id, senderId: user.id, body: text, masked } });
  await db.conversation.update({ where: { id: convo.id }, data: { updatedAt: new Date() } });
  revalidatePath(`/chat/${convo.id}`);
}

export async function sendQuote(fd: FormData) {
  const { user, convo, isChoreo } = await convoForUser(str(fd, "conversationId"));
  if (!isChoreo) throw new Error("Only the choreographer can send a quote");
  const amount = Math.max(1000, num(fd, "amount"));
  const advancePct = Math.min(CONFIG.maxAdvancePct, Math.max(CONFIG.minAdvancePct, num(fd, "advancePct") || CONFIG.defaultAdvancePct));
  await db.quote.updateMany({ where: { conversationId: convo.id, status: "SENT" }, data: { status: "WITHDRAWN" } });
  const q = await db.quote.create({
    data: {
      conversationId: convo.id, amount, advancePct, details: str(fd, "details") || "Choreography package",
      eventType: str(fd, "eventType") || "Sangeeth", eventDate: new Date(str(fd, "eventDate") || Date.now() + 30 * 86_400_000),
    },
  });
  await db.message.create({ data: { conversationId: convo.id, senderId: user.id, kind: "QUOTE", quoteId: q.id, body: "Quote sent" } });
  await db.conversation.update({ where: { id: convo.id }, data: { updatedAt: new Date() } });
  revalidatePath(`/chat/${convo.id}`);
}

export async function declineQuote(fd: FormData) {
  const q = await db.quote.findUniqueOrThrow({ where: { id: str(fd, "quoteId") } });
  const { user, isCustomer } = await convoForUser(q.conversationId);
  if (!isCustomer || q.status !== "SENT") return;
  await db.quote.update({ where: { id: q.id }, data: { status: "DECLINED" } });
  await db.message.create({ data: { conversationId: q.conversationId, kind: "SYSTEM", body: `${user.name.split(" ")[0]} declined the ${inr(q.amount)} quote. Keep chatting to agree on new terms.` } });
  revalidatePath(`/chat/${q.conversationId}`);
}

/* ───────────── Payments (simulated gateway) ───────────── */

export async function payAdvance(fd: FormData) {
  const q = await db.quote.findUniqueOrThrow({ where: { id: str(fd, "quoteId") }, include: { conversation: true, booking: true } });
  const user = await requireUser(undefined, `/pay/${q.id}`);
  if (q.conversation.customerId !== user.id) throw new Error("Only the customer can pay this quote");
  if (q.booking) redirect(`/bookings/${q.booking.id}`);
  if (q.status !== "SENT") redirect(`/chat/${q.conversationId}`);
  const method = str(fd, "method") || "UPI";
  const advance = Math.round((q.amount * q.advancePct) / 100);
  await new Promise((r) => setTimeout(r, 900)); // feel of a gateway round-trip
  const booking = await db.$transaction(async (tx) => {
    await tx.quote.update({ where: { id: q.id }, data: { status: "ACCEPTED" } });
    const b = await tx.booking.create({
      data: {
        code: nextBookingCode(), quoteId: q.id, customerId: user.id, profileId: q.conversation.profileId,
        requirementId: q.conversation.requirementId, eventType: q.eventType, eventDate: q.eventDate,
        totalAmount: q.amount, advanceAmount: advance, commissionPct: CONFIG.commissionPct, details: q.details,
      },
    });
    await tx.payment.create({ data: { bookingId: b.id, kind: "ADVANCE", amount: advance, method, reference: "pay_demo_" + Math.random().toString(36).slice(2, 12) } });
    if (q.conversation.requirementId) await tx.requirement.update({ where: { id: q.conversation.requirementId }, data: { status: "BOOKED" } });
    await tx.message.create({ data: { conversationId: q.conversationId, kind: "SYSTEM", body: `Advance of ${inr(advance)} paid via ${method}. Booking ${b.code} confirmed — contact details are now unlocked for both of you. 🎉` } });
    await tx.conversation.update({ where: { id: q.conversationId }, data: { updatedAt: new Date() } });
    return b;
  });
  redirect(`/bookings/${booking.id}?paid=1`);
}

async function bookingForUser(id: string) {
  const user = await requireUser(undefined, `/bookings/${id}`);
  const b = await db.booking.findUniqueOrThrow({ where: { id }, include: { profile: true, quote: true } });
  const isCustomer = b.customerId === user.id;
  const isChoreo = b.profile.userId === user.id;
  if (!isCustomer && !isChoreo && user.role !== "ADMIN") throw new Error("Not your booking");
  return { user, b, isCustomer, isChoreo };
}

export async function payBalance(fd: FormData) {
  const { b, isCustomer } = await bookingForUser(str(fd, "bookingId"));
  if (!isCustomer || b.status !== "CONFIRMED") redirect(`/bookings/${b.id}`);
  const method = str(fd, "method") || "UPI";
  await new Promise((r) => setTimeout(r, 700));
  await db.$transaction([
    db.payment.create({ data: { bookingId: b.id, kind: "BALANCE", amount: b.totalAmount - b.advanceAmount, method, reference: "pay_demo_" + Math.random().toString(36).slice(2, 12) } }),
    db.booking.update({ where: { id: b.id }, data: { status: "COMPLETED", completedAt: new Date() } }),
    db.message.create({ data: { conversationId: b.quote.conversationId, kind: "SYSTEM", body: `Balance of ${inr(b.totalAmount - b.advanceAmount)} paid. Booking ${b.code} completed — a verified review can now be left.` } }),
  ]);
  await refreshRating(b.profileId);
  redirect(`/bookings/${b.id}?done=1#review`);
}

export async function cancelBooking(fd: FormData) {
  const { user, b, isCustomer } = await bookingForUser(str(fd, "bookingId"));
  if (!isCustomer || b.status !== "CONFIRMED") redirect(`/bookings/${b.id}`);
  const d = daysUntil(b.eventDate);
  const tier = CONFIG.cancellation.find((t) => d > t.minDays) ?? CONFIG.cancellation[CONFIG.cancellation.length - 1]!;
  const refund = Math.round((b.advanceAmount * tier.refundPct) / 100);
  await db.$transaction([
    ...(refund > 0 ? [db.payment.create({ data: { bookingId: b.id, kind: "REFUND", amount: refund, method: "Original method", reference: "rfnd_demo_" + Math.random().toString(36).slice(2, 10) } })] : []),
    db.booking.update({ where: { id: b.id }, data: { status: "CANCELLED", cancelledAt: new Date() } }),
    db.message.create({ data: { conversationId: b.quote.conversationId, kind: "SYSTEM", body: `${user.name.split(" ")[0]} cancelled booking ${b.code} (${tier.label.toLowerCase()} the event). Refund: ${inr(refund)}.` } }),
    ...(b.requirementId ? [db.requirement.update({ where: { id: b.requirementId }, data: { status: "OPEN" } })] : []),
  ]);
  redirect(`/bookings/${b.id}`);
}

export async function submitReview(fd: FormData) {
  const { user, b, isCustomer } = await bookingForUser(str(fd, "bookingId"));
  if (!isCustomer || b.status !== "COMPLETED") redirect(`/bookings/${b.id}`);
  const rating = Math.min(5, Math.max(1, num(fd, "rating") || 5));
  await db.review.upsert({
    where: { bookingId: b.id },
    create: { bookingId: b.id, profileId: b.profileId, customerId: user.id, rating, body: str(fd, "body").slice(0, 1200) || "Great experience." },
    update: { rating, body: str(fd, "body").slice(0, 1200) },
  });
  await refreshRating(b.profileId);
  redirect(`/bookings/${b.id}?reviewed=1`);
}

export async function reportIssue(fd: FormData) {
  const { user, b } = await bookingForUser(str(fd, "bookingId"));
  await db.report.create({ data: { bookingId: b.id, reporterId: user.id, reason: str(fd, "reason") || "Other", details: str(fd, "details") || "—" } });
  if (b.status === "CONFIRMED") await db.booking.update({ where: { id: b.id }, data: { status: "DISPUTED" } });
  redirect(`/bookings/${b.id}?reported=1`);
}

/* ───────────── Choreographer onboarding ───────────── */

export async function registerChoreographer(fd: FormData) {
  const phone = normPhone(str(fd, "phone"));
  const back = (e: string) => redirect(`/join?err=${e}`);
  if (!/^[6-9]\d{9}$/.test(phone)) back("phone");
  if (str(fd, "otp") !== CONFIG.demoOtp || str(fd, "emailOtp") !== CONFIG.demoOtp) back("otp");
  if (!fd.get("authentic")) back("consent");
  const existing = await db.user.findUnique({ where: { phone }, include: { profile: true } });
  if (existing?.profile) back("exists");
  const name = str(fd, "name");
  const locality = str(fd, "locality") || "Jubilee Hills";
  const styles = fd.getAll("styles").map(String);
  const eventTypes = fd.getAll("eventTypes").map(String);
  const user = existing
    ? await db.user.update({ where: { id: existing.id }, data: { role: "CHOREOGRAPHER", name, locality } })
    : await db.user.create({ data: { name, phone, email: str(fd, "email"), role: "CHOREOGRAPHER", locality, hue: Math.floor(Math.random() * 360) } });
  const photo = await fileToDataUrl(fd, "facePhoto");
  if (photo) await db.user.update({ where: { id: user.id }, data: { photo } });
  let slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "choreographer";
  if (await db.choreographerProfile.findUnique({ where: { slug } })) slug += "-" + Math.random().toString(36).slice(2, 6);
  const profile = await db.choreographerProfile.create({
    data: {
      userId: user.id, slug, headline: str(fd, "headline") || `${styles[0] ?? "Dance"} choreographer`, bio: str(fd, "bio"),
      instagram: str(fd, "instagram"), styles: styles.length ? styles : ["Bollywood"], eventTypes: eventTypes.length ? eventTypes : ["Sangeeth"],
      languages: str(fd, "languages").split(",").map((s) => s.trim()).filter(Boolean), experienceYears: num(fd, "years"),
      pastWork: str(fd, "pastWork"), locality, zone: zoneOf(locality), startingPrice: Math.max(1000, num(fd, "price")),
      teamSize: Math.max(1, num(fd, "team")), phoneAlt: normPhone(str(fd, "phoneAlt")), emailPrimary: str(fd, "email"), emailAlt: str(fd, "emailAlt"),
      clientReferences: [str(fd, "ref1"), str(fd, "ref2")].filter(Boolean),
    },
  });
  const photos = fd.getAll("work").filter((f): f is File => typeof f !== "string" && f.size > 0).slice(0, 6);
  for (const [i, f] of photos.entries()) {
    if (!f.type.startsWith("image/") || f.size > 1_500_000) continue;
    const imageData = `data:${f.type};base64,${Buffer.from(await f.arrayBuffer()).toString("base64")}`;
    await db.portfolioItem.create({ data: { profileId: profile.id, kind: "PHOTO", title: `Past work ${i + 1}`, eventType: eventTypes[0] ?? "Sangeeth", caption: "Uploaded by choreographer", hue: 300, year: new Date().getFullYear(), imageData } });
  }
  await startSession(user.id);
  redirect("/dashboard?welcome=1");
}

/* ───────────── Admin ───────────── */

export async function reviewProfile(fd: FormData) {
  await requireUser("ADMIN", "/admin");
  const decision = str(fd, "decision") === "approve" ? "VERIFIED" : "REJECTED";
  await db.choreographerProfile.update({
    where: { id: str(fd, "profileId") },
    data: { status: decision, verifiedAt: decision === "VERIFIED" ? new Date() : null, adminNote: str(fd, "note") || null },
  });
  revalidatePath("/admin");
}

export async function resolveReport(fd: FormData) {
  await requireUser("ADMIN", "/admin");
  const r = await db.report.update({ where: { id: str(fd, "reportId") }, data: { status: "RESOLVED", resolution: str(fd, "resolution") || "Resolved by SANDADI team" } });
  const b = await db.booking.findUniqueOrThrow({ where: { id: r.bookingId } });
  const refund = num(fd, "refund");
  if (refund > 0) await db.payment.create({ data: { bookingId: b.id, kind: "REFUND", amount: refund, method: "Original method", reference: "rfnd_demo_" + Math.random().toString(36).slice(2, 10) } });
  if (b.status === "DISPUTED") await db.booking.update({ where: { id: b.id }, data: { status: "CONFIRMED" } });
  revalidatePath("/admin");
}

export async function resetDemo() {
  const u = await currentUser();
  if (u?.role !== "ADMIN") throw new Error("Admins only");
  await seedDemo(db);
  redirect("/login?reset=1");
}

/* ───────────── Waitlist for coming-soon categories ───────────── */

export async function joinWaitlist(fd: FormData) {
  await db.waitlist.create({ data: { category: str(fd, "category"), name: str(fd, "name") || "Guest", phone: normPhone(str(fd, "phone")) } });
  redirect(`/?waitlist=${encodeURIComponent(str(fd, "category"))}#looking`);
}
