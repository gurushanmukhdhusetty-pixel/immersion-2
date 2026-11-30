import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, fmtShort, inr } from "@/lib/format";
import { Avatar, Empty, Stars, Status } from "@/components/ui";

export const metadata = { title: "Dashboard" };

export default async function Dashboard({ searchParams }: { searchParams: { welcome?: string } }) {
  const user = await requireUser(undefined, "/dashboard");
  if (!user.profile) redirect(user.role === "ADMIN" ? "/admin" : "/join");
  const p = user.profile;
  const [convos, bookings] = await Promise.all([
    db.conversation.findMany({ where: { profileId: p.id }, orderBy: { updatedAt: "desc" }, include: { customer: true, requirement: true, messages: { orderBy: { createdAt: "desc" }, take: 1 }, quotes: { orderBy: { createdAt: "desc" }, take: 1 } } }),
    db.booking.findMany({ where: { profileId: p.id }, orderBy: { eventDate: "desc" }, include: { customer: true } }),
  ]);
  const live = bookings.filter((b) => b.status === "CONFIRMED" || b.status === "DISPUTED");
  const done = bookings.filter((b) => b.status === "COMPLETED");
  const net = (b: { totalAmount: number; commissionPct: number }) => b.totalAmount - Math.round((b.totalAmount * b.commissionPct) / 100);
  const earned = done.reduce((s, b) => s + net(b), 0);
  const commission = done.reduce((s, b) => s + Math.round((b.totalAmount * b.commissionPct) / 100), 0);
  const pipeline = live.reduce((s, b) => s + net(b), 0);
  const awaiting = convos.filter((c) => c.messages[0]?.senderId === c.customerId);
  const conversion = convos.length ? Math.round((bookings.length / convos.length) * 100) : 0;

  return (
    <div className="container-x py-10">
      {searchParams.welcome && (
        <div className="mb-6 animate-rise rounded-2xl bg-brand p-6 text-white">
          <div className="font-display text-3xl">Welcome, {user.name.split(" ")[0]}.</div>
          <p className="mt-2 text-white/70">Your profile has been submitted. Our team will check your identity, Instagram and past work, schedule a short video call and contact your two client references.</p>
        </div>
      )}

      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex items-center gap-4">
          <Avatar name={user.name} hue={user.hue} photo={user.photo} size={64} />
          <div>
            <div className="eyebrow">Choreographer dashboard</div>
            <h1 className="h-display text-3xl">{user.name}</h1>
            <div className="mt-1 flex items-center gap-2"><Status s={p.status} /><Stars value={p.ratingAvg} count={p.reviewCount} /></div>
          </div>
        </div>
        <Link href={`/choreographers/${p.slug}`} className="btn-ghost">View public profile</Link>
      </div>

      {p.status !== "VERIFIED" && (
        <div className="card mt-6 p-6">
          <div className="font-display text-xl">{p.status === "PENDING" ? "Verification in progress" : "Verification not approved"}</div>
          {p.adminNote && <p className="mt-1 text-sm text-flame">Note from SANDADI: {p.adminNote}</p>}
          <ol className="mt-4 grid gap-3 sm:grid-cols-4">
            {["Profile & past work submitted", "Identity & Instagram check", "Short video call", "Two client references"].map((s, i) => (
              <li key={s} className={`rounded-2xl p-4 text-sm ${i === 0 ? "bg-leaf-soft text-leaf" : "bg-ink/[.03] text-ink-mute"}`}><b className="block font-display text-lg">{i === 0 ? "✓" : i + 1}</b>{s}</li>
            ))}
          </ol>
          <p className="mt-3 text-xs text-ink-mute">Demo tip: switch to <b>Admin</b> in the top bar to approve this profile.</p>
        </div>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-5">
        {[
          ["Enquiries", String(convos.length), `${awaiting.length} awaiting reply`],
          ["Conversion", `${conversion}%`, "enquiry → booking"],
          ["Upcoming", String(live.length), `${inr(pipeline)} in pipeline`],
          ["Earned (net)", inr(earned), `${done.length} completed`],
          ["Commission paid", inr(commission), "only on bookings"],
        ].map(([k, v, s], i) => (
          <div key={k} className={`rounded-2xl p-4 sm:p-5 ${i === 3 ? "bg-brand text-white" : "card"}`}>
            <div className={`text-xs font-medium ${i === 3 ? "text-white/60" : "text-ink-mute"}`}>{k}</div>
            <div className="mt-1 font-display text-xl min-[380px]:text-2xl sm:text-3xl">{v}</div>
            <div className={`text-xs ${i === 3 ? "text-white/60" : "text-ink-mute"}`}>{s}</div>
          </div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="h-display mb-3 text-2xl">Enquiries</h2>
          {convos.length ? (
            <div className="card divide-y divide-ink/5">
              {convos.map((c) => {
                const q = c.quotes[0];
                const needsReply = c.messages[0]?.senderId === c.customerId;
                return (
                  <Link key={c.id} href={`/chat/${c.id}`} className="flex items-center gap-3 p-4 transition hover:bg-ink/[.02]">
                    <Avatar name={c.customer.name} hue={c.customer.hue} size={40} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-sm font-medium">{c.customer.name}{needsReply && <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-normal text-white">Reply</span>}</div>
                      <div className="truncate text-xs text-ink-mute">{c.requirement ? `${c.requirement.eventType} · ${fmtShort(c.requirement.eventDate)} · ${c.requirement.dancers} dancers · ${inr(c.requirement.budgetMin)}–${inr(c.requirement.budgetMax)}` : "General enquiry"}</div>
                    </div>
                    <span className="shrink-0">{q ? <Status s={q.status} /> : <span className="text-xs font-medium text-brand">Quote →</span>}</span>
                  </Link>
                );
              })}
            </div>
          ) : <Empty title="No enquiries yet">{p.status === "VERIFIED" ? "Matched customers will start chats with you here." : "You'll start receiving enquiries once verified."}</Empty>}
        </section>

        <section>
          <h2 className="h-display mb-3 text-2xl">Bookings &amp; payouts</h2>
          {bookings.length ? (
            <div className="card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-ink/[.03] text-left text-xs text-ink-mute"><tr><th className="p-3">Event</th><th className="p-3">Status</th><th className="p-3 text-right">Net payout</th></tr></thead>
                <tbody>
                  {bookings.slice(0, 10).map((b) => (
                    <tr key={b.id} className="border-t border-ink/5">
                      <td className="p-3"><Link href={`/bookings/${b.id}`} className="font-medium hover:text-magenta">{b.eventType} · {b.customer.name}</Link><div className="text-xs text-ink-mute">{fmtDate(b.eventDate)} · {b.code}</div></td>
                      <td className="p-3"><Status s={b.status} /></td>
                      <td className="p-3 text-right font-medium">{inr(net(b))}<div className="text-[11px] font-normal text-ink-mute">of {inr(b.totalAmount)}</div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <Empty title="No bookings yet">Bookings appear here once a customer pays the advance on your quote.</Empty>}
        </section>
      </div>
    </div>
  );
}
