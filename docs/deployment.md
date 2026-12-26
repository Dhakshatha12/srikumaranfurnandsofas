# Vercel Multi-Service Deployment Guide — Sri Kumaran Furn and Sofas

> **Status:** `preview/vercel-integration` prepared & verified locally; **NO Vercel project created and NOT deployed yet**. Awaiting explicit approval before creating the Vercel project or deploying.
>
> **Preview Mode (before Supabase migrations are applied):**
> - Frontend: set `NEXT_PUBLIC_USE_SAMPLE_DATA=true` in Vercel Preview env vars (renders the complete public site, catalogue designs, Material Studio, procedural 3D visualiser, About, Contact & WhatsApp enquiry dialog).
> - Backend: `DATA_SOURCE=stub` is permitted **only** when `VERCEL_ENV=preview` (strictly blocked under real production `NODE_ENV=production` without `VERCEL_ENV=preview`).
> - Do **not** apply Supabase migrations or connect Production data during Preview.

---

## 1. Confirmed Vercel Services Configuration (`vercel.json`)

| Service | Root | Framework | Entrypoint | Public Routing | Owner |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`backend`** | `backend/` | `nestjs` | `src/main.ts` | `/api/(.*)` *(path preserved)* | Dhakshatha |
| **`frontend`** | `frontend/` | `nextjs` | Next.js App Router | `/(.*)` *(catch-all)* | Elango |

**Service Binding:**
- Calling service: `frontend` (server runtime **only**)
- Target service: `backend`
- Injected env variable: **`BACKEND_URL`** (`format: "url"`)
- **Rules:** Never define/override `BACKEND_URL` manually; never read it in browser code, middleware, or build time. Browser calls use same-origin relative `/api/v1/...`.

**Deployment Trade-Off Note:** Vercel Services deploy and roll back `frontend` and `backend` **together** in a single release — they do not provide independent per-service rollback. Supabase is an external managed service (configured separately via environment variables).

## 2. Environment Variables by Scope (Configure Separately for Dev / Preview / Production)

| Service | Variable | Visibility |
| :--- | :--- | :--- |
| `frontend` | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public (browser-safe) |
| `frontend` | `BACKEND_URL` | **Auto-injected by Vercel binding — DO NOT set manually** |
| `backend` | `NODE_ENV`, `DATA_SOURCE` (`supabase`), `CORS_ALLOWED_ORIGINS`, `PUBLIC_SITE_URL`, `WHATSAPP_BUSINESS_NUMBER`, `ENABLE_SWAGGER` (`false` in prod) | Server-only |
| `backend` | `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_JWKS_URL`, **`SUPABASE_SECRET_KEY`**, **`DATABASE_URL`** | **Secret / server-only — never in `frontend/`** |

## 3. Local Verification (`vercel dev`)

1. Install Vercel CLI (`npm i -g vercel`) and run `vercel dev --local` (or `vercel dev` once linked).
2. Confirm: `/` hits `frontend`, `/api/health` hits `backend`, server-side fetches use `BACKEND_URL`, browser calls use relative `/api/v1/...`.
3. Note: `frontend/next.config.ts` must first stop throwing at build time when `NEXT_PUBLIC_API_BASE_URL` is unset (see [docs/frontend-guide.md](./frontend-guide.md)).

## 4. Deployment Sequence

1. Merge Elango's `BACKEND_URL` frontend update and Dhakshatha's `feature/backend-api` PR into `main`.
2. Approve and apply `supabase/migrations/20261226000001..000005` on Supabase (`rhtwsbzixwzzxyikqdaz`), verify Storage buckets & `public.rls_auto_enable()` warning clearance, and provision the first `super_admin` with MFA.
3. Configure Vercel Preview environment variables (never commit `.env*`) and deploy a **Preview** build.
4. Verify `/`, `/about`, `/contact`, `/api/health`, `/api/v1/site-content`, `/api/v1/categories`, `/api/v1/models`, `/api/v1/enquiries`, admin `401`/`403`, logs, and mobile behaviour on the Preview domain.
5. **Obtain explicit owner/team approval** before promoting to Production or attaching the custom domain.
