import Link from "next/link";
import { db } from "@/lib/db";
import { ChoreoCard } from "@/components/cards";
import { CONFIG, EVENT_TYPES, LOCALITIES } from "@/lib/config";
import { joinWaitlist } from "./actions";
import { Submit } from "@/components/client";

export default async function Home({ searchParams }: { searchParams: { waitlist?: string; reset?: string } }) {
  const [featured, verifiedCount, completed, rating] = await Promise.all([
    db.choreographerProfile.findMany({
      where: { status: "VERIFIED" }, orderBy: [{ ratingAvg: "desc" }, { reviewCount: "desc" }], take: 6,
      include: { user: true, portfolio: true },
    }),
    db.choreographerProfile.count({ where: { status: "VERIFIED" } }),
    db.booking.count({ where: { status: "COMPLETED" } }),
    db.review.aggregate({ _avg: { rating: true } }),
  ]);
  const minDate = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const field = "block rounded-xl px-4 py-3 transition hover:bg-cream";

  return (
    <>
      {searchParams.reset && <div className="container-x pt-4"><div className="rounded-xl border border-leaf/30 bg-leaf-soft px-4 py-3 text-sm text-leaf">Demo data reset.</div></div>}

      {/* HERO */}
      <section className="container-x pb-16 pt-12 sm:pb-24 sm:pt-24">
        <div className="stagger max-w-4xl">
          <div className="eyebrow">Hyderabad · Sangeeth &amp; wedding choreography</div>
          <h1 className="h-display mt-5 text-[56px] sm:text-8xl lg:text-[112px]">
            Celebrate with <span className="text-rhythm">the right moves.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-ink-soft">
            Book verified choreographers for your Sangeeth, wedding and family performances. Real work, safe chat, a small advance to confirm.
          </p>
        </div>

        <form action="/post" className="mt-10 grid animate-rise gap-1 rounded-2xl border border-line bg-white p-1.5 sm:grid-cols-[1fr_1fr_1fr_auto]">
          <label className={field}>
            <span className="label !mb-0.5">Event</span>
            <select name="eventType" className="w-full bg-transparent text-base outline-none">{EVENT_TYPES.map((e) => <option key={e}>{e}</option>)}</select>
          </label>
          <label className={field}>
            <span className="label !mb-0.5">Area</span>
            <select name="locality" defaultValue="Jubilee Hills" className="w-full bg-transparent text-base outline-none">{LOCALITIES.map((l) => <option key={l}>{l}</option>)}</select>
          </label>
          <label className={field}>
            <span className="label !mb-0.5">Date</span>
            <input type="date" name="eventDate" min={minDate} className="w-full bg-transparent text-base outline-none" />
          </label>
          <button className="btn-primary !min-h-[56px] rounded-xl px-8">Find my match</button>
        </form>

        <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-6 sm:max-w-lg">
          {[[String(verifiedCount), "verified choreographers"], [String(completed), "celebrations"], [`${(rating._avg.rating ?? 0).toFixed(1)}★`, "average rating"]].map(([v, k]) => (
            <div key={k}><dt className="font-display text-3xl sm:text-4xl">{v}</dt><dd className="text-xs text-ink-mute">{k}</dd></div>
          ))}
        </dl>
      </section>

      {/* WHAT ARE YOU LOOKING FOR */}
      <section id="looking" className="scroll-mt-20 border-t border-line">
        <div className="container-x py-16 sm:py-20">
          <h2 className="h-display text-4xl sm:text-5xl">What are you looking for?</h2>
          {searchParams.waitlist && <p className="mt-4 text-sm text-leaf">You&apos;re on the {searchParams.waitlist} waitlist.</p>}
          <div className="mt-8 divide-y divide-line border-y border-line">
            <Link href="/post" className="group flex items-center gap-4 py-6">
              <span className="font-display text-xl text-ink-mute">01</span>
              <div className="flex-1">
                <div className="font-display text-3xl sm:text-4xl">Choreographers</div>
                <div className="mt-1 text-sm text-ink-mute">Sangeeth, wedding, couple and family dances</div>
              </div>
              <span className="hidden text-xs uppercase tracking-wider text-leaf sm:inline">Live</span>
              <span className="text-2xl transition group-hover:translate-x-1">→</span>
            </Link>
            {[
              { n: "02", t: "Complete Event Management", d: "Choreography, anchors, DJs and décor in one package" },
              { n: "03", t: "Hiring Dancers", d: "Performers for events and reality-show background dancers" },
            ].map((c) => (
              <details key={c.t} className="group py-6">
                <summary className="flex cursor-pointer list-none items-center gap-4">
                  <span className="font-display text-xl text-ink-mute">{c.n}</span>
                  <div className="flex-1">
                    <div className="font-display text-3xl text-ink-mute sm:text-4xl">{c.t}</div>
                    <div className="mt-1 text-sm text-ink-mute">{c.d}</div>
                  </div>
                  <span className="text-xs uppercase tracking-wider text-ink-mute">Soon</span>
                </summary>
                <form action={joinWaitlist} className="mt-4 flex gap-2 sm:ml-10">
                  <input type="hidden" name="category" value={c.t} />
                  <input name="phone" required placeholder="Mobile number for the waitlist" className="input" inputMode="numeric" />
                  <Submit className="btn-primary shrink-0">Notify me</Submit>
                </form>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-x pb-20">
        <div className="flex items-end justify-between gap-4">
          <h2 className="h-display text-4xl sm:text-5xl">Most loved this season</h2>
          <Link href="/choreographers" className="shrink-0 text-sm underline decoration-line underline-offset-4 hover:decoration-ink">All {verifiedCount} →</Link>
        </div>
        <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3">
          {featured.map((p) => <div key={p.id} className="w-[82%] shrink-0 snap-start sm:w-auto"><ChoreoCard p={p} /></div>)}
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="scroll-mt-20 border-t border-line">
        <div className="container-x py-16 sm:py-20">
          <h2 className="h-display max-w-2xl text-4xl sm:text-5xl">How it works</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Post your requirement", "Event, date, area, budget and number of dancers. Free, no subscription."],
              ["Get 3–5 matches", "Verified choreographers ranked on style, event, distance and budget."],
              ["Chat & agree", "Chat in-app, compare real work and reviews, receive a clear quote."],
              [`Pay ${CONFIG.minAdvancePct}–${CONFIG.maxAdvancePct}% advance`, "Booking confirmed, contacts unlock. Balance after the event."],
            ].map(([t, d], i) => (
              <li key={t} className="border-t border-ink pt-4">
                <span className="font-display text-xl text-accent">0{i + 1}</span>
                <div className="mt-2 font-medium">{t}</div>
                <p className="mt-1 text-sm text-ink-mute">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* TRUST */}
      <section id="trust" className="scroll-mt-20 bg-ink text-white">
        <div className="container-x grid gap-10 py-16 sm:py-24 lg:grid-cols-[1fr_1.3fr]">
          <h2 className="h-display text-5xl sm:text-6xl">Real people.<br />Real work.<br /><span className="italic text-white/50">Real reviews.</span></h2>
          <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
            {[
              ["Manual verification", "Identity, Instagram and past work checked, a video call and two client references."],
              ["Safe advance", "The advance is held by SANDADI and released to the choreographer after the event."],
              ["Private until booked", "Phone numbers stay hidden until the advance is paid. DPDP Act compliant."],
              ["Verified reviews only", "Only customers who completed a paid booking can review."],
            ].map(([t, d]) => (
              <div key={t} className="border-t border-white/20 pt-4">
                <div className="font-medium">{t}</div>
                <p className="mt-1 text-sm text-white/60">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="container-x scroll-mt-20 py-16 sm:py-24">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
          <div className="bg-white p-8 sm:p-10">
            <div className="eyebrow">Customers</div>
            <div className="h-display mt-4 text-7xl">Free</div>
            <p className="mt-3 text-ink-mute">No subscriptions, no trials, no browsing limits.</p>
            <Link href="/post" className="btn-primary mt-6">Post a requirement</Link>
          </div>
          <div className="bg-white p-8 sm:p-10">
            <div className="eyebrow">Choreographers</div>
            <div className="h-display mt-4 text-7xl">{CONFIG.commissionPct}<span className="text-accent">%</span></div>
            <p className="mt-3 text-ink-mute">Only on confirmed bookings. No listing fees, no paying for views.</p>
            <Link href="/join" className="btn-ghost mt-6">Join as a choreographer</Link>
          </div>
        </div>
      </section>
    </>
  );
}
