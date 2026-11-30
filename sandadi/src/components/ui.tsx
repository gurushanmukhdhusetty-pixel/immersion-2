import Link from "next/link";
import { initials } from "@/lib/format";

export function Logo({ light = false, size = "md" }: { light?: boolean; size?: "md" | "lg" }) {
  const h = size === "lg" ? "h-7" : "h-5";
  return (
    <Link href="/" className="group inline-flex items-end gap-2" aria-label="SANDADI home">
      <span className={`flex ${h} items-end gap-[3px]`} aria-hidden>
        {[0.55, 1, 0.75, 0.9].map((s, i) => (
          <span
            key={i}
            className="w-[4px] origin-bottom rounded-full bg-rhythm animate-beat"
            style={{ height: `${s * 100}%`, animationDelay: `${i * 0.18}s`, backgroundSize: "400% 100%", backgroundPosition: `${i * 33}% 0` }}
          />
        ))}
      </span>
      <span className={`font-display ${size === "lg" ? "text-3xl" : "text-xl"} font-extrabold lowercase tracking-[-.04em] ${light ? "text-white" : "text-ink"}`}>
        sandadi
      </span>
    </Link>
  );
}

export function Avatar({ name, hue, size = 44, ring = false, photo }: { name: string; hue: number; size?: number; ring?: boolean; photo?: string | null }) {
  if (photo) return <img src={photo} alt={name} width={size} height={size} className={`shrink-0 rounded-full object-cover ${ring ? "ring-4 ring-white" : ""}`} style={{ width: size, height: size }} />;
  return (
    <span
      className={`inline-grid shrink-0 place-items-center rounded-full font-display font-extrabold text-white ${ring ? "ring-4 ring-white" : ""}`}
      style={{
        width: size, height: size, fontSize: size * 0.36,
        background: `linear-gradient(135deg, hsl(${hue} 85% 55%), hsl(${(hue + 40) % 360} 90% 58%))`,
      }}
      aria-hidden
    >
      {initials(name)}
    </span>
  );
}

export function Stars({ value, count }: { value: number; count?: number }) {
  if (!count) return <span className="text-xs font-semibold text-ink-mute">New on SANDADI</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm font-semibold">
      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-marigold" aria-hidden><path d="M10 1.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.5 7.7l5.9-.9z" /></svg>
      {value.toFixed(1)} <span className="font-normal text-ink-mute">({count})</span>
    </span>
  );
}

export function VerifiedBadge({ small = false }: { small?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-leaf-soft font-bold text-leaf ${small ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-xs"}`}>
      <svg viewBox="0 0 20 20" className={small ? "h-3 w-3" : "h-3.5 w-3.5"} fill="currentColor" aria-hidden><path d="M10 1l2.4 1.8 3 .1.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3 .1L10 19l-2.4-1.8-3-.1-.9-2.9L1.3 12.4l1-2.8-1-2.8 2.4-1.8.9-2.9 3-.1z"/><path d="M6.5 10.2l2.3 2.3 4.7-4.8" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
      Verified
    </span>
  );
}

const STATUS: Record<string, string> = {
  CONFIRMED: "bg-violet-soft text-violet", COMPLETED: "bg-leaf-soft text-leaf", CANCELLED: "bg-ink/5 text-ink-mute",
  DISPUTED: "bg-flame-soft text-flame", PENDING: "bg-marigold-soft text-[#9a6400]", VERIFIED: "bg-leaf-soft text-leaf",
  REJECTED: "bg-flame-soft text-flame", OPEN: "bg-magenta-soft text-magenta", BOOKED: "bg-leaf-soft text-leaf",
  SENT: "bg-marigold-soft text-[#9a6400]", ACCEPTED: "bg-leaf-soft text-leaf", DECLINED: "bg-ink/5 text-ink-mute",
  RESOLVED: "bg-leaf-soft text-leaf", CLOSED: "bg-ink/5 text-ink-mute", WITHDRAWN: "bg-ink/5 text-ink-mute",
};
export function Status({ s }: { s: string }) {
  return <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${STATUS[s] ?? "bg-ink/5"}`}>{s.toLowerCase()}</span>;
}

export function WorkTile({ title, caption, hue, kind, imageData, className = "" }: { title: string; caption: string; hue: number; kind: string; imageData?: string | null; className?: string }) {
  return (
    <figure className={`group relative overflow-hidden rounded-2xl ${className}`}
      style={{ background: imageData ? undefined : `radial-gradient(120% 90% at 20% 10%, hsl(${(hue + 30) % 360} 95% 62%) 0%, transparent 55%), radial-gradient(100% 100% at 90% 90%, hsl(${hue} 85% 45%) 0%, transparent 60%), hsl(${(hue + 300) % 360} 60% 18%)` }}>
      {imageData ? <img src={imageData} alt={title} className="absolute inset-0 h-full w-full object-cover" /> : (
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full opacity-30 mix-blend-overlay transition duration-700 group-hover:scale-110" aria-hidden>
          {Array.from({ length: 12 }).map((_, i) => (
            <rect key={i} x={6 + i * 7.6} y={100 - (20 + ((i * 37 + hue) % 60))} width="4" height={20 + ((i * 37 + hue) % 60)} rx="2" fill="white" />
          ))}
        </svg>
      )}
      {kind === "VIDEO" && (
        <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/25 backdrop-blur transition group-hover:scale-110">
          <svg viewBox="0 0 20 20" className="ml-0.5 h-5 w-5 fill-white" aria-hidden><path d="M6 4l10 6-10 6z" /></svg>
        </span>
      )}
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-white">
        <div className="text-sm font-bold leading-tight">{title}</div>
        <div className="text-[11px] opacity-80">{caption}</div>
      </figcaption>
      <span className="absolute right-2 top-2 rounded-full bg-black/35 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">{kind === "VIDEO" ? "Reel" : "Photo"}</span>
    </figure>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="card grid place-items-center gap-2 p-10 text-center">
      <div className="flex h-8 items-end gap-1" aria-hidden>
        {[0.4, 0.8, 0.6, 1, 0.5].map((s, i) => <span key={i} className="w-1.5 origin-bottom animate-beat rounded-full bg-ink/15" style={{ height: `${s * 100}%`, animationDelay: `${i * 0.15}s` }} />)}
      </div>
      <div className="font-display text-lg font-bold">{title}</div>
      <div className="max-w-sm text-sm text-ink-mute">{children}</div>
    </div>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-8 animate-rise">
      {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
      <h1 className="h-display text-4xl sm:text-5xl">{title}</h1>
      {children && <div className="mt-3 max-w-2xl text-ink-mute">{children}</div>}
    </div>
  );
}
