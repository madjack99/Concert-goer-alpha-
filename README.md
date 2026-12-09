# City Concert Finder

A React + Nest.js concert discovery app in a pnpm monorepo.

## Requirements

- Node.js 24+
- pnpm 11+

## Install and run

```sh
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm run db:up
pnpm --filter @concert-finder/api db:migrate
pnpm run dev
```

The React app runs at http://localhost:5173 and the API at http://localhost:3000.
Vite proxies `/api/*` requests to Nest.js.

## Verify

```sh
pnpm run test
pnpm run test:api
pnpm run build
```

API integration tests use the separate `concert_finder_test` database and apply migrations automatically. Start PostgreSQL first with `pnpm run db:up`. The development database is `concert_finder_dev`; local data persists in the Compose volume. `pnpm run db:down` stops the database without removing that volume.
