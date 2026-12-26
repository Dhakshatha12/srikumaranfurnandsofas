# Frontend Guide (Elango) — Sri Kumaran Furn and Sofas

> **Owner:** Elango — Complete Frontend & Visual Experience (`frontend/`)
> **Stack Detected:** Next.js `^16.5.3` (App Router), React `^19.3.1`, TypeScript `^6.0.3`, Tailwind CSS `^4.3.5`, `motion ^15.0.3`, Vitest `^5.1.2`, Playwright `^1.66.1`.
> **Current State:** Stages 1–2 implemented on `main` (`c2d1e9c`). Catalogue, Material Studio, "Our Creations" full pages, 3D visualiser (Three.js/R3F/Drei), and `/admin` UI are next.

---

## 1. Required Vercel Services Integration Fix (Action Needed in `frontend/`)

Right now, `frontend/next.config.ts` calls `getDataSource()` at **build time** (and throws if neither `NEXT_PUBLIC_API_BASE_URL` nor `NEXT_PUBLIC_USE_SAMPLE_DATA=true` is set), and `frontend/src/lib/api/client.ts` always prefixes `NEXT_PUBLIC_API_BASE_URL`.

With the confirmed root **`vercel.json`** (Vercel Services):

1. **Remove the `/api/v1/:path*` rewrite from `frontend/next.config.ts`.** Root `vercel.json` already routes `/api/(.*)` directly to the `backend` service on the same shared domain.
2. **Server-side fetches (Server Components / Route Handlers):** Read **`process.env.BACKEND_URL`** injected automatically by the Vercel Service binding on `frontend` (ONLY at server runtime — never at build time, never in middleware, never in browser code, never manually overridden!).
   ```ts
   // Example server-side resolution (when sample mode is off):
   const url = new URL('/api/v1/categories', process.env.BACKEND_URL);
   ```
3. **Browser-side fetches (Client Components):** Use **same-origin relative URLs** such as `fetch('/api/v1/enquiries', { method: 'POST', ... })` — zero cross-origin hosts or `NEXT_PUBLIC_API_BASE_URL` required in production.
4. **Do NOT crash `next build`** when `BACKEND_URL` is absent during build — `BACKEND_URL` is injected at runtime by Vercel Services.

## 2. Supabase Auth SSR Helpers (`@supabase/ssr`)

Ready-to-copy templates are staged under [`docs/supabase-nextjs-handoff/`](./supabase-nextjs-handoff/README.md) (including the `await supabase.auth.getUser()` session-refresh fix). Put **only** public env vars in `frontend/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Never add `SUPABASE_SECRET_KEY`, `DATABASE_URL`, or a manual `BACKEND_URL` override to `frontend/`.

## 3. Contract Status (`docs/API_REQUIREMENTS.md` → Resolved!)

The NestJS backend now **matches `docs/API_REQUIREMENTS.md` 1:1** — every list response is wrapped in `{ data: [...] }` (and paginated lists include `meta`). See **[docs/api-contract.md](./api-contract.md)** for full details.

## 4. Brand & Integrity Guardrails

- Keep `foundedYear: number | null` dynamic from `GET /api/v1/site-content` until the owners confirm `2000` vs `2018`.
- Never call the manufacturing business a retail showroom.
- Do not add an "Our Manufacturing Process" section.
- No shopping cart, online checkout, or payment gateway.
- Never fake 3D sofas using image recolouring — use real GLB/glTF + Three.js/R3F/Drei dynamically loaded on visualiser routes.
