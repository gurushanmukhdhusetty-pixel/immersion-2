import Link from "next/link";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { daysUntil, fmtDate, inr } from "@/lib/format";
import { Avatar, Empty, PageHead, Status } from "@/components/ui";

export const metadata = { title: "My bookings" };

export default async function Bookings() {
  const user = await requireUser(undefined, "/bookings");
  if (user.role === "CHOREOGRAPHER") redirect("/dashboard");
  if (user.role === "ADMIN") redirect("/admin");
  const [bookings, reqs] = await Promise.all([
    db.booking.findMany({ where: { customerId: user.id }, orderBy: { eventDate: "asc" }, include: { profile: { include: { user: true } }, review: true } }),
    db.requirement.findMany({ where: { customerId: user.id }, orderBy: { createdAt: "desc" }, include: { _count: { select: { matches: true } } } }),
  ]);
  const needsAction = bookings.filter((b) => (b.status === "CONFIRMED" && daysUntil(b.eventDate) <= 0) || (b.status === "COMPLETED" && !b.review));

  return (
    <div className="container-x py-12">
      <PageHead eyebrow={`Hi ${user.name.split(" ")[0]}`} title="Your celebrations" />
      {needsAction.length > 0 && (
        <div className="mb-8 rounded-2xl border border-gold/40 bg-gold-soft">
          <div className="p-5">
            <div className="font-display text-lg">Needs your attention</div>
            <ul className="mt-2 space-y-2">
              {needsAction.map((b) => (
                <li key={b.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span>{b.status === "CONFIRMED" ? `How was your ${b.eventType}? Pay the balance to ${b.profile.user.name.split(" ")[0]}` : `Leave a verified review for ${b.profile.user.name}`}</span>
                  <Link href={`/bookings/${b.id}`} className="btn-primary btn-sm">{b.status === "CONFIRMED" ? "Pay balance" : "Write review"}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr] [&>*]:min-w-0">
        <section>
          <h2 className="h-display mb-4 text-2xl">Bookings</h2>
          {bookings.length ? (
            <div className="space-y-3">
              {bookings.map((b) => (
                <Link key={b.id} href={`/bookings/${b.id}`} className="card flex items-center gap-3 p-3 transition hover:-translate-y-0.5 sm:gap-4 sm:p-4">
                  <div className="grid w-16 shrink-0 place-items-center rounded-2xl bg-ink py-2 text-white">
                    <span className="text-[10px] font-medium uppercase tracking-wider text-white/60">{new Date(b.eventDate).toLocaleString("en-IN", { month: "short" })}</span>
                    <span className="font-display text-3xl leading-none">{new Date(b.eventDate).getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1"><span className="font-medium">{b.eventType}</span><Status s={b.status} /></div>
                    <div className="mt-0.5 flex min-w-0 items-center gap-2 text-sm text-ink-mute"><Avatar name={b.profile.user.name} hue={b.profile.user.hue} size={20} /><span className="truncate">{b.profile.user.name}</span></div>
                  </div>
                  <div className="shrink-0 text-right text-sm"><div className="font-display text-base">{inr(b.totalAmount)}</div><div className="text-xs text-ink-mute">{b.code}</div></div>
                </Link>
              ))}
            </div>
          ) : <Empty title="No bookings yet">Once you pay an advance on a quote, your booking appears here.</Empty>}
        </section>

        <section>
          <div className="mb-4 flex items-center justify-between"><h2 className="h-display text-2xl">Requirements</h2><Link href="/post" className="btn-primary btn-sm">+ New</Link></div>
          <div className="space-y-3">
            {reqs.map((r) => (
              <Link key={r.id} href={`/requirements/${r.id}`} className="card block p-4 transition hover:-translate-y-0.5">
                <div className="flex items-center justify-between"><span className="font-medium">{r.eventType} · {fmtDate(r.eventDate)}</span><Status s={r.status} /></div>
                <div className="mt-1 text-sm text-ink-mute">{r.locality} · {r.dancers} dancers · {inr(r.budgetMin)}–{inr(r.budgetMax)}</div>
                <div className="mt-2 text-xs font-medium text-magenta">{r._count.matches} matches →</div>
              </Link>
            ))}
            {!reqs.length && <Empty title="Nothing posted yet"><Link href="/post" className="font-medium text-magenta">Post a requirement</Link> to get matched.</Empty>}
          </div>
        </section>
      </div>
    </div>
  );
}
