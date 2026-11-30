"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";

export function Submit({ children, pending, className = "btn-primary" }: { children: React.ReactNode; pending?: string; className?: string }) {
  const { pending: p } = useFormStatus();
  return (
    <button type="submit" className={className} disabled={p}>
      {p ? (
        <>
          <span className="flex items-center gap-1" aria-hidden>
            {[0, 1, 2].map((i) => <span key={i} className="h-1 w-1 animate-beat rounded-full bg-current" style={{ animationDelay: `${i * 0.15}s` }} />)}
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
      <Submit className="btn-primary h-12 w-12 shrink-0 !p-0" pending="">
        <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-label="Send"><path d="M2.5 9.2l14-6.7c.6-.3 1.2.3.9.9l-6.7 14c-.3.6-1.2.5-1.3-.2l-1-5.4-5.4-1c-.7-.1-.8-1-.2-1.3z"/></svg>
      </Submit>
    </form>
  );
}

export function TabBar({ tabs }: { tabs: { href: string; label: string; icon: string }[] }) {
  const path = usePathname();
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden" aria-label="Primary">
      <div className="mx-auto flex max-w-md">
        {tabs.map((t) => (
          <Link key={t.href} href={t.href} aria-current={active(t.href) ? "page" : undefined}
            className={`relative flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition ${active(t.href) ? "text-brand" : "text-ink-mute"}`}>
            {active(t.href) && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-brand" />}
            <svg viewBox="0 0 24 24" className="h-[22px] w-[22px]" fill="none" stroke="currentColor" strokeWidth={active(t.href) ? 2 : 1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={t.icon} /></svg>
            {t.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}

export function NavLinks({ tabs }: { tabs: { href: string; label: string }[] }) {
  const path = usePathname();
  return (
    <>
      {tabs.map((t) => (
        <Link key={t.href} href={t.href} className={`text-sm font-medium transition hover:text-brand ${path.startsWith(t.href) ? "text-brand" : "text-ink-soft"}`}>{t.label}</Link>
      ))}
    </>
  );
}

/** Closes any open <details data-menu> when clicking outside it or pressing Escape. */
export function MenuCloser() {
  const path = usePathname();
  useEffect(() => {
    document.querySelectorAll<HTMLDetailsElement>("details[data-menu][open]").forEach((d) => (d.open = false));
  }, [path]);
  useEffect(() => {
    const close = (except?: EventTarget | null) =>
      document.querySelectorAll<HTMLDetailsElement>("details[data-menu][open]").forEach((d) => { if (!except || !d.contains(except as Node)) d.open = false; });
    const onDown = (e: PointerEvent) => close(e.target);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, []);
  return null;
}
