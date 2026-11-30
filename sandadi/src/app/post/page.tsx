import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { COMING_EVENT_TYPES, EVENT_TYPES, LOCALITIES, STYLES } from "@/lib/config";
import { PageHead } from "@/components/ui";
import { Submit } from "@/components/client";
import { postRequirement } from "../actions";

export const metadata = { title: "Post a requirement" };

export default async function Post({ searchParams }: { searchParams: Record<string, string | undefined> }) {
  const user = await currentUser();
  if (!user) {
    const qs = new URLSearchParams(Object.entries(searchParams).filter(([, v]) => v) as [string, string][]).toString();
    redirect(`/login?next=${encodeURIComponent("/post" + (qs ? "?" + qs : ""))}`);
  }
  const minDate = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
  const defDate = searchParams.eventDate || new Date(Date.now() + 40 * 86_400_000).toISOString().slice(0, 10);

  return (
    <div className="container-x max-w-3xl py-12">
      <PageHead eyebrow="Free · takes 60 seconds" title={<>Tell us about your <span className="text-rhythm">celebration</span></>}>
        We&apos;ll match you with 3–5 verified choreographers who fit your style, area and budget.
      </PageHead>

      <form action={postRequirement} className="space-y-6">
        <section className="card space-y-5 p-6 sm:p-8">
          <div>
            <span className="label">Event type</span>
            <div className="flex flex-wrap gap-2">
              {EVENT_TYPES.map((e) => (
                <label key={e} className="pill relative"><input type="radio" name="eventType" value={e} defaultChecked={e === (searchParams.eventType ?? "Sangeeth")} /><span>{e}</span></label>
              ))}
              {COMING_EVENT_TYPES.map((e) => (
                <span key={e.name} title={`Coming in phase ${e.phase}`} className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-dashed border-ink/15 px-3.5 py-2 text-sm text-ink-mute/70">
                  {e.name} <span className="rounded-full bg-ink/5 px-1.5 text-[10px] font-bold">SOON</span>
                </span>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <label><span className="label">Event date</span><input type="date" name="eventDate" min={minDate} defaultValue={defDate} required className="input" /></label>
            <label><span className="label">Locality</span>
              <select name="locality" className="input" defaultValue={searchParams.locality ?? user.locality ?? "Jubilee Hills"}>{LOCALITIES.map((l) => <option key={l}>{l}</option>)}</select>
            </label>
            <label><span className="label">No. of dancers</span><input type="number" name="dancers" min={1} max={200} defaultValue={10} required className="input" /></label>
          </div>
        </section>

        <section className="card space-y-5 p-6 sm:p-8">
          <div>
            <span className="label">Preferred styles</span>
            <div className="flex flex-wrap gap-2">
              {STYLES.map((s, i) => (
                <label key={s} className="pill relative"><input type="checkbox" name="styles" value={s} defaultChecked={i < 2} /><span>{s}</span></label>
              ))}
            </div>
          </div>
          <div>
            <span className="label">Budget for choreography</span>
            <div className="grid grid-cols-2 gap-3">
              <label className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-mute">₹</span><input type="number" name="budgetMin" min={0} step={1000} defaultValue={25000} className="input pl-8" aria-label="Minimum budget" /></label>
              <label className="relative"><span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-mute">₹</span><input type="number" name="budgetMax" min={0} step={1000} defaultValue={60000} className="input pl-8" aria-label="Maximum budget" /></label>
            </div>
          </div>
          <label className="block"><span className="label">Anything else?</span>
            <textarea name="notes" rows={3} className="input" placeholder="e.g. 14 family members aged 9–65, want a big finale plus a couple dance for the bride and groom." />
          </label>
          <label className="block">
            <span className="label">Reference image (optional)</span>
            <input type="file" name="reference" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white" />
            <span className="mt-1 block text-xs text-ink-mute">A screenshot of a performance or vibe you like. Max 1.5 MB.</span>
          </label>
        </section>

        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
          <p className="text-xs text-ink-mute">Posting as <b>{user.name}</b> · Free for customers, always.</p>
          <Submit pending="Finding your matches…" className="btn-primary px-8 py-3.5 text-base">Show my matches →</Submit>
        </div>
      </form>
    </div>
  );
}
