# City Concert Finder

A React + Nest.js concert discovery app in a pnpm monorepo.

## Requirements

- Node.js 24+
- pnpm 11+

## Install and run

```sh
pnpm install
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
