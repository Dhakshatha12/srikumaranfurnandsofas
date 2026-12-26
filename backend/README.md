# Backend Guide (NestJS + Supabase) — Sri Kumaran Furn and Sofas

> **Owner:** Dhakshatha — Backend, Database, Infrastructure & Deployment (`backend/`, `supabase/`, `vercel.json`)
> **Framework:** NestJS 11 + TypeScript 5.8 + Swagger (`@nestjs/swagger`) + `class-validator` + `@nestjs/throttler` + `helmet` + `@supabase/supabase-js` + Jest/Supertest.
> **Status:** Built, type-checked, and tested offline in `DATA_SOURCE=stub` mode. Live Supabase project `rhtwsbzixwzzxyikqdaz` is **not yet migrated or connected**.

---

## 1. Module Structure (`backend/src/`)

- `main.ts` — Bootstraps NestJS with `app.setGlobalPrefix('api')`, Helmet, strict CORS allowlist, `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`), and Swagger at `/api/docs` (auto-disabled in prod unless `ENABLE_SWAGGER=true`).
- `config/env.ts` — Strict typed env loader (refuses `DATA_SOURCE=stub` or wildcard CORS in `production`).
- `common/` — Shared interfaces aligned with Elango's `docs/API_REQUIREMENTS.md`, pagination DTOs, `ApiExceptionFilter` (never leaks SQL/stack traces), `RequestIdInterceptor` (structured JSON logs + `no-store` on `/admin` & `/auth`), `whatsapp.util.ts`.
- `guards/` — `AuthGuard` (fail-closed Supabase Auth Bearer verification via `/auth/v1/user` + `profiles` lookup — never trusts editable `user_metadata`), `RolesGuard` (`@Roles('admin', 'super_admin')`).
- `modules/supabase/` — `DATA_REPOSITORY` abstraction switching cleanly between `StubRepository` (offline dev/tests) and `SupabaseRepository` (server-only `@supabase/supabase-js`: publishable key for RLS-enforced public reads, secret key strictly for verified admin & controlled enquiry operations).
- Feature modules: `health`, `auth`, `users`, `site-content`, `categories`, `products`, `materials`, `projects`, `testimonials`, `visualizer`, `enquiries`, `admin`.

## 2. Local Commands

```powershell
cd backend
npm install
npm run validate:sql   # Static check across supabase/migrations, seed & tests
npm run typecheck      # tsc --noEmit
npm run build          # Compiles dist/main.js
npm test               # Jest + Supertest suite
npm run start          # Loads .env (DATA_SOURCE=stub until Supabase connected)
```

## 3. Private Environment Variables (`backend/.env` — never commit!)

```env
NODE_ENV=development
PORT=4000
DATA_SOURCE=stub
CORS_ALLOWED_ORIGINS=http://localhost:3000
PUBLIC_SITE_URL=http://localhost:3000
WHATSAPP_BUSINESS_NUMBER=
ENABLE_SWAGGER=false
SUPABASE_URL=
SUPABASE_PUBLISHABLE_KEY=
SUPABASE_JWKS_URL=
SUPABASE_SECRET_KEY=
DATABASE_URL=
```

*Note:* Prisma `8.0.1` was removed (unnecessary overhead + high-severity advisory). Authoritative schema migrations live strictly in `supabase/migrations/`.
