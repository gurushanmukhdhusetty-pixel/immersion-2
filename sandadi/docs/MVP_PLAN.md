# SANDADI MVP — Build Plan & Decision Log

## Decisions made (30 Nov 2026)
| Topic | Decision |
|---|---|
| MVP depth | Clickable prototype with demo data, where every feature actually works |
| Stack | Next.js 14 + Prisma + **PostgreSQL**, self-contained with no third-party services and no rate-limit tooling |
| Brand | **Vibrant Rhythm**: violet → magenta → flame → marigold gradient, Bricolage Grotesque display type, equalizer-bar logo, beat-pulse motion |
| Language | English only for now (Telugu సందడి used as a brand accent) |

## Brand language
- **Colours:** ink `#170A24`, cream `#FFF8F0`, violet `#6D28F0`, magenta `#E5177B`, flame `#FF5E2B`, marigold `#FFB21A`, leaf `#0F9D6B` (trust and verified)
- **Type:** Bricolage Grotesque (display) · Plus Jakarta Sans (UI)
- **Motion:** equalizer “beat” bars (logo, loaders), staggered rise-in, marquee of styles, confetti on booking
- **Voice:** warm and celebratory, precise about money and trust. The booking charge is never called GST.

## Placeholder values (concept §17, still to finalise) — `src/lib/config.ts`
- Commission **12%** · advance **25%** (range 20–30%)
- Cancellation refund of the advance: >15 days 100% · 7–15 days 50% · <7 days 0%
- Dispute SLA: 3 working days

## Simulated in the demo → real integration later
| Demo | Production candidate |
|---|---|
| OTP fixed to 123456 | SMS OTP provider (MSG91 / Twilio / Firebase Auth) |
| Payment screen | Razorpay or Cashfree with escrow-style hold + Route payouts |
| Chat polling every 4 s | Websockets or Supabase Realtime |
| Images stored as data URLs in Postgres | Object storage (S3 / R2) + video hosting |
| Gradient art tiles for portfolios | Real verified photos and reels |

## Next steps (proposed)
1. Choose the payment gateway, commission % and advance % → wire the real gateway
2. Deploy (Vercel + managed Postgres such as Neon or Supabase)
3. Onboard the first 50 choreographers through the /join flow and admin queue
4. WhatsApp notifications for new enquiries, quotes and payments
5. Choreographer profile editing, availability calendar, video uploads
