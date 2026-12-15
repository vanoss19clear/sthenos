# Development

## Run locally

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
bun run flows      # needs the dev server running
bun run build
```

## Demo accounts (development only)

These accounts are seeded in every environment but are **disabled by default in
production**. They work on `localhost` and on environments where
`DEMO_ACCOUNTS_ENABLED=true`.

| Role | Email | Password |
| --- | --- | --- |
| Athlete | `athlete@sthenos.dz` | `Athlete2026` |
| Coach | `coach@sthenos.dz` | `Coach2026` |
| Admin | `admin@sthenos.dz` | `SthenosAdmin2026` |

The seeded coach is a founding Pro member with 5 days left. The admin screen has
one pending Pro payment, one active founding membership and one expired
membership.

Do not use these accounts for real users or production data.
