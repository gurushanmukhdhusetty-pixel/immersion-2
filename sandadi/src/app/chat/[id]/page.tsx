import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { CONFIG, EVENT_TYPES } from "@/lib/config";
import { fmtDate, fmtTime, inr } from "@/lib/format";
import { InboxList, loadInbox } from "@/components/inbox";
import { Avatar, Status, VerifiedBadge } from "@/components/ui";
import { AutoRefresh, Composer, ScrollToEnd, Submit } from "@/components/client";
import { declineQuote, sendMessage, sendQuote } from "../../actions";

export const metadata = { title: "Chat" };

export default async function Thread({ params }: { params: { id: string } }) {
  const user = await requireUser(undefined, `/chat/${params.id}`);
  const c = await db.conversation.findUnique({
    where: { id: params.id },
    include: {
      customer: true, requirement: true, profile: { include: { user: true } },
      messages: { orderBy: { createdAt: "asc" }, include: { sender: true } },
      quotes: { include: { booking: true } },
    },
  });
  if (!c) notFound();
  const isCustomer = c.customerId === user.id;
  const isChoreo = c.profile.userId === user.id;
  if (!isCustomer && !isChoreo && user.role !== "ADMIN") notFound();
  const inbox = await loadInbox(user);
  const other = isChoreo ? c.customer : c.profile.user;
  const quotes = new Map(c.quotes.map((q) => [q.id, q]));
  const booking = c.quotes.find((q) => q.booking && q.booking.status !== "CANCELLED")?.booking;
  const r = c.requirement;
  const dateDefault = (r?.eventDate ?? new Date(Date.now() + 30 * 86_400_000)).toISOString().slice(0, 10);

  return (
    <div className="container-x py-6">
      <AutoRefresh />
      <div className="grid h-[calc(100vh-150px)] min-h-[560px] gap-4 lg:grid-cols-[320px_1fr]">
        <aside className="card hidden overflow-y-auto p-2 lg:block">
          <div className="px-3 pb-2 pt-3 font-display text-lg font-bold">{isChoreo ? "Enquiries" : "Chats"}</div>
          <InboxList items={inbox} user={user} activeId={c.id} />
        </aside>

        <section className="card flex min-h-0 flex-col overflow-hidden">
          {/* header */}
          <header className="flex flex-wrap items-center gap-3 border-b border-ink/5 p-4">
            <Link href="/chat" className="btn-ghost btn-sm lg:hidden">←</Link>
            <Avatar name={other.name} hue={other.hue} size={44} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                {isChoreo ? <span className="font-bold">{other.name}</span> : <Link href={`/choreographers/${c.profile.slug}`} className="font-bold hover:text-magenta">{other.name}</Link>}
                {!isChoreo && c.profile.status === "VERIFIED" && <VerifiedBadge small />}
              </div>
              <div className="truncate text-xs text-ink-mute">
                {r ? `${r.eventType} · ${fmtDate(r.eventDate)} · ${r.locality} · ${r.dancers} dancers` : "General enquiry"}
              </div>
            </div>
            {booking ? (
              <Link href={`/bookings/${booking.id}`} className="flex items-center gap-2 rounded-full bg-leaf-soft px-3 py-1.5 text-xs font-bold text-leaf">🔓 {booking.code} · <Status s={booking.status} /></Link>
            ) : (
              <span className="rounded-full bg-violet-soft px-3 py-1.5 text-xs font-bold text-violet">🔒 Contacts hidden until advance</span>
            )}
          </header>

          {/* messages */}
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-[linear-gradient(180deg,#FFF8F0,#fff)] p-4 sm:p-6">
            {c.messages.map((m) => {
              if (m.kind === "SYSTEM") return (
                <div key={m.id} className="mx-auto max-w-md rounded-2xl bg-ink/[.04] px-4 py-2 text-center text-xs text-ink-mute">{m.body}</div>
              );
              const mine = m.senderId === user.id;
              if (m.kind === "QUOTE" && m.quoteId) {
                const q = quotes.get(m.quoteId);
                if (!q) return null;
                const adv = Math.round((q.amount * q.advancePct) / 100);
                return (
                  <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                    <div className="w-full max-w-sm overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-lg">
                      <div className="bg-rhythm p-4 text-white">
                        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-widest text-white/80"><span>Quote · {q.eventType}</span><Status s={q.status} /></div>
                        <div className="mt-1 font-display text-4xl font-extrabold">{inr(q.amount)}</div>
                        <div className="text-xs text-white/80">for {fmtDate(q.eventDate)}</div>
                      </div>
                      <div className="space-y-3 p-4 text-sm">
                        <p className="text-ink-soft">{q.details}</p>
                        <div className="flex justify-between rounded-2xl bg-ink/[.03] px-3 py-2"><span className="text-ink-mute">Advance to confirm ({q.advancePct}%)</span><b>{inr(adv)}</b></div>
                        <div className="flex justify-between px-3 text-xs text-ink-mute"><span>Balance after event</span><span>{inr(q.amount - adv)}</span></div>
                        {isCustomer && q.status === "SENT" && (
                          <div className="grid grid-cols-[auto_1fr] gap-2 pt-1">
                            <form action={declineQuote}><input type="hidden" name="quoteId" value={q.id} /><Submit className="btn-ghost btn-sm h-full" pending="">Decline</Submit></form>
                            <Link href={`/pay/${q.id}`} className="btn-primary">Pay {inr(adv)} &amp; book</Link>
                          </div>
                        )}
                        {q.booking && <Link href={`/bookings/${q.booking.id}`} className="block text-center text-xs font-bold text-leaf">View booking {q.booking.code} →</Link>}
                      </div>
                    </div>
                  </div>
                );
              }
              return (
                <div key={m.id} className={`flex items-end gap-2 ${mine ? "justify-end" : "justify-start"}`}>
                  {!mine && m.sender && <Avatar name={m.sender.name} hue={m.sender.hue} size={28} />}
                  <div className={`max-w-[78%] rounded-3xl px-4 py-2.5 text-[15px] ${mine ? "rounded-br-md bg-ink text-white" : "rounded-bl-md border border-ink/[.06] bg-white"}`}>
                    <div className="whitespace-pre-wrap break-words">{m.body}</div>
                    <div className={`mt-1 flex items-center gap-1 text-[10px] ${mine ? "text-white/50" : "text-ink-mute"}`}>
                      {fmtTime(m.createdAt)}{m.masked && <span title="Contact info hidden to keep the booking on-platform">· 🔒 contact hidden</span>}
                    </div>
                  </div>
                </div>
              );
            })}
            <ScrollToEnd dep={c.messages.length} />
          </div>

          {/* composer */}
          <footer className="space-y-3 border-t border-ink/5 p-3 sm:p-4">
            {isChoreo && !booking && (
              <details className="group rounded-2xl border border-ink/10 bg-cream">
                <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-2.5 text-sm font-bold">
                  <span>💸 Send a quote</span><span className="text-ink-mute transition group-open:rotate-180">⌄</span>
                </summary>
                <form action={sendQuote} className="grid gap-3 p-4 pt-0 sm:grid-cols-2">
                  <input type="hidden" name="conversationId" value={c.id} />
                  <label><span className="label">Total price (₹)</span><input type="number" name="amount" min={1000} step={500} defaultValue={r ? Math.round(((r.budgetMin + r.budgetMax) / 2) / 1000) * 1000 : c.profile.startingPrice} className="input" required /></label>
                  <label><span className="label">Advance %</span>
                    <select name="advancePct" defaultValue={CONFIG.defaultAdvancePct} className="input">{[20, 25, 30].map((v) => <option key={v} value={v}>{v}%</option>)}</select>
                  </label>
                  <label><span className="label">Event</span><select name="eventType" defaultValue={r?.eventType} className="input">{EVENT_TYPES.map((e) => <option key={e}>{e}</option>)}</select></label>
                  <label><span className="label">Event date</span><input type="date" name="eventDate" defaultValue={dateDefault} className="input" /></label>
                  <label className="sm:col-span-2"><span className="label">What&apos;s included</span><textarea name="details" rows={2} className="input" placeholder="e.g. 5 rehearsals · family finale · couple dance · song mixing" required /></label>
                  <p className="text-xs text-ink-mute sm:col-span-1">SANDADI keeps {CONFIG.commissionPct}% commission once the booking is confirmed. There are no other fees.</p>
                  <Submit className="btn-primary sm:justify-self-end" pending="Sending…">Send quote</Submit>
                </form>
              </details>
            )}
            <Composer action={sendMessage} conversationId={c.id} />
          </footer>
        </section>
      </div>
    </div>
  );
}
