import { acceptNotice } from "@/app/actions";
import { Submit } from "./client";
import { Mark } from "./ui";

export function NoticeGate({ next }: { next: string }) {
  return (
    <div className="flex min-h-[100dvh] items-center justify-center bg-cream px-4 py-[max(1.5rem,env(safe-area-inset-top))]">
      <main className="card w-full max-w-md animate-rise p-6 shadow-lift sm:p-8">
        <div className="flex items-center gap-2">
          <Mark size={32} />
          <span className="font-display text-xl">sandadi</span>
          <span className="ml-auto rounded-md bg-gold-soft px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-gold-ink">Notice</span>
        </div>
        <h1 className="h-display mt-6 text-2xl sm:text-3xl">Demo preview</h1>
        <ul className="mt-4 space-y-3 text-[15px] leading-relaxed text-ink-soft">
          <li className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />This is a demo for a select audience and potential partners only.</li>
          <li className="flex gap-3"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />All data is AI-generated.</li>
        </ul>
        <p className="mt-5 rounded-xl border border-line bg-cream p-4 text-[15px] font-bold leading-relaxed text-ink">
          All rights and copyrights reserved by Bhuvan Chandar. Copying or malicious reproduction of this platform/idea shall result in legal action.
        </p>
        <form action={acceptNotice} className="mt-6">
          <input type="hidden" name="next" value={next} />
          <Submit className="btn-primary w-full !min-h-[52px] text-[15px]" pending="Opening demo…">Proceed to demo</Submit>
        </form>
        <p className="mt-4 text-center text-xs text-ink-mute">© 2026 Bhuvan Chandar · SANDADI</p>
      </main>
    </div>
  );
}
