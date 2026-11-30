import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";
import { currentUser } from "@/lib/auth";
import { Avatar, Logo } from "@/components/ui";
import { NavLinks, TabBar } from "@/components/client";
import { NoticeGate } from "@/components/notice";
import { cookies, headers } from "next/headers";
import { demoLogin } from "./actions";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display" });
const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: { default: "SANDADI — Celebrate with the right moves", template: "%s · SANDADI" },
  description: "Hyderabad's trusted platform to book verified choreographers. Demo preview.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#FAF9F6", width: "device-width", initialScale: 1, viewportFit: "cover" };

const ROLES = [
  { phone: "9000000001", label: "Customer" },
  { phone: "9000000101", label: "Choreographer" },
  { phone: "9000000999", label: "Admin" },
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
        {/* demo role bar */}
        <div className="border-b border-line bg-white text-xs">
          <div className="container-x flex h-9 items-center gap-3">
            <span className="flex items-center gap-1.5 font-medium"><span className="h-1.5 w-1.5 rounded-full bg-accent" />Demo</span>
            <span className="hidden text-ink-mute sm:inline">Sample data · payments simulated</span>
            <div className="no-scrollbar ml-auto flex items-center gap-0.5 overflow-x-auto">
              {ROLES.map((r) => (
                <form key={r.phone} action={demoLogin}>
                  <input type="hidden" name="phone" value={r.phone} />
                  <button className={`rounded-full px-2.5 py-1 transition ${user?.phone === r.phone ? "bg-ink text-white" : "text-ink-mute hover:text-ink"}`}>{r.label}</button>
                </form>
              ))}
            </div>
          </div>
        </div>

        <header className="sticky top-0 z-40 border-b border-line bg-cream/90 backdrop-blur-md">
          <div className="container-x flex h-14 items-center gap-8 sm:h-16">
            <Logo />
            <nav className="hidden items-center gap-6 md:flex">
              <NavLinks tabs={tabs.filter((t) => t.href !== "/").map(({ href, label }) => ({ href, label }))} />
            </nav>
            <div className="ml-auto flex items-center gap-3">
              {role === "CUSTOMER" && <Link href="/post" className="btn-primary btn-sm hidden sm:inline-flex">Find a choreographer</Link>}
              {user && (
                <Link href="/demo" className="flex items-center gap-2" title="Switch demo view">
                  <Avatar name={user.name} hue={user.hue} photo={user.photo} size={30} />
                  <span className="hidden text-sm lg:inline">{user.name.split(" ")[0]}</span>
                </Link>
              )}
            </div>
          </div>
        </header>

        <main className="pb-24 md:pb-0">{children}</main>

        <footer className="mb-[calc(64px+env(safe-area-inset-bottom))] border-t border-line md:mb-0">
          <div className="container-x grid gap-8 py-12 md:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <Logo size="lg" />
              <p className="mt-3 max-w-xs text-sm text-ink-mute">Celebrate with the right moves. Book verified choreographers in Hyderabad.</p>
            </div>
            <ul className="space-y-2 text-sm text-ink-soft">
              <li><Link href="/post" className="hover:text-ink">Post a requirement</Link></li>
              <li><Link href="/choreographers" className="hover:text-ink">Browse choreographers</Link></li>
              <li><Link href="/join" className="hover:text-ink">Join as a choreographer</Link></li>
            </ul>
            <div className="text-xs leading-relaxed text-ink-mute">
              Demo for a select audience and potential partners only. All data is AI-generated.
              <p className="mt-2 font-medium text-ink">All rights and copyrights reserved by Bhuvan Chandar. Copying or malicious reproduction of this platform/idea shall result in legal action.</p>
            </div>
          </div>
          <div className="container-x border-t border-line py-5 text-xs text-ink-mute">© 2026 Bhuvan Chandar · SANDADI · Hyderabad</div>
        </footer>

        <TabBar tabs={tabs} />
      </body>
    </html>
  );
}
