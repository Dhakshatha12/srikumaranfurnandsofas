# What the frontend needs from the API

Written by the frontend owner for the backend owner. **Status: proposal, not agreed.**

[API_AND_DATABASE_CONTRACTS.md](API_AND_DATABASE_CONTRACTS.md) stays the source of truth. It already defines the
endpoints, but seven response types are named there without being described. This document proposes them. Once agreed,
they should move into section 8 of the contract and this document can go.

## Questions to settle first

1. **Are plain lists wrapped?** Section 5 says a success response holds `data`, but section 7.1 lists categories,
   materials, testimonials and visualiser models as plain arrays. The frontend currently expects `{ "data": [...] }`
   everywhere, so that every response has one shape. `site-content` is read the same way.
2. **Where will the API run?** The frontend reads its address from `NEXT_PUBLIC_API_BASE_URL` and adds `/api/v1`.
3. **Which hero photo shape is stored?** The homepage needs two crops of the same sofa, one wide and one tall.

## Used now, by the homepage, About and Contact

| Request | Used for |
| --- | --- |
| `GET /site-content` | Contact details, WhatsApp number, hero photo |
| `GET /categories` | Homepage sofa types |
| `GET /models?featured=true&pageSize=4` | Homepage sofas |
| `GET /materials?availability=available` | Homepage fabric band |
| `GET /creations?featured=true&pageSize=2` | Homepage projects |
| `GET /testimonials?featured=true` | Homepage quotes |

Pages refresh every five minutes. If a request fails, visitors keep seeing the last good page. An empty list is a
normal answer: the section is left out.

```ts
interface SofaModelSummary {
  id: string;
  slug: string;
  name: string;
  referenceCode: string;
  categorySlug: string;
  categoryName: string;
  shortDescription: string;
  coverImage: MediaAsset | null;
  isCustomisable: boolean;
  availabilityStatus: AvailabilityStatus;
  has3dAsset: boolean;
}

interface CustomerProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryName: string;
  modelName: string | null;
  materialName: string | null;
  colourName: string | null;
  coverImage: MediaAsset; // a project without a photo is not published
}

interface Testimonial {
  id: string;
  quote: string;
  customerDisplayName: string | null; // null when the customer prefers not to be named
  projectSlug: string | null;
}

interface SiteContentPublic {
  foundedYear: number | null; // null until the family confirms it
  heroImage: { wide: MediaAsset; tall: MediaAsset } | null; // about 2400x1200 and 1080x1920
  whatsappNumber: string | null; // digits only, with country code
  contact: {
    phone: string | null;
    email: string | null;
    addressLines: string[];
    openingHours: string | null;
  };
}
```

Anything not confirmed is `null` or an empty list, never a placeholder. The site hides what is missing.

## Needed later, not used yet

These are first drafts and may change when the pages are built.

```ts
interface SofaModelDetail extends SofaModelSummary {
  description: string;
  images: MediaAsset[]; // in display order
  dimensions: { label: string; widthCm: number; depthCm: number; heightCm: number }[]; // only measured values
  materials: MaterialWithVariants[]; // only those offered on this sofa
}

interface CustomerProjectDetail extends CustomerProject {
  images: MediaAsset[]; // in display order
  modelSlug: string | null;
}

interface VisualiserModelSummary {
  modelId: string;
  modelSlug: string;
  modelName: string;
  categoryName: string;
  fallbackImage: MediaAsset | null;
}
```
