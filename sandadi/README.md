# SANDADI — MVP demo

> Celebrate with the right moves. Hyderabad's trusted dance booking platform.

The concept and source of truth: [`docs/CONCEPT.md`](docs/CONCEPT.md) · Build plan and open decisions: [`docs/MVP_PLAN.md`](docs/MVP_PLAN.md)

**Live demo:** https://sandadi.vercel.app (Vercel + Neon Postgres, Washington DC region)

## Deploying

`vercel deploy --prod` from this folder. The `vercel-build` script syncs the schema and seeds demo data only when the database is empty. **Admin → Reset demo data** restores the demo.

## Run it locally (about 2 minutes)

```bash
cd sandadi
docker compose up -d            # or use any Postgres 14+ and set DATABASE_URL in .env
cp .env.example .env
npm install
npm run setup                   # creates tables + loads demo data
npm run dev                     # http://localhost:3000
```

`npm run db:reset` (or **Admin → Reset demo data**) restores the demo state at any time.

## Demo views (no login — visitors are signed in automatically)

| Role | Phone | What to try |
|---|---|---|
| Customer — Priya | 9000000001 | Arjun's ₹64,000 quote is waiting in **Chats** → pay advance → contacts unlock. Her engagement booking is ready for **pay balance → review**. |
| Choreographer — Arjun | 9000000101 | **Dashboard** stats and payouts; Rahul's enquiry is waiting for a **quote**. |
| Admin — Ops | 9000000999 | Approve the 2 pending choreographers, resolve the open dispute, view success metrics. |

Visitors first see a notice screen, then enter the demo as the customer. Switch roles from the bar at the top of every page or at `/demo`.

## What works end-to-end

- Opening notice gate, then automatic demo sign-in with one-tap role switching
- Post a requirement (with optional reference image) → 3–5 scored matches
- Browse and filter verified choreographers; profiles with portfolio and verified reviews
- In-app chat (auto-refreshes) with **phone, email and WhatsApp masking until the advance is paid**
- Choreographer quotes (20–30% advance) → customer accepts or declines
- Simulated payment gateway → booking confirmed → contact details unlock for both sides
- Balance payment → booking completed → **reviews only after a completed, paid booking**
- Cancellation with draft refund tiers (>15 / 7–15 / <7 days), report and dispute on every booking
- Choreographer onboarding (all mandatory fields, phone + email OTP, two references, authenticity consent) → admin verification queue
- Admin: verification checklist, dispute resolution with refunds, all bookings, waitlist, concept §16 metrics
- “Coming later” categories collect a waitlist

## Stack

Next.js 14 (App Router and server actions) · TypeScript · Tailwind · Prisma · PostgreSQL. There's no external service: OTP and payments are simulated, so the demo runs anywhere Postgres runs.
