import Link from "next/link";
import { db } from "@/lib/db";
import { ChoreoCard } from "@/components/cards";
import { Avatar } from "@/components/ui";
import { CONFIG, EVENT_TYPES, LOCALITIES, STYLES } from "@/lib/config";
import { joinWaitlist } from "./actions";
import { Submit } from "@/components/client";

export default async function Home({ searchParams }: { searchParams: { waitlist?: string } }) {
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

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full bg-magenta/25 blur-[120px]" />
        <div className="pointer-events-none absolute -left-32 top-40 h-[420px] w-[420px] rounded-full bg-violet/20 blur-[120px]" />
        <div className="pointer-events-none absolute bottom-0 right-1/3 h-[300px] w-[300px] rounded-full bg-marigold/30 blur-[100px]" />
        <div className="container-x relative grid items-center gap-12 py-14 lg:grid-cols-[1.15fr_1fr] lg:py-24">
          <div className="stagger">
            <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 px-3 py-1.5 text-xs font-semibold backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-leaf" /> Now booking Sangeeth &amp; wedding choreography in Hyderabad
            </div>
            <h1 className="h-display mt-5 text-[52px] sm:text-7xl lg:text-[84px]">
              Celebrate with<br /><span className="text-rhythm">the right moves.</span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-ink-soft">
              Find verified choreographers for your Sangeeth, wedding and family performances. See their real work, chat safely and book with a small advance.
            </p>
            <form action="/post" className="mt-8 grid gap-2 rounded-[28px] border border-ink/10 bg-white p-2 shadow-[0_20px_60px_-30px_rgba(109,40,240,.5)] sm:grid-cols-[1fr_1fr_1fr_auto]">
              <label className="rounded-2xl px-4 py-2 hover:bg-ink/[.03]">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-ink-mute">Event</span>
                <select name="eventType" className="w-full bg-transparent text-sm font-semibold outline-none">{EVENT_TYPES.map((e) => <option key={e}>{e}</option>)}</select>
              </label>
              <label className="rounded-2xl px-4 py-2 hover:bg-ink/[.03]">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-ink-mute">Area</span>
                <select name="locality" defaultValue="Jubilee Hills" className="w-full bg-transparent text-sm font-semibold outline-none">{LOCALITIES.map((l) => <option key={l}>{l}</option>)}</select>
              </label>
              <label className="rounded-2xl px-4 py-2 hover:bg-ink/[.03]">
                <span className="block text-[10px] font-bold uppercase tracking-widest text-ink-mute">Date</span>
                <input type="date" name="eventDate" min={minDate} className="w-full bg-transparent text-sm font-semibold outline-none" />
              </label>
              <button className="btn-primary h-full min-h-[52px] rounded-[20px] px-7">Find my match</button>
            </form>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <div className="flex -space-x-3">
                {featured.slice(0, 5).map((p) => <Avatar key={p.id} name={p.user.name} hue={p.user.hue} size={40} ring />)}
              </div>
              <div className="text-sm text-ink-soft">
                <b className="text-ink">{verifiedCount} verified choreographers</b> · {completed} celebrations · <b className="text-ink">{(rating._avg.rating ?? 0).toFixed(1)}★</b> average
              </div>
            </div>
          </div>

          {/* Visual stack */}
          <div className="relative hidden h-[520px] lg:block" aria-hidden>
            <div className="absolute inset-0 rotate-3 rounded-[40px] bg-rhythm shadow-2xl" />
            <div className="noise absolute inset-0 rotate-3 rounded-[40px]" />
            <div className="absolute inset-6 flex items-end gap-2 rounded-[32px] p-8">
              {Array.from({ length: 18 }).map((_, i) => (
                <span key={i} className="flex-1 origin-bottom animate-beat rounded-full bg-white/30" style={{ height: `${30 + ((i * 41) % 70)}%`, animationDelay: `${(i % 6) * 0.13}s`, animationDuration: `${0.8 + (i % 4) * 0.2}s` }} />
              ))}
            </div>
            {featured[0] && (
              <div className="absolute -left-8 top-12 w-64 -rotate-3 animate-rise rounded-3xl bg-white p-4 shadow-2xl">
                <div className="flex items-center gap-3"><Avatar name={featured[0].user.name} hue={featured[0].user.hue} /><div><div className="font-bold">{featured[0].user.name}</div><div className="text-xs text-ink-mute">{featured[0].styles.slice(0, 2).join(" · ")}</div></div></div>
                <div className="mt-3 flex items-center justify-between rounded-2xl bg-leaf-soft px-3 py-2 text-xs font-bold text-leaf"><span>✓ Verified · video call done</span><span>{featured[0].ratingAvg.toFixed(1)}★</span></div>
              </div>
            )}
            <div className="absolute -right-4 bottom-16 w-72 rotate-2 animate-rise rounded-3xl bg-white p-4 shadow-2xl" style={{ animationDelay: ".2s" }}>
              <div className="text-[10px] font-bold uppercase tracking-widest text-ink-mute">Booking confirmed</div>
              <div className="mt-1 font-display text-xl font-extrabold">Sangeeth · 14 dancers</div>
              <div className="mt-2 flex items-center justify-between text-sm"><span className="text-ink-mute">Advance paid</span><b>₹16,000</b></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-ink/5"><div className="h-full w-1/4 rounded-full bg-rhythm" /></div>
              <div className="mt-2 text-xs text-ink-mute">📞 Contact details unlocked</div>
            </div>
          </div>
        </div>
      </section>

      {/* MARQUEE */}
      <div className="overflow-hidden border-y border-ink/[.06] bg-white py-4">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-2xl font-extrabold">
          {[...STYLES, ...EVENT_TYPES, ...STYLES, ...EVENT_TYPES].map((s, i) => (
            <span key={i} className={i % 3 === 0 ? "text-rhythm" : "text-ink/20"}>{s} <span className="text-ink/10">✦</span></span>
          ))}
        </div>
      </div>

      {/* WHAT ARE YOU LOOKING FOR */}
      <section id="looking" className="container-x scroll-mt-24 py-20">
        <div className="eyebrow">Start here</div>
        <h2 className="h-display mt-2 text-4xl sm:text-5xl">What are you looking for?</h2>
        {searchParams.waitlist && (
          <div className="mt-6 rounded-2xl bg-leaf-soft px-4 py-3 text-sm font-semibold text-leaf">You&apos;re on the {searchParams.waitlist} waitlist. We&apos;ll message you when it goes live.</div>
        )}
        <div className="stagger mt-8 grid gap-4 md:grid-cols-3">
          <Link href="/post" className="group relative flex min-h-[260px] flex-col overflow-hidden rounded-[28px] bg-ink p-7 text-white">
            <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-rhythm opacity-80 blur-2xl transition duration-500 group-hover:scale-125" />
            <span className="relative w-fit rounded-full bg-leaf px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest">Live now</span>
            <div className="relative mt-auto">
              <div className="font-display text-3xl font-extrabold">Choreographers</div>
              <p className="mt-1 text-sm text-white/70">Sangeeth, wedding, couple and family dances</p>
              <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold">Get matched in 60 seconds <span className="transition group-hover:translate-x-1">→</span></span>
            </div>
          </Link>
          {[
            { t: "Complete Event Management", d: "Choreography, anchors, DJs and décor in one package", ph: "Coming later" },
            { t: "Hiring Dancers", d: "Performers for events, including reality-show background dancers", ph: "Coming later" },
          ].map((c) => (
            <div key={c.t} className="flex min-h-[260px] flex-col rounded-[28px] border border-dashed border-ink/20 bg-white/60 p-7">
              <span className="w-fit rounded-full bg-ink/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-ink-mute">{c.ph}</span>
              <div className="mt-auto">
                <div className="font-display text-2xl font-extrabold text-ink/80">{c.t}</div>
                <p className="mt-1 text-sm text-ink-mute">{c.d}</p>
                <details className="mt-4">
                  <summary className="cursor-pointer list-none text-sm font-bold text-magenta">Join the waitlist →</summary>
                  <form action={joinWaitlist} className="mt-3 flex gap-2">
                    <input type="hidden" name="category" value={c.t} />
                    <input name="phone" required placeholder="Mobile number" className="input !py-2 text-sm" inputMode="numeric" />
                    <Submit className="btn-dark btn-sm">Notify me</Submit>
                  </form>
                </details>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FEATURED */}
      <section className="container-x">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Top rated this season</div>
            <h2 className="h-display mt-2 text-4xl sm:text-5xl">Hyderabad&apos;s most-loved moves</h2>
          </div>
          <Link href="/choreographers" className="btn-ghost">See all {verifiedCount} →</Link>
        </div>
        <div className="stagger mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((p) => <ChoreoCard key={p.id} p={p} />)}
        </div>
      </section>

      {/* HOW */}
      <section id="how" className="container-x scroll-mt-24 py-24">
        <div className="eyebrow">How it works</div>
        <h2 className="h-display mt-2 max-w-2xl text-4xl sm:text-5xl">From &ldquo;we should do a dance&rdquo; to a standing ovation.</h2>
        <ol className="mt-10 grid gap-4 md:grid-cols-4">
          {[
            ["Post your requirement", "Event, date, area, budget and how many of you are dancing. Free, no subscription."],
            ["Get 3–5 matches", "Verified choreographers ranked on style, event type, location and budget."],
            ["Chat & agree", "Chat safely in-app, compare real work and reviews, and receive a clear quote."],
            [`Pay ${CONFIG.minAdvancePct}–${CONFIG.maxAdvancePct}% advance`, "Your booking is confirmed and contact details unlock. Pay the balance after the event."],
          ].map(([t, d], i) => (
            <li key={t} className="card relative overflow-hidden p-6">
              <span className="font-display text-6xl font-extrabold text-rhythm opacity-90">0{i + 1}</span>
              <div className="mt-4 font-display text-lg font-bold">{t}</div>
              <p className="mt-1 text-sm text-ink-mute">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* TRUST */}
      <section id="trust" className="scroll-mt-24 bg-ink py-24 text-white">
        <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <div className="text-xs font-bold uppercase tracking-[.22em] text-marigold">Trust, built in</div>
            <h2 className="h-display mt-2 text-4xl sm:text-5xl">Real people.<br />Real work.<br /><span className="text-rhythm">Real reviews.</span></h2>
            <p className="mt-4 max-w-md text-white/60">No fake photos, no AI-generated portfolios shown as real. Every choreographer is checked by a person before they can take a booking.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["🪪", "Manual verification", "Identity, Instagram and past work checked, a short video call, and two client references."],
              ["🔒", "Safe advance payment", "The advance is held by SANDADI and paid out to the choreographer after your event."],
              ["💬", "Chat first, share later", "Phone numbers stay hidden until the advance is paid. Your privacy is protected under the DPDP Act."],
              ["⭐", "Verified reviews only", "Only customers who completed a paid booking can leave a review."],
            ].map(([i, t, d]) => (
              <div key={t} className="rounded-3xl border border-white/10 bg-white/[.04] p-6">
                <div className="text-2xl">{i}</div>
                <div className="mt-3 font-display text-lg font-bold">{t}</div>
                <p className="mt-1 text-sm text-white/60">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="container-x scroll-mt-24 py-24">
        <div className="grid gap-5 md:grid-cols-2">
          <div className="card p-8">
            <div className="eyebrow">For customers</div>
            <div className="h-display mt-3 text-6xl">Free.</div>
            <p className="mt-3 text-ink-mute">No subscriptions, no trial, no limits on browsing. Pay your choreographer&apos;s price, with a small advance through SANDADI.</p>
            <Link href="/post" className="btn-primary mt-6">Post a requirement</Link>
          </div>
          <div className="relative overflow-hidden rounded-3xl bg-rhythm p-8 text-white">
            <div className="noise absolute inset-0" />
            <div className="relative">
              <div className="text-xs font-bold uppercase tracking-[.22em] text-white/80">For choreographers</div>
              <div className="h-display mt-3 text-6xl">{CONFIG.commissionPct}%</div>
              <p className="mt-3 text-white/85">Only when you get a confirmed booking. No subscriptions, no listing fees, no paying for views.</p>
              <Link href="/join" className="btn mt-6 bg-white text-ink hover:bg-cream">Join as a choreographer</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
