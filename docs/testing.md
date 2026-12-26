# Testing & Verification Guide — Sri Kumaran Furn and Sofas

> Complements the 13-point security checklist in **[TESTING_AND_SECURITY.md](./TESTING_AND_SECURITY.md)**.

## Backend (`backend/`)
- `npm run validate:sql` — Static SQL validator across all `supabase/migrations/`, `supabase/seed.sql`, and `supabase/tests/schema_and_rls_tests.sql`.
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`).
- `npm run build` — Compiles `dist/main.js` for production/Vercel.
- `npm test` — Jest + Supertest integration suite (health, headers, Elango DTO contracts, WhatsApp URL encoding, AuthGuard `401`, RolesGuard `403`, unconsented testimonial block, SVG upload block).

## Frontend (`frontend/`)
- `npm run typecheck` — `next typegen && tsc --noEmit`
- `npm run lint` — ESLint
- `npm test` — Vitest unit tests
- `npm run test:e2e` — Playwright browser tests (run with `NEXT_PUBLIC_USE_SAMPLE_DATA=true` in CI until preview API is live)

## Database & RLS (`supabase/`)
- Apply `supabase/migrations/20261226000001..000005` on isolated local/staging Postgres first.
- Run `supabase/tests/schema_and_rls_tests.sql` (transactional, rolls back cleanly).
- Verify Supabase Security & Performance Advisors show zero unexpected `WARN`/`ERROR` findings.

## Release Gate
Do **not** claim production readiness until CI, Vercel Preview routing (`/api/health` + `/`), Auth/RLS enforcement, Storage permissions, mobile 3D performance, and owner content sign-off have recorded evidence.
