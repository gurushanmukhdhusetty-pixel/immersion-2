import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { fmtDate, inr, maskEmail, maskPhone } from "@/lib/format";
import { Avatar, Stars, Status, VerifiedBadge, WorkTile } from "@/components/ui";
import { Submit } from "@/components/client";
import { startChat } from "../../actions";

export async function generateMetadata({ params }: { params: { slug: string } }) {
  const p = await db.choreographerProfile.findUnique({ where: { slug: params.slug }, include: { user: true } });
  return { title: p ? `${p.user.name} — choreographer` : "Choreographer" };
}

export default async function Profile({ params, searchParams }: { params: { slug: string }; searchParams: { req?: string } }) {
  const p = await db.choreographerProfile.findUnique({
    where: { slug: params.slug },
    include: { user: true, portfolio: true, reviews: { orderBy: { createdAt: "desc" }, include: { customer: true, booking: true } } },
  });
  if (!p) notFound();
  const viewer = await currentUser();
  const isOwner = viewer?.id === p.userId;
  if (p.status !== "VERIFIED" && !isOwner && viewer?.role !== "ADMIN") notFound();
  const unlocked = isOwner || viewer?.role === "ADMIN" || (viewer && (await db.booking.findFirst({ where: { customerId: viewer.id, profileId: p.id, status: { in: ["CONFIRMED", "COMPLETED", "DISPUTED"] } } })));
  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: p.reviews.filter((r) => r.rating === s).length }));

  const contact = [
    ["Primary phone", p.user.phone, maskPhone(p.user.phone)],
    ["Alternate phone", p.phoneAlt, maskPhone(p.phoneAlt)],
    ["Primary email", p.emailPrimary, maskEmail(p.emailPrimary)],
    ["Alternate email", p.emailAlt, maskEmail(p.emailAlt)],
  ];

  return (
    <div>
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(60% 120% at 85% 0%, hsl(${p.user.hue} 90% 55%), transparent 60%), radial-gradient(50% 100% at 10% 100%, #6D28F0, transparent 60%)` }} />
        <div className="noise absolute inset-0" />
        <div className="container-x relative flex flex-col gap-6 py-12 sm:flex-row sm:items-end">
          <Avatar name={p.user.name} hue={p.user.hue} photo={p.user.photo} size={112} ring />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              {p.status === "VERIFIED" ? <VerifiedBadge /> : <Status s={p.status} />}
              <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold">Replies in ~{p.responseMins} min</span>
            </div>
            <h1 className="h-display mt-3 text-5xl sm:text-6xl">{p.user.name}</h1>
            <p className="mt-2 max-w-2xl text-lg text-white/75">{p.headline}</p>
          </div>
        </div>
      </section>

      <div className="container-x grid gap-8 py-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Rating", p.reviewCount ? `${p.ratingAvg.toFixed(1)}★` : "New"],
              ["Bookings", String(p.completedBookings)],
              ["Experience", `${p.experienceYears} yrs`],
              ["Team", `${p.teamSize} ${p.teamSize > 1 ? "people" : "person"}`],
            ].map(([k, v]) => (
              <div key={k} className="card p-4"><div className="text-xs font-semibold text-ink-mute">{k}</div><div className="font-display text-2xl font-extrabold">{v}</div></div>
            ))}
          </div>

          <section>
            <h2 className="h-display text-3xl">Previous work</h2>
            <p className="mt-1 text-sm text-ink-mute">Authentic photos and reels from real events, checked by the SANDADI team.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">
              {p.portfolio.map((w, i) => <WorkTile key={w.id} {...w} caption={`${w.caption} · ${w.year}`} className={i === 0 ? "col-span-2 row-span-2 aspect-square md:aspect-auto" : "aspect-square"} />)}
            </div>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div>
              <h2 className="h-display text-2xl">About</h2>
              <p className="mt-2 text-ink-soft">{p.bio}</p>
              <p className="mt-3 text-sm text-ink-mute"><b className="text-ink">Experience:</b> {p.pastWork}</p>
            </div>
            <dl className="card divide-y divide-ink/5 p-2 text-sm">
              {[
                ["Styles", p.styles.join(", ")],
                ["Events", p.eventTypes.join(", ")],
                ["Based in", `${p.locality} · ${p.zone} Hyderabad`],
                ["Languages", p.languages.join(", ")],
                ["Instagram", p.instagram],
              ].map(([k, v]) => (
                <div key={k} className="flex gap-3 px-3 py-2.5"><dt className="w-24 shrink-0 text-ink-mute">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          </section>

          <section>
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 className="h-display text-3xl">Verified reviews</h2>
              <Stars value={p.ratingAvg} count={p.reviewCount} />
            </div>
            <p className="mt-1 text-sm text-ink-mute">Only customers who completed a paid booking on SANDADI can review.</p>
            {p.reviews.length > 0 && (
              <div className="mt-4 grid gap-1.5 sm:max-w-xs">
                {dist.map(({ s, n }) => (
                  <div key={s} className="flex items-center gap-2 text-xs"><span className="w-6">{s}★</span><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/5"><div className="h-full rounded-full bg-rhythm" style={{ width: `${(n / p.reviews.length) * 100}%` }} /></div><span className="w-4 text-right text-ink-mute">{n}</span></div>
                ))}
              </div>
            )}
            <div className="mt-5 grid gap-3">
              {p.reviews.map((r) => (
                <figure key={r.id} className="card p-5">
                  <div className="flex items-center gap-3">
                    <Avatar name={r.customer.name} hue={r.customer.hue} size={36} />
                    <div className="flex-1"><div className="text-sm font-bold">{r.customer.name}</div><div className="text-xs text-ink-mute">{r.booking.eventType} · {fmtDate(r.createdAt)}</div></div>
                    <span className="text-sm font-bold text-marigold">{"★".repeat(r.rating)}<span className="text-ink/15">{"★".repeat(5 - r.rating)}</span></span>
                  </div>
                  <blockquote className="mt-3 text-[15px] text-ink-soft">{r.body}</blockquote>
                  <div className="mt-2 text-[11px] font-semibold text-leaf">✓ Verified booking {r.booking.code}</div>
                </figure>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card p-6">
            <div className="text-xs font-semibold text-ink-mute">Packages from</div>
            <div className="font-display text-4xl font-extrabold">{inr(p.startingPrice)}</div>
            <p className="mt-1 text-xs text-ink-mute">The final price is agreed in chat. You pay a 20–30% advance on SANDADI to confirm.</p>
            {isOwner ? (
              <Link href="/dashboard" className="btn-dark mt-5 w-full">Go to dashboard</Link>
            ) : (
              <form action={startChat} className="mt-5">
                <input type="hidden" name="profileId" value={p.id} />
                {searchParams.req && <input type="hidden" name="requirementId" value={searchParams.req} />}
                <input type="hidden" name="back" value={`/choreographers/${p.slug}`} />
                <Submit className="btn-primary w-full py-3" pending="Opening chat…">Chat with {p.user.name.split(" ")[0]}</Submit>
              </form>
            )}
          </div>
          <div className="card p-6">
            <div className="flex items-center justify-between">
              <div className="font-display text-lg font-bold">Contact details</div>
              <span className="text-lg" aria-hidden>{unlocked ? "🔓" : "🔒"}</span>
            </div>
            <dl className="mt-3 space-y-2 text-sm">
              {contact.map(([k, real, masked]) => (
                <div key={k} className="flex justify-between gap-2"><dt className="text-ink-mute">{k}</dt><dd className={`font-mono ${unlocked ? "font-semibold" : "blur-[3px] select-none"}`}>{unlocked ? real : masked}</dd></div>
              ))}
            </dl>
            {!unlocked && <p className="mt-3 rounded-xl bg-violet-soft px-3 py-2 text-xs text-violet">Contact details unlock once your advance is paid. This keeps both of you protected.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
