export const inr = (n: number) =>
  "₹" + Math.round(n).toLocaleString("en-IN");

export const fmtDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

export const fmtShort = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

export const fmtTime = (d: Date | string) =>
  new Date(d).toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });

export function daysUntil(d: Date | string) {
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join("");
}

export function maskPhone(p: string) {
  return p.slice(0, 2) + "••• •••" + p.slice(-2);
}
export function maskEmail(e: string) {
  const [u, d] = e.split("@");
  return (u?.[0] ?? "") + "•••@" + (d ?? "");
}

// Hide phone numbers, emails and handles in chat before a booking is paid (concept §4: booking stays on-platform)
export function scrubContacts(text: string): { text: string; masked: boolean } {
  let masked = false;
  const out = text
    .replace(/(\+?91[\s-]?)?[6-9](?:[\s-]?\d){9}/g, () => ((masked = true), "[number hidden until booking]"))
    .replace(/[\w.+-]+@[\w-]+\.[\w.]+/g, () => ((masked = true), "[email hidden until booking]"))
    .replace(/\b(whats\s?app|wa\.me)\b/gi, () => ((masked = true), "[off-platform contact hidden]"));
  return { text: out, masked };
}
