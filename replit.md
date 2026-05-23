# Gorilla Guardians Village

A full-stack Rwanda community tourism, cultural experience, e-commerce, and booking platform connecting visitors with authentic Rwandan culture while funding gorilla conservation.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080, proxied at `/api`)
- `pnpm --filter @workspace/gorilla-guardians run dev` — run the frontend (port 24775, proxied at `/`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL`, `SESSION_SECRET`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (port 8080)
- DB: PostgreSQL + Drizzle ORM
- Frontend: React 19 + Vite + TanStack Query + Wouter + shadcn/ui + Tailwind v4
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle for server)

## Where things live

- `lib/db/src/schema/` — all 12 Drizzle table schemas (users, products, experiences, artisans, events, bookings, orders, cart, wishlist, reviews, notifications, deliveries)
- `lib/api-spec/openapi.yaml` — source-of-truth OpenAPI contract
- `lib/api-client-react/src/generated/api.ts` — generated React Query hooks
- `lib/api-zod/src/generated/api.ts` — generated Zod schemas
- `artifacts/api-server/src/routes/` — all 14 Express route handlers
- `artifacts/gorilla-guardians/src/pages/` — all frontend pages
- `artifacts/gorilla-guardians/src/components/` — shared UI components

## Architecture decisions

- Contract-first API: OpenAPI spec drives both server validation (Zod) and client hooks (Orval-generated React Query)
- Session auth uses in-memory token map (`global.__tokenMap`): token = SHA-256(userId_timestamp_secret), NOT JWT (upgrade for production)
- Cart is session-based using `sessionId = "user_" + token.substring(0,16)` — no auth required for guests
- `shippingAddress` stored as JSON string (OpenAPI type `string`) — parsed on display
- Delivery record auto-created at order placement with initial processing event

## Product

- **Public**: Home, Experiences list+detail (book), Products list+detail (cart), Artisans list+detail, Events list+detail, About, Tracking (`/tracking`)
- **Customer (authenticated)**: Cart, Checkout (mobile money/card/COD), Order history+tracking, Booking history+cancel, Wishlist, Profile, Notifications
- **Admin (all staff roles)**: Dashboard, Analytics, Products, Experiences, Bookings, Orders, Deliveries, Artisans, Events, Stories, Reviews, Messages, Notifications (broadcast), Feedback
- **Admin (super_admin/admin only)**: Users list, Settings

## Roles

Five roles, all using the same login form at `/login`. Role determines redirect on login:
- `super_admin`, `admin`, `staff`, `artisan` → `/admin` (with role-filtered sidebar nav)
- `customer` → `/` (public site)

`isAdmin` = any of: super_admin | admin | staff | artisan

## User preferences

- Production-ready code with zero TypeScript errors
- Real data from API — no mocked/placeholder data
- Rwandan cultural theme: deep forest greens, terracotta, golden earth tones

## Gotchas

- Run `pnpm --filter @workspace/db run push` before starting API server after schema changes
- Run `pnpm --filter @workspace/api-spec run codegen` after any OpenAPI spec changes
- The `__tokenMap` is in-memory only — tokens reset on server restart (users must re-login)
- `shippingAddress` comes back as a JSON string, parse with `JSON.parse()` before displaying fields
- Frontend workflow requires `PORT=24775` and `BASE_PATH=/` env vars (set in artifact.toml)

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
- After any lib change: run `pnpm run typecheck:libs` to rebuild composite declarations before frontend typecheck

## Seeded Test Accounts (all password: `password123`)

| Email | Role |
|---|---|
| `super_admin@gorillaguardians.rw` | super_admin |
| `admin@gorillaguardians.rw` | admin |
| `staff@gorillaguardians.rw` | staff |
| `artisan@gorillaguardians.rw` | artisan |
| `customer@gorillaguardians.rw` | customer |

Password hash: `SHA-256(password + "gg_salt_2024")`
