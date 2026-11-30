import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import { db } from "./db";
import type { Role } from "@prisma/client";

const COOKIE = "sandadi_session";
export const DEMO_CUSTOMER_PHONE = "9000000001";

export async function currentUser() {
  const sid = cookies().get(COOKIE)?.value;
  const s = sid ? await db.session.findUnique({ where: { id: sid }, include: { user: { include: { profile: true } } } }) : null;
  if (s?.user) return s.user;
  // Demo mode: no login — visitors are signed in automatically as the demo customer.
  return db.user.findUnique({ where: { phone: DEMO_CUSTOMER_PHONE }, include: { profile: true } });
}

export async function requireUser(role?: Role, next = "/") {
  const u = await currentUser();
  if (!u) redirect(`/demo?next=${encodeURIComponent(next)}`);
  if (role && u.role !== role && u.role !== "ADMIN") redirect("/?denied=1");
  return u;
}

export async function startSession(userId: string) {
  const id = randomBytes(24).toString("hex");
  await db.session.create({ data: { id, userId } });
  cookies().set(COOKIE, id, { httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 30 });
}

export async function endSession() {
  const sid = cookies().get(COOKIE)?.value;
  if (sid) await db.session.deleteMany({ where: { id: sid } });
  cookies().delete(COOKIE);
}
