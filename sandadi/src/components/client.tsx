"use client";

import { useEffect, useRef } from "react";
import { useFormStatus } from "react-dom";
import { useRouter } from "next/navigation";

export function Submit({ children, pending, className = "btn-primary" }: { children: React.ReactNode; pending?: string; className?: string }) {
  const { pending: p } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={p}>
      {p ? (
        <>
          <span className="flex h-3.5 items-end gap-[2px]" aria-hidden>
            {[0, 1, 2].map((i) => <span key={i} className="w-[3px] origin-bottom animate-beat rounded-full bg-current" style={{ height: "100%", animationDelay: `${i * 0.15}s` }} />)}
          </span>
          {pending ?? "Working…"}
        </>
      ) : children}
    </button>
  );
}

/** Polls the server for new chat messages (simple, no websocket infra needed for the MVP). */
export function AutoRefresh({ every = 4000 }: { every?: number }) {
  const router = useRouter();
  useEffect(() => {
    const t = setInterval(() => router.refresh(), every);
    return () => clearInterval(t);
  }, [router, every]);
  return null;
}

export function ScrollToEnd({ dep }: { dep: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollIntoView({ block: "end" }); }, [dep]);
  return <div ref={ref} />;
}

export function Composer({ action, conversationId }: { action: (fd: FormData) => Promise<void>; conversationId: string }) {
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form
      ref={ref}
      action={async (fd) => { ref.current?.reset(); await action(fd); }}
      className="flex items-end gap-2"
    >
      <input type="hidden" name="conversationId" value={conversationId} />
      <textarea
        name="body" rows={1} required placeholder="Type a message…"
        className="input max-h-40 min-h-[48px] flex-1 resize-none"
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); ref.current?.requestSubmit(); } }}
      />
      <Submit className="btn-primary h-12 w-12 !p-0" pending="">
        <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-label="Send"><path d="M2.5 9.2l14-6.7c.6-.3 1.2.3.9.9l-6.7 14c-.3.6-1.2.5-1.3-.2l-1-5.4-5.4-1c-.7-.1-.8-1-.2-1.3z"/></svg>
      </Submit>
    </form>
  );
}

export function Confetti() {
  const colors = ["#6D28F0", "#E5177B", "#FF5E2B", "#FFB21A", "#0F9D6B"];
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      <style>{`@keyframes fall{0%{transform:translate3d(0,-10vh,0) rotate(0)}100%{transform:translate3d(var(--dx),110vh,0) rotate(720deg)}}`}</style>
      {Array.from({ length: 70 }).map((_, i) => (
        <span key={i} className="absolute top-0 block h-3 w-1.5 rounded-sm"
          style={{ left: `${(i * 137) % 100}%`, background: colors[i % 5], animation: `fall ${2.2 + (i % 7) * 0.25}s cubic-bezier(.3,.6,.4,1) ${(i % 10) * 0.08}s forwards`, ["--dx" as string]: `${((i * 53) % 120) - 60}px` }} />
      ))}
    </div>
  );
}
