import Link from "next/link";
import type { ChoreographerProfile, PortfolioItem, User } from "@prisma/client";
import { Avatar, Stars, VerifiedBadge, WorkTile } from "./ui";
import { inr } from "@/lib/format";

type P = ChoreographerProfile & { user: User; portfolio: PortfolioItem[] };

export function ChoreoCard({ p, reasons, score, children }: { p: P; reasons?: string[]; score?: number; children?: React.ReactNode }) {
  const cover = p.portfolio[0];
  return (
    <article className="card group flex h-full flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-lift">
      <Link href={`/choreographers/${p.slug}`} className="relative block p-2 pb-0">
        {cover ? <WorkTile {...cover} className="aspect-[16/10]" /> : <div className="aspect-[16/10] rounded-xl bg-cream-deep" />}
        {typeof score === "number" && <span className="absolute left-4 top-4 rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-brand shadow-soft">{score}% match</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-3">
          <Avatar name={p.user.name} hue={p.user.hue} photo={p.user.photo} size={40} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <Link href={`/choreographers/${p.slug}`} className="truncate font-display text-base hover:text-brand">{p.user.name}</Link>
              {p.status === "VERIFIED" && <VerifiedBadge small />}
            </div>
            <div className="truncate text-xs text-ink-mute">{p.locality} · {p.experienceYears} yrs experience</div>
          </div>
        </div>
        <p className="mt-3 line-clamp-2 text-sm text-ink-soft">{p.headline}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {(reasons?.length ? reasons : p.styles.slice(0, 3)).map((r) => <span key={r} className={`chip ${reasons?.length ? "!bg-leaf-soft !text-leaf" : ""}`}>{r}</span>)}
        </div>
        <div className="mt-auto flex items-center justify-between pt-4 text-sm">
          <Stars value={p.ratingAvg} count={p.reviewCount} />
          <span className="text-ink-mute">from <b className="font-semibold text-ink">{inr(p.startingPrice)}</b></span>
        </div>
        {children}
      </div>
    </article>
  );
}
