import Link from "next/link";
import type { User } from "@prisma/client";
import { db } from "@/lib/db";
import { fmtShort } from "@/lib/format";
import { Avatar } from "./ui";

export async function loadInbox(user: User) {
  const where = user.role === "CHOREOGRAPHER" ? { profile: { userId: user.id } } : user.role === "ADMIN" ? {} : { customerId: user.id };
  return db.conversation.findMany({
    where, orderBy: { updatedAt: "desc" },
    include: { customer: true, profile: { include: { user: true } }, requirement: true, messages: { orderBy: { createdAt: "desc" }, take: 1 }, quotes: { where: { status: "SENT" } } },
  });
}

export function InboxList({ items, user, activeId }: { items: Awaited<ReturnType<typeof loadInbox>>; user: User; activeId?: string }) {
  return (
    <ul className="space-y-1">
      {items.map((c) => {
        const other = user.role === "CHOREOGRAPHER" ? c.customer : c.profile.user;
        const last = c.messages[0];
        return (
          <li key={c.id}>
            <Link href={`/chat/${c.id}`} className={`flex items-center gap-3 rounded-2xl p-3 transition ${activeId === c.id ? "bg-ink text-white" : "hover:bg-ink/5"}`}>
              <Avatar name={other.name} hue={other.hue} size={44} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-bold">{other.name}</span>
                  {last && <span className={`shrink-0 text-[11px] ${activeId === c.id ? "text-white/60" : "text-ink-mute"}`}>{fmtShort(last.createdAt)}</span>}
                </div>
                <div className={`truncate text-xs ${activeId === c.id ? "text-white/70" : "text-ink-mute"}`}>
                  {c.requirement ? `${c.requirement.eventType} · ` : ""}{last ? (last.kind === "QUOTE" ? "💸 Quote sent" : last.body) : "No messages yet"}
                </div>
              </div>
              {c.quotes.length > 0 && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-marigold" title="Quote awaiting payment" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
