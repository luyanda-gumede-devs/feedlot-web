# @feedlot/web

Lender & admin **web dashboard** for the Feedlot Weight Tracker.

**Stack:** React 18 · TypeScript · Vite · React Router · TanStack Query · Recharts.

This is a read-first console for **agri-finance lenders** and **admins**: browse
the herd they finance, inspect each animal's auditable weight history, and read
Average Daily Gain (ADG) for collateral valuation. It talks to the
[`feedlot-api`](../api) FastAPI backend.

## Architecture

```
src/
  api/
    client.ts      fetch wrapper — base URL, auth headers, ApiError
    schema.d.ts    GENERATED from the API's OpenAPI (do not edit by hand)
    types.ts       friendly aliases over the generated schema components
    queries.ts     TanStack Query hooks (organizations, animals, weights, ADG)
  auth/
    session.ts     persisted session + auth/tenant header builder
    AuthContext.tsx  sign-in / sign-out / active-organization state
  components/      layout shell, cards, states, weight chart, route guard
  pages/           Login, Overview, Animals, Animal detail, Organization
  reference.ts     species/breed labels (mirrors db seed 0004)
  lib/format.ts    date / weight / ADG formatting
```

The app is organization-scoped: every request carries the auth credential and an
optional `X-Organization-Id`, exactly as the API expects. Switching mode (dev
header vs. OIDC token) only changes how a `Session` is produced — the rest of
the app is agnostic.

## Authentication

The API supports two modes; the dashboard mirrors both from the sign-in screen:

| API setting          | Dashboard mode | Header sent                       |
| -------------------- | -------------- | --------------------------------- |
| `AUTH_ENABLED=false` | **Dev header** | `X-Debug-Subject` (+ `X-Debug-Email`) |
| OIDC enabled         | **OIDC token** | `Authorization: Bearer <token>`   |

A full OIDC redirect/PKCE flow can later replace the token field without
touching the data layer — it just needs to call `signIn(session)`.

## API contract (generated types)

The dashboard never hand-maintains API types. `src/api/schema.d.ts` is generated
from the backend's OpenAPI document, and `src/api/types.ts` only aliases those
generated component schemas to friendly names (`Animal`, `WeighEvent`, …). A
field change on the API therefore surfaces here as a **TypeScript error**, not a
silent runtime drift.

```bash
npm run api:types        # regenerate from the committed openapi.json
npm run api:types:live   # regenerate from a running API (http://localhost:8000)
```

`openapi.json` is the contract artifact copied from the API repo (pin it to an
API release tag — see the repo-root `SPLIT.md`). CI regenerates `schema.d.ts`
and fails if it differs from what's committed, so the two repos can never drift
unnoticed.

## Setup

From this directory (`packages/web`):

```bash
npm install          # or `npm install` from the repo root (workspaces)
cp .env.example .env
```

Make sure the API is running (see [`packages/api/README.md`](../api/README.md)).
For the simplest local loop, run the API with `AUTH_ENABLED=false` and seed a
user/membership, then sign in with that user's `auth_subject` as the debug
subject.

## Run

```bash
npm run dev          # http://localhost:5173
```

Vite proxies `/api/*` to `http://localhost:8000` (override with
`VITE_API_PROXY_TARGET`), so no CORS configuration is needed in development. To
point at a deployed API instead, set `VITE_API_BASE_URL` to its absolute URL.

## Build & checks

```bash
npm run build        # type-check + production bundle into dist/
npm run typecheck
npm run lint
```

## Pages

| Route              | Purpose                                                      |
| ------------------ | ----------------------------------------------------------- |
| `/login`           | Dev-header or OIDC-token sign-in; optional organization ID  |
| `/`                | Portfolio overview — counts, species mix, recent registrations |
| `/animals`         | Searchable, status-filterable register of animals           |
| `/animals/:id`     | Animal dossier — ADG, weight trend chart, append-only trail |
| `/organization`    | Active tenant details + organization switcher               |

## Notes & next steps

- Species/breed names live in `src/reference.ts` (mirroring db seed `0004`)
  because the API doesn't yet expose a reference-data endpoint — swap to a
  fetched lookup when it does.
- The console is intentionally **read-only**, matching the `viewer` /
  `lender_analyst` roles. Write actions (`require_write`) belong to the farmer
  apps, not the lender dashboard.

