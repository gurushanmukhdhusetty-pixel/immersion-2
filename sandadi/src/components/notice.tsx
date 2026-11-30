import { acceptNotice } from "@/app/actions";
import { Submit } from "./client";

export function NoticeGate({ next }: { next: string }) {
  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))]">
      <div className="font-display text-[28px] leading-none">sandadi<span className="text-accent">.</span></div>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
        <div className="animate-rise">
          <div className="eyebrow">Notice</div>
          <h1 className="h-display mt-4 text-5xl sm:text-6xl">Demo preview</h1>
          <div className="mt-8 space-y-5 border-t border-line pt-8 text-[16px] leading-relaxed">
            <p className="text-ink-soft">This is a demo for a select audience and potential partners only.</p>
            <p className="text-ink-soft">All data is AI-generated.</p>
            <p className="font-medium text-ink">
              All rights and copyrights reserved by Bhuvan Chandar. Copying or malicious reproduction of this platform/idea shall result in legal action.
            </p>
          </div>
          <form action={acceptNotice} className="mt-10">
            <input type="hidden" name="next" value={next} />
            <Submit className="btn-primary w-full !min-h-[52px] text-[15px]" pending="Opening demo…">Proceed to demo →</Submit>
          </form>
        </div>
      </main>
      <p className="text-center text-xs text-ink-mute">© 2026 Bhuvan Chandar · SANDADI</p>
    </div>
  );
}
