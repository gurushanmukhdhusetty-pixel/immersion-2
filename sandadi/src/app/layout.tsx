import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { currentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { Avatar, Logo } from "@/components/ui";
import { demoLogin, logout } from "./actions";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", weight: ["500", "700", "800"] });
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "SANDADI — Celebrate with the right moves", template: "%s · SANDADI" },
  description: "Hyderabad's trusted platform to book verified choreographers for Sangeeth, weddings and every celebration.",
};
export const viewport: Viewport = { themeColor: "#170A24" };

const DEMO = [
  { phone: "9000000001", label: "Customer", who: "Priya" },
  { phone: "9000000101", label: "Choreographer", who: "Arjun" },
  { phone: "9000000999", label: "Admin", who: "Ops" },
];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const user = await currentUser();
  const unread = user
    ? await db.conversation.count({
        where: user.role === "CHOREOGRAPHER" ? { profile: { userId: user.id } } : { customerId: user.id },
      })
    : 0;
  const links = !user
    ? [{ href: "/choreographers", label: "Choreographers" }, { href: "/#how", label: "How it works" }, { href: "/join", label: "Join as choreographer" }]
    : user.role === "CHOREOGRAPHER"
      ? [{ href: "/dashboard", label: "Dashboard" }, { href: "/chat", label: "Enquiries" }, { href: `/choreographers/${user.profile?.slug ?? ""}`, label: "My profile" }]
      : user.role === "ADMIN"
        ? [{ href: "/admin", label: "Admin" }, { href: "/choreographers", label: "Choreographers" }]
        : [{ href: "/choreographers", label: "Choreographers" }, { href: "/chat", label: "Chats" }, { href: "/bookings", label: "My bookings" }];

  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen">
        {/* Demo bar */}
        <div className="bg-ink text-[12px] text-white/80">
          <div className="container-x flex flex-wrap items-center gap-x-3 gap-y-1 py-1.5">
            <span className="flex items-center gap-1.5 font-semibold text-white">
              <span className="relative flex h-2 w-2"><span className="absolute inset-0 animate-pulsering rounded-full bg-marigold" /><span className="relative h-2 w-2 rounded-full bg-marigold" /></span>
              Demo mode
            </span>
            <span className="hidden sm:inline">OTP is always <b className="text-marigold">123456</b> · payments are simulated</span>
            <span className="ml-auto flex items-center gap-1">
              <span className="hidden md:inline">View as:</span>
              {DEMO.map((d) => (
                <form key={d.phone} action={demoLogin}>
                  <input type="hidden" name="phone" value={d.phone} />
                  <button className={`rounded-full px-2.5 py-0.5 font-semibold transition hover:bg-white/15 ${user?.phone === d.phone ? "bg-white text-ink hover:bg-white" : ""}`}>
                    {d.label}
                  </button>
                </form>
              ))}
            </span>
          </div>
        </div>

        <header className="sticky top-0 z-40 border-b border-ink/[.06] bg-cream/80 backdrop-blur-xl">
          <div className="container-x flex h-16 items-center gap-6">
            <Logo />
            <nav className="hidden items-center gap-1 md:flex">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="rounded-full px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-ink/5 hover:text-ink">
                  {l.label}
                  {l.href === "/chat" && unread > 0 && <span className="ml-1.5 rounded-full bg-magenta px-1.5 py-0.5 text-[10px] font-bold text-white">{unread}</span>}
                </Link>
              ))}
            </nav>
            <div className="ml-auto flex items-center gap-2">
              {user ? (
                <details className="group relative">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full p-1 pr-3 hover:bg-ink/5">
                    <Avatar name={user.name} hue={user.hue} size={32} />
                    <span className="hidden text-sm font-semibold sm:inline">{user.name.split(" ")[0]}</span>
                  </summary>
                  <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-2xl border border-ink/10 bg-white p-1.5 shadow-xl">
                    <div className="px-3 py-2 text-xs text-ink-mute">Signed in as <b className="text-ink">{user.name}</b><br />{user.role.toLowerCase()} · {user.phone}</div>
                    {links.map((l) => <Link key={l.href} href={l.href} className="block rounded-xl px-3 py-2 text-sm hover:bg-ink/5 md:hidden">{l.label}</Link>)}
                    <form action={logout}><button className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-ink/5">Log out</button></form>
                  </div>
                </details>
              ) : (
                <>
                  <Link href="/login" className="btn-ghost btn-sm hidden sm:inline-flex">Log in</Link>
                  <Link href="/post" className="btn-primary btn-sm">Find a choreographer</Link>
                </>
              )}
            </div>
          </div>
          {/* mobile nav */}
          <nav className="container-x flex gap-1 overflow-x-auto pb-2 md:hidden">
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="shrink-0 rounded-full bg-ink/5 px-3 py-1.5 text-xs font-semibold">{l.label}</Link>
            ))}
          </nav>
        </header>

        <main>{children}</main>

        <footer className="mt-24 bg-ink text-white">
          <div className="container-x grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <Logo light size="lg" />
              <p className="mt-3 max-w-xs text-sm text-white/60">Celebrate with the right moves. Hyderabad&apos;s trusted way to book verified choreographers.</p>
              <p className="mt-6 font-display text-4xl font-extrabold text-white/10">సందడి</p>
            </div>
            <div>
              <div className="mb-3 text-xs font-bold uppercase tracking-widest text-white/40">Customers</div>
              <ul className="space-y-2 text-sm text-white/75">
                <li><Link href="/post" className="hover:text-white">Post a requirement</Link></li>
                <li><Link href="/choreographers" className="hover:text-white">Browse choreographers</Link></li>
                <li><Link href="/#trust" className="hover:text-white">How we verify</Link></li>
              </ul>
            </div>
            <div>
              <div className="mb-3 text-xs font-bold uppercase tracking-widest text-white/40">Choreographers</div>
              <ul className="space-y-2 text-sm text-white/75">
                <li><Link href="/join" className="hover:text-white">Join SANDADI</Link></li>
                <li><Link href="/#pricing" className="hover:text-white">Pay only on bookings</Link></li>
              </ul>
            </div>
            <div>
              <div className="mb-3 text-xs font-bold uppercase tracking-widest text-white/40">Policies (draft)</div>
              <ul className="space-y-2 text-sm text-white/75">
                <li>Cancellation &amp; refunds</li>
                <li>Privacy · DPDP Act</li>
                <li>Report a problem</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 py-5 text-center text-xs text-white/40">© 2026 SANDADI · Hyderabad · MVP demo — all people and bookings shown are fictional</div>
        </footer>
      </body>
    </html>
  );
}
