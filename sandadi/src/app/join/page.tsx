import { currentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { CONFIG, EVENT_TYPES, LOCALITIES, STYLES } from "@/lib/config";
import { PageHead } from "@/components/ui";
import { Submit } from "@/components/client";
import { registerChoreographer } from "../actions";

export const metadata = { title: "Join as a choreographer" };

const ERR: Record<string, string> = {
  phone: "Enter a valid 10-digit mobile number.",
  otp: "Phone and email OTPs must both be verified. In demo mode the code is 123456.",
  consent: "Please confirm that your work and details are genuine.",
  exists: "A choreographer profile already exists for this phone number.",
};

function Section({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <section className="card p-6 sm:p-8">
      <div className="mb-5 flex items-center gap-3">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-rhythm font-display font-bold text-white">{n}</span>
        <h2 className="font-display text-xl font-bold">{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default async function Join({ searchParams }: { searchParams: { err?: string } }) {
  const user = await currentUser();
  if (user?.profile) redirect("/dashboard");
  return (
    <div className="container-x max-w-3xl py-12">
      <PageHead eyebrow="For choreographers & dance masters" title={<>Get booked for <span className="text-rhythm">real celebrations</span></>}>
        No subscription, no listing fee. You pay {CONFIG.commissionPct}% only when a customer confirms a booking. Every profile is verified by a person.
      </PageHead>
      {searchParams.err && <p className="mb-6 rounded-2xl bg-flame-soft px-4 py-3 text-sm font-medium text-flame">{ERR[searchParams.err]}</p>}

      <form action={registerChoreographer} className="space-y-6">
        <Section n={1} title="About you">
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="label">Full name *</span><input name="name" required defaultValue={user?.name} className="input" /></label>
            <label><span className="label">Instagram profile *</span><input name="instagram" required placeholder="@yourhandle" className="input" /></label>
            <label className="sm:col-span-2"><span className="label">One-line headline *</span><input name="headline" required maxLength={90} placeholder="e.g. Sangeeth showstopper — family medleys everyone can learn" className="input" /></label>
            <label className="sm:col-span-2"><span className="label">About your style</span><textarea name="bio" rows={3} className="input" placeholder="How you work, who you love working with, what makes your sessions special" /></label>
            <label><span className="label">Face photograph *</span><input type="file" name="facePhoto" accept="image/*" className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white" /></label>
            <label><span className="label">Languages</span><input name="languages" placeholder="Telugu, Hindi, English" className="input" /></label>
          </div>
        </Section>

        <Section n={2} title="Your dance">
          <span className="label">Dance styles *</span>
          <div className="mb-5 flex flex-wrap gap-2">{STYLES.map((s) => <label key={s} className="pill relative"><input type="checkbox" name="styles" value={s} /><span>{s}</span></label>)}</div>
          <span className="label">Event types you handle *</span>
          <div className="mb-5 flex flex-wrap gap-2">{EVENT_TYPES.map((s) => <label key={s} className="pill relative"><input type="checkbox" name="eventTypes" value={s} /><span>{s}</span></label>)}</div>
          <div className="grid gap-4 sm:grid-cols-4">
            <label><span className="label">Years exp. *</span><input type="number" name="years" min={0} max={60} required className="input" /></label>
            <label><span className="label">Team size</span><input type="number" name="team" min={1} defaultValue={1} className="input" /></label>
            <label className="sm:col-span-2"><span className="label">Starting price (₹) *</span><input type="number" name="price" min={1000} step={500} required placeholder="25000" className="input" /></label>
            <label className="sm:col-span-4"><span className="label">Locality *</span><select name="locality" className="input" defaultValue={user?.locality ?? ""} required><option value="" disabled>Select</option>{LOCALITIES.map((l) => <option key={l}>{l}</option>)}</select></label>
          </div>
        </Section>

        <Section n={3} title="Previous work (must be real)">
          <label className="block"><span className="label">Work experience *</span><textarea name="pastWork" rows={3} required className="input" placeholder="Events you've choreographed, academies, shows, notable clients" /></label>
          <label className="mt-4 block"><span className="label">Past work photos (up to 6, max 1.5 MB each)</span>
            <input type="file" name="work" accept="image/*" multiple className="block w-full text-sm file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white" />
          </label>
          <p className="mt-2 text-xs text-ink-mute">Videos are collected over WhatsApp or Drive during the verification call (Phase 1).</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <label><span className="label">Client reference 1 *</span><input name="ref1" required placeholder="Name, event, phone" className="input" /></label>
            <label><span className="label">Client reference 2 *</span><input name="ref2" required placeholder="Name, event, phone" className="input" /></label>
          </div>
        </Section>

        <Section n={4} title="Contact & verification">
          <p className="mb-4 rounded-2xl bg-violet-soft px-4 py-3 text-sm text-violet">🔒 Customers see your contact details only after they pay an advance.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <label><span className="label">Primary phone *</span><input name="phone" required inputMode="numeric" defaultValue={user?.phone} className="input" /></label>
            <label><span className="label">Phone OTP *</span><input name="otp" required inputMode="numeric" maxLength={6} placeholder="Demo: 123456" className="input font-mono tracking-widest" /></label>
            <label><span className="label">Alternate phone *</span><input name="phoneAlt" required inputMode="numeric" className="input" /></label>
            <span className="hidden sm:block" />
            <label><span className="label">Primary email *</span><input name="email" type="email" required className="input" /></label>
            <label><span className="label">Email OTP *</span><input name="emailOtp" required inputMode="numeric" maxLength={6} placeholder="Demo: 123456" className="input font-mono tracking-widest" /></label>
            <label><span className="label">Alternate email *</span><input name="emailAlt" type="email" required className="input" /></label>
          </div>
          <label className="mt-5 flex items-start gap-3 rounded-2xl bg-ink/[.03] p-4 text-sm">
            <input type="checkbox" name="authentic" className="mt-1 accent-[#E5177B]" required />
            <span>I confirm my previous work is real, my experience is honestly stated, my contact details are valid, and nothing is AI-generated and shown as real. I understand fake profiles are removed. I consent to SANDADI processing my data under India&apos;s DPDP Act.</span>
          </label>
        </Section>

        <div className="flex justify-end"><Submit className="btn-primary px-8 py-3.5 text-base" pending="Submitting…">Submit for verification →</Submit></div>
      </form>
    </div>
  );
}
