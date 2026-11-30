import Link from "next/link";
import { initials } from "@/lib/format";

export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="#3A2A8C" />
      <path d="M7 18.5c2.2-5 4.4 5 6.6 0s4.4 5 6.6 0 3.3-2.5 4.8-1.2" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="24" cy="10" r="2.6" fill="#F2A81D" />
    </svg>
  );
}

export function Logo({ light = false, size = "md" }: { light?: boolean; size?: "md" | "lg" }) {
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label="SANDADI home">
      <Mark size={size === "lg" ? 34 : 28} />
      <span className={`font-display ${size === "lg" ? "text-2xl" : "text-[19px]"} ${light ? "text-white" : "text-ink"}`}>sandadi</span>
    </Link>
  );
}

export function Avatar({ name, hue, size = 44, ring = false, photo }: { name: string; hue: number; size?: number; ring?: boolean; photo?: string | null }) {
  const r = ring ? "ring-4 ring-white" : "";
  if (photo) return <img src={photo} alt={name} width={size} height={size} className={`shrink-0 rounded-full object-cover ${r}`} style={{ width: size, height: size }} />;
  return (
    <span className={`inline-grid shrink-0 place-items-center rounded-full font-display ${r}`}
      style={{ width: size, height: size, fontSize: size * 0.36, background: `hsl(${hue} 55% 93%)`, color: `hsl(${hue} 45% 32%)` }} aria-hidden>
      {initials(name)}
    </span>
  );
}

export function Stars({ value, count }: { value: number; count?: number }) {
  if (!count) return <span className="text-xs font-medium text-ink-mute">New</span>;
  return (
    <span className="inline-flex items-center gap-1 text-sm">
      <svg viewBox="0 0 20 20" className="h-4 w-4 fill-gold" aria-hidden><path d="M10 1.8l2.5 5.2 5.7.8-4.1 4 1 5.7L10 14.8l-5.1 2.7 1-5.7-4.1-4 5.7-.8z" /></svg>
      <b className="font-semibold">{value.toFixed(1)}</b><span className="text-ink-mute">({count})</span>
    </span>
  );
}

export function VerifiedBadge({ small = false }: { small?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-leaf-soft font-semibold text-leaf ${small ? "px-1.5 py-0.5 text-[10px]" : "px-2 py-0.5 text-xs"}`}>
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden><path d="M3.5 8.4l2.9 2.9 6.1-6.3" strokeLinecap="round" strokeLinejoin="round" /></svg>
      Verified
    </span>
  );
}

const STATUS: Record<string, [string, string]> = {
  CONFIRMED: ["bg-brand-soft text-brand", "Confirmed"], COMPLETED: ["bg-leaf-soft text-leaf", "Completed"], CANCELLED: ["bg-cream-deep text-ink-mute", "Cancelled"],
  DISPUTED: ["bg-flame-soft text-flame", "Disputed"], PENDING: ["bg-gold-soft text-gold-ink", "Pending"], VERIFIED: ["bg-leaf-soft text-leaf", "Verified"],
  REJECTED: ["bg-flame-soft text-flame", "Rejected"], OPEN: ["bg-brand-soft text-brand", "Open"], BOOKED: ["bg-leaf-soft text-leaf", "Booked"],
  SENT: ["bg-gold-soft text-gold-ink", "Awaiting payment"], ACCEPTED: ["bg-leaf-soft text-leaf", "Accepted"], DECLINED: ["bg-cream-deep text-ink-mute", "Declined"],
  RESOLVED: ["bg-leaf-soft text-leaf", "Resolved"], CLOSED: ["bg-cream-deep text-ink-mute", "Closed"], WITHDRAWN: ["bg-cream-deep text-ink-mute", "Withdrawn"],
};
export function Status({ s }: { s: string }) {
  const [cls, label] = STATUS[s] ?? ["bg-cream-deep text-ink-soft", s];
  return <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>{label}</span>;
}

export function WorkTile({ title, caption, hue, kind, imageData, className = "" }: { title: string; caption: string; hue: number; kind: string; imageData?: string | null; className?: string }) {
  return (
    <figure className={`group relative overflow-hidden rounded-xl ${className}`}
      style={{ background: imageData ? undefined : `linear-gradient(150deg, hsl(${hue} 60% 90%), hsl(${(hue + 25) % 360} 45% 74%))` }}>
      {imageData ? <img src={imageData} alt={title} className="absolute inset-0 h-full w-full object-cover" /> : (
        <svg viewBox="0 0 120 80" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full opacity-40 transition duration-500 group-hover:scale-105" aria-hidden>
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M-10 ${50 + i * 9} C 20 ${30 + i * 9}, 40 ${70 + i * 9}, 70 ${48 + i * 9} S 110 ${34 + i * 9}, 130 ${46 + i * 9}`} fill="none" stroke="white" strokeWidth={2 - i * 0.5} />
          ))}
        </svg>
      )}
      {kind === "VIDEO" && (
        <span className="absolute left-1/2 top-1/2 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-soft">
          <svg viewBox="0 0 20 20" className="ml-0.5 h-4 w-4 fill-brand" aria-hidden><path d="M6 4l10 6-10 6z" /></svg>
        </span>
      )}
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent p-3 text-white">
        <div className="truncate text-sm font-semibold leading-tight">{title}</div>
        <div className="truncate text-[11px] opacity-85">{caption}</div>
      </figcaption>
    </figure>
  );
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="grid place-items-center gap-1 rounded-2xl border border-dashed border-line bg-white/60 p-10 text-center">
      <Mark size={32} />
      <div className="mt-2 font-display text-lg">{title}</div>
      <div className="max-w-sm text-sm text-ink-mute">{children}</div>
    </div>
  );
}

export function PageHead({ eyebrow, title, children }: { eyebrow?: string; title: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="mb-8 animate-rise">
      {eyebrow && <div className="eyebrow mb-2">{eyebrow}</div>}
      <h1 className="h-display text-3xl sm:text-4xl">{title}</h1>
      {children && <div className="mt-2 max-w-2xl text-ink-mute">{children}</div>}
    </div>
  );
}
