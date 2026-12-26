// Agreed types: docs/API_AND_DATABASE_CONTRACTS.md section 8.1.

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
  swatchHex: string;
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

// Draft types: proposed in docs/API_REQUIREMENTS.md, not yet agreed.

export interface SofaModelSummary {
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

export interface CustomerProject {
  id: string;
  slug: string;
  title: string;
  description: string;
  categoryName: string;
  modelName: string | null;
  materialName: string | null;
  colourName: string | null;
  coverImage: MediaAsset;
}

export interface Testimonial {
  id: string;
  quote: string;
  customerDisplayName: string | null;
  projectSlug: string | null;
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
