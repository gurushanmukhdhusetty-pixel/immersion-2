import Link from "next/link";
import type { ChoreographerProfile, PortfolioItem, User } from "@prisma/client";
import { Avatar, Stars, VerifiedBadge, WorkTile } from "./ui";
import { inr } from "@/lib/format";

type P = ChoreographerProfile & { user: User; portfolio: PortfolioItem[] };

export function ChoreoCard({ p, reasons, score, children }: { p: P; reasons?: string[]; score?: number; children?: React.ReactNode }) {
  const cover = p.portfolio[0];
  return (
    <article className="group flex h-full flex-col">
      <Link href={`/choreographers/${p.slug}`} className="relative block">
        {cover ? <WorkTile {...cover} className="aspect-[4/3]" /> : <div className="aspect-[4/3] rounded-xl bg-cream-deep" />}
        {typeof score === "number" && <span className="absolute left-3 top-3 rounded-full bg-white px-2.5 py-1 text-xs font-medium">{score}% match</span>}
      </Link>
      <div className="flex flex-1 flex-col pt-4">
        <div className="flex items-start gap-3">
          <Avatar name={p.user.name} hue={p.user.hue} photo={p.user.photo} size={40} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2">
              <Link href={`/choreographers/${p.slug}`} className="font-display text-2xl leading-tight hover:text-accent">{p.user.name}</Link>
              {p.status === "VERIFIED" && <VerifiedBadge small />}
            </div>
            <div className="text-xs text-ink-mute">{p.locality} · {p.experienceYears} yrs · {p.styles.slice(0, 2).join(", ")}</div>
          </div>
        </div>
        <p className="mt-3 line-clamp-2 text-sm text-ink-soft">{p.headline}</p>
        {reasons && reasons.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">{reasons.map((r) => <li key={r} className="chip">{r}</li>)}</ul>
        )}
        <div className="mt-auto flex items-center justify-between border-t border-line pt-3 text-sm">
          <Stars value={p.ratingAvg} count={p.reviewCount} />
          <span><span className="text-ink-mute">from </span><b className="font-medium">{inr(p.startingPrice)}</b></span>
        </div>
        {children}
      </div>
    </article>
  );
}
