import Link from "next/link";
import type { ChoreographerProfile, PortfolioItem, User } from "@prisma/client";
import { Avatar, Stars, VerifiedBadge, WorkTile } from "./ui";
import { inr } from "@/lib/format";

type P = ChoreographerProfile & { user: User; portfolio: PortfolioItem[] };

export function ChoreoCard({ p, reasons, score, children }: { p: P; reasons?: string[]; score?: number; children?: React.ReactNode }) {
  const cover = p.portfolio[0];
  return (
    <article className="card group flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgba(109,40,240,.45)]">
      <Link href={`/choreographers/${p.slug}`} className="relative block">
        {cover ? <WorkTile {...cover} className="aspect-[16/10] rounded-none" /> : <div className="aspect-[16/10] bg-rhythm-soft" />}
        {typeof score === "number" && (
          <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-extrabold text-ink shadow">
            <span className="text-rhythm">{score}%</span> match
          </span>
        )}
      </Link>
      <div className="relative flex flex-1 flex-col p-5 pt-0">
        <div className="-mt-7 mb-2 flex items-end justify-between">
          <Avatar name={p.user.name} hue={p.user.hue} photo={p.user.photo} size={56} ring />
          <span className="text-right text-xs text-ink-mute">from<br /><b className="font-display text-lg text-ink">{inr(p.startingPrice)}</b></span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/choreographers/${p.slug}`} className="font-display text-lg font-bold leading-tight hover:text-magenta">{p.user.name}</Link>
          {p.status === "VERIFIED" && <VerifiedBadge small />}
        </div>
        <p className="mt-1 line-clamp-2 text-sm text-ink-mute">{p.headline}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {p.styles.slice(0, 3).map((s) => <span key={s} className="chip">{s}</span>)}
        </div>
        {reasons && reasons.length > 0 && (
          <ul className="mt-3 space-y-1 text-[13px] text-ink-soft">
            {reasons.map((r) => (
              <li key={r} className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-magenta" />{r}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex items-center justify-between pt-4 text-sm">
          <Stars value={p.ratingAvg} count={p.reviewCount} />
          <span className="text-ink-mute">{p.locality} · {p.experienceYears} yrs</span>
        </div>
        {children}
      </div>
    </article>
  );
}
