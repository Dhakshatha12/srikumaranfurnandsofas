# Frontend ↔ Backend API Contract (Aligned) — Sri Kumaran Furn and Sofas

> **Status:** Aligned with Elango's `docs/API_REQUIREMENTS.md` and implemented in NestJS (`backend/src/modules/*`).
> **Envelope Rule:** **Every** success response wraps its payload in `{ "data": ... }` (paginated lists also include `"meta"`). Every error returns `{ "error": { code, message, fieldErrors?, requestId } }`.
> **Canonical Prefix:** `/api` (Vercel Services routes `/api/(.*)` → `backend` preserving the full path).

---

## Public Endpoints

| Method | Path | Response Shape | Notes |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/health` | `{ data: { status, service, framework, dataSource, supabaseConnected, environment } }` | Vercel/smoke check (also aliased at `/api/v1/health`) |
| `GET` | `/api/v1/site-content` | `{ data: SiteContentPublic }` | `foundedYear: number \| null`, `heroImage: { wide, tall } \| null`, `whatsappNumber`, `contact`, `colourDisclaimer` |
| `GET` | `/api/v1/categories` | `{ data: SofaCategory[] }` | Published, non-deleted, sorted by `displayOrder` |
| `GET` | `/api/v1/models` | `PaginatedResponse<SofaModelSummary>` | Query: `category`, `featured`, `customisable`, `availability`, `q`, `sort`, `page`, `pageSize` (`1..48`) |
| `GET` | `/api/v1/models/:slug` | `{ data: SofaModelDetail }` | Full gallery, measured `dimensions`, verified `specifications`, `materials` |
| `GET` | `/api/v1/materials` | `{ data: MaterialWithVariants[] }` | Query: `availability`, `type`; includes nested `variants[]`, swatches, close-ups, optional `pbrMaps` |
| `GET` | `/api/v1/creations` | `PaginatedResponse<CustomerProject>` | Query: `category`, `material`, `featured`, `page`, `pageSize`; projects without photos excluded |
| `GET` | `/api/v1/creations/:slug` | `{ data: CustomerProjectDetail }` | Ordered photos, optional `modelSlug`, optional verified `completionDate` |
| `GET` | `/api/v1/testimonials` | `{ data: Testimonial[] }` | Query: `featured`; `verified_consent = true` only (empty list if none) |
| `GET` | `/api/v1/visualizer` | `{ data: VisualiserModelSummary[] }` | Published active GLB models only |
| `GET` | `/api/v1/visualizer/:slug` | `{ data: VisualiserModelManifest }` | GLB URL, compression, `cameraConfig`, `materialSlots`, `compatibleMaterials`, `colourDisclaimer` |
| `POST` | `/api/v1/enquiries` | `201 { data: CreateEnquiryResponse }` | Rate-limited (`10/min/IP`); sanitises input, builds encoded `wa.me` URL (or `null` if number unconfigured), stores privately |

## Authenticated & Admin Endpoints (`Authorization: Bearer <supabase-jwt>`)

All `/api/v1/admin/*` routes enforce `AuthGuard` + `RolesGuard` (`@Roles('admin', 'super_admin')`) and send `Cache-Control: no-store`.

| Method | Path | Access | Notes |
| :---: | :--- | :--- | :--- |
| `GET` | `/api/v1/auth/me` | Authenticated | Returns verified `AuthUserContext` from `public.profiles` |
| `GET` | `/api/v1/admin/users` | `admin`, `super_admin` | Profile list (no role self-escalation allowed) |
| `POST` | `/api/v1/admin/categories` | `admin`, `super_admin` | Validated via `CreateCategoryDto` |
| `POST` | `/api/v1/admin/testimonials` | `admin`, `super_admin` | Rejects `status='published'` unless `verifiedConsent=true` |
| `GET` | `/api/v1/admin/enquiries` | `admin`, `super_admin` | Paginated private enquiries (`?status=`) |
| `PATCH` | `/api/v1/admin/enquiries/:id` | `admin`, `super_admin` | Update `enquiryStatus` & `adminNotes` |
| `POST` | `/api/v1/admin/uploads/plan` | `admin`, `super_admin` | Validates bucket/extension/MIME/size & returns safe UUID path (live signing wired after Supabase setup) |

OpenAPI/Swagger documentation is mounted at `/api/docs` outside production (or when `ENABLE_SWAGGER=true`).

## Answers to Elango's Questions (`docs/API_REQUIREMENTS.md`)

1. **Plain lists wrapped?** **Yes** — every endpoint returns `{ data: ... }`.
2. **Where does the API run?** Same shared domain on **Vercel Services** (`/api/(.*)` → `backend`). Server-side Next.js uses injected **`process.env.BACKEND_URL`**; browser uses relative `/api/v1/...`.
3. **Hero photo shape?** Stored in `site_settings` under key `home.hero_image` as `{ "wide": MediaAsset, "tall": MediaAsset }` (nullable until authentic owner photos are uploaded).
4. **Founding year?** Stored as `business.founded_year` (`null` until owners confirm `2000` vs `2018`).
