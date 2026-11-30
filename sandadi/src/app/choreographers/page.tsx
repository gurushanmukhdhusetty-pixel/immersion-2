import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { EVENT_TYPES, STYLES, ZONES } from "@/lib/config";
import { ChoreoCard } from "@/components/cards";
import { Empty, PageHead } from "@/components/ui";

export const metadata = { title: "Choreographers in Hyderabad" };

export default async function Browse({ searchParams }: { searchParams: { q?: string; style?: string; event?: string; zone?: string; max?: string; sort?: string } }) {
  const { q, style, event, zone, max, sort = "rating" } = searchParams;
  const where: Prisma.ChoreographerProfileWhereInput = {
    status: "VERIFIED",
    ...(style ? { styles: { has: style } } : {}),
    ...(event ? { eventTypes: { has: event } } : {}),
    ...(zone ? { zone } : {}),
    ...(max ? { startingPrice: { lte: Number(max) } } : {}),
    ...(q ? { OR: [{ user: { name: { contains: q, mode: "insensitive" } } }, { headline: { contains: q, mode: "insensitive" } }, { locality: { contains: q, mode: "insensitive" } }] } : {}),
  };
  const orderBy: Prisma.ChoreographerProfileOrderByWithRelationInput[] =
    sort === "price" ? [{ startingPrice: "asc" }] : sort === "experience" ? [{ experienceYears: "desc" }] : [{ ratingAvg: "desc" }, { reviewCount: "desc" }];
  const list = await db.choreographerProfile.findMany({ where, orderBy, include: { user: true, portfolio: true } });

  const sel = "input !py-2.5 text-sm";
  return (
    <div className="container-x py-12">
      <PageHead eyebrow="Verified · Hyderabad" title={<>Find your <span className="text-rhythm">choreographer</span></>}>
        Every profile below passed identity, Instagram and past-work checks, a video call and two client references.
      </PageHead>

      <form className="card mb-8 grid gap-2 p-3 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]">
        <input name="q" defaultValue={q} placeholder="Search name, area, vibe…" className={sel} />
        <select name="style" defaultValue={style ?? ""} className={sel}><option value="">Any style</option>{STYLES.map((s) => <option key={s}>{s}</option>)}</select>
        <select name="event" defaultValue={event ?? ""} className={sel}><option value="">Any event</option>{EVENT_TYPES.map((s) => <option key={s}>{s}</option>)}</select>
        <select name="zone" defaultValue={zone ?? ""} className={sel}><option value="">All Hyderabad</option>{Object.keys(ZONES).map((z) => <option key={z} value={z}>{z} Hyderabad</option>)}</select>
        <select name="sort" defaultValue={sort} className={sel}><option value="rating">Top rated</option><option value="price">Lowest price</option><option value="experience">Most experienced</option></select>
        <button className="btn-dark">Search</button>
        <div className="flex flex-wrap items-center gap-2 px-1 sm:col-span-full">
          <span className="text-xs font-medium text-ink-mute">Budget up to:</span>
          {[15000, 25000, 40000, 60000].map((m) => (
            <Link key={m} href={{ query: { ...searchParams, max: String(m) } }} className={`chip !py-1.5 ${max === String(m) ? "!border-ink !bg-ink !text-white" : ""}`}>₹{(m / 1000).toFixed(0)}k</Link>
          ))}
          {(q || style || event || zone || max) && <Link href="/choreographers" className="text-xs text-accent underline">Clear filters</Link>}
        </div>
      </form>

      <p className="mb-4 text-sm text-ink-mute">{list.length} choreographer{list.length === 1 ? "" : "s"}</p>
      {list.length ? (
        <div className="stagger grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{list.map((p) => <ChoreoCard key={p.id} p={p} />)}</div>
      ) : (
        <Empty title="No one matches those filters yet">Try a wider budget or another area — or <Link href="/post" className="font-medium text-magenta">post your requirement</Link> and we&apos;ll match you.</Empty>
      )}
    </div>
  );
}
