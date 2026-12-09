# City Concert Finder — Implementation Plan

This is the canonical build plan for the project. Update it as implementation decisions change.

## Progress

| Step                                      | Status   |
| ----------------------------------------- | -------- |
| 1. Bootstrap the workspace                | Complete |
| 2. Add the UI foundation and search form  | Complete |
| 3. Build a fixture-backed search          | Complete |
| 4. Add accounts and saved preferences     | Complete |
| 5. Add city and artist lookup             | Pending  |
| 6. Connect real concert listings          | Pending  |
| 7. Add similar-artist explanations        | Pending  |
| 8. Add music links and best-effort tracks | Pending  |
| 9. Verify the full React-to-Nest flow     | Pending  |

## Build Steps

### 1. Bootstrap the workspace — Complete

- Create a pnpm monorepo with `apps/web` and `apps/api`.
- Use Vite+ for workspace tasks; retain Nest's CLI for Nest-specific tasks.
- Build the frontend with React and TypeScript, using shadcn/ui and Tailwind CSS.
- Add a Nest health endpoint at `GET /api/health`, returning `{ "status": "ok" }`.
- Proxy `/api` from Vite to the Nest API and display loading, connected, and error states in React.
- Configure Vitest for frontend tests and Jest/Supertest for Nest tests.

**Verified:** Node 24.11.1, pnpm 11.25.0, and Vite+ 1.8.0. `pnpm exec vp install --frozen-lockfile` succeeds. Frontend tests pass (3), Nest unit tests pass (1), and the Nest HTTP integration test passes (1). Both apps build. With both dev servers running, the React page is served successfully and `http://localhost:5173/api/health` returns `{ "status": "ok" }` through the Vite proxy.

### 2. Add the UI foundation and search form — Complete

Build responsive city, favorite-band, and date-range inputs. Provide 30-, 60-, and 90-day presets plus custom dates. Validate required input and add unit tests for form validation and date-range logic.

**Verified:** the search screen shows the dark concert-discovery layout; city and artist input, artist chips, date presets, and custom dates work. The form validates required values before submitting normalized criteria to the API. Frontend tests pass, including preset date arithmetic, custom-range validation, required-field messages, and form interactions. API unit and integration tests pass, both apps build, and `vp check` reports no formatting or lint issues.

**Shared UI foundation:** Button, Input, Badge, Card, and Alert were added from the shadcn registry with the shadcn CLI and live in `apps/web/src/components/ui`. They use the project-owned component source, with semantic theme tokens in `src/index.css`; feature components compose them and retain feature-specific behavior. Keep native date inputs wrapped with the shared Input for now; add shadcn Calendar and Popover only if the product needs a richer date picker, with their dependencies introduced as part of that work.

### 3. Build a fixture-backed search — Complete

Add `POST /api/concert-search`. React submits the city, dates, and preferred artists; Nest returns fixture concerts in the planned result shape. Add loading, error, empty, and results states. Unit-test match classification and event normalization.

- Reuse shared Button, Input, Card, Alert, and Badge primitives for the search states and result cards. Add new shared primitives when a common interaction or visual pattern appears in multiple screens; keep concert-specific composition in the search feature.

**Verified:** `POST /api/concert-search` validates search criteria, filters deterministic Warsaw and Krakow fixtures by city/date/artist, and returns normalized events with exact or related-act match labels. The React form calls the endpoint and displays loading, error, empty, and results states. Frontend tests pass (14), API unit tests pass (8), and API integration tests pass (4). Both apps build, and `vp check` reports all 51 files formatted with no lint warnings or errors.

### 4. Add accounts and saved preferences — Complete

Add email/password sign-up and sign-in, an HTTP-only session cookie, and saved city and favorite artists. Persist them in PostgreSQL through Prisma. Integration-test authentication and profile endpoints against a dedicated test database.

- Run PostgreSQL 17 locally through Docker Compose with a named volume and separate `concert_finder_dev` / `concert_finder_test` databases. Host port `5433` avoids the existing listener on `5432`.
- Use Prisma ORM 7.10.1 with the PostgreSQL driver adapter. Store the schema and checked-in migration under `apps/api/prisma`; generate the Prisma Client into an ignored source folder before API dev/build.
- Store passwords with bcryptjs. Issue random HTTP-only, SameSite=Lax session cookies; persist only SHA-256 token hashes and expiration dates. Set `SESSION_COOKIE_SECURE=true` in production.
- Add account registration, sign-in/out, current-user, and preference update endpoints. The React account panel loads saved preferences into the search form and can save the current city and artists.
- `pnpm run test:api` applies migrations to `TEST_DATABASE_URL` only after verifying it points to `concert_finder_test`, then runs API integration tests.

**Verified:** the Prisma schema validates and migrations apply to both local databases. Frontend tests pass (15), API unit tests pass (8), and API integration tests pass (7), covering registration, duplicate accounts, login, logout, session cookies, preference persistence, and unauthorized access. Both apps build, and `vp check` reports all 61 files formatted with no lint warnings or errors.

### 5. Add city and artist lookup — Pending

Let users select disambiguated artists and a city with its country. Resolve favorite artists to stable MusicBrainz IDs for similarity lookup. Keep provider IDs on the backend. Unit-test artist mapping and ambiguous lookup behavior.

### 6. Connect real concert listings — Pending

Add a Ticketmaster adapter in Nest.js. Normalize event, performer, venue, date, and ticket URL data; keep fixture mode available. Coverage varies by location. Integration-test the search endpoint with the provider replaced by a deterministic fake.

### 7. Add similar-artist explanations — Pending

Add a ListenBrainz adapter using MusicBrainz IDs. Present exact and similar matches separately, name the favorite artist behind each related match, and show a similarity score when available. Unit and integration tests should cover attribution, missing similarity data, and mixed exact/similar results.

### 8. Add music links and best-effort tracks — Pending

Always provide Spotify and YouTube Music search links for performers. When ListenBrainz has popular recordings, show their titles and link searches for each track; label the ranking source. Unit-test link generation and missing track data. Do not rely on Spotify related-artist or top-track endpoints for new apps.

### 9. Verify the full React-to-Nest flow — Pending

Add one Playwright integration smoke test using fixture providers. Submit a search in React and confirm API results render, including exact and similar match explanations.

## Defaults and Test Strategy

- Keep frontend and backend code separate; expose Nest endpoints through a documented REST API. Generate frontend API types from OpenAPI once the endpoints settle.
- Keep external providers behind replaceable Nest adapters. Store provider credentials on the server.
- Search one city at a time and fetch events on demand.
- Use mocked providers for automated tests; only dedicated database integration tests use a real PostgreSQL test database.
- Treat provider coverage and similarity/popularity data as best-effort. Defer reminders, calendar export, and ticket purchasing until the core search works.
- Use Vitest for frontend unit tests, Jest for Nest unit and API integration tests, and one Playwright smoke test for the full user flow.
