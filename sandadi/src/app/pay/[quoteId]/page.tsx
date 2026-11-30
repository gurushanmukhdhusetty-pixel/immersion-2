import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, inr } from "@/lib/format";
import { Avatar } from "@/components/ui";
import { Submit } from "@/components/client";
import { payAdvance } from "../../actions";

export const metadata = { title: "Pay advance" };

const METHODS = [
  ["UPI", "UPI", "GPay, PhonePe, Paytm, BHIM"],
  ["Card", "Card", "Credit or debit card"],
  ["Netbanking", "Netbanking", "All major banks"],
];

export default async function Pay({ params }: { params: { quoteId: string } }) {
  const user = await requireUser(undefined, `/pay/${params.quoteId}`);
  const q = await db.quote.findUnique({ where: { id: params.quoteId }, include: { booking: true, conversation: { include: { profile: { include: { user: true } } } } } });
  if (!q || q.conversation.customerId !== user.id) notFound();
  if (q.booking) redirect(`/bookings/${q.booking.id}`);
  if (q.status !== "SENT") redirect(`/chat/${q.conversationId}`);
  const adv = Math.round((q.amount * q.advancePct) / 100);
  const p = q.conversation.profile;

  return (
    <div className="container-x grid max-w-5xl gap-6 py-12 lg:grid-cols-[1fr_380px]">
      <form action={payAdvance} className="card p-6 sm:p-8">
        <input type="hidden" name="quoteId" value={q.id} />
        <div className="flex items-center justify-between">
          <div className="eyebrow">Secure checkout</div>
          <span className="rounded-full bg-marigold-soft px-2.5 py-1 text-[11px] font-bold text-[#9a6400]">Simulated gateway · no real money</span>
        </div>
        <h1 className="h-display mt-2 text-4xl">Pay advance &amp; confirm</h1>
        <p className="mt-2 text-sm text-ink-mute">The advance is held by SANDADI and released to {p.user.name.split(" ")[0]} after your event. Cancel more than 15 days before the event for a full refund (draft policy).</p>
        <fieldset className="mt-6 space-y-2">
          <legend className="label">Payment method</legend>
          {METHODS.map(([v, t, d], i) => (
            <label key={v} className="flex cursor-pointer items-center gap-3 rounded-2xl border border-ink/10 p-4 transition has-[:checked]:border-magenta has-[:checked]:bg-magenta-soft/40">
              <input type="radio" name="method" value={v} defaultChecked={i === 0} className="accent-[#E5177B]" />
              <div className="flex-1"><div className="font-semibold">{t}</div><div className="text-xs text-ink-mute">{d}</div></div>
              {v === "UPI" && <span className="rounded-full bg-leaf-soft px-2 py-0.5 text-[10px] font-bold text-leaf">FASTEST</span>}
            </label>
          ))}
        </fieldset>
        <Submit className="btn-primary mt-6 w-full py-4 text-base" pending="Processing payment…">Pay {inr(adv)} securely</Submit>
        <Link href={`/chat/${q.conversationId}`} className="mt-3 block text-center text-sm text-ink-mute hover:text-ink">← Back to chat</Link>
      </form>

      <aside className="card h-fit overflow-hidden">
        <div className="bg-ink p-6 text-white">
          <div className="flex items-center gap-3"><Avatar name={p.user.name} hue={p.user.hue} /><div><div className="font-bold">{p.user.name}</div><div className="text-xs text-white/60">{q.eventType} · {fmtDate(q.eventDate)}</div></div></div>
          <p className="mt-4 text-sm text-white/75">{q.details}</p>
        </div>
        <dl className="space-y-3 p-6 text-sm">
          <div className="flex justify-between"><dt className="text-ink-mute">Agreed price</dt><dd className="font-semibold">{inr(q.amount)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-mute">Balance after event</dt><dd>{inr(q.amount - adv)}</dd></div>
          <div className="flex justify-between"><dt className="text-ink-mute">Platform fee for you</dt><dd className="font-semibold text-leaf">₹0</dd></div>
          <div className="flex justify-between border-t border-ink/10 pt-3 text-base"><dt className="font-bold">Pay now ({q.advancePct}%)</dt><dd className="font-display text-2xl font-extrabold">{inr(adv)}</dd></div>
        </dl>
        <div className="border-t border-ink/5 bg-violet-soft/50 px-6 py-4 text-xs text-violet">🔓 After payment, phone numbers and emails unlock for both of you.</div>
      </aside>
    </div>
  );
}
