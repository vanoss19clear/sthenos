# Architecture

## Stack

- Vite + React 19 + TypeScript SPA.
- Tailwind CSS 4 with design tokens in `src/styles.css`.
- Hono on Cloudflare Workers for the API in `src/worker`.
- Cloudflare D1 (SQLite) for storage. Schema and seed are created on first request.
- PBKDF2-SHA256 password hashing with Web Crypto, httpOnly cookie sessions in D1.
- Role checks on every protected server route.

## Structure

- `src/app` — React pages, components, lib.
- `src/worker` — Hono API, auth, DB, mail, routes.
- `src/shared` — types and seed data shared by app, worker and tests.
- `tests` — API and unit tests.
- `scripts` — flow checks, build helpers.

## Routes

Public, athlete, coach and admin areas. See `src/app/App.tsx` for the route map.

## Data

Seed content lives in `src/shared/seed`. The worker seeds D1 on first request at
seed version 3. Migrations are additive (columns added if missing).

## Internationalization

English, French and Arabic with full RTL support. Translation keys in
`src/app/lib/i18n.tsx`.
