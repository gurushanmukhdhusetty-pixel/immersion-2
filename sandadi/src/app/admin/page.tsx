import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, inr } from "@/lib/format";
import { Avatar, Empty, Status, WorkTile } from "@/components/ui";
import { Submit } from "@/components/client";
import { resetDemo, resolveReport, reviewProfile } from "../actions";

export const metadata = { title: "Admin" };

export default async function Admin() {
  await requireUser("ADMIN", "/admin");
  const [pending, reports, bookings, convos, reviews, waitlist, customers, verifiedCount] = await Promise.all([
    db.choreographerProfile.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, include: { user: true, portfolio: true } }),
    db.report.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], include: { reporter: true, booking: { include: { profile: { include: { user: true } } } } } }),
    db.booking.findMany({ orderBy: { createdAt: "desc" }, include: { customer: true, profile: { include: { user: true } }, payments: true } }),
    db.conversation.count(),
    db.review.aggregate({ _avg: { rating: true }, _count: true }),
    db.waitlist.findMany({ orderBy: { createdAt: "desc" } }),
    db.booking.groupBy({ by: ["customerId"], _count: true }),
    db.choreographerProfile.count({ where: { status: "VERIFIED" } }),
  ]);
  const completed = bookings.filter((b) => b.status === "COMPLETED");
  const gmv = bookings.filter((b) => b.status !== "CANCELLED").reduce((s, b) => s + b.totalAmount, 0);
  const commission = completed.reduce((s, b) => s + Math.round((b.totalAmount * b.commissionPct) / 100), 0);
  const earnings = completed.reduce((s, b) => s + b.totalAmount - Math.round((b.totalAmount * b.commissionPct) / 100), 0);
  const repeat = customers.filter((c) => c._count > 1).length;
  const monthAgo = Date.now() - 30 * 86_400_000;
  const thisMonth = completed.filter((b) => (b.completedAt?.getTime() ?? 0) > monthAgo).length;
  const openReports = reports.filter((r) => r.status === "OPEN");

  // Concept §16 success metrics
  const metrics = [
    ["Enquiry → booking", `${convos ? Math.round((bookings.length / convos) * 100) : 0}%`, `${bookings.length} of ${convos} chats`],
    ["Completed / 30 days", String(thisMonth), `${completed.length} all-time`],
    ["Repeat customers", `${customers.length ? Math.round((repeat / customers.length) * 100) : 0}%`, `${repeat} of ${customers.length}`],
    ["Choreographer earnings", inr(earnings), "net, via platform"],
    ["Avg review", `${(reviews._avg.rating ?? 0).toFixed(2)}★`, `${reviews._count} verified`],
    ["On-platform payments", "100%", "leakage tracked via chat masking"],
    ["GMV booked", inr(gmv), `${verifiedCount} verified pros`],
    ["Commission earned", inr(commission), "completed bookings"],
  ];

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="eyebrow">SANDADI Ops</div>
          <h1 className="h-display mt-2 text-4xl sm:text-5xl">Admin panel</h1>
        </div>
        <form action={resetDemo}><Submit className="btn-ghost btn-sm" pending="Resetting…">↺ Reset demo data</Submit></form>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map(([k, v, s], i) => (
          <div key={k} className={`rounded-2xl p-4 sm:p-5 ${i === 0 ? "bg-brand text-white" : "card"}`}>
            <div className={`text-xs font-medium ${i === 0 ? "text-white/80" : "text-ink-mute"}`}>{k}</div>
            <div className="mt-1 font-display text-lg min-[380px]:text-2xl sm:text-3xl">{v}</div>
            <div className={`text-xs ${i === 0 ? "text-white/80" : "text-ink-mute"}`}>{s}</div>
          </div>
        ))}
      </div>

      {/* Verification queue */}
      <section className="mt-12">
        <h2 className="h-display text-3xl">Verification queue <span className="text-ink-mute">({pending.length})</span></h2>
        <p className="mt-1 text-sm text-ink-mute">Check identity, Instagram and past work, hold a short video call, and call both client references. AI checks can support this but never replace it.</p>
        <div className="mt-5 grid gap-4">
          {pending.length ? pending.map((p) => (
            <article key={p.id} className="card grid gap-6 p-6 lg:grid-cols-[1fr_300px]">
              <div>
                <div className="flex items-center gap-3">
                  <Avatar name={p.user.name} hue={p.user.hue} photo={p.user.photo} size={52} />
                  <div><div className="font-display text-xl">{p.user.name}</div><div className="text-sm text-ink-mute">{p.headline}</div></div>
                </div>
                <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {[
                    ["Instagram", p.instagram], ["Experience", `${p.experienceYears} years`], ["Styles", p.styles.join(", ")], ["Events", p.eventTypes.join(", ")],
                    ["Locality", `${p.locality} (${p.zone})`], ["Starting price", inr(p.startingPrice)], ["Phones", `${p.user.phone} / ${p.phoneAlt}`], ["Emails", `${p.emailPrimary} / ${p.emailAlt}`],
                  ].map(([k, v]) => <div key={k}><dt className="text-xs text-ink-mute">{k}</dt><dd className="font-medium">{v}</dd></div>)}
                  <div className="sm:col-span-2"><dt className="text-xs text-ink-mute">Past work</dt><dd>{p.pastWork}</dd></div>
                  <div className="sm:col-span-2"><dt className="text-xs text-ink-mute">Client references</dt><dd>{p.clientReferences.join(" · ") || "—"}</dd></div>
                </dl>
                {p.portfolio.length > 0 && <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{p.portfolio.slice(0, 4).map((w) => <WorkTile key={w.id} {...w} className="aspect-square" />)}</div>}
              </div>
              <form action={reviewProfile} className="flex flex-col gap-3 rounded-2xl bg-ink/[.03] p-4">
                <input type="hidden" name="profileId" value={p.id} />
                <div className="text-xs font-medium uppercase tracking-wider text-ink-mute">Checklist</div>
                {["Identity matches face photo", "Instagram is genuine & active", "Past work is authentic", "Video call completed", "Reference 1 confirmed", "Reference 2 confirmed"].map((c) => (
                  <label key={c} className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-[#0F9D6B]" />{c}</label>
                ))}
                <textarea name="note" rows={2} className="input text-sm" placeholder="Note to choreographer (optional)" />
                <div className="grid grid-cols-2 gap-2">
                  <button name="decision" value="reject" className="btn-ghost btn-sm">Reject</button>
                  <button name="decision" value="approve" className="btn btn-sm bg-leaf text-white">Approve ✓</button>
                </div>
              </form>
            </article>
          )) : <Empty title="Queue is clear">New choreographer sign-ups will appear here.</Empty>}
        </div>
      </section>

      {/* Disputes */}
      <section className="mt-12">
        <h2 className="h-display text-3xl">Reports &amp; disputes <span className="text-ink-mute">({openReports.length} open)</span></h2>
        <div className="mt-5 grid gap-3">
          {reports.length ? reports.map((r) => (
            <div key={r.id} className="card grid gap-4 p-5 md:grid-cols-[1fr_340px]">
              <div>
                <div className="flex flex-wrap items-center gap-2"><Status s={r.status} /><b>{r.reason}</b><span className="text-sm text-ink-mute">· <Link href={`/bookings/${r.bookingId}`} className="underline">{r.booking.code}</Link> · {fmtDate(r.createdAt)}</span></div>
                <p className="mt-2 text-sm">{r.details}</p>
                <p className="mt-1 text-xs text-ink-mute">Reported by {r.reporter.name} about {r.booking.profile.user.name} · booking value {inr(r.booking.totalAmount)}</p>
                {r.resolution && <p className="mt-2 text-sm text-leaf">✓ {r.resolution}</p>}
              </div>
              {r.status === "OPEN" && (
                <form action={resolveReport} className="space-y-2">
                  <input type="hidden" name="reportId" value={r.id} />
                  <input name="resolution" className="input text-sm" placeholder="Resolution summary" required />
                  <div className="flex gap-2">
                    <input type="number" name="refund" min={0} step={100} placeholder="Refund ₹ (optional)" className="input text-sm" />
                    <Submit className="btn-dark btn-sm shrink-0" pending="…">Resolve</Submit>
                  </div>
                </form>
              )}
            </div>
          )) : <Empty title="No reports">All quiet.</Empty>}
        </div>
      </section>

      {/* Bookings */}
      <section className="mt-12">
        <h2 className="h-display text-3xl">All bookings</h2>
        <div className="card mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-ink/[.03] text-left text-xs text-ink-mute">
              <tr><th className="p-3">Code</th><th className="p-3">Event</th><th className="p-3">Customer</th><th className="p-3">Choreographer</th><th className="p-3">Status</th><th className="p-3 text-right">Value</th><th className="p-3 text-right">Collected</th></tr>
            </thead>
            <tbody>
              {bookings.slice(0, 25).map((b) => {
                const collected = b.payments.reduce((s, p) => s + (p.kind === "REFUND" ? -p.amount : p.amount), 0);
                return (
                  <tr key={b.id} className="border-t border-ink/5">
                    <td className="p-3 font-mono text-xs"><Link href={`/bookings/${b.id}`} className="hover:text-magenta">{b.code}</Link></td>
                    <td className="p-3">{b.eventType}<div className="text-xs text-ink-mute">{fmtDate(b.eventDate)}</div></td>
                    <td className="p-3">{b.customer.name}</td>
                    <td className="p-3">{b.profile.user.name}</td>
                    <td className="p-3"><Status s={b.status} /></td>
                    <td className="p-3 text-right font-medium">{inr(b.totalAmount)}</td>
                    <td className="p-3 text-right">{inr(collected)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="h-display text-3xl">Waitlist · coming-soon categories</h2>
        <div className="mt-5 flex flex-wrap gap-2">
          {waitlist.map((w) => <span key={w.id} className="chip !py-2">{w.category} · {w.name} · {w.phone}</span>)}
          {!waitlist.length && <span className="text-sm text-ink-mute">No sign-ups yet.</span>}
        </div>
      </section>
    </div>
  );
}
