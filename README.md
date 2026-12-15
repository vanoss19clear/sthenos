# STHENOS — Apex Calisthenics

[![CI](https://github.com/vanoss19clear/sthenos/actions/workflows/ci.yml/badge.svg)](https://github.com/vanoss19clear/sthenos/actions/workflows/ci.yml)

**Live demo:** https://sthenos.sthenos.workers.dev — staging demo with demo logins
enabled for now. Demo account details are in `docs/development.md`.

STHENOS is a calisthenics training platform built in Algeria. It combines
structured training programs, a deep exercise library, honest progress tracking,
a community feed and a verified coach directory in one product. The interface is
available in English, French and Arabic, with full RTL support and prices in
Algerian dinar (DZD).

It is made for two groups. Athletes train for free and get programs, sessions,
progress records and a place to ask questions. Coaches pay for a profile in the
directory so that athletes in their city can find them, check their services and
send an enquiry.

## The coach marketplace

- **Athletes use STHENOS free.**
- **Coach plan:** 1,500 DZD per month or 15,000 DZD per year. A profile in the
  directory, up to 3 services and client enquiries.
- **Pro plan:** 3,000 DZD per month or 30,000 DZD per year. Top placement, a Pro
  badge, up to 6 services and profile statistics.
- **Payments are manual.** A coach sends a CCP or BaridiMob transfer and uploads
  the receipt. An admin compares it with the bank statement and activates the
  membership by hand. No card capture happens in this build.
- **Founding places.** The first 20 coaches can be granted a founding place by
  an admin. It gives 6 free months and a Founding coach badge.
- **Renewals.** A coach can renew early, sees the live dates, and gets a warning
  at 7 days and 1 day left. When a membership lapses, the coach keeps the public
  profile and reviews but loses the paid badges and top placement.

## Screenshots

All screenshots use the seeded demo content at 1440 px wide.

![Home page](docs/screenshots/home.jpg)

### Coaches directory

Filters by city, specialty and price band. Pro coaches come first, then founding
coaches. Cards show the badges, hourly rate and services.

![Coaches directory](docs/screenshots/coaches.jpg)

### Coach profile

A verified profile with services, reviews and an enquiry form.

![Coach profile](docs/screenshots/coach-profile.jpg)

### Athlete dashboard

The next session, latest numbers, program progress, orders and the weekly
check-in, in one place.

![Athlete dashboard](docs/screenshots/athlete-dashboard.jpg)

### Admin subscriptions

Pending, active, expiring and expired memberships with receipt review, approval,
rejection and manual extension.

![Admin subscriptions](docs/screenshots/admin-subscriptions.jpg)

## Stack

- **Vite** with **React 19** and **TypeScript** for the single-page app.
- **Tailwind CSS 4** with design tokens in `src/styles.css`.
- **Hono on Cloudflare Workers** for the API in `src/worker`.
- **Cloudflare D1 (SQLite)** for storage. The worker creates the schema and seeds
  the demo content on the first request, so there is no migration step.
- **PBKDF2-SHA256** password hashing with Web Crypto, httpOnly cookie sessions
  stored in D1, and role checks on every protected server route.
- All seed content is typed TypeScript under `src/shared/seed` and shared by the
  app, the worker and the tests.

## Run it locally

```sh
bun install
bun run dev
```

Open `http://localhost:3000`. The first request creates the local D1 database at
`.wrangler/state` and seeds it. To reset to the seed, stop the server, delete
`.wrangler/state`, and start it again.

```sh
bun run typecheck
bun test tests
bun run flows      # end-to-end API checks; needs the dev server running
bun run build
```

## Demo accounts

Demo accounts exist only for local development and staging. They are disabled by
default in production. See `docs/development.md` for the local credentials and
`docs/security.md` for the demo-access policy.

The seeded coach is a founding Pro member with 5 days left, so the renewal
warning is visible. The admin screen has one pending Pro payment from a second
coach, one active founding membership and one expired membership.

## Checks

GitHub Actions runs the typecheck, the tests and the build on every push and
every pull request: [`.github/workflows/ci.yml`](.github/workflows/ci.yml).

- `bun run typecheck` passes with no TypeScript errors.
- `bun test tests` passes 8 tests with 270 assertions.
- `bun run flows` passes 53 end-to-end API checks against the dev server. They
  cover signup, program access, orders, the coach marketplace, admin approval,
  directory order and profile view counting.
- `bun run build` succeeds. The production bundle is about 571 kB of JavaScript
  (155 kB gzip) and 64 kB of CSS (13 kB gzip).
- Layouts are checked at 375, 768 and 1440 px in English, French and Arabic RTL.
- 171 page loads across the three roles, three widths and three languages report
  no console errors, no failed requests and no horizontal overflow.
- Motion stays under 240 ms with ease-out curves, and the whole app respects
  `prefers-reduced-motion`. No animation library is added.

## Documentation

- [`docs/architecture.md`](docs/architecture.md) — stack, data model and routes.
- [`docs/development.md`](docs/development.md) — local setup and demo accounts.
- [`docs/security.md`](docs/security.md) — demo-account and production policy.
- [`docs/portfolio.md`](docs/portfolio.md) — product vision, status and roadmap.
- [`docs/deploy.md`](docs/deploy.md) — deploy to Cloudflare Workers.

## Deploy

See [`docs/deploy.md`](docs/deploy.md). The short version: create a D1 database, set the secrets, run `bun run build`, then `wrangler deploy`.

## What is inside

- **Public:** home, programs and detail, exercise library and detail, coaches and
  profiles, events and detail, journal and articles, about, pricing, contact,
  sign up, log in and password reset.
- **Athlete:** dashboard, my programs, today's session, progress tracker with a
  chart, community feed, orders and receipt upload.
- **Coach:** application, verification status, profile editor, stats, enquiries,
  reviews, membership plans and renewal.
- **Admin:** overview, programs, exercises, events, articles, coach verification,
  order verification, subscriptions, community moderation and payment settings.

Premium programs stay locked until an admin verifies the payment. Access rules
are checked on the server, not only in the interface.

## Seed data

- 12 programs from beginner to advanced, 3 of them free.
- 50 exercises with cues, common mistakes, progressions and regressions.
- 6 long-form articles, 3 verified coaches, 9 reviews, 6 testimonials, 6 events
  and 6 community posts.
- Two coach plans, an active founding Pro membership, an expired membership and
  a pending Pro payment with a demo receipt.

## Known limits

This is a working portfolio build, not a live business. Before real use it needs:

- An email provider. Password reset currently shows the link in the interface
  because no mail service is connected. Contact messages are saved in D1 but not
  emailed.
- Real receipts and real coach photos. Seeded payment receipts are demo images,
  and one coach uses the designed typographic fallback instead of a portrait.
- A decision on card payments. Chargily and Stripe exist as settings flags only.
- A real PDF for each program. The `pdf_url` field exists but no files are
  attached yet.
- Both demo orders use the same demo receipt image, so the verified order shows
  a receipt that names the other program. Real receipts replace it.
- Some admin and coach editor field labels are English only. The public pages,
  the athlete area and the membership screens are translated.
