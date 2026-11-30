import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { randomBytes } from "crypto";
import { db } from "./db";
import type { Role } from "@prisma/client";

const COOKIE = "sandadi_session";

export async function currentUser() {
  const sid = cookies().get(COOKIE)?.value;
  if (!sid) return null;
  const s = await db.session.findUnique({ where: { id: sid }, include: { user: { include: { profile: true } } } });
  return s?.user ?? null;
}

export async function requireUser(role?: Role, next = "/") {
  const u = await currentUser();
  if (!u) redirect(`/login?next=${encodeURIComponent(next)}`);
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
