import Link from "next/link";
import { initials } from "@/lib/format";

export function Logo({ light = false, size = "md" }: { light?: boolean; size?: "md" | "lg" }) {
  return (
    <Link href="/" className={`font-display leading-none tracking-[-.02em] ${size === "lg" ? "text-4xl" : "text-[26px]"} ${light ? "text-white" : "text-ink"}`} aria-label="SANDADI home">
      sandadi<span className="text-accent">.</span>
    </Link>
  );
}

export function Avatar({ name, hue, size = 44, ring = false, photo }: { name: string; hue: number; size?: number; ring?: boolean; photo?: string | null }) {
  const r = ring ? "ring-4 ring-cream" : "";
  if (photo) return <img src={photo} alt={name} width={size} height={size} className={`shrink-0 rounded-full object-cover ${r}`} style={{ width: size, height: size }} />;
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full font-medium ${r}`}
      style={{ width: size, height: size, fontSize: size * 0.36, background: `hsl(${hue} 22% 90%)`, color: `hsl(${hue} 30% 28%)` }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export function Stars({ value, count }: { value: number; count?: number }) {
  if (!count) return <span className="text-xs text-ink-mute">New</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <span aria-hidden>★</span><b className="font-medium">{value.toFixed(1)}</b><span className="text-ink-mute">({count})</span>
    </span>
  );
}

export function VerifiedBadge({ small = false }: { small?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 font-medium text-leaf ${small ? "text-[11px]" : "text-xs"}`}>
      <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><circle cx="8" cy="8" r="6.5" /><path d="M5.2 8.2l1.9 1.9 3.8-3.9" strokeLinecap="round" strokeLinejoin="round" /></svg>
      Verified
    </span>
  );
}

const STATUS: Record<string, string> = {
  CONFIRMED: "text-ink border-ink/30", COMPLETED: "text-leaf border-leaf/30", CANCELLED: "text-ink-mute border-line",
  DISPUTED: "text-accent border-accent/30", PENDING: "text-marigold border-marigold/30", VERIFIED: "text-leaf border-leaf/30",
  REJECTED: "text-accent border-accent/30", OPEN: "text-ink border-ink/30", BOOKED: "text-leaf border-leaf/30",
  SENT: "text-marigold border-marigold/30", ACCEPTED: "text-leaf border-leaf/30", DECLINED: "text-ink-mute border-line",
  RESOLVED: "text-leaf border-leaf/30", CLOSED: "text-ink-mute border-line", WITHDRAWN: "text-ink-mute border-line",
};
export function Status({ s }: { s: string }) {
  return <span className={`inline-block whitespace-nowrap rounded-full border bg-white px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider ${STATUS[s] ?? "border-line"}`}>{s.toLowerCase()}</span>;
}

export function WorkTile({ title, caption, hue, kind, imageData, className = "" }: { title: string; caption: string; hue: number; kind: string; imageData?: string | null; className?: string }) {
  return (
    <figure className={`group relative overflow-hidden rounded-xl ${className}`}
      style={{ background: imageData ? undefined : `linear-gradient(165deg, hsl(${hue} 14% 86%), hsl(${hue} 16% 70%))` }}>
      {imageData ? <img src={imageData} alt={title} className="absolute inset-0 h-full w-full object-cover" /> : (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full opacity-[.18] transition duration-700 group-hover:opacity-25" aria-hidden>
          {Array.from({ length: 9 }).map((_, i) => (
            <rect key={i} x={8 + i * 10} y={100 - (25 + ((i * 37 + hue) % 55))} width="1.2" height={25 + ((i * 37 + hue) % 55)} fill="#151515" />
          ))}
        </svg>
      )}
      {kind === "VIDEO" && (
        <span className="absolute left-1/2 top-1/2 grid h-10 w-10 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/85">
          <svg viewBox="0 0 20 20" className="ml-0.5 h-4 w-4 fill-ink" aria-hidden><path d="M6 4l10 6-10 6z" /></svg>
        </span>
      )}
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/55 to-transparent p-3 text-white">
        <div className="text-sm font-medium leading-tight">{title}</div>
        <div className="truncate text-[11px] opacity-80">{caption}</div>
      </figcaption>
    </figure>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="grid place-items-center gap-1 rounded-2xl border border-dashed border-line p-10 text-center">
      <div className="font-display text-2xl">{title}</div>
      <div className="max-w-sm text-sm text-ink-mute">{children}</div>
    </div>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-8 animate-rise">
      {eyebrow && <div className="eyebrow mb-3">{eyebrow}</div>}
      <h1 className="h-display text-[40px] sm:text-6xl">{title}</h1>
      {children && <div className="mt-3 max-w-2xl text-ink-mute">{children}</div>}
    </div>
  );
}
