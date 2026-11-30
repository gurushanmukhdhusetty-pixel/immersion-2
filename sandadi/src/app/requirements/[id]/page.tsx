import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { fmtDate, inr } from "@/lib/format";
import { ChoreoCard } from "@/components/cards";
import { Status } from "@/components/ui";
import { Submit } from "@/components/client";
import { startChat } from "../../actions";

export const metadata = { title: "Your matches" };

export default async function RequirementPage({ params }: { params: { id: string } }) {
  const user = await requireUser(undefined, `/requirements/${params.id}`);
  const r = await db.requirement.findUnique({
    where: { id: params.id },
    include: { matches: { orderBy: { score: "desc" }, include: { profile: { include: { user: true, portfolio: true } } } } },
  });
  if (!r || (r.customerId !== user.id && user.role !== "ADMIN")) notFound();
  const chats = await db.conversation.findMany({ where: { customerId: r.customerId }, select: { profileId: true, id: true } });
  const chatBy = new Map(chats.map((c) => [c.profileId, c.id]));

  return (
    <div className="container-x py-12">
      <div className="card relative mb-10 overflow-hidden p-6 sm:p-8">
        <div className="absolute inset-y-0 right-0 w-1/2 bg-rhythm-soft [mask-image:linear-gradient(to_left,black,transparent)]" />
        <div className="relative flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="eyebrow">Your requirement</div>
            <h1 className="h-display mt-2 text-4xl sm:text-5xl">{r.eventType} · {fmtDate(r.eventDate)}</h1>
            <div className="mt-3 flex flex-wrap gap-2 text-sm">
              <span className="chip">📍 {r.locality}</span>
              <span className="chip">💃 {r.dancers} dancers</span>
              <span className="chip">💰 {inr(r.budgetMin)}–{inr(r.budgetMax)}</span>
              {r.styles.map((s) => <span key={s} className="chip">{s}</span>)}
            </div>
            {r.notes && <p className="mt-3 max-w-2xl text-sm text-ink-mute">&ldquo;{r.notes}&rdquo;</p>}
          </div>
          <div className="flex items-center gap-3">
            {r.referenceImage && <img src={r.referenceImage} alt="Reference" className="h-20 w-20 rounded-2xl object-cover" />}
            <Status s={r.status} />
          </div>
        </div>
      </div>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="h-display text-3xl">Your top {r.matches.length} matches</h2>
          <p className="mt-1 text-sm text-ink-mute">Ranked on style, event type, distance, budget fit and verified reviews.</p>
        </div>
        <Link href="/choreographers" className="btn-ghost btn-sm">Browse everyone instead</Link>
      </div>
      <div className="stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {r.matches.map((m) => (
          <ChoreoCard key={m.id} p={m.profile} reasons={m.reasons} score={m.score}>
            <form action={startChat} className="mt-4 grid grid-cols-2 gap-2">
              <input type="hidden" name="profileId" value={m.profileId} />
              <input type="hidden" name="requirementId" value={r.id} />
              <Link href={`/choreographers/${m.profile.slug}?req=${r.id}`} className="btn-ghost btn-sm">View work</Link>
              <Submit className="btn-primary btn-sm" pending="Opening…">{chatBy.has(m.profileId) ? "Open chat" : "Chat now"}</Submit>
            </form>
          </ChoreoCard>
        ))}
      </div>
    </div>
  );
}
