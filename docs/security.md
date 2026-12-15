# Security

## Demo accounts

Demo accounts are strictly separated from real user accounts.

- Demo credentials are not published in the production README.
- Demo login is disabled by default in production. It is enabled only when
  `DEMO_ACCOUNTS_ENABLED=true` or on a local development origin.
- The check runs on the server, not only in the interface.
- Demo accounts cannot sign up or sign in when disabled, and cannot acquire
  administrator privileges through the application.
- Demo data is seeded content and is kept separate from real user records.

## Environment variables

See `.env.example`. Never commit secrets. Add keys in the deployment
environment (Sites secrets or Cloudflare environment variables).

## Integrations status

- Google sign-in: implemented, requires `GOOGLE_CLIENT_ID` and
  `GOOGLE_CLIENT_SECRET`.
- Email: implemented through Resend, requires `RESEND_API_KEY`.
  Without a key, codes are shown on screen in local development only.
- Payments: manual verification of CCP/BaridiMob receipts. No card gateway is
  wired in this build.
