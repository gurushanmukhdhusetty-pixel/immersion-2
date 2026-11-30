import { currentUser } from "@/lib/auth";
import { demoLogin } from "../actions";

export const metadata = { title: "Demo views" };

const VIEWS = [
  { phone: "9000000001", role: "Customer", name: "Priya Reddy", text: "Planning her sister's Sangeeth. A quote is waiting in Chats, and an engagement booking is ready for review." },
  { phone: "9000000101", role: "Choreographer", name: "Arjun Rao", text: "Dashboard, enquiries and payouts. Rahul's enquiry is waiting for a quote." },
  { phone: "9000000999", role: "Admin", name: "SANDADI Ops", text: "Verify new choreographers, resolve disputes and see platform metrics." },
];

export default async function Demo({ searchParams }: { searchParams: { next?: string } }) {
  const user = await currentUser();
  return (
    <div className="container-x max-w-2xl py-12 sm:py-20">
      <div className="eyebrow">Demo</div>
      <h1 className="h-display mt-3 text-4xl sm:text-5xl">Choose a view</h1>
      <p className="mt-3 text-ink-mute">No sign-up needed. You&apos;re signed in automatically; switch roles anytime.</p>
      <div className="mt-8 grid gap-3">
        {VIEWS.map((v) => (
          <form key={v.phone} action={demoLogin}>
            <input type="hidden" name="phone" value={v.phone} />
            {searchParams.next && <input type="hidden" name="next" value={searchParams.next} />}
            <button className="card group flex w-full items-center gap-4 p-5 text-left transition hover:border-brand/40 hover:shadow-lift">
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-display text-lg">{v.role}</span>
                  {user?.phone === v.phone && <span className="rounded-full bg-brand-soft px-2 py-0.5 text-[11px] font-semibold text-brand">Current</span>}
                </div>
                <div className="mt-0.5 text-sm text-ink-mute">{v.name} · {v.text}</div>
              </div>
              <span className="text-xl text-ink-mute transition group-hover:translate-x-1 group-hover:text-ink">→</span>
            </button>
          </form>
        ))}
      </div>
    </div>
  );
}
