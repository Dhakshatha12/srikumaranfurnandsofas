# Sri Kumaran Furn and Sofas

> **Crafting Comfort Since 2018**

**Single Source of Truth — Architecture, Product Specification & Team Collaboration Guide**

| Field | Value |
| :--- | :--- |
| **Project** | Sri Kumaran Furn and Sofas |
| **Tagline** | Crafting Comfort Since 2018 |
| **Established** | 2018 |
| **Business Type** | Sofa Manufacturing Business (customised and ready-made sofas) |
| **Product Model** | Digital Product Showcase, Customisation Experience & WhatsApp Enquiry Platform |
| **Repository Status** | Documentation-only stage — **no application code, configuration, or assets have been implemented** |
| **Current Phase** | Pre-approval draft (all roadmap phases marked `NOT STARTED`) |
| **Developers** | Dhakshatha (Frontend & Visual Experience) · Elango (Architecture, Backend & Integration) |
| **Document Status** | Pending joint review and approval by both Dhakshatha and Elango |

---

> **CRITICAL: Documentation-Only Gate**
>
> This workspace currently contains only this `README.md` (no `.git` history, source directories, dependencies, Supabase configuration, or placeholder files exist yet).
>
> **Do NOT start project implementation** — including scaffolding Next.js, creating frontend components, installing packages, or configuring Supabase — until this document has been reviewed, unresolved decisions have been agreed upon, and **both Dhakshatha and Elango** have approved it.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Company Information & Content Guardrails](#2-company-information--content-guardrails)
3. [Product Vision](#3-product-vision)
4. [Design & UI/UX Requirements](#4-design--uiux-requirements)
5. [Core Feature Specifications](#5-core-feature-specifications)
   - [5.1 Sofa Categories](#51-sofa-categories)
   - [5.2 Fabric & Material Studio](#52-fabric--material-studio)
   - [5.3 Real Customer Project Gallery — "Our Creations"](#53-real-customer-project-gallery--our-creations)
   - [5.4 Interactive 3D Sofa Visualiser](#54-interactive-3d-sofa-visualiser)
   - [5.5 WhatsApp Enquiry Integration](#55-whatsapp-enquiry-integration)
6. [Architecture & Technology Stack](#6-architecture--technology-stack)
7. [Admin Dashboard & Security Architecture](#7-admin-dashboard--security-architecture)
8. [Performance, Reliability & Quality Requirements](#8-performance-reliability--quality-requirements)
9. [Proposed Project Structure](#9-proposed-project-structure)
10. [Simultaneous Development & Collaboration Guide](#10-simultaneous-development--collaboration-guide)
    - [10.1 Initial Developer Division](#101-initial-developer-division)
    - [10.2 File, Directory & Shared Component Ownership](#102-file-directory--shared-component-ownership)
    - [10.3 Database Schema & API/Data Contracts](#103-database-schema--apidata-contracts)
    - [10.4 Branching Strategy & Naming Conventions](#104-branching-strategy--naming-conventions)
    - [10.5 Commit Message Conventions](#105-commit-message-conventions)
    - [10.6 Pull Request Process & Merge Rules](#106-pull-request-process--merge-rules)
    - [10.7 Integration Testing](#107-integration-testing)
    - [10.8 Conflict Prevention & Resolution](#108-conflict-prevention--resolution)
11. [Development Workflow & Environment Variables](#11-development-workflow--environment-variables)
12. [Implementation Roadmap](#12-implementation-roadmap)
13. [Unresolved Decisions Requiring Agreement](#13-unresolved-decisions-requiring-agreement)
14. [Document Approval & Sign-Off](#14-document-approval--sign-off)

---

## 1. Project Overview

**Sri Kumaran Furn and Sofas** is a sofa manufacturing business established in **2018**, specialising in **sofa manufacturing, customised sofa manufacturing, and ready-made sofa collections**.

This project aims to deliver a premium, highly interactive digital sofa design and enquiry experience — enabling customers to explore sofa models, inspect authentic upholstery materials, visualise configurations in 3D, view real completed projects, and send structured customisation enquiries directly via WhatsApp.

### What This Platform Is — and Is Not

| In Scope | Out of Scope (Explicitly Excluded) |
| :--- | :--- |
| Editorial brand & company presentation | Shopping cart |
| Sofa category & model showcase | Online checkout flow |
| Detailed product galleries & real project archives | Online payment gateway or payment processing |
| Interactive fabric, texture & colour exploration | Order management / invoice / shipping engine |
| Interactive 3D sofa colour & material visualiser | Customer user accounts / wishlists (unless approved later) |
| Structured WhatsApp click-to-chat enquiries | Generic e-commerce features unnecessary for enquiry-led manufacturing |
| Admin dashboard for managing catalogue & site content | An "Our Manufacturing Process" section (excluded at this stage) |

### Core Customer Journey

```text
Discover Brand  →  Explore Categories & Models  →  Inspect Fabrics & Textures
       →  Visualise in 3D (Colour / Material)  →  Review "Our Creations"
       →  Generate & Review WhatsApp Enquiry  →  Manually Send to Business
```

---

## 2. Company Information & Content Guardrails

All developers, designers, and content contributors must follow these rules strictly to keep the website truthful and aligned with the business identity.

### Confirmed Information

| Attribute | Confirmed Value |
| :--- | :--- |
| **Business Name** | Sri Kumaran Furn and Sofas |
| **Tagline** | Crafting Comfort Since 2018 |
| **Year Established** | 2018 |
| **Services** | Sofa manufacturing, customised sofa manufacturing, and ready-made sofa collections |
| **Business Type** | Manufacturing business (**not** a retail showroom) |
| **Photography Source** | Authentic business photographs supplied by the owners |

### Mandatory Content Restrictions

- **Do NOT describe the manufacturing unit as a retail showroom** in UI copy, page titles, metadata, structured data, or documentation. Use neutral, accurate phrasing (e.g., *manufacturing business*, *workshop/unit*, *physical material samples*, *company-supplied fabric samples*).
- **Do NOT add an "Our Manufacturing Process" section** at this stage. Do not reserve navigation items, routes, or placeholder copy for it unless formally approved by the owners later.
- **Do NOT invent unconfirmed business details**, including:
  - Physical address, city, service area, or Google Maps coordinates.
  - Phone number, WhatsApp number, email address, or social media handles.
  - Business hours or appointment policies.
  - Number of customers served, sofas delivered, or projects completed.
  - Years of individual artisan or founder experience.
  - Customer names, testimonials, reviews, or project completion dates.
  - Pricing, warranty durations, lead times, or delivery guarantees.
- **Do NOT present generic stock photographs as actual company projects** or completed customer deliveries.

### Pending Owner-Supplied Information

Until the owners provide verified details, the corresponding UI elements must remain configurable through the admin dashboard / environment variables or omitted until populated:

- Official business WhatsApp number (international format).
- Official contact details, operating hours, and location (if to be published).
- High-resolution logo files, brand guidelines, and authorised typography choices.
- Authentic sofa model photography, category availability, and model reference IDs.
- Authentic physical fabric/upholstery sample photographs and available colour variants.
- Approved real customer project photographs, metadata, and any verified testimonials.
- Custom 3D sofa geometry (GLB/glTF) or reference dimensions/photographs for 3D modelling.
- Domain name, legal notices, and privacy policy text (as needed for launch).

---

## 3. Product Vision

The platform must provide a refined, interactive digital sofa design experience encompassing ten core pillars:

1. **Premium Homepage & Brand Presentation** — Editorial storytelling centred on Sri Kumaran Furn and Sofas and *Crafting Comfort Since 2018*.
2. **About the Company** — Factual story reflecting the business's experience in sofa manufacturing and customisation since 2018, strictly within verified details.
3. **Sofa Categories & Collections** — Extensible, admin-managed catalogue organised by sofa category with configurable availability.
4. **Detailed Sofa Model Galleries** — Rich model detail pages featuring authentic multi-angle photography, material options, specifications (when verified), and enquiry actions.
5. **Real Customer Projects ("Our Creations")** — Dedicated showcase of genuine sofas manufactured or customised for customers.
6. **Fabric & Upholstery Material Exploration** — Dedicated material studio explaining upholstery characteristics using authentic sample photography.
7. **Material Texture & Colour Selection** — Smooth inspection of texture close-ups and available colour variants across models.
8. **Interactive 3D Sofa Colour Visualiser** — Real-time browser-based 3D inspection and material/colour customisation using optimised GLB/glTF assets and PBR textures.
9. **WhatsApp-Based Customisation Enquiries** — Structured, pre-filled click-to-chat enquiry generator reviewed and sent manually by the customer.
10. **Admin Dashboard** — Protected content management interface enabling authorised administrators to maintain the catalogue, materials, 3D assets, customer projects, and site content.

### Authenticity Standard

Authentic company photographs and actual sofa designs always take priority. Where temporary placeholders are strictly required during local development, they must be visually tagged as development fixtures, stored outside production galleries, and **never** deployed as real company work.

---

## 4. Design & UI/UX Requirements

The website must feel like an **established, premium international furniture brand** — never like a generic template or AI-generated landing page.

### Design Direction

| Emulate (Design Principles) | Avoid (Anti-Patterns) |
| :--- | :--- |
| Editorial-quality layouts with strong visual hierarchy | Generic AI-generated landing-page layouts |
| Refined, legible typography pairing (consistent scale & weights) | Inconsistent typography or too many font families |
| Warm, sophisticated, restrained colour palette | Excessive or neon gradients |
| Generous whitespace, deliberate pacing & strong composition | Overloaded, cluttered sections |
| Crisp, high-resolution, colour-accurate photography | Low-resolution or unauthentic stock imagery |
| Subtle, architectural surfaces & crisp hairline dividers | Excessive glassmorphism, heavy blur, or heavy drop shadows |
| Thoughtful, restrained corner radii matching furniture geometry | Excessive rounded "pill/card" containers everywhere |
| Purposeful, cohesive desktop & mobile experiences | Unnecessary UI widgets, badges, or decorative clutter |
| Intentional, physically grounded motion | Random, distracting, or gimmicky animations |

### Animation & Interaction Requirements

Animations must reinforce craft, tactility, and spatial continuity — never slow down reading or navigation. **Framer Motion** is the planned animation library where appropriate.

| Interaction Area | Expected Behaviour |
| :--- | :--- |
| **Page Transitions** | Subtle, fast transitions between routes without blocking initial paint or causing layout shifts. |
| **Scroll-Based Animations** | Restrained scroll-linked parallax or section progress cues anchored to layout geometry. |
| **Image Reveals** | Gentle opacity/clip reveals timed so imagery feels crisp and weighted, not sluggish. |
| **Product Gallery Transitions** | Fluid switching between angles/thumbnails with smooth crossfades, keyboard support, and zoom transitions. |
| **Fabric Selection Transitions** | Responsive visual feedback when toggling material families, texture close-ups, and colour swatches. |
| **Smooth Sliders** | Gesture-friendly horizontal carousels/sliders (touch, trackpad, mouse drag, and arrow buttons) with snap alignment. |
| **Hover Interactions** | Refined image scale, subtle border/underline shifts, and tactile button cues on pointer-capable devices only. |
| **Loading States** | Clean skeleton placeholders or tonal shimmer blocks matching final aspect ratios to prevent CLS; dedicated progress indicators for 3D model loading. |
| **Responsive Mobile Interactions** | Thumb-reachable controls, natural swipe gestures, zero hover-dependent flows, and safe-area respect across screen sizes. |

### Reduced Motion & Accessibility

- Respect `prefers-reduced-motion: reduce` globally (e.g., via Framer Motion's `<MotionConfig reducedMotion="user">` and matching CSS rules). When reduced motion is enabled, disable parallax/continuous movement and simplify transitions to instant or brief opacity fades.
- Maintain WCAG 2.1 AA contrast targets for text, controls, and active states.
- Ensure complete keyboard navigation (visible focus indicators, logical tab order, Escape to close modals/drawers/lightboxes, arrow keys for galleries and swatches).
- Provide descriptive `alt` text for product, material, and project photography, and meaningful accessible labels for icon-only controls and 3D viewport actions.

---

## 5. Core Feature Specifications

### 5.1 Sofa Categories

The catalogue must use an **extensible, database-driven category structure** managed entirely through the admin dashboard.

**Initial candidate categories (configurable — do NOT assume all are currently available):**

- L-shaped sofas
- U-shaped sofas
- Two-seater sofas
- Three-seater sofas
- Recliner sofas
- Designer sofas
- Custom sofa models

**Requirements:**

- Each category must support an **availability/visibility flag** (e.g., active, hidden, or enquiry-only/coming soon — exact enum to be agreed in schema design), display order, slug, title, description, and cover image.
- Administrators can create, rename, reorder, enable/disable, or archive categories without code changes.
- Frontend navigation, category pages, and filters must render dynamically from published, available categories only.
- Empty or unavailable categories must never show broken pages or misleading availability claims.

### 5.2 Fabric & Material Studio

A dedicated material exploration experience allowing customers to compare upholstery fabrics and finishes before making an enquiry.

**Possible material types (extensible via admin):**

- Velvet
- Chenille
- Bouclé
- Linen
- Leather
- Leatherette
- Suede
- Additional materials configured by administrators

**Per-material data model requirements:**

| Field | Required / Optional | Notes |
| :--- | :--- | :--- |
| **Material Name** | Required | Clear, customer-facing name (e.g., material family/collection) |
| **Description** | Required | Factual feel, weave/finish notes, and care guidance if confirmed |
| **High-Resolution Texture Photograph** | Required | Authentic business sample photograph prioritised |
| **Texture Close-Up** | Required / Recommended | Macro detail view for inspecting weave, grain, or nap |
| **Colour Variants** | Required | Name, swatch hex/preview, sample photo, and individual availability |
| **Availability Status** | Required | Admin-controlled flag per material and colour variant |
| **Optional PBR Maps** | Optional | Base colour/albedo, normal, roughness, AO/sheen maps for 3D visualiser |
| **Associated Sofa Models** | Optional | Mapping linking materials/colours to compatible sofa models |

**Experience & Authenticity Rules:**

- Provide smooth animated sliders and galleries for inspecting full textures and macro close-ups side by side or in detail view.
- Clearly note that on-screen colour rendering may vary slightly by device display calibration compared to physical fabric samples.
- **Prioritise actual physical fabric samples supplied by the business** over synthetic or generic swatch photos.

### 5.3 Real Customer Project Gallery — "Our Creations"

A dedicated section explicitly named **"Our Creations"** showcasing **actual sofas manufactured or customised for real customers**.

**Per-project data requirements:**

- Project title
- Sofa category (linked to category taxonomy)
- Model name (linked to model if applicable, or custom label)
- Multiple photographs (ordered gallery with cover image)
- Upholstery material
- Colour
- Description
- Completion date *(optional — display only when verified and provided)*
- Customer testimonial *(optional — display only when genuinely provided and consented)*

**Functional Requirements:**

- Responsive gallery layout tailored to varying portrait/landscape framing without harsh cropping.
- Filtering by sofa category, material, or featured status (driven by available data).
- Full-screen image zoom / lightbox viewer with smooth transitions, pinch-to-zoom on mobile, and keyboard navigation.
- Direct CTA from any creation to enquire about a similar configuration via WhatsApp.
- **Strict Integrity Rule:** Never invent customer names, project stories, completion dates, or testimonials.

### 5.4 Interactive 3D Sofa Visualiser

The 3D visualiser is a flagship differentiator and must deliver a **genuine, real-time 3D experience** — never fake 3D effects simulated with flat images or sprite sheets.

**Preferred Stack:**

- **Three.js**
- **React Three Fiber** (with supporting ecosystem packages to be finalised in Phase 1)
- **GLB / glTF 2.0** 3D models
- **PBR (Physically Based Rendering) material textures**

**Customer Capabilities:**

1. Select from available 3D-enabled sofa models.
2. Rotate and orbit freely around the sofa with damped camera controls.
3. Zoom in and out within sensible min/max bounds (to prevent clipping or getting lost).
4. Switch fabric/upholstery materials on designated upholstery meshes (keeping legs/wood/metal trim accurate).
5. Change sofa colours across available variants.
6. Preview realistic texture variations (weave scale, sheen, roughness, and normal detail).
7. Reset the configuration and camera view to defaults.
8. Save or share the selected configuration (via shareable URL parameters or pre-filled **WhatsApp enquiry** payload).

**3D Asset Preparation & Blender Pipeline:**

- **Blender** may be used to model, clean up topology, unwrap UVs consistently (real-world texel density so fabric weaves tile naturally), assign cleanly named mesh material slots (e.g., `upholstery_primary`, `cushions_accent`, `frame_legs`), bake lighting/AO where beneficial, and export optimised **GLB/glTF 2.0** files.
- Models must reflect **actual Sri Kumaran Furn and Sofas designs** with realistic proportions.

**Role of Higgsfield & Visual Media Tooling:**

| Asset Type | Appropriate Source / Tool | Rule |
| :--- | :--- | :--- |
| Actual sofa models & completed deliveries | Owner-supplied real photography | Mandatory primary truth |
| Fabric & upholstery texture samples | High-res scans/photos of physical business samples | Mandatory primary truth |
| Interactive 3D sofa models | Custom GLB/glTF prepared/optimised (e.g., Blender) | Required for visualiser |
| Atmospheric brand/campaign visuals | Higgsfield (optional, selective) | **Never** a substitute for real product photography, "Our Creations", or functional 3D models |

**Optimisation Requirements (Target Budgets — validate during Phase 6):**

- Geometry compression (e.g., Meshopt or Draco — choice to be finalised) and clean polygon budgets suitable for mid-range mobile GPUs.
- Compressed GPU-friendly textures (e.g., KTX2 / Basis Universal or optimised WebP/JPEG fallback depending on browser/decoder trade-offs) with power-of-two dimensions.
- Lazy/dynamic loading of the entire 3D bundle only when the user navigates to or activates the visualiser.
- Proper disposal of geometries, materials, and textures on model switch or unmount to prevent WebGL memory leaks.
- Throttled/capped device pixel ratio (e.g., `dpr={[1, 2]}` or adaptive scaling) and controlled lighting/shadow complexity (prefer baked environment lighting/HDRIs over expensive real-time shadow maps on mobile).
- Clear loading progress state (percentage or stage indicator) while streaming GLB and PBR assets.

**Fallback Behaviour:**

- Detect WebGL unavailability, context loss (`webglcontextlost`), low-memory crashes, or failed asset downloads gracefully.
- Render a React Error Boundary and user-friendly fallback showing authentic 2D sofa photographs, material swatches, and the WhatsApp enquiry action — never a blank canvas or cryptic stack trace.
- Include a clear notice explaining that 3D lighting and screen calibration can differ slightly from physical fabrics.

### 5.5 WhatsApp Enquiry Integration

Customers enquire directly via WhatsApp using a **properly URL-encoded click-to-chat URL** (`https://wa.me/<BUSINESS_WHATSAPP_NUMBER>?text=<ENCODED_MESSAGE>`).

**Supported Enquiry Payload Fields:**

| Field | Description |
| :--- | :--- |
| **Sofa Category** | Selected category name (e.g., configurable category) |
| **Model Reference** | Selected model name (if enquiring about a specific model or creation) |
| **Material** | Selected upholstery fabric/material name |
| **Colour** | Selected colour variant name |
| **Selected Configuration** | Configuration summary (e.g., seating layout, customisation note, or 3D preset) |
| **Product Reference ID** | Unique reference ID / SKU-equivalent catalogue ID for internal tracking |
| **Website Product Link** | Canonical deep link to the product, creation, or configured visualiser URL |
| **Optional Customer Message** | Free-text note added by the customer (sanitised & length-limited) |

**Illustrative Message Template (Placeholders Only — No Real Data):**

```text
Hello Sri Kumaran Furn and Sofas,
I would like to enquire about a sofa configuration:

• Category: [SELECTED_CATEGORY]
• Model: [MODEL_NAME]
• Reference ID: [PRODUCT_REF_ID]
• Material: [SELECTED_MATERIAL]
• Colour: [SELECTED_COLOUR]
• Configuration: [SELECTED_CONFIGURATION]
• Link: [CANONICAL_PRODUCT_URL]
• Note: [OPTIONAL_CUSTOMER_MESSAGE]
```

**Interaction & Security Rules:**

- Always show a clear **review preview** of the message (or summary of selected fields) before launching WhatsApp.
- The customer **must manually review and send** the message inside WhatsApp — no automated messaging APIs or background sends.
- URL-encode all dynamic values cleanly (`encodeURIComponent`) and safely handle optional/omitted fields (do not send `undefined`, `null`, or empty bullet lines).
- Store the business WhatsApp number in configuration (environment variable and/or admin-managed public setting — format normalised to digits only with country code).
- **Never** expose private API keys, tokens, or WhatsApp secrets in frontend bundles.

---

## 6. Architecture & Technology Stack

### High-Level Architecture Overview

```mermaid
flowchart LR
    Customer["Customer Browser (Desktop / Mobile)"]
    Admin["Authorised Admin Browser"]

    subgraph Frontend["Next.js Web Application"]
        Pages["Showcase, Catalogue, Materials & Our Creations"]
        Motion["Framer Motion Interaction Layer"]
        Visualiser["3D Visualiser (Dynamic: Three.js + R3F)"]
        WABuilder["WhatsApp Click-to-Chat URL Builder"]
        AdminUI["Admin Dashboard (Protected Routes)"]
    end

    subgraph Supabase["Supabase Platform"]
        DB[("PostgreSQL + Row Level Security")]
        Auth["Supabase Auth (Admin Only)"]
        Storage["Supabase Storage (Photos, Textures, GLB)"]
    end

    WhatsApp["WhatsApp (wa.me Click-to-Chat)"]

    Customer --> Pages
    Customer --> Visualiser
    Pages --> Motion
    Pages --> WABuilder
    Visualiser --> WABuilder
    WABuilder -->|"Manual review & send"| WhatsApp

    Admin --> AdminUI
    AdminUI --> Auth
    AdminUI --> DB
    AdminUI --> Storage

    Pages -->|"Read published content"| DB
    Pages -->|"Fetch optimised media"| Storage
    Visualiser -->|"Stream GLB & PBR maps"| Storage
```

### Technology Stack Matrix

This matrix explicitly separates **confirmed architectural direction** from **implementation decisions still subject to team agreement**.

| Layer | Technology | Status | Notes / Open Choices |
| :--- | :--- | :--- | :--- |
| **Frontend Framework** | Next.js | Proposed Architecture | Router choice (App Router recommended), exact version & rendering strategy (SSR/SSG/ISR) to be confirmed in Phase 1. |
| **UI Library** | React | Proposed Architecture | Exact version aligned with chosen Next.js release. |
| **Language** | TypeScript | Proposed Architecture | Strict mode (`"strict": true`) recommended. |
| **Styling** | Tailwind CSS | Proposed Architecture | Version (v3 vs v4), design token structure, and whether to add headless UI primitives (e.g., Radix) TBD. |
| **Animations** | Framer Motion | Preferred Direction | Confirm exact package version and integration with Next.js Server/Client Component boundaries. |
| **3D Engine** | Three.js | Preferred Technology | Confirm exact version compatibility with R3F and React. |
| **React 3D Bindings** | React Three Fiber | Preferred Technology | Helper libraries (e.g., `@react-three/drei`), Draco/Meshopt/KTX2 loaders, and lighting rig setup TBD. |
| **3D Assets & Materials** | GLB / glTF 2.0 + PBR textures | Preferred Standard | Compression format (Draco vs Meshopt, KTX2 vs WebP) and hosting CDN strategy TBD. |
| **3D Preparation Tool** | Blender | Optional Asset Tool | External offline pipeline for modelling, UV prep, and optimisation. |
| **Marketing Visuals** | Higgsfield | Optional Media Tool | Restricted strictly to supplementary cinematic/brand visuals, never real product/project substitutes. |
| **Backend Platform** | Supabase | Proposed Architecture | Region selection, environments (dev/staging/prod), and plan tier TBD. |
| **Database** | Supabase PostgreSQL | Proposed Architecture | Migration tool (Supabase CLI) and direct SDK vs ORM (e.g., Drizzle/Prisma) TBD. |
| **Authentication** | Supabase Auth | Proposed Architecture | Admin-only accounts; MFA enforcement and invite/provisioning flow TBD. |
| **Object Storage** | Supabase Storage | Proposed Architecture | Bucket layout, public vs signed URLs, image transformation usage, and CDN caching TBD. |
| **Unit / Component Tests** | Vitest | Proposed Architecture | Testing Library pairing & coverage thresholds TBD. |
| **End-to-End Tests** | Playwright | Proposed Architecture | Target browser matrix, mobile viewport profiles & CI execution TBD. |
| **Linting / Formatting / Type Check** | ESLint, `tsc --noEmit` (formatter TBD) | Subject to Implementation Decision | Choose Prettier vs ESLint stylistic vs Biome and pre-commit hooks (e.g., Husky/lint-staged). |
| **Package Manager** | TBD (`pnpm` or `npm`) | Subject to Implementation Decision | Must be locked to a single tool across both developers once Phase 1 begins. |
| **Hosting & Deployment** | TBD (e.g., Vercel or equivalent) | Subject to Implementation Decision | Must support Next.js features, preview deployments, and environment isolation. |
| **CI/CD** | TBD (e.g., GitHub Actions) | Subject to Implementation Decision | Automated lint, type-check, Vitest, build, and Playwright checks on PRs. |
| **Analytics & Error Monitoring** | TBD | Subject to Implementation Decision | Privacy-conscious monitoring (e.g., Sentry, web vitals telemetry) if approved. |

### Architectural Principles

- **Server-first, minimal client JS:** Keep static/content shells as Server Components (if App Router is confirmed); isolate interactivity, animations, and 3D canvases to leaf Client Components.
- **Database-driven flexibility:** Categories, sofa models, materials, colours, creations, availability flags, featured items, and editable brand copy live in Supabase — not hardcoded across components.
- **Contract-first parallelisation:** Shared TypeScript interfaces and mock/fixture adapters decouple UI development from backend wiring.
- **Graceful degradation:** Every external boundary (Supabase, Storage media, WebGL/3D, WhatsApp links) has explicit loading, empty, error, and fallback states.

---

## 7. Admin Dashboard & Security Architecture

The admin dashboard is a **private, protected interface** strictly for authorised Sri Kumaran Furn and Sofas administrators.

### Planned Admin Capabilities

1. **Manage sofa categories** — create, edit, reorder, toggle availability/visibility, archive.
2. **Create and update sofa models** — titles, slugs, reference IDs, descriptions, dimensions/specs (when confirmed), category links, draft/published state.
3. **Upload product photographs** — validated image uploads with progress, compression/sizing checks, and alt text.
4. **Manage product image galleries** — reorder images, designate cover images, remove outdated photos.
5. **Manage fabrics and textures** — material metadata, high-res swatches, close-up macro images, optional PBR maps.
6. **Manage colour variants** — variant names, swatch previews, sample photos, availability toggles, model mappings.
7. **Manage 3D model assets** — upload/link GLB files, map material mesh slots to fabrics/colours, manage asset versions and preview status.
8. **Manage customer project galleries ("Our Creations")** — project metadata, ordered photos, optional verified completion date & testimonial, publish controls.
9. **Feature selected products** — control which models/creations are highlighted on the homepage or category hubs.
10. **Update website content** — editable approved copy blocks (brand messaging, configurable public contact/WhatsApp number, SEO metadata).
11. **Control product and material availability** — toggle active/unavailable/hidden states without deleting historical records.
12. **Draft vs Published workflow** *(recommended)* — prevent half-complete entries from going live prematurely.

### Authentication & Authorisation Requirements

- **Supabase Auth** exclusively for authorised administrators (disable public self-signup completely).
- Enforce role/allowlist checks (e.g., `admin_users` / custom role claim) — **never** treat "any authenticated Supabase user" as an admin by default.
- Protect admin routes with server-side session verification (not client-side redirects alone).
- Strongly consider **MFA** for administrator accounts and session expiration/inactivity controls.
- Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side (Edge Functions / secure server handlers only); **never** import or expose it in client bundles or `NEXT_PUBLIC_*` variables.

### Supabase Row Level Security (RLS) Policy Matrix

RLS **must be enabled on every table** in the `public` schema before any data is seeded or exposed.

| Resource / Table Group | Public / Anonymous (`anon`) | Authorised Admin |
| :--- | :--- | :--- |
| Categories, Sofa Models, Galleries, Fabrics, Colours, 3D Assets, Our Creations | `SELECT` **only** where published / visible (exact draft policy finalised in schema design) | Full `SELECT`, `INSERT`, `UPDATE`, `DELETE` |
| Site Content & Public Config (e.g., public WhatsApp number) | `SELECT` approved public fields only | `SELECT`, `UPDATE` |
| Admin Role / Membership Table | No access | Read own / restricted admin management |
| Audit Logs *(if implemented)* | No access | `SELECT` only (append via trusted server logic) |

### Storage Security Requirements

- Separate Storage buckets logically (e.g., `sofa-media`, `material-textures`, `customer-creations`, `models-3d`, and optionally `draft-uploads` / private staging).
- Public read access only for published, customer-facing assets; write/update/delete restricted strictly to authorised administrators via Storage RLS policies.
- Validate **MIME type, file extension, and maximum file size** on upload (images: safe raster formats; 3D: `.glb`/`.gltf`; block SVGs with unsanitised scripts and executable files).
- Use deterministic, collision-safe object paths (e.g., UUID or slug + timestamp prefix) and clean up orphaned assets safely.
- Apply aggressive immutable cache headers for versioned asset filenames.

---

## 8. Performance, Reliability & Quality Requirements

Performance is a first-class product requirement. Visual richness must **never** sacrifice mobile responsiveness or usability.

### Target Core Web Vitals (Benchmarks to Verify Before Launch)

| Metric | Target | Focus Area |
| :--- | :--- | :--- |
| **LCP** (Largest Contentful Paint) | ≤ 2.5 s | Priority hero image, preloading, fast server response, optimised formats |
| **INP** (Interaction to Next Paint) | ≤ 200 ms | Lean client JS, avoid main-thread blocking during transitions & swatch switches |
| **CLS** (Cumulative Layout Shift) | ≤ 0.1 | Explicit image/media aspect ratios, reserved slider/canvas space, stable font loading |

### Mandatory Engineering Standards

- **Optimised Images:** Serve modern formats (AVIF/WebP with fallbacks), compress source uploads, and avoid oversized raw camera files.
- **Responsive Image Delivery:** Configure `sizes` and responsive `srcset` (e.g., via Next.js `<Image>` or approved CDN loader) for every viewport width.
- **Lazy Loading:** Lazy-load below-the-fold imagery, secondary galleries, modals, and non-critical drawers; prioritise only above-the-fold LCP media.
- **Code Splitting:** Split routes and heavy feature panels naturally; avoid bundling admin or testing code into public pages.
- **Dynamic Loading of 3D Functionality:** Dynamically import the 3D visualiser bundle (`ssr: false` / lazy boundary) so Three.js and R3F never inflate homepage or catalogue initial loads.
- **Optimised GLB Files:** Compress geometry, strip unused Blender metadata/cameras/lights, and cap triangle counts for mobile stability.
- **Texture Compression:** Optimise texture dimensions and bit depths (PBR maps compressed appropriately for web/GPU delivery).
- **Minimal JavaScript Overhead:** Audit bundle sizes before Phase 10; prefer CSS transitions for trivial micro-interactions and avoid heavy redundant libraries.
- **Avoid Unnecessary Re-renders:** Memoise derived 3D scene props/materials, isolate animation/hover state to leaf components, and keep global React context minimal.
- **Smooth Mobile Interactions:** Test real scroll, slider drag, image zoom, and 3D orbit/pinch performance on mid-range mobile devices, not just high-end laptops.
- **Appropriate Caching:** Apply ISR/revalidation or cache headers for catalogue reads and immutable caching for versioned media/GLB assets; invalidate cleanly after admin updates.
- **Error Boundaries:** Wrap major interactive zones (especially the 3D visualiser, galleries, and admin forms) with resilient error boundaries.
- **Loading & Fallback States:** Provide intentional skeleton loaders, asset-streaming progress indicators, empty-state messaging, and WebGL/offline fallbacks across every async boundary.

### Testing & Quality Strategy

- **Unit & Integration Tests (Vitest):** Pure utilities (especially WhatsApp URL builder/encoder, input validation, slug/reference formatting, availability filtering, config parsers) and critical UI interaction components.
- **End-to-End Tests (Playwright):** Key customer journeys (homepage → category → model detail → material studio → Our Creations lightbox → WhatsApp enquiry URL verification), 3D fallback behaviour, admin auth gating, and responsive mobile viewports.
- **Static Quality Gates:** Strict TypeScript (`tsc --noEmit`), ESLint rules (including accessibility & React hooks checks), and production build verification on every PR.
- **Manual Visual & Device QA:** Verify typography, photography framing, motion smoothness, `prefers-reduced-motion`, keyboard navigation, and 3D shader/material fidelity on real desktop and mobile hardware.

---

## 9. Proposed Project Structure

> **PROPOSED ONLY — NOT YET CREATED.**
>
> None of the directories or files below exist yet. They represent the recommended structure for team agreement before Phase 1 scaffolding begins. Exact route names and conventions (e.g., Next.js App Router vs alternatives) are listed in [Section 13](#13-unresolved-decisions-requiring-agreement).

```text
srikumaranfurnandsofas/
├── README.md                          # Single source of truth (this file)
├── .env.example                       # Proposed template for env vars (no real secrets)
├── next.config.*                      # Next.js configuration (images, headers, etc.)
├── tsconfig.json                      # Strict TypeScript config
├── tailwind.config.*                  # (If Tailwind v3) Theme tokens; CSS-first if v4
├── vitest.config.*                    # Unit/component test configuration
├── playwright.config.*                # End-to-end test configuration
├── package.json                       # Dependencies & scripts (single package manager)
│
├── docs/                              # Architecture notes, ADRs, API contracts, checklists
│   ├── adr/                           # Architecture Decision Records
│   ├── contracts/                     # Shared data & API contract specifications
│   └── 3d-asset-guidelines.md         # Blender export, UV, naming & optimisation spec
│
├── public/                            # Static public assets only (favicons, brand mark)
│   └── fallbacks/                     # Non-dynamic fallback assets if needed
│
├── supabase/                          # Supabase project config & database lifecycle
│   ├── config.toml
│   ├── migrations/                    # Timestamped SQL schema & RLS migrations
│   └── seed.sql                       # Non-sensitive dev fixture seed (never fake live data)
│
├── src/
│   ├── app/                           # Proposed Next.js App Router pages & layouts
│   │   ├── layout.tsx                 # Root layout, fonts, MotionConfig, metadata
│   │   ├── globals.css                # Design tokens, base typography, reduced-motion CSS
│   │   ├── page.tsx                   # Homepage & brand presentation
│   │   ├── about/                     # About Sri Kumaran Furn and Sofas (since 2018)
│   │   ├── sofas/                     # Catalogue index
│   │   │   ├── [category]/            # Dynamic category view
│   │   │   └── [category]/[slug]/     # Sofa model detail page & gallery
│   │   ├── materials/                 # Fabric & Material Studio
│   │   ├── our-creations/             # Real customer project gallery ("Our Creations")
│   │   ├── visualiser/                # Interactive 3D Sofa Visualiser (dynamic client load)
│   │   ├── admin/                     # Protected admin dashboard routes
│   │   │   ├── login/
│   │   │   ├── categories/
│   │   │   ├── models/
│   │   │   ├── materials/
│   │   │   ├── assets-3d/
│   │   │   ├── creations/
│   │   │   └── content/
│   │   └── api/                       # Server-side route handlers (if required)
│   │
│   ├── components/
│   │   ├── ui/                        # Design system primitives (buttons, drawers, modals, sliders)
│   │   ├── layout/                    # Header, footer, navigation, section containers
│   │   ├── motion/                    # Shared Framer Motion wrappers & presets
│   │   ├── home/                      # Homepage sections
│   │   ├── catalogue/                 # Category grids, filters, model cards, product galleries
│   │   ├── materials/                 # Fabric explorer, texture close-ups, swatch selectors
│   │   ├── creations/                 # "Our Creations" grid, filters, zoom lightbox
│   │   ├── visualiser/                # 3D canvas engine (Elango) + UI controls shell (Dhakshatha)
│   │   ├── whatsapp/                  # Customer-facing enquiry drawer/modal/CTA
│   │   └── admin/                     # Admin dashboard forms, uploaders, tables
│   │
│   ├── lib/
│   │   ├── supabase/                  # Browser client, server client, middleware, auth guards
│   │   ├── data/                      # Data access repositories (categories, models, materials, etc.)
│   │   ├── whatsapp/                  # Click-to-chat URL builder, formatter, validation
│   │   ├── visualiser/                # Three.js/R3F loaders, material mappers, disposers, detection
│   │   ├── media/                     # Image/file validation, path helpers, transform helpers
│   │   ├── config/                    # Typed env/config validation
│   │   └── utils/                     # Pure shared utility helpers
│   │
│   ├── types/                         # Shared TypeScript contracts (single contract layer)
│   │   ├── catalogue.ts
│   │   ├── materials.ts
│   │   ├── creations.ts
│   │   ├── visualiser.ts
│   │   ├── whatsapp.ts
│   │   ├── content.ts
│   │   └── database.ts                # Generated Supabase DB types
│   │
│   ├── mocks/                         # Clearly tagged dev-only fixture data (never prod claims)
│   └── hooks/                         # Shared React hooks (reduced motion, media queries, etc.)
│
└── tests/
    ├── unit/                          # Vitest unit & component tests
    └── e2e/                           # Playwright end-to-end specs
```

---

## 10. Simultaneous Development & Collaboration Guide

Two developers — **Dhakshatha** and **Elango** — will work simultaneously on this repository. Clear ownership boundaries and contract-first collaboration are mandatory to avoid merge conflicts, duplicated logic, or inconsistent interfaces.

### 10.1 Initial Developer Division

> This division establishes initial responsibility boundaries — **not** permission to create conflicting files or change shared contracts unilaterally. Both developers must agree on shared types and interfaces before implementing dependent features.

#### Dhakshatha — Frontend and Visual Experience

- Website UI/UX implementation and editorial visual craft.
- Design system styling, typography, spacing, colour palette, and responsive layouts.
- Homepage and brand presentation (including About page UI).
- Sofa category pages and sofa product detail pages.
- Product photography galleries and "Our Creations" customer project gallery UI (filtering, sliders, lightbox).
- Fabric and material exploration interface (Material Studio UI, close-up views, swatch selectors).
- Animation and interaction implementation (Framer Motion, scroll/reveal transitions, reduced-motion handling).
- Customer-facing WhatsApp enquiry interface (triggers, preview drawer/modal, form UX, feedback states).
- Visualiser surrounding UI controls shell (layout, swatch selectors, reset/share buttons, responsive framing — wired to Elango's typed 3D viewer props).

#### Elango — Architecture, Backend and Integration

- Project architecture, scaffolding coordination, tooling, CI/CD, and deployment coordination.
- Supabase configuration (projects, environments, local CLI setup).
- PostgreSQL database schema, migrations, indexing, and Row Level Security (RLS) policies.
- Supabase Auth setup, admin authorisation guards, and session handling.
- Admin dashboard architecture, backend workflows, and data management integration.
- Supabase Storage configuration, bucket layout, upload validation, and storage RLS policies.
- Product, category, customer creation, fabric, and texture APIs / data access layer.
- 3D visualiser engine integration (Three.js / React Three Fiber canvas, GLB loading, PBR texture mapping, camera controls, WebGL detection, error boundary, fallback, memory disposal, optimisation).
- WhatsApp integration logic (typed payload schema, sanitisation, URL builder, configurable business number, canonical link generation).
- Security, RLS, bundle size, and performance audits.

### 10.2 File, Directory & Shared Component Ownership

| Path / Area | Primary Owner | Review Required From | Notes |
| :--- | :--- | :--- | :--- |
| `src/app/` (public routes: homepage, about, sofas, materials, our-creations) | **Dhakshatha** | Elango (when wiring data/SSR/caching) | Keep data calls routed via `src/lib/data/`. |
| `src/app/layout.tsx`, `src/app/globals.css` | **Shared** (Dhakshatha leads styling; Elango leads metadata/config) | Both | Coordinate before editing. |
| `src/app/visualiser/` | **Shared** | Both | Elango owns canvas engine mount; Dhakshatha owns page framing & control UI. |
| `src/app/admin/` & `src/app/api/` | **Elango** | Dhakshatha (if shared UI or visual design changes) | See Unresolved Decisions regarding admin UI co-ownership. |
| `src/components/ui/`, `layout/`, `motion/`, `home/`, `catalogue/`, `materials/`, `creations/`, `whatsapp/` | **Dhakshatha** | Elango (when modifying shared props or data contracts) | Core reusable visual layer. |
| `src/components/visualiser/` | **Split by sub-module** (agree filenames in Phase 1) | Both | e.g., `Scene*.tsx` / `Canvas*.tsx` → Elango; `Controls*.tsx` / `Panel*.tsx` → Dhakshatha. |
| `src/components/admin/` | **Elango** *(confirm UI split)* | Dhakshatha | Reuse `src/components/ui/` primitives. |
| `src/lib/supabase/`, `data/`, `media/`, `config/`, `whatsapp/` | **Elango** | Dhakshatha (for consumer contract impact) | Typed interfaces exposed to UI. |
| `src/lib/visualiser/` | **Elango** | Dhakshatha (when config props change) | Pure 3D scene/loader/PBR helpers. |
| `supabase/` (migrations, RLS, config, seed) | **Elango** | Dhakshatha (awareness of schema updates) | Never edit merged migrations; always add a new migration file. |
| `src/types/` (shared TypeScript contracts) | **Shared** | **Both (mandatory)** | Contract changes require explicit agreement from both developers. |
| `package.json`, lockfile, `next.config.*`, `tsconfig.json`, `.env.example`, CI config | **Elango** (coordinator) | **Both** | Avoid parallel dependency edits to prevent lockfile conflicts. |
| `tests/unit/` | Owner of the tested module | Other developer | Co-authored with each feature PR. |
| `tests/e2e/` | **Shared** | Both | Dhakshatha covers customer UX/visual flows; Elango covers auth/admin/3D fallback/integration flows. |
| `README.md` & `docs/contracts/` | **Shared** | **Both (mandatory)** | Keep aligned whenever decisions or contracts evolve. |

### 10.3 Database Schema & API/Data Contracts

- **Single Schema Authority:** Elango owns `supabase/migrations/` and regenerates `src/types/database.ts`. No manual edits to generated database types.
- **Contract-First Parallel Workflow:**
  1. Before implementing a feature (e.g., Sofa Catalogue, Material Studio, Our Creations, 3D Visualiser, WhatsApp Enquiry), both developers agree on its TypeScript domain interface inside `src/types/` and document edge cases in `docs/contracts/`.
  2. Elango exposes typed functions in `src/lib/data/` (or documented API handlers) returning those exact interfaces.
  3. While Supabase tables or storage buckets are still being built, Dhakshatha develops UI against clearly labelled mock fixtures in `src/mocks/` conforming to the **same** TypeScript interfaces — ensuring seamless swap-in without rewriting UI components.
- **Key Cross-Developer Boundaries:**
  - **WhatsApp Contract:** Elango provides `buildWhatsAppEnquiryUrl(payload: WhatsAppEnquiryPayload)` returning a typed result (either the encoded click-to-chat URL or structured validation errors); Dhakshatha builds the customer-facing preview/form UI that calls it.
  - **3D Visualiser Contract:** Elango provides the `<SofaVisualiser />` component boundary accepting typed model, material, colour, reset trigger, and status callbacks (`onLoadProgress`, `onReady`, `onError`); Dhakshatha builds the outer layout, swatch panel, and animated controls around it.
  - **Availability Contract:** Both sides respect the same category/model/material/colour availability enum so unavailable entries are handled identically in API responses, UI states, and WhatsApp checks.

### 10.4 Branching Strategy & Naming Conventions

**Do NOT push directly to `main` or `develop`.** All changes enter via reviewed Pull Requests.

| Branch | Purpose | Protection Rule |
| :--- | :--- | :--- |
| `main` | Stable, production-ready code only | Protected — PR from `develop` (or approved `hotfix/*`) only; no force-push |
| `develop` | Ongoing integration branch for both developers | Protected — PR with CI passing + peer review; no direct pushes |
| `feature/dhakshatha-<scope>` | Dhakshatha's feature branches | Short-lived; branched from and merged back to `develop` |
| `feature/elango-<scope>` | Elango's feature branches | Short-lived; branched from and merged back to `develop` |
| `fix/<owner>-<scope>` | Bug fixes (optional helper pattern) | Branched from `develop` (merge back to `develop`) |
| `docs/<scope>` | Documentation / contract updates | Require approval from both developers if changing shared scope |
| `hotfix/<scope>` | Urgent production fixes post-launch | Branched from `main`, merged into **both** `main` and `develop` |

**Examples:**
- `feature/dhakshatha-homepage-hero`
- `feature/dhakshatha-material-studio-ui`
- `feature/elango-supabase-schema`
- `feature/elango-3d-visualiser-engine`
- `feature/elango-whatsapp-url-builder`

### 10.5 Commit Message Conventions

Use [Conventional Commits](https://www.conventionalcommits.org/) with optional scope:

```text
<type>(<scope>): <concise imperative summary>
```

- **Allowed types:** `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `chore`, `ci`
- **Suggested scopes:** `ui`, `home`, `catalogue`, `materials`, `creations`, `visualiser`, `whatsapp`, `admin`, `supabase`, `rls`, `storage`, `types`, `perf`, `a11y`, `deps`, `readme`
- **Examples:**
  - `feat(materials): add animated texture close-up slider`
  - `feat(supabase): add initial catalogue schema and RLS policies`
  - `feat(whatsapp): implement encoded enquiry URL builder and unit tests`
  - `perf(visualiser): dispose textures and geometries on model change`
  - `docs(contracts): define shared 3D visualiser props interface`

### 10.6 Pull Request Process & Merge Rules

1. Keep PRs **small, focused, and scoped to a single task/feature** — avoid giant multi-feature PRs.
2. Target `develop` for all feature/fix PRs; only release PRs target `main`.
3. Use a concise PR description covering:
   - What changed and why.
   - Ownership area & any impact on shared files (`src/types/`, `package.json`, layout, schemas).
   - Verification performed (tests, lint, type-check, build, manual checks).
   - Screenshots / short recordings for UI, animation, responsive, or 3D changes.
   - Migration / env var notes (if applicable — never paste secrets).
4. **Peer Review:** Dhakshatha reviews Elango's PRs (especially UI-facing contracts); Elango reviews Dhakshatha's PRs (especially data, security, performance, and integration points).
5. **Merge Preconditions:**
   - Zero unresolved review comments.
   - All automated checks passing (lint, type-check, unit tests, build, and relevant E2E tests).
   - Branch up to date with `develop`.
   - No `console.log` debugging leftovers, commented-out dead code, secrets, or fake production content.
6. **Merge Method** *(confirm in Phase 1)*: Recommended **Squash and Merge** for `feature/*` → `develop` (clean linear history) and **Merge Commit** (or release tag) for `develop` → `main`. Delete merged feature branches promptly.

### 10.7 Integration Testing

Before promoting `develop` → `main` at each milestone:

- Verify UI components wired to **real Supabase data** (not mocks) across empty, single-item, multi-item, and unavailable states.
- Confirm **RLS enforcement** from an anonymous client (cannot read unpublished drafts, cannot mutate any table or storage bucket).
- Run the complete **Playwright E2E suite** across desktop and mobile viewports, including WhatsApp enquiry URL generation and 3D WebGL fallback handling.
- Check Lighthouse / Web Vitals performance budgets on key public pages, confirming the 3D bundle does not load outside the visualiser flow.

### 10.8 Conflict Prevention & Resolution

**Prevention:**
- Respect the file ownership matrix above; announce before touching a shared file (`src/types/`, `layout.tsx`, `package.json`, `next.config.*`).
- Sync feature branches with `develop` daily during active development.
- Coordinate dependency additions ahead of time so lockfiles change in one PR at a time.

**Resolution Protocol (when a conflict occurs):**
1. Pause and notify the other developer directly before resolving conflicts in files you do not primarily own.
2. Pull the latest `develop` and resolve conflicts on your **own feature branch** — never force-push to `main` or `develop`.
3. Never blindly accept "ours" or "theirs" on shared contracts, migrations, or lockfiles; inspect both sides carefully.
4. Re-install dependencies cleanly if a lockfile changed, regenerate DB types if migrations changed, and re-run type-check, lint, tests, and build.
5. Note any contract change in the PR description and update `docs/contracts/` or `README.md` if behaviour changed.

---

## 11. Development Workflow & Environment Variables

> Note: The repository is currently empty and uninitialised. Steps 1–4 become active only **after** this README is approved and Phase 1 begins.

### End-to-End 10-Step Workflow

1. **Repository Setup & Cloning**
   - Initialise the Git repository with `main` and `develop` branches, configure branch protection rules, and push the approved `README.md`.
   - Clone the repository locally and verify access for both Dhakshatha and Elango.
2. **Dependency Installation**
   - Install the agreed Node.js LTS version and the single chosen package manager (`pnpm` or `npm` — see Section 13).
   - Install locked project dependencies cleanly from the lockfile.
3. **Environment Variable Setup**
   - Copy the committed `.env.example` template (created in Phase 1) to `.env.local` (git-ignored).
   - Populate local/development Supabase credentials and the test WhatsApp number. **Never commit `.env.local` or real secrets.**
4. **Local Development**
   - Start local services (e.g., Supabase local stack or dedicated dev project) and run the Next.js dev server.
   - Verify the baseline app loads cleanly with zero console or TypeScript errors.
5. **Branch Creation**
   - Pull the latest `develop` and create a task-scoped branch following `feature/dhakshatha-<scope>` or `feature/elango-<scope>`.
6. **Feature Development**
   - Build strictly within owned directories and agreed `src/types/` contracts.
   - Commit incrementally using Conventional Commits and sync with `develop` regularly.
7. **Testing & Verification**
   - Run linting, TypeScript type-checking (`tsc --noEmit`), Vitest unit/component tests, Playwright E2E tests (as relevant), and a production build.
   - Verify responsive behaviour, keyboard accessibility, reduced-motion mode, and WebGL fallbacks where applicable.
8. **Pull Request Creation**
   - Push the feature branch and open a focused PR targeting `develop` with screenshots/recordings, test notes, and shared-contract impact notes.
   - Complete cross-developer code review and resolve feedback.
9. **Integration**
   - Merge into `develop` once CI and review pass.
   - Run integration checks against real dev/staging Supabase data, RLS rules, storage policies, and performance targets.
10. **Production Deployment**
    - Open a release PR from `develop` to `main` once milestone acceptance criteria and QA pass.
    - Configure production environment variables securely in the hosting platform, apply reviewed Supabase migrations, tag the release, deploy, and perform post-launch smoke checks (catalogue, materials, Our Creations, 3D visualiser, WhatsApp URL, admin login, RLS denial check).

### Proposed `.env.example` Documentation (Template Only — No Real Credentials)

> This file does **not** exist in the repository yet. It will be created in Phase 1 with safe placeholders only.

```env
# ------------------------------------------------------------------
# Public Client-Safe Configuration (Exposed to Browser)
# ------------------------------------------------------------------
NEXT_PUBLIC_SITE_URL=https://<your-production-domain>

# Supabase Public Project Keys (safe ONLY when RLS is properly enabled)
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-supabase-anon-key>

# Business WhatsApp Click-to-Chat Number (digits only, with country code — NO "+" or spaces)
# NOTE: Configurable — confirm whether sourced from env, admin site settings, or both
NEXT_PUBLIC_WHATSAPP_NUMBER=<country-code-and-number>

# Optional 3D Asset Base URL (if served separately from Supabase Storage)
NEXT_PUBLIC_3D_ASSETS_BASE_URL=

# ------------------------------------------------------------------
# Server-Only Secrets (NEVER prefix with NEXT_PUBLIC_ or import client-side)
# ------------------------------------------------------------------
SUPABASE_SERVICE_ROLE_KEY=<server-only-service-role-key>
```

**Environment Variable Safety Rules:**
- Commit `.env.example` with empty/placeholder values only; add `.env`, `.env.local`, `.env.*.local` to `.gitignore`.
- Use separate Supabase projects (or isolated environments) for **development**, **staging** (optional), and **production**.
- Rotate keys immediately if any secret is accidentally committed or shared outside approved channels.

---

## 12. Implementation Roadmap

> **All phases are strictly `NOT STARTED`.** No application features, scaffolding, configurations, or assets have been implemented yet.

| Phase | Title | Scope Summary | Lead Owner | Status |
| :---: | :--- | :--- | :--- | :---: |
| **0** | **Documentation & Architecture** | Finalise and approve `README.md`, resolve open technical/business decisions, document shared data contracts and 3D asset guidelines. | Shared (Dhakshatha & Elango) | `NOT STARTED` |
| **1** | **Project Setup & Design System** | Initialise Git (`main`/`develop`), scaffold Next.js + TypeScript + Tailwind + Framer Motion + Vitest/Playwright + linting, create `.env.example`, establish CI, define brand design tokens, typography, spacing, and core UI primitives. | Elango (setup/CI) & Dhakshatha (design system) | `NOT STARTED` |
| **2** | **Homepage & Company Presentation** | Build premium editorial homepage, navigation/footer shell, About section (since 2018, strictly verified facts, no showroom label, no manufacturing process section), animations, and reduced-motion support. | Dhakshatha (Elango: layout config/SEO/data hookup) | `NOT STARTED` |
| **3** | **Sofa Catalogue & Product Galleries** | Build extensible sofa categories (availability-controlled), category listing pages, sofa model detail pages, responsive photography galleries, and Supabase schema/read layer. | Dhakshatha (UI) & Elango (schema/data) | `NOT STARTED` |
| **4** | **Fabric & Material Studio** | Build material explorer (velvet, chenille, bouclé, linen, leather, leatherette, suede, admin-defined), high-res texture close-up sliders, colour variants, availability flags, and model associations. | Dhakshatha (UI) & Elango (schema/storage/data) | `NOT STARTED` |
| **5** | **Real Customer Project Gallery ("Our Creations")** | Build "Our Creations" showcase with authentic owner-supplied projects, responsive masonry/grid layout, filtering, image zoom lightbox, optional verified date/testimonial display. | Dhakshatha (UI) & Elango (schema/storage/data) | `NOT STARTED` |
| **6** | **3D Sofa Visualiser** | Build dynamically loaded Three.js / React Three Fiber visualiser with GLB/glTF loading, orbit/zoom, PBR texture & colour switching, reset/share, Blender asset optimisation pipeline, progress UI, and WebGL fallback boundary. | Elango (3D engine/pipeline) & Dhakshatha (controls UI/framing) | `NOT STARTED` |
| **7** | **WhatsApp Enquiry System** | Build encoded click-to-chat URL builder, validation, configurable WhatsApp number, canonical deep links, enquiry preview drawer/modal, manual send flow, and unit/E2E tests. | Elango (builder/logic) & Dhakshatha (enquiry UI) | `NOT STARTED` |
| **8** | **Supabase Admin Dashboard** | Build protected admin auth, strict RLS & storage policies, and full CRUD management for categories, models, galleries, fabrics/colours, 3D assets, "Our Creations", featured items, availability, and site content. | Elango (lead; confirm UI split in Section 13) | `NOT STARTED` |
| **9** | **Security, Performance, Accessibility & QA** | Security & RLS penetration audit, Core Web Vitals & bundle audit, GLB/texture tuning, WCAG 2.1 AA review, reduced-motion verification, full Playwright & real-device mobile QA, owner content sign-off. | Shared (Elango: security/perf; Dhakshatha: UI/a11y/visual QA) | `NOT STARTED` |
| **10** | **Production Deployment** | Release PR `develop` → `main`, production env/DNS/TLS setup, Supabase production migrations & backups, final real content load, smoke tests, launch & post-launch monitoring. | Elango (lead) & Dhakshatha (visual verification) | `NOT STARTED` |

*Note:* This `README.md` draft has been prepared for review, but **Phase 0 remains `NOT STARTED`** until both Dhakshatha and Elango review, resolve the open items in Section 13, and sign off on the documentation and architecture baseline.

---

## 13. Unresolved Decisions Requiring Agreement

The following items **must be discussed and decided** before Phase 1 begins. Do not assume defaults unilaterally.

### Technical & Architecture Decisions (Dhakshatha + Elango)

| # | Decision Topic | Open Question | Options / Considerations | Required From |
| :---: | :--- | :--- | :--- | :--- |
| **T1** | Package manager & Node version | Which single package manager and Node LTS version will both developers use? | `pnpm` vs `npm`; Node 20/22 LTS | Both |
| **T2** | Next.js version & router | Confirm Next.js release and App Router usage + caching strategy (SSR vs ISR vs on-demand revalidation). | App Router + ISR/revalidation on admin publish | Elango + Dhakshatha |
| **T3** | Tailwind CSS version & UI primitives | Tailwind v3 vs v4? Custom primitives vs headless primitives (e.g., Radix UI)? Icon library? | Maintain editorial look without generic library defaults | Dhakshatha + Elango |
| **T4** | Hosting, CI/CD & Git remote | Where will the Git repo live, where will Next.js be deployed, and what CI runner will run checks? | GitHub + GitHub Actions + Vercel (or alternative) | Elango + Owners |
| **T5** | Supabase data layer & envs | Use `supabase-js` directly or pair with an ORM (e.g., Drizzle)? How many Supabase environments (dev/staging/prod)? Region (closest to target users)? | Local Supabase CLI vs dedicated dev cloud project | Elango |
| **T6** | Admin Dashboard UI ownership | Will Elango build both Admin UI and backend, or will Dhakshatha own Admin UI styling while Elango owns auth/data/workflows? | Define clearly before Phase 8 | Both |
| **T7** | 3D Asset Pipeline & Compression | Which Blender → GLB compression stack (Draco vs Meshopt; KTX2 vs WebP PBR maps)? Exact polygon/file-size budgets per model? | Balance sharpness vs mid-range mobile memory/load | Elango + 3D Modeller |
| **T8** | Route & Naming Conventions | Canonical spelling in URLs/code (`/visualiser` vs `/visualizer`, British vs American English in TypeScript identifiers)? | Keep customer-facing copy consistent with British/Indian English | Both |
| **T9** | Public Shareable Configs | Should 3D visualiser configurations be shared via URL query parameters only, or stored as short links/snapshots in Supabase? | Query params avoid extra DB rows and auth complexity | Both |
| **T10** | WhatsApp Number Source | Source of truth: `NEXT_PUBLIC_WHATSAPP_NUMBER` env var only, admin-editable public DB table only, or DB with env fallback? | Admin-editable allows updates without redeploying | Both + Owners |
| **T11** | Draft Preview & Caching | How should admins preview unpublished drafts and invalidate public cached pages after publishing? | On-demand `revalidateTag` / `revalidatePath` + protected preview | Elango |
| **T12** | Tooling Standards | Formatter (Prettier vs Biome), merge method (squash vs merge commit), test coverage targets, and error monitoring/analytics choice (if any)? | Lock in Phase 1 before feature PRs | Both |
| **T13** | Customer-Facing Language | English only at launch, or future multi-language (e.g., Tamil/English) i18n readiness? | Affects schema text columns & typography choice | Both + Owners |

### Business & Content Decisions (Requires Owners)

| # | Topic | Needed From Sri Kumaran Furn and Sofas Owners |
| :---: | :--- | :--- |
| **B1** | Brand Assets | Official vector logo, colour preferences, typography constraints, and brand usage rules. |
| **B2** | WhatsApp & Contact Details | Verified business WhatsApp number, optional public email/phone/location/operating hours (confirming manufacturing unit wording, not retail showroom). |
| **B3** | Launch Catalogue & Availability | Which sofa categories and specific models are active for launch, plus reference ID format. |
| **B4** | Authentic Photography | High-resolution sofa photographs, physical fabric/material samples, and "Our Creations" project photos with verified metadata and testimonial consent. |
| **B5** | 3D Modelling Inputs | Priority sofa models for the initial 3D visualiser release, with accurate dimensions/reference photos (or existing CAD/Blender files). |
| **B6** | Domain & Legal Pages | Target production domain, Privacy Policy, Terms of Use (especially clarifying colour/display variance and non-binding enquiry nature). |
| **B7** | Admin Access List | Authorised administrator identities/emails and MFA onboarding plan. |
| **B8** | Approved Public Copy | Final approval of About narrative (since 2018), wording guidelines, and confirmation that "Our Manufacturing Process" remains excluded. |
| **B9** | Higgsfield Policy | Whether any supplementary cinematic campaign visuals are desired, and explicit owner approval per asset. |

---

## 14. Document Approval & Sign-Off

Project implementation may begin **only after** both developers have reviewed this `README.md`, agreed on the unresolved decisions relevant to Phase 1, and recorded their approval below.

| Reviewer | Role | Status | Date |
| :--- | :--- | :---: | :---: |
| **Dhakshatha** | Frontend & Visual Experience | Pending Review | TBD |
| **Elango** | Architecture, Backend & Integration | Pending Review | TBD |

---

*Sri Kumaran Furn and Sofas — Crafting Comfort Since 2018*
