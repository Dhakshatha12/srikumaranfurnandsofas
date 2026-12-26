// What the pages work with. src/lib/api/from-api.ts turns backend responses into these.

import type { AvailabilityStatus } from './api';

export interface MediaAsset {
  id: string;
  url: string;
  altText: string;
}

export interface SofaCategory {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  coverImage: MediaAsset | null;
  availabilityStatus: AvailabilityStatus;
  isFeatured: boolean;
  displayOrder: number;
}

export interface MaterialColour {
  id: string;
  name: string;
  swatchHex: string;
}

export interface Material {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  texture: MediaAsset | null;
  variants: MaterialColour[];
}

export interface SofaModelSummary {
  id: string;
  slug: string;
  name: string;
  referenceCode: string;
  categoryName: string | null;
  coverImage: MediaAsset | null;
}

export interface CustomerProject {
  id: string;
  title: string;
  categoryName: string | null;
  materialName: string | null;
  colourName: string | null;
  coverImage: MediaAsset;
}

export interface Testimonial {
  id: string;
  quote: string;
  customerDisplayName: string | null;
}

export interface SiteContentPublic {
  /** Null until the family confirms it. Nothing on the site may guess it. */
  foundedYear: number | null;
  heroImage: { wide: MediaAsset; tall: MediaAsset } | null;
  whatsappNumber: string | null;
  contact: {
    phone: string | null;
    email: string | null;
    addressLines: string[];
    openingHours: string | null;
  };
}
