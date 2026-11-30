import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { CONFIG } from "@/lib/config";
import { daysUntil, fmtDate, inr } from "@/lib/format";
import { Avatar, Status } from "@/components/ui";
import { Confetti, Submit } from "@/components/client";
import { cancelBooking, payBalance, reportIssue, submitReview } from "../../actions";

export const metadata = { title: "Booking" };

export default async function BookingPage({ params, searchParams }: { params: { id: string }; searchParams: { paid?: string; done?: string; reviewed?: string; reported?: string } }) {
  const user = await requireUser(undefined, `/bookings/${params.id}`);
  const b = await db.booking.findUnique({
    where: { id: params.id },
    include: { customer: true, profile: { include: { user: true } }, payments: { orderBy: { createdAt: "asc" } }, review: true, reports: { orderBy: { createdAt: "desc" } }, quote: true },
  });
  if (!b) notFound();
  const isCustomer = b.customerId === user.id;
  const isChoreo = b.profile.userId === user.id;
  if (!isCustomer && !isChoreo && user.role !== "ADMIN") notFound();

  const paid = b.payments.filter((p) => p.kind !== "REFUND").reduce((s, p) => s + p.amount, 0);
  const refunded = b.payments.filter((p) => p.kind === "REFUND").reduce((s, p) => s + p.amount, 0);
  const balance = b.totalAmount - b.advanceAmount;
  const commission = Math.round((b.totalAmount * b.commissionPct) / 100);
  const d = daysUntil(b.eventDate);
  const tier = CONFIG.cancellation.find((t) => d > t.minDays) ?? CONFIG.cancellation[CONFIG.cancellation.length - 1]!;
  const unlocked = b.status !== "CANCELLED";
  const other = isChoreo ? b.customer : b.profile.user;

  const steps = [
    { t: "Quote agreed", done: true, when: fmtDate(b.quote.createdAt) },
    { t: "Advance paid · contacts unlocked", done: true, when: fmtDate(b.createdAt) },
    { t: `${b.eventType} day`, done: d <= 0 || b.status === "COMPLETED", when: fmtDate(b.eventDate) },
    { t: "Balance paid", done: b.status === "COMPLETED", when: b.completedAt ? fmtDate(b.completedAt) : "after event" },
    { t: "Verified review", done: !!b.review, when: b.review ? fmtDate(b.review.createdAt) : "" },
  ];

  return (
    <div className="container-x py-10">
      {(searchParams.paid || searchParams.done) && <Confetti />}
      {searchParams.paid && (
        <div className="mb-6 animate-rise rounded-3xl bg-rhythm p-6 text-white">
          <div className="font-display text-3xl font-extrabold">You&apos;re booked! 🎉</div>
          <p className="mt-1 text-white/85">Advance of {inr(b.advanceAmount)} received. {b.profile.user.name.split(" ")[0]}&apos;s contact details are now unlocked below.</p>
        </div>
      )}
      {searchParams.reviewed && <div className="mb-6 rounded-2xl bg-leaf-soft px-4 py-3 text-sm font-semibold text-leaf">Thanks! Your verified review is live on {b.profile.user.name}&apos;s profile.</div>}
      {searchParams.reported && <div className="mb-6 rounded-2xl bg-marigold-soft px-4 py-3 text-sm font-semibold text-[#9a6400]">Report received. The SANDADI team will review it within 3 working days (draft SLA).</div>}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="eyebrow">Booking {b.code}</div>
          <h1 className="h-display mt-2 text-4xl sm:text-5xl">{b.eventType} · {fmtDate(b.eventDate)}</h1>
          <p className="mt-2 max-w-2xl text-ink-mute">{b.details}</p>
        </div>
        <Status s={b.status} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* timeline */}
          <ol className="card grid gap-0 p-6 sm:grid-cols-5">
            {steps.map((s, i) => (
              <li key={s.t} className="relative flex gap-3 pb-5 sm:block sm:pb-0 sm:pr-3">
                <span className={`relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-bold ${s.done ? "bg-rhythm text-white" : "border-2 border-dashed border-ink/20 text-ink-mute"}`}>{s.done ? "✓" : i + 1}</span>
                {i < steps.length - 1 && <span className={`absolute left-4 top-8 h-full w-0.5 sm:left-8 sm:top-4 sm:h-0.5 sm:w-full ${s.done ? "bg-magenta/40" : "bg-ink/10"}`} />}
                <div className="sm:mt-3"><div className="text-sm font-bold leading-tight">{s.t}</div><div className="text-xs text-ink-mute">{s.when}</div></div>
              </li>
            ))}
          </ol>

          {/* customer actions */}
          {isCustomer && b.status === "CONFIRMED" && (
            <div className="grid gap-4 md:grid-cols-2">
              <form action={payBalance} className="card p-6">
                <input type="hidden" name="bookingId" value={b.id} />
                <div className="font-display text-xl font-bold">Event done? Pay the balance</div>
                <p className="mt-1 text-sm text-ink-mute">{d > 0 ? `Your event is in ${d} days. In the demo you can pay now to see the full flow.` : "Hope it was magical! Paying the balance completes the booking."}</p>
                <div className="mt-4 flex gap-2">
                  {["UPI", "Card"].map((m, i) => <label key={m} className="pill relative"><input type="radio" name="method" value={m} defaultChecked={i === 0} /><span>{m}</span></label>)}
                </div>
                <Submit className="btn-primary mt-4 w-full" pending="Processing…">Pay {inr(balance)}</Submit>
              </form>
              <form action={cancelBooking} className="card p-6">
                <input type="hidden" name="bookingId" value={b.id} />
                <div className="font-display text-xl font-bold">Need to cancel?</div>
                <p className="mt-1 text-sm text-ink-mute">{tier.label} the event: refund of <b className="text-ink">{tier.refundPct}% of the advance ({inr((b.advanceAmount * tier.refundPct) / 100)})</b>.</p>
                <ul className="mt-3 space-y-1 text-xs text-ink-mute">
                  {CONFIG.cancellation.map((t) => <li key={t.label} className={t === tier ? "font-bold text-ink" : ""}>{t.label}: {t.refundPct}% refund</li>)}
                </ul>
                <Submit className="btn-ghost mt-4 w-full" pending="Cancelling…">Cancel booking</Submit>
              </form>
            </div>
          )}

          {isCustomer && b.status === "COMPLETED" && (
            <form id="review" action={submitReview} className="card scroll-mt-24 p-6">
              <input type="hidden" name="bookingId" value={b.id} />
              <div className="font-display text-xl font-bold">{b.review ? "Your verified review" : `Rate ${b.profile.user.name.split(" ")[0]}`}</div>
              <p className="mt-1 text-sm text-ink-mute">Only customers with completed, paid bookings can review. That&apos;s what makes SANDADI reviews trustworthy.</p>
              <div className="stars mt-4 flex flex-row-reverse justify-end gap-1">
                {[5, 4, 3, 2, 1].map((s) => (
                  <label key={s} className="cursor-pointer text-4xl transition hover:scale-110" title={`${s} star${s > 1 ? "s" : ""}`}>
                    <input type="radio" name="rating" value={s} defaultChecked={s === (b.review?.rating ?? 5)} className="sr-only" />★
                  </label>
                ))}
              </div>
              <textarea name="body" rows={3} defaultValue={b.review?.body} className="input mt-3" placeholder="What did your family love? How were the rehearsals?" required />
              <Submit className="btn-primary mt-3" pending="Posting…">{b.review ? "Update review" : "Post verified review"}</Submit>
            </form>
          )}

          {/* payments ledger */}
          <div className="card p-6">
            <div className="font-display text-xl font-bold">Payments</div>
            <table className="mt-3 w-full text-sm">
              <tbody>
                {b.payments.map((p) => (
                  <tr key={p.id} className="border-b border-ink/5 last:border-0">
                    <td className="py-2.5"><span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${p.kind === "REFUND" ? "bg-flame-soft text-flame" : "bg-leaf-soft text-leaf"}`}>{p.kind.toLowerCase()}</span></td>
                    <td className="py-2.5 text-ink-mute">{fmtDate(p.createdAt)} · {p.method}</td>
                    <td className="hidden py-2.5 font-mono text-xs text-ink-mute sm:table-cell">{p.reference}</td>
                    <td className="py-2.5 text-right font-semibold">{p.kind === "REFUND" ? "−" : ""}{inr(p.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="mt-3 flex justify-between border-t border-ink/10 pt-3 text-sm"><span className="text-ink-mute">Paid {refunded ? `(net of ${inr(refunded)} refund)` : ""}</span><b>{inr(paid - refunded)} of {inr(b.totalAmount)}</b></div>
          </div>

          {/* report */}
          {b.status !== "CANCELLED" && (
            <details className="card p-6">
              <summary className="cursor-pointer list-none font-display text-lg font-bold">⚑ Report a problem with this booking</summary>
              <form action={reportIssue} className="mt-4 space-y-3">
                <input type="hidden" name="bookingId" value={b.id} />
                <select name="reason" className="input"><option>No-show or late</option><option>Quality not as agreed</option><option>Payment issue</option><option>Safety concern</option><option>Other</option></select>
                <textarea name="details" rows={3} className="input" placeholder="Tell us what happened" required />
                <Submit className="btn-dark" pending="Sending…">Send to SANDADI team</Submit>
              </form>
              {b.reports.map((r) => <div key={r.id} className="mt-3 rounded-xl bg-ink/[.03] p-3 text-sm"><Status s={r.status} /> <b className="ml-1">{r.reason}</b> — {r.details}{r.resolution && <div className="mt-1 text-xs text-leaf">Resolution: {r.resolution}</div>}</div>)}
            </details>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card p-6">
            <div className="flex items-center gap-3">
              <Avatar name={other.name} hue={other.hue} size={52} />
              <div><div className="text-xs text-ink-mute">{isChoreo ? "Customer" : "Choreographer"}</div><div className="font-display text-lg font-bold">{other.name}</div></div>
            </div>
            <div className={`mt-4 rounded-2xl p-4 text-sm ${unlocked ? "bg-leaf-soft" : "bg-ink/5"}`}>
              <div className="mb-2 text-xs font-bold uppercase tracking-wider text-leaf">{unlocked ? "🔓 Contact unlocked" : "🔒 Booking cancelled"}</div>
              {unlocked ? (
                <dl className="space-y-1.5">
                  <div className="flex justify-between"><dt className="text-ink-mute">Phone</dt><dd className="font-mono font-semibold"><a href={`tel:+91${other.phone}`}>+91 {other.phone}</a></dd></div>
                  {isCustomer && <div className="flex justify-between"><dt className="text-ink-mute">Alt phone</dt><dd className="font-mono">+91 {b.profile.phoneAlt}</dd></div>}
                  <div className="flex justify-between gap-2"><dt className="text-ink-mute">Email</dt><dd className="truncate">{isCustomer ? b.profile.emailPrimary : other.email ?? "—"}</dd></div>
                  {isCustomer && <div className="flex justify-between"><dt className="text-ink-mute">Instagram</dt><dd>{b.profile.instagram}</dd></div>}
                </dl>
              ) : <p className="text-ink-mute">Contact details are hidden again after a cancellation.</p>}
            </div>
            <Link href={`/chat/${b.quote.conversationId}`} className="btn-ghost mt-4 w-full">Open chat</Link>
          </div>

          <div className="card p-6 text-sm">
            <div className="font-display text-lg font-bold">{isChoreo ? "Your payout" : "Price breakdown"}</div>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between"><dt className="text-ink-mute">Agreed price</dt><dd>{inr(b.totalAmount)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-mute">Advance ({Math.round((b.advanceAmount / b.totalAmount) * 100)}%)</dt><dd>{inr(b.advanceAmount)}</dd></div>
              <div className="flex justify-between"><dt className="text-ink-mute">Balance</dt><dd>{inr(balance)}</dd></div>
              {(isChoreo || user.role === "ADMIN") && (
                <>
                  <div className="flex justify-between text-flame"><dt>SANDADI commission ({b.commissionPct}%)</dt><dd>−{inr(commission)}</dd></div>
                  <div className="flex justify-between border-t border-ink/10 pt-2 text-base font-bold"><dt>Net payout</dt><dd>{inr(b.totalAmount - commission)}</dd></div>
                  <p className="text-xs text-ink-mute">{b.status === "COMPLETED" ? "Released after event (simulated)." : "Released after the event, once the balance is paid."}</p>
                </>
              )}
              {isCustomer && <p className="pt-1 text-xs text-ink-mute">You pay no platform fee. Commission is charged to the choreographer.</p>}
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
