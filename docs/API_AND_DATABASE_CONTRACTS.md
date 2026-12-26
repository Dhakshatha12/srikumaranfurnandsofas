# API & Database Contracts — Sri Kumaran Furn and Sofas

> **Document Scope:** Planned PostgreSQL schema, entity relationships, Supabase Storage buckets, Auth/RBAC/RLS permissions, API endpoint definitions, TypeScript request/response payloads, WhatsApp enquiry contract, and shared contract governance.
> **Owners:** Schema, RLS, Storage & API implementation → **Dhakshatha** · API consumption & UI contracts → **Elango** · Shared TypeScript interfaces (`src/types/*`) → **Both must approve changes**.
> **Status:** Proposed contract baseline — **no database tables or API endpoints exist yet.** Decisions `D2`, `D4`, `D6`, `D7`, `D8`, `D9`, `D10`, and `D14` in [README.md](../README.md#9-outstanding-decisions--questions) govern optional fields/tables.

---

## 1. Contract Governance Rules

1. **Single source of truth for names:** Use `snake_case` in PostgreSQL columns/tables and `camelCase` in JSON API DTOs and TypeScript interfaces (mapped strictly in the backend repository layer). Never mix casing within the same payload.
2. **Never bypass contracts or security:** Frontend code must not run raw queries against internal tables or use privileged keys (`SUPABASE_SERVICE_ROLE_KEY`).
3. **Zero hardcoded production data:** All categories, models, specs, images, materials, colour variants, 3D metadata, projects, testimonials, and public contact info come from the backend APIs.
4. **No unverified defaults:** Nullable owner-supplied fields (specs, completion date, testimonial, address, phone, WhatsApp number) stay `null`/omitted until genuinely provided.
5. **Standard error envelope & versioning:** Prefix HTTP endpoints with `/api/v1/` and return consistent error structures (never raw SQL errors or stack traces).
6. **Backward compatibility:** Any field rename, removal, or breaking type change requires updating this document and `src/types/` **before** merging code.

---

## 2. Planned Database Entity Relationship Diagram

```mermaid
erDiagram
    sofa_categories ||--o{ sofa_models : "groups"
    sofa_models ||--o{ sofa_model_images : "has"
    sofa_models ||--o{ model_material_options : "supports"
    materials ||--o{ material_colour_variants : "has"
    materials ||--o{ model_material_options : "linked_to"
    material_colour_variants ||--o{ model_material_options : "optional_variant"
    sofa_models ||--o{ assets_3d : "visualised_by"
    assets_3d ||--o{ asset_3d_slots : "exposes"
    sofa_categories ||--o{ customer_projects : "classifies"
    sofa_models ||--o{ customer_projects : "optional_ref"
    customer_projects ||--o{ customer_project_images : "has"
    materials ||--o{ customer_projects : "optional_ref"
    material_colour_variants ||--o{ customer_projects : "optional_ref"
    user_profiles ||--o{ audit_logs : "performs"
```

---

## 3. PostgreSQL Table Planning (Supabase)

**Shared Conventions:**
- Primary keys: `id uuid primary key default gen_random_uuid()` (except single-row/keyed settings such as `site_content`).
- Timestamps: `created_at timestamptz not null default now()`, `updated_at timestamptz not null default now()` (maintained by trigger).
- Availability / publishing enums (proposed):
  - `publish_status`: `'draft' | 'published' | 'archived'`
  - `availability_status`: `'available' | 'enquiry_only' | 'unavailable'`
  - `user_role`: `'admin'` *(extend with `'customer'` only if `D2` is approved)*
- **RLS MUST be enabled on every table** in `public` before seeding or exposing any endpoint.

| Table | Key Columns (Planned) | Indexes / Constraints | Purpose & Notes |
| :--- | :--- | :--- | :--- |
| **`sofa_categories`** | `id`, `slug` (unique), `name`, `description`, `cover_image_path`, `cover_image_alt`, `display_order`, `availability_status`, `publish_status`, `is_featured` | Unique `slug`; index `(publish_status, availability_status, display_order)` | Extensible categories (L-shaped, U-shaped, 2-seater, 3-seater, recliner, designer, custom, or admin-added). Do not assume all are active at launch. |
| **`sofa_models`** | `id`, `category_id` (FK), `reference_code` (unique), `slug` (unique), `name`, `short_description`, `full_description`, `specifications` (`jsonb`, nullable, validated keys), `available_configurations` (`jsonb`, nullable), `is_customisable` (bool), `is_featured` (bool), `featured_order`, `display_order`, `availability_status`, `publish_status`, `seo_title`, `seo_description` | Unique `slug`, `reference_code`; FK index `category_id`; index `(publish_status, is_featured, featured_order)` | Ready-made & custom sofa catalogue entries. **No** pricing/cart/checkout columns. Specs only when verified. |
| **`sofa_model_images`** | `id`, `model_id` (FK cascade), `storage_path`, `alt_text`, `width`, `height`, `blurhash` (nullable), `is_cover` (bool), `display_order` | FK index `model_id`; partial unique index for one `is_cover = true` per model | Authentic owner-supplied multi-angle photography per model. |
| **`materials`** | `id`, `slug` (unique), `name`, `description`, `care_notes` (nullable), `texture_image_path`, `texture_image_alt`, `closeup_image_path`, `closeup_image_alt`, `pbr_normal_path` (nullable), `pbr_roughness_path` (nullable), `pbr_ao_path` (nullable), `pbr_sheen_path` (nullable), `pbr_tiling_scale` (`jsonb`, nullable), `display_order`, `availability_status`, `publish_status` | Unique `slug`; index `(publish_status, availability_status, display_order)` | Velvet, chenille, bouclé, linen, leather, leatherette, suede, or admin-defined. Authentic physical business sample images prioritised. |
| **`material_colour_variants`** | `id`, `material_id` (FK cascade), `slug`, `name`, `swatch_hex` (validated `#RRGGBB`), `sample_image_path` (nullable), `sample_image_alt` (nullable), `pbr_albedo_path` (nullable), `display_order`, `availability_status`, `publish_status` | Unique `(material_id, slug)`; FK index `material_id` | Individual colour options and availability per fabric. |
| **`model_material_options`** | `id`, `model_id` (FK cascade), `material_id` (FK cascade), `colour_variant_id` (FK nullable), `is_default` (bool), `display_order` | Unique `(model_id, material_id, coalesce(colour_variant_id, zero_uuid))` | Compatible materials/colours per sofa model. |
| **`assets_3d`** | `id`, `model_id` (FK), `version` (int/text), `glb_storage_path`, `file_size_bytes`, `triangle_count` (nullable), `compression_type` (`'none' \| 'draco' \| 'meshopt'`), `camera_defaults` (`jsonb`: position/target/min/max zoom), `fallback_image_path` (nullable), `is_active` (bool), `publish_status` | FK index `model_id`; index `(model_id, is_active, publish_status)` | Optimised GLB/glTF asset metadata & versioning for real-time 3D visualiser. |
| **`asset_3d_slots`** | `id`, `asset_3d_id` (FK cascade), `slot_name` (e.g., `upholstery_primary`), `display_label`, `is_customisable` (bool), `default_material_id` (FK nullable), `default_colour_variant_id` (FK nullable) | Unique `(asset_3d_id, slot_name)` | Maps Blender mesh/material slots cleanly to upholstery options while locking non-fabric parts (e.g., wood/metal legs). |
| **`customer_projects`** | `id`, `slug` (unique), `title`, `category_id` (FK), `model_id` (FK nullable), `model_name_label` (nullable), `material_id` (FK nullable), `material_label` (nullable), `colour_variant_id` (FK nullable), `colour_label` (nullable), `description`, `completion_date` (date, nullable), `is_featured` (bool), `display_order`, `publish_status` | Unique `slug`; indexes on `category_id`, `publish_status`, `is_featured` | **"Our Creations"** — genuine completed customer sofas only. Optional verified `completion_date`. |
| **`customer_project_images`** | `id`, `project_id` (FK cascade), `storage_path`, `alt_text`, `width`, `height`, `is_cover` (bool), `display_order` | FK index `project_id`; one cover per project | Ordered real photographs per customer project. |
| **`testimonials`** | `id`, `project_id` (FK nullable), `customer_display_name` (nullable, consented), `quote`, `verified_consent` (bool, default `false`), `recorded_date` (date, nullable), `is_featured` (bool), `display_order`, `publish_status` | Check constraint: `publish_status != 'published' OR verified_consent = true` | **Genuine reviews only.** DB constraint prevents publishing unconsented reviews. |
| **`site_content`** | `key` (PK, text), `value` (`jsonb`), `is_public` (bool), `updated_by` (FK nullable) | PK on `key`; index `is_public` | Approved editable brand copy, homepage featured settings, public contact info & configurable WhatsApp number (`D8`). Never store secrets here. |
| **`user_profiles`** | `id` (PK, FK → `auth.users.id`), `role` (`user_role`), `display_name`, `is_active` (bool) | Strict RLS (no self-promotion to `admin`) | Role-based access control backing table. **Admin creation restricted to privileged provisioning only.** |
| **`audit_logs`** | `id`, `actor_user_id` (FK nullable), `action` (text), `entity_type`, `entity_id`, `metadata` (`jsonb`, sanitised), `created_at` | Index `(entity_type, entity_id, created_at desc)` | Append-only record of admin mutations (written via trusted server logic; no update/delete allowed). |
| **`whatsapp_enquiries`** *(OPTIONAL — only if `D14` approved)* | `id`, `model_id` (FK nullable), `reference_code`, `category_name`, `material_name`, `colour_name`, `configuration_summary`, `source_path`, `created_at` | Index `created_at desc`; avoid storing unnecessary PII | Optional non-binding enquiry analytics log. Disabled unless `D14` & Privacy Policy (`B7`) are approved. |

> **Future / Conditional Table (only if `D2` approved):** `customer_saved_configurations` (`id`, `user_id`, `model_id`, `slot_selections`, `label`, `created_at`) — strictly scoped by RLS (`auth.uid() = user_id`), zero cart/payment columns.

---

## 4. Authentication, RBAC & RLS Permission Matrix

| Resource | Anonymous (`anon`) | Authenticated Customer *(only if `D2` approved)* | Authorised Admin (`role = 'admin'`, `is_active = true`) |
| :--- | :--- | :--- | :--- |
| `sofa_categories`, `sofa_models`, `sofa_model_images`, `materials`, `material_colour_variants`, `model_material_options`, `assets_3d`, `asset_3d_slots`, `customer_projects`, `customer_project_images` | `SELECT` only where `publish_status = 'published'` | Same as `anon` | Full `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| `testimonials` | `SELECT` only where `publish_status = 'published' AND verified_consent = true` | Same as `anon` | Full CRUD (DB enforces consent before publish) |
| `site_content` | `SELECT` only where `is_public = true` | Same as `anon` | `SELECT`, `UPDATE` (allowlisted keys) |
| `user_profiles` | No access | `SELECT` own row only (cannot modify `role` or `is_active`) | `SELECT` own / controlled provisioning |
| `audit_logs` | No access | No access | `SELECT` only (append via server role / trigger) |
| `whatsapp_enquiries` *(if `D14`)* | No direct read (insert only via rate-limited server endpoint) | No read of others' rows | `SELECT` only |

**Critical RLS Rule:** Admin checks verify membership via a trusted `SECURITY DEFINER` helper (e.g., `public.is_admin()`) reading `user_profiles` with locked `search_path`, **never** trusting user-editable `user_metadata` claims.

---

## 5. Standard API Response & Error Envelopes

### Success Response (Collection)

```ts
export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}
```

### Success Response (Single Resource)

```ts
export interface SingleResponse<T> {
  data: T;
}
```

### Error Response (All Endpoints)

```ts
export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'INTERNAL_ERROR';

export interface ApiErrorResponse {
  error: {
    code: ApiErrorCode;
    message: string;                  // Safe, human-readable message
    fieldErrors?: Record<string, string[]>;
    requestId: string;                // Correlates to structured server logs
  };
}
```

---

## 6. Supabase Storage Architecture

| Bucket | Public Read? | Allowed MIME Types | Max Size *(tune in `D6`)* | Object Path Convention |
| :--- | :---: | :--- | :--- | :--- |
| `sofa-media` | Yes (published) | `image/jpeg`, `image/png`, `image/webp`, `image/avif` | 10 MB | `models/{modelId}/{uuid}-v{n}.{ext}` |
| `material-textures` | Yes (published) | `image/jpeg`, `image/png`, `image/webp` | 10 MB | `materials/{materialId}/{kind}-{uuid}.{ext}` |
| `customer-creations` | Yes (published) | `image/jpeg`, `image/png`, `image/webp`, `image/avif` | 10 MB | `projects/{projectId}/{uuid}.{ext}` |
| `models-3d` | Yes (published) | `model/gltf-binary`, `application/octet-stream` (`.glb` verified) | TBD (`D6`, e.g., 15 MB cap) | `3d/{modelId}/v{version}-{uuid}.glb` |
| `staging-uploads` *(optional)* | No (Admin only) | Same safe allowlists | Match target bucket | `staging/{entity}/{uuid}.{ext}` |

- **Strictly block:** executable files, HTML, un-sanitised SVG uploads, and mismatched extension/magic-byte signatures.
- **Caching:** Set `Cache-Control: public, max-age=31536000, immutable` on versioned UUID object paths.
- **Cleanup:** Deleting/replacing a DB image or GLB record queues safe deletion of orphaned Storage objects so broken links never occur during active reads.

---

## 7. API Endpoint Definitions (`/api/v1`)

> Note: Exact delivery mechanism (REST Route Handlers vs Server Actions vs hybrid for Server Component reads) will be finalised in `D4`. Regardless of transport, **every endpoint/operation below must preserve the exact auth rules, validation, and DTO contracts**.

### 7.1 Public Read & Utility Endpoints (No Auth Required)

| Method | Endpoint | Query / Body | Response DTO | Notes |
| :---: | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/site-content` | `?keys=home,about,contact,whatsapp` | `SiteContentPublic` | Published/public keys only; **zero secrets** |
| `GET` | `/api/v1/categories` | `?includeUnavailable=false` | `SofaCategory[]` | Ordered; only published categories |
| `GET` | `/api/v1/models` | `?category=<slug>&featured=true&customisable=true&availability=...&q=...&page=1&pageSize=12` | `PaginatedResponse<SofaModelSummary>` | Bounded `pageSize` (max 48) |
| `GET` | `/api/v1/models/:slug` | — | `SingleResponse<SofaModelDetail>` | Full galleries, verified specs, compatible materials, `has3dAsset` flag |
| `GET` | `/api/v1/materials` | `?availability=available&modelSlug=...` | `MaterialWithVariants[]` | Includes swatches, close-up URLs & optional PBR metadata |
| `GET` | `/api/v1/creations` | `?category=<slug>&material=<slug>&featured=true&page=1&pageSize=12` | `PaginatedResponse<CustomerProject>` | "Our Creations" real projects only |
| `GET` | `/api/v1/creations/:slug` | — | `SingleResponse<CustomerProjectDetail>` | Ordered multi-photo gallery & optional verified metadata |
| `GET` | `/api/v1/testimonials` | `?featured=true` | `Testimonial[]` | Published + `verified_consent = true` only; empty array if none |
| `GET` | `/api/v1/visualiser/models` | — | `VisualiserModelSummary[]` | Only models with active published 3D assets |
| `GET` | `/api/v1/visualiser/models/:slug` | — | `SingleResponse<VisualiserModelManifest>` | GLB URL, version, compression, camera defaults, slots & compatible PBR options |
| `POST` | `/api/v1/enquiries/whatsapp` | `WhatsAppEnquiryRequest` | `SingleResponse<WhatsAppEnquiryResult>` | Rate-limited; validates refs, builds canonical encoded `wa.me` URL; logs only if `D14` approved |

### 7.2 Admin Endpoints (Require Authenticated Active `admin` Role)

| Domain | Endpoints (Planned) | Notes |
| :--- | :--- | :--- |
| **Auth / Session** | `GET /api/v1/admin/session` | Returns verified admin profile (`no-store`) |
| **Categories** | `GET/POST /api/v1/admin/categories`, `PATCH/DELETE /api/v1/admin/categories/:id`, `POST /api/v1/admin/categories/reorder` | Triggers cache revalidation |
| **Sofa Models** | `GET/POST /api/v1/admin/models`, `GET/PATCH/DELETE /api/v1/admin/models/:id` | Validates unique `slug` & `referenceCode` |
| **Model Galleries** | `POST /api/v1/admin/models/:id/images`, `PATCH/DELETE /api/v1/admin/models/:id/images/:imageId`, `POST .../reorder` | Cover uniqueness enforced |
| **Materials & Colours** | `GET/POST/PATCH/DELETE /api/v1/admin/materials[/:id]`, `POST/PATCH/DELETE /api/v1/admin/materials/:id/variants[/:variantId]` | Availability toggle per fabric/colour |
| **3D Assets & Slots** | `GET/POST/PATCH/DELETE /api/v1/admin/assets-3d[/:id]`, `PUT /api/v1/admin/assets-3d/:id/slots` | Validates GLB metadata & slot mappings |
| **Our Creations** | `GET/POST/PATCH/DELETE /api/v1/admin/creations[/:id]`, image upload/reorder sub-routes | Optional verified completion date |
| **Testimonials** | `GET/POST/PATCH/DELETE /api/v1/admin/testimonials[/:id]` | Blocks `published` without `verifiedConsent: true` |
| **Site Content** | `GET /api/v1/admin/site-content`, `PATCH /api/v1/admin/site-content/:key` | Allowlisted keys & schema validation per key |
| **Uploads** | `POST /api/v1/admin/uploads/sign` | Issues validated, short-lived signed upload URL with size/MIME check |
| **Audit** | `GET /api/v1/admin/audit-logs` | Paginated read-only history |

---

## 8. Core Shared TypeScript Contracts (Illustrative Baseline)

> To be created in `src/types/` during Phase 1/2 only after both developers approve.

### 8.1 Core Domain Types (`src/types/domain.ts`)

```ts
export type PublishStatus = 'draft' | 'published' | 'archived';
export type AvailabilityStatus = 'available' | 'enquiry_only' | 'unavailable';

export interface MediaAsset {
  id: string;
  url: string;
  altText: string;
  width: number;
  height: number;
  isCover?: boolean;
  displayOrder: number;
}

export interface SofaCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  coverImage: MediaAsset | null;
  availabilityStatus: AvailabilityStatus;
  isFeatured: boolean;
  displayOrder: number;
}

export interface MaterialColourVariant {
  id: string;
  slug: string;
  name: string;
  swatchHex: string;                  // "#RRGGBB"
  sampleImageUrl: string | null;
  sampleImageAlt: string | null;
  pbrAlbedoUrl: string | null;
  availabilityStatus: AvailabilityStatus;
}

export interface MaterialWithVariants {
  id: string;
  slug: string;
  name: string;
  description: string;
  careNotes: string | null;
  textureImageUrl: string;
  textureImageAlt: string;
  closeupImageUrl: string | null;
  closeupImageAlt: string | null;
  pbrMaps: {
    normalUrl: string | null;
    roughnessUrl: string | null;
    aoUrl: string | null;
    sheenUrl: string | null;
    tilingScale: { u: number; v: number } | null;
  } | null;
  availabilityStatus: AvailabilityStatus;
  variants: MaterialColourVariant[];
}
```

### 8.2 3D Visualiser Manifest Contract (`src/types/visualiser.ts`)

```ts
export interface VisualiserSlot {
  slotName: string;                   // Matches GLB material/mesh name (e.g., "upholstery_primary")
  displayLabel: string;
  isCustomisable: boolean;
  defaultMaterialId: string | null;
  defaultColourVariantId: string | null;
}

export interface VisualiserModelManifest {
  modelId: string;
  modelSlug: string;
  modelName: string;
  referenceCode: string;
  categoryName: string;
  assetId: string;
  version: string;
  glbUrl: string;
  fileSizeBytes: number;
  compressionType: 'none' | 'draco' | 'meshopt';
  cameraDefaults: {
    position: [number, number, number];
    target: [number, number, number];
    minDistance: number;
    maxDistance: number;
  };
  fallbackImage: MediaAsset | null;
  slots: VisualiserSlot[];
  compatibleMaterials: MaterialWithVariants[];
  colourDisclaimer: string;
}
```

### 8.3 WhatsApp Enquiry Contract (`src/types/whatsapp.ts`)

```ts
export interface WhatsAppEnquiryRequest {
  categoryName?: string;
  modelSlug?: string;
  modelName?: string;
  referenceCode?: string;
  materialName?: string;
  colourName?: string;
  configurationSummary?: string;      // e.g., seating/3D selection summary
  productPath?: string;               // Relative path; server builds canonical URL
  customerMessage?: string;           // Sanitised & length-capped (e.g., max 500 chars)
}

export interface WhatsAppEnquiryResult {
  whatsappUrl: string;                // https://wa.me/<digits>?text=<encoded>
  previewMessage: string;             // Exact human-readable text customer reviews
  canonicalProductUrl: string | null;
}
```

**WhatsApp Message Template (Placeholders Only — No Real Data):**

```text
Hello Sri Kumaran Furn and Sofas,
I would like to enquire about a sofa configuration:

• Category: [CATEGORY_NAME]
• Model: [MODEL_NAME]
• Reference ID: [REFERENCE_CODE]
• Material: [MATERIAL_NAME]
• Colour: [COLOUR_NAME]
• Configuration: [CONFIGURATION_SUMMARY]
• Link: [CANONICAL_PRODUCT_URL]
• Note: [CUSTOMER_MESSAGE]
```

- Omitted/empty optional fields **must** be stripped cleanly (no `undefined`, `null`, or blank bullets).
- `customerMessage` is sanitised against control characters and strictly length-bounded.
- The customer **always reviews and manually sends** the message in WhatsApp. No background or automated API messaging.
