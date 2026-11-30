import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { DM_Sans, Sora } from "next/font/google";
import "./globals.css";
import { currentUser } from "@/lib/auth";
import { Avatar, Logo } from "@/components/ui";
import { MenuCloser, NavLinks, TabBar } from "@/components/client";
import { NoticeGate } from "@/components/notice";
import { cookies, headers } from "next/headers";
import { demoLogin } from "./actions";

const display = Sora({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "SANDADI — Celebrate with the right moves", template: "%s · SANDADI" },
  description: "Hyderabad's trusted platform to book verified choreographers. Demo preview.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#F7F6FB", width: "device-width", initialScale: 1, viewportFit: "cover" };

const ROLES = [
  { phone: "9000000001", label: "Customer", who: "Priya · planning a Sangeeth" },
  { phone: "9000000101", label: "Choreographer", who: "Arjun · enquiries & payouts" },
  { phone: "9000000999", label: "Admin", who: "Ops · verification & disputes" },
];

type Tab = { href: string; label: string; icon: string };
const I = {
  home: "M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5v-6h-6v6H4a1 1 0 01-1-1z",
  search: "M11 4a7 7 0 105.3 11.6L20 19.3M11 4a7 7 0 010 14",
  chat: "M4 5h16v11H8l-4 4z",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  grid: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  user: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  plus: "M12 5v14M5 12h14",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  if (!cookies().get("sandadi_notice")) {
    return (
      <html lang="en" className={`${display.variable} ${sans.variable}`}>
        <body><NoticeGate next={headers().get("x-path") ?? "/"} /></body>
      </html>
    );
  }
  const user = await currentUser();
  const role = user?.role ?? "CUSTOMER";
  const tabs: Tab[] =
    role === "CHOREOGRAPHER"
      ? [{ href: "/dashboard", label: "Dashboard", icon: I.grid }, { href: "/chat", label: "Enquiries", icon: I.chat }, { href: `/choreographers/${user?.profile?.slug ?? ""}`, label: "Profile", icon: I.user }]
      : role === "ADMIN"
        ? [{ href: "/admin", label: "Admin", icon: I.grid }, { href: "/choreographers", label: "Explore", icon: I.search }, { href: "/", label: "Home", icon: I.home }]
        : [{ href: "/", label: "Home", icon: I.home }, { href: "/choreographers", label: "Explore", icon: I.search }, { href: "/post", label: "Post", icon: I.plus }, { href: "/chat", label: "Chats", icon: I.chat }, { href: "/bookings", label: "Bookings", icon: I.cal }];

  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen">
        <header className="sticky top-0 z-40 border-b border-line bg-white/90 backdrop-blur-md">
          <div className="container-x flex h-14 items-center gap-6 sm:h-16">
            <div className="flex items-center gap-2">
              <Logo />
              <span className="rounded-md bg-gold-soft px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold-ink">Demo</span>
            </div>
            <nav className="hidden items-center gap-6 md:flex">
              <NavLinks tabs={tabs.filter((t) => t.href !== "/").map(({ href, label }) => ({ href, label }))} />
            </nav>
            <div className="ml-auto flex items-center gap-2">
              {role === "CUSTOMER" && <Link href="/post" className="btn-primary btn-sm hidden sm:inline-flex">Get matched</Link>}
              {user && (
                <details data-menu className="relative">
                  <summary className="flex cursor-pointer list-none items-center gap-2 rounded-xl border border-line bg-white py-1 pl-1 pr-2.5 text-sm hover:border-brand/40">
                    <Avatar name={user.name} hue={user.hue} photo={user.photo} size={28} />
                    <span className="hidden flex-col leading-tight sm:flex"><span className="text-[10px] text-ink-mute">Viewing as</span><span className="font-semibold">{ROLES.find((r) => r.phone === user.phone)?.label ?? user.name.split(" ")[0]}</span></span>
                    <svg viewBox="0 0 20 20" className="h-4 w-4 text-ink-mute" fill="currentColor" aria-hidden><path d="M5.5 7.5l4.5 4.5 4.5-4.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>
                  </summary>
                  <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-line bg-white p-1.5 shadow-lift">
                    <div className="px-3 pb-1 pt-2 text-xs font-semibold text-ink-mute">Switch demo view</div>
                    {ROLES.map((r) => (
                      <form key={r.phone} action={demoLogin}>
                        <input type="hidden" name="phone" value={r.phone} />
                        <button className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left hover:bg-cream ${user.phone === r.phone ? "bg-brand-soft" : ""}`}>
                          <span><span className="block text-sm font-semibold">{r.label}</span><span className="block text-xs text-ink-mute">{r.who}</span></span>
                          {user.phone === r.phone && <span className="text-brand" aria-label="current">✓</span>}
                        </button>
                      </form>
                    ))}
                  </div>
                </details>
              )}
            </div>
          </div>
        </header>

        <main className="pb-24 md:pb-0">{children}</main>

        <footer className="mb-[calc(60px+env(safe-area-inset-bottom))] border-t border-line bg-white md:mb-0">
          <div className="container-x grid gap-8 py-10 md:grid-cols-[1.3fr_1fr_1.4fr]">
            <div>
              <Logo />
              <p className="mt-3 max-w-xs text-sm text-ink-mute">Celebrate with the right moves. Book verified choreographers in Hyderabad.</p>
            </div>
            <ul className="space-y-2 text-sm text-ink-soft">
              <li><Link href="/post" className="hover:text-brand">Post a requirement</Link></li>
              <li><Link href="/choreographers" className="hover:text-brand">Browse choreographers</Link></li>
              <li><Link href="/join" className="hover:text-brand">Join as a choreographer</Link></li>
            </ul>
            <div className="rounded-xl bg-cream p-4 text-xs leading-relaxed text-ink-mute">
              Demo for a select audience and potential partners only. All data is AI-generated.
              <p className="mt-2 font-bold text-ink">All rights and copyrights reserved by Bhuvan Chandar. Copying or malicious reproduction of this platform/idea shall result in legal action.</p>
            </div>
          </div>
          <div className="container-x border-t border-line py-4 text-xs text-ink-mute">© 2026 Bhuvan Chandar · SANDADI · Hyderabad</div>
        </footer>

        <TabBar tabs={tabs} />
        <MenuCloser />
      </body>
    </html>
  );
}
