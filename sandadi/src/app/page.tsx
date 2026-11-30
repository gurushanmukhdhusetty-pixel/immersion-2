import Link from "next/link";
import { db } from "@/lib/db";
import { ChoreoCard } from "@/components/cards";
import { Avatar } from "@/components/ui";
import { CONFIG, EVENT_TYPES, LOCALITIES } from "@/lib/config";
import { joinWaitlist } from "./actions";
import { Submit } from "@/components/client";

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>
);

export default async function Home({ searchParams }: { searchParams: { waitlist?: string; reset?: string } }) {
  const [featured, verifiedCount, completed, rating] = await Promise.all([
    db.choreographerProfile.findMany({ where: { status: "VERIFIED" }, orderBy: [{ ratingAvg: "desc" }, { reviewCount: "desc" }], take: 6, include: { user: true, portfolio: true } }),
    db.choreographerProfile.count({ where: { status: "VERIFIED" } }),
    db.booking.count({ where: { status: "COMPLETED" } }),
    db.review.aggregate({ _avg: { rating: true } }),
  ]);
  const minDate = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const field = "block rounded-xl px-4 py-2.5 transition hover:bg-cream";

  return (
    <>
      {searchParams.reset && <div className="container-x pt-4"><div className="rounded-xl bg-leaf-soft px-4 py-3 text-sm font-medium text-leaf">Demo data has been reset.</div></div>}

      {/* HERO */}
      <section className="relative overflow-hidden bg-white">
        <svg className="pointer-events-none absolute -right-24 top-6 hidden h-[420px] w-[620px] text-brand/[.07] lg:block" viewBox="0 0 620 420" fill="none" aria-hidden>
          {Array.from({ length: 7 }).map((_, i) => (
            <path key={i} d={`M0 ${160 + i * 26} C 120 ${80 + i * 26}, 220 ${260 + i * 26}, 340 ${170 + i * 26} S 540 ${90 + i * 26}, 640 ${150 + i * 26}`} stroke="currentColor" strokeWidth="2" />
          ))}
          <circle cx="470" cy="80" r="26" fill="#F2A81D" opacity=".9" />
        </svg>
        <div className="container-x relative pb-12 pt-10 sm:pb-16 sm:pt-16">
          <div className="max-w-2xl animate-rise">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-xs font-semibold text-brand">
              <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Now live in Hyderabad
            </span>
            <h1 className="h-display mt-4 text-[34px] min-[380px]:text-[40px] sm:text-6xl">Book the right choreographer for every celebration.</h1>
            <p className="mt-4 text-lg text-ink-soft">Verified choreographers for Sangeeth, weddings and family performances. Compare real work, chat safely and confirm with a small advance.</p>
          </div>

          <form action="/post" className="card mt-8 grid gap-1 p-2 sm:grid-cols-[1fr_1fr_1fr_auto] lg:max-w-4xl">
            <label className={field}>
              <span className="block text-[11px] font-semibold text-ink-mute">Event</span>
              <select name="eventType" className="w-full bg-transparent text-base font-medium outline-none">{EVENT_TYPES.map((e) => <option key={e}>{e}</option>)}</select>
            </label>
            <label className={field}>
              <span className="block text-[11px] font-semibold text-ink-mute">Area</span>
              <select name="locality" defaultValue="Jubilee Hills" className="w-full bg-transparent text-base font-medium outline-none">{LOCALITIES.map((l) => <option key={l}>{l}</option>)}</select>
            </label>
            <label className={field}>
              <span className="block text-[11px] font-semibold text-ink-mute">Date</span>
              <input type="date" name="eventDate" min={minDate} className="w-full bg-transparent text-base font-medium outline-none" />
            </label>
            <button className="btn-primary !min-h-[52px] px-7">Get matched</button>
          </form>

          <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">{featured.slice(0, 4).map((p) => <Avatar key={p.id} name={p.user.name} hue={p.user.hue} size={34} ring />)}</div>
              <span className="text-sm text-ink-soft"><b className="text-ink">{verifiedCount}</b> verified choreographers</span>
            </div>
            <span className="text-sm text-ink-soft"><b className="text-ink">{completed}</b> celebrations booked</span>
            <span className="text-sm text-ink-soft"><b className="text-ink">{(rating._avg.rating ?? 0).toFixed(1)} ★</b> average rating</span>
          </div>
        </div>
      </section>

      {/* WHAT ARE YOU LOOKING FOR */}
      <section id="looking" className="container-x scroll-mt-20 py-14">
        <h2 className="h-display text-2xl sm:text-3xl">What are you looking for?</h2>
        {searchParams.waitlist && <p className="mt-3 rounded-xl bg-leaf-soft px-4 py-2.5 text-sm font-medium text-leaf">You&apos;re on the {searchParams.waitlist} waitlist. We&apos;ll let you know when it launches.</p>}
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          <Link href="/post" className="card group flex flex-col p-6 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lift">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand text-white">{icon("M12 3v4M8 21l2-7-3-3 5-4 5 4-3 3 2 7")}</span>
            <div className="mt-5 flex flex-wrap items-center gap-2"><span className="font-display text-lg">Choreographers</span><span className="rounded-full bg-leaf-soft px-2 py-0.5 text-[10px] font-bold uppercase text-leaf">Live</span></div>
            <p className="mt-1 text-sm text-ink-mute">Sangeeth, wedding, couple and family dances.</p>
            <span className="mt-5 text-sm font-semibold text-brand">Get matched →</span>
          </Link>
          {[
            { t: "Complete Event Management", d: "Choreography, anchors, DJs and décor in one package.", i: "M4 7h16M4 12h16M4 17h10" },
            { t: "Hiring Dancers", d: "Performers for events and reality-show background dancers.", i: "M8 7a3 3 0 106 0 3 3 0 00-6 0M4 21a7 7 0 0114 0" },
          ].map((c) => (
            <div key={c.t} className="flex flex-col rounded-2xl border border-line bg-white/50 p-6">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-cream-deep text-ink-mute">{icon(c.i)}</span>
              <div className="mt-5 flex flex-wrap items-center gap-2"><span className="font-display text-lg text-ink-soft">{c.t}</span></div>
              <p className="mt-1 text-sm text-ink-mute">{c.d}</p>
              <form action={joinWaitlist} className="mt-5 flex gap-2">
                <input type="hidden" name="category" value={c.t} />
                <input name="phone" required placeholder="Mobile number" className="input !py-2" inputMode="numeric" aria-label={`Mobile number for ${c.t} waitlist`} />
                <Submit className="btn-ghost btn-sm shrink-0 !min-h-[44px]">Notify me</Submit>
              </form>
              <span className="mt-2 text-xs text-ink-mute">Coming soon</span>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-x pb-14">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="h-display text-2xl sm:text-3xl">Top-rated choreographers</h2>
            <p className="mt-1 text-sm text-ink-mute">Ranked by verified reviews from completed bookings.</p>
          </div>
          <Link href="/choreographers" className="btn-ghost btn-sm shrink-0">View all</Link>
        </div>
        <div className="stagger mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => <ChoreoCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="scroll-mt-20 border-y border-line bg-white">
        <div className="container-x py-14">
          <h2 className="h-display text-2xl sm:text-3xl">How it works</h2>
          <ol className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Post your requirement", "Event, date, area, budget and number of dancers. Free for customers."],
              ["Get 3–5 matches", "Verified choreographers ranked on style, event, distance and budget."],
              ["Chat and agree", "Chat in-app, compare real work and reviews, and receive a clear quote."],
              [`Pay a ${CONFIG.minAdvancePct}–${CONFIG.maxAdvancePct}% advance`, "Your booking is confirmed and contacts unlock. Pay the balance after the event."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4 sm:block">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft font-display text-sm text-brand">{i + 1}</span>
                <div className="sm:mt-4"><div className="font-semibold">{t}</div><p className="mt-1 text-sm text-ink-mute">{d}</p></div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TRUST */}
      <section id="trust" className="container-x scroll-mt-20 py-14">
        <div className="overflow-hidden rounded-3xl bg-brand-deep text-white">
          <div className="grid gap-10 p-8 sm:p-12 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="h-display text-3xl sm:text-4xl">Built on trust.</h2>
              <p className="mt-3 text-white/70">No fake photos and no AI-generated portfolios shown as real. A person checks every choreographer before they can take a booking.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                ["Manual verification", "Identity, Instagram and past work checked, plus a video call and two client references.", "M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"],
                ["Safe advance", "The advance is held by SANDADI and released to the choreographer after the event.", "M5 11h14v9H5zM8 11V7a4 4 0 018 0v4"],
                ["Private until booked", "Phone numbers stay hidden until the advance is paid. DPDP Act compliant.", "M4 5h16v11H8l-4 4z"],
                ["Verified reviews only", "Only customers who completed a paid booking can leave a review.", "M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.6 6.7 19.4l1.2-6L3.4 9.3l6-.7z"],
              ].map(([t, d, i]) => (
                <div key={t} className="rounded-2xl bg-white/[.07] p-5">
                  <span className="text-gold">{icon(i)}</span>
                  <div className="mt-3 font-semibold">{t}</div>
                  <p className="mt-1 text-sm text-white/65">{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="container-x scroll-mt-20 pb-16">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="card p-8">
            <div className="text-sm font-semibold text-ink-soft">For customers</div>
            <div className="mt-2 font-display text-5xl">Free</div>
            <p className="mt-2 text-ink-mute">No subscriptions, no trials, no browsing limits.</p>
            <Link href="/post" className="btn-primary mt-6">Post a requirement</Link>
          </div>
          <div className="card p-8">
            <div className="text-sm font-semibold text-ink-soft">For choreographers</div>
            <div className="mt-2 font-display text-5xl">{CONFIG.commissionPct}%<span className="ml-2 align-middle text-base font-medium text-ink-mute">per booking</span></div>
            <p className="mt-2 text-ink-mute">Only on confirmed bookings. No listing fees, no paying for views.</p>
            <Link href="/join" className="btn-ghost mt-6">Join as a choreographer</Link>
          </div>
        </div>
      </section>
    </>
  );
}
