# Deploy to Cloudflare Workers

The app is a single Cloudflare Worker with static assets (the built SPA) and one D1 database. The schema is created by the worker on first request, so there is no migration step.

## Before you start

You need a Cloudflare account and the Wrangler CLI. Install it with:

```bash
npm install -g wrangler
```

## 1. Log in

```bash
wrangler login
```

A browser opens. Approve the login. Wrangler stores the token locally.

A fresh account must register a `workers.dev` subdomain before the first deploy.
`wrangler deploy` asks for it on the first run, or you can set it in the Cloudflare
dashboard under Workers & Pages. After the first deploy the certificate can take a
few minutes to become active.

## 2. Create the D1 database

```bash
wrangler d1 create sthenos
```

Copy the `database_id` from the output. Open `wrangler.jsonc` and replace `00000000-0000-0000-0000-000000000000` with that id.

## 3. Set secrets

Run each command and paste the value when asked. Do not put these values in any file.

```bash
wrangler secret put GOOGLE_CLIENT_ID
wrangler secret put GOOGLE_CLIENT_SECRET
wrangler secret put RESEND_API_KEY
wrangler secret put MAIL_FROM
wrangler secret put DEMO_ACCOUNTS_ENABLED
```

Set `DEMO_ACCOUNTS_ENABLED` to `false` in production. The other four are optional: Google sign-in and email sending stay off until you set them.

## 4. Build

```bash
bun run build
```

This writes the SPA to `dist/client` and the worker bundle to `dist/sthenos`.

## 5. Deploy

```bash
wrangler deploy ./dist/sthenos/index.js --assets ./dist/client
```

This deploys the already-built worker bundle (so the source map strip in postbuild applies) and uploads the static assets. Wrangler prints the live URL.

## Environment variables

| Name | Where | What it does |
| --- | --- | --- |
| `DEMO_ACCOUNTS_ENABLED` | Cloudflare secret | When `false`, demo logins are blocked. Default on for local dev. |
| `GOOGLE_CLIENT_ID` | Cloudflare secret | Google OAuth client id. Leave empty to disable Google sign-in. |
| `GOOGLE_CLIENT_SECRET` | Cloudflare secret | Google OAuth client secret. |
| `RESEND_API_KEY` | Cloudflare secret | Resend API key for email. Leave empty to keep email off. |
| `MAIL_FROM` | Cloudflare secret | Sender address used by Resend. |

Local development uses `.dev.vars` with the same names. Copy `.env.example` to `.dev.vars` and edit the values.

## Notes

- The D1 schema is created on first request by the worker. No migration command is needed.
- Do not commit `.dev.vars` or any secret value.
- To update the app later, run `bun run build` then `wrangler deploy` again.
