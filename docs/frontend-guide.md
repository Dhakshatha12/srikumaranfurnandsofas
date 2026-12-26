# Frontend Guide (Elango) — Sri Kumaran Furn and Sofas

> **Owner:** Elango — Complete Frontend & Visual Experience (`frontend/`)
> **Stack Detected:** Next.js `^16.5.3` (App Router), React `^19.3.1`, TypeScript `^6.0.3`, Tailwind CSS `^4.3.5`, `motion ^15.0.3`, Three.js `^0.188.0`, R3F `^9.8.2`, Drei `^10.7.9`, Vitest `^5.1.2`, Playwright `^1.66.1`, Node `24.x`.
> **Current State:** All public pages, procedural 3D visualiser, WhatsApp enquiry drawer, sitemap/robots, security headers, and `BACKEND_URL` service binding are **completed and merged into `main`** (`0882d15` → PR #6 `94ced35`). Admin UI (`/admin`) and live GLB model loading are next.

---

## 1. Vercel Services Integration (Completed in `0882d15`)

The root **`vercel.json`** routes `/api/(.*)` to the `backend` NestJS service and `/(.*)` to the `frontend` Next.js service on one shared domain:

1. **No `/api/v1/:path*` rewrite in `frontend/next.config.ts`** — already removed in `0882d15`.
2. **Server-side fetches (`frontend/src/lib/api/index.ts`):** Guarded with `import 'server-only'` and read **`process.env.BACKEND_URL`** strictly at request time (`await connection()`). Never read `BACKEND_URL` at build time, in middleware, or in browser code, and never manually override it on Vercel.
3. **Browser-side fetches (`frontend/src/components/enquiry/enquiry-dialog.tsx`):** Use **same-origin relative URLs** (`fetch('/api/v1/enquiries', { method: 'POST', ... })`).
4. **Build safety:** `next build` works cleanly with `NEXT_PUBLIC_USE_SAMPLE_DATA=true` and without `BACKEND_URL` set.

## 2. Supabase Auth SSR Helpers (`@supabase/ssr`)

Ready-to-copy templates are staged under [`docs/supabase-nextjs-handoff/`](./supabase-nextjs-handoff/README.md) (including the `await supabase.auth.getUser()` session-refresh fix). Put **only** public env vars in `frontend/.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Never add `SUPABASE_SECRET_KEY`, `DATABASE_URL`, or a manual `BACKEND_URL` override to `frontend/`.

## 3. API Contract Status (Aligned in NestJS Backend)

The NestJS backend matches all 7 frontend endpoints consumed by `frontend/src/lib/api/index.ts` and `enquiry-dialog.tsx`:

- `GET /api/v1/site-settings`
- `GET /api/v1/categories`
- `GET /api/v1/products` & `GET /api/v1/products/:slug`
- `GET /api/v1/materials`
- `GET /api/v1/projects` & `GET /api/v1/projects/:slug`
- `GET /api/v1/testimonials`
- `POST /api/v1/enquiries` (accepts `enquiryChannel: 'whatsapp' | 'manual'`)

See **[docs/api-contract.md](./api-contract.md)** for full request/response details.

## 4. Brand & Integrity Guardrails

- Keep `business.foundedYear` (`1999` in `frontend/src/content/business.ts`) unchanged until the owners confirm `1999` vs `2000` vs `2018`.
- Never call the manufacturing business a retail showroom.
- Do not add an "Our Manufacturing Process" section.
- No shopping cart, online checkout, or payment gateway.
- Never fake 3D sofas using image recolouring — use real GLB/glTF + Three.js/R3F/Drei dynamically loaded on visualiser routes (current visualiser uses procedural Three.js geometry until GLB models are supplied).
