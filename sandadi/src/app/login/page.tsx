import Link from "next/link";
import { db } from "@/lib/db";
import { LOCALITIES } from "@/lib/config";
import { Logo } from "@/components/ui";
import { Submit } from "@/components/client";
import { demoLogin, requestOtp, verifyOtp } from "../actions";

export const metadata = { title: "Log in" };

const ERR: Record<string, string> = {
  phone: "Enter a valid 10-digit Indian mobile number.",
  otp: "That code didn't match. In demo mode the code is 123456.",
  name: "Tell us your name to create your account.",
};

export default async function Login({ searchParams }: { searchParams: { step?: string; phone?: string; next?: string; err?: string; reset?: string } }) {
  const next = searchParams.next ?? "/";
  const phone = searchParams.phone ?? "";
  const otpStep = searchParams.step === "otp" && phone;
  const existing = otpStep ? await db.user.findUnique({ where: { phone } }) : null;

  return (
    <div className="container-x grid min-h-[75vh] items-center gap-10 py-12 lg:grid-cols-2">
      <div className="hidden lg:block">
        <div className="relative overflow-hidden rounded-[40px] bg-rhythm p-10 text-white">
          <div className="noise absolute inset-0" />
          <div className="relative">
            <Logo light size="lg" />
            <p className="h-display mt-24 text-5xl">One login.<br />Every celebration.</p>
            <p className="mt-4 max-w-sm text-white/80">Log in with your phone number. No passwords. Your number stays private until you choose to book.</p>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-md">
        {searchParams.reset && <div className="mb-4 rounded-2xl bg-leaf-soft px-4 py-3 text-sm font-semibold text-leaf">Demo data reset. Pick an account below.</div>}
        <div className="card p-7 sm:p-8">
          <div className="eyebrow">{otpStep ? "Step 2 of 2" : "Welcome"}</div>
          <h1 className="h-display mt-2 text-4xl">{otpStep ? "Enter the code" : "Log in or sign up"}</h1>
          {searchParams.err && <p className="mt-4 rounded-xl bg-flame-soft px-3 py-2 text-sm font-medium text-flame">{ERR[searchParams.err]}</p>}

          {!otpStep ? (
            <form action={requestOtp} className="mt-6 space-y-4">
              <input type="hidden" name="next" value={next} />
              <label className="block">
                <span className="label">Mobile number</span>
                <div className="flex gap-2">
                  <span className="input w-auto shrink-0 bg-ink/[.03] font-semibold">+91</span>
                  <input name="phone" inputMode="numeric" autoFocus required placeholder="98765 43210" className="input" defaultValue={phone} />
                </div>
              </label>
              <Submit pending="Sending code…" className="btn-primary w-full py-3.5">Send OTP</Submit>
            </form>
          ) : (
            <form action={verifyOtp} className="mt-6 space-y-4">
              <input type="hidden" name="next" value={next} />
              <input type="hidden" name="phone" value={phone} />
              <p className="text-sm text-ink-mute">Sent to <b className="text-ink">+91 {phone}</b> · <Link className="font-semibold text-magenta" href={`/login?next=${encodeURIComponent(next)}`}>change</Link></p>
              <div className="rounded-2xl border border-dashed border-marigold bg-marigold-soft px-4 py-3 text-sm">
                <b>Demo SMS:</b> Your SANDADI code is <b className="font-mono text-base tracking-widest">123456</b>
              </div>
              <label className="block">
                <span className="label">6-digit code</span>
                <input name="code" inputMode="numeric" maxLength={6} autoFocus required placeholder="••••••" className="input text-center font-mono text-2xl tracking-[.5em]" />
              </label>
              {!existing && (
                <div className="space-y-3 rounded-2xl bg-ink/[.03] p-4">
                  <div className="text-sm font-semibold">New here? A few details to create your account</div>
                  <input name="name" placeholder="Full name" className="input" required />
                  <input name="email" type="email" placeholder="Email (optional)" className="input" />
                  <select name="locality" className="input" defaultValue="">
                    <option value="" disabled>Your locality</option>
                    {LOCALITIES.map((l) => <option key={l}>{l}</option>)}
                  </select>
                </div>
              )}
              <Submit pending="Verifying…" className="btn-primary w-full py-3.5">{existing ? `Continue as ${existing.name.split(" ")[0]}` : "Verify & create account"}</Submit>
            </form>
          )}
        </div>

        <div className="mt-6">
          <div className="mb-2 text-center text-xs font-bold uppercase tracking-widest text-ink-mute">Or jump into a demo account</div>
          <div className="grid grid-cols-3 gap-2">
            {[
              ["9000000001", "Priya", "Customer"],
              ["9000000101", "Arjun", "Choreographer"],
              ["9000000999", "Ops", "Admin"],
            ].map(([p, n, r]) => (
              <form key={p} action={demoLogin}>
                <input type="hidden" name="phone" value={p} />
                {next !== "/" && <input type="hidden" name="next" value={next} />}
                <button className="w-full rounded-2xl border border-ink/10 bg-white px-2 py-3 text-center transition hover:-translate-y-0.5 hover:border-magenta">
                  <div className="text-sm font-bold">{n}</div>
                  <div className="text-[11px] text-ink-mute">{r}</div>
                </button>
              </form>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
