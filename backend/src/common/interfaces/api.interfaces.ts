/**
 * Shared TypeScript API contracts aligned 1:1 with Elango's docs/API_REQUIREMENTS.md
 * and frontend/src/types/{domain,api}.ts.
 *
 * Every list endpoint returns `{ data: T[] }` (or `{ data: T[], meta }` when paginated).
 * Coordinate breaking changes between frontend/ and backend/ before editing.
 */

export type UserRole = 'user' | 'admin' | 'super_admin';
export type ContentStatus = 'draft' | 'published' | 'archived';
export type AvailabilityStatus = 'available' | 'enquiry_only' | 'unavailable';
export type EnquiryStatus = 'new' | 'contacted' | 'in_progress' | 'closed' | 'spam';
export type StorageBucketName =
  | 'product-images'
  | 'material-textures'
  | 'customer-projects'
  | 'sofa-3d-models'
  | 'brand-assets';

export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'RATE_LIMITED'
  | 'PAYLOAD_TOO_LARGE'
  | 'UNSUPPORTED_MEDIA_TYPE'
  | 'SERVICE_UNAVAILABLE'
  | 'INTERNAL_ERROR';

export interface ApiErrorResponse {
  error: {
    code: ApiErrorCode;
    message: string;
    fieldErrors?: Record<string, string[]>;
    requestId: string;
  };
}

export interface SingleResponse<T> {
  data: T;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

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

export interface SofaModelDimension {
  label: string;
  widthCm: number;
  depthCm: number;
  heightCm: number;
}

export interface SofaModelDetail extends SofaModelSummary {
  description: string;
  images: MediaAsset[];
  dimensions: SofaModelDimension[];
  specifications: Record<string, string | number | boolean> | null;
  materials: MaterialWithVariants[];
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

export interface CustomerProjectDetail extends CustomerProject {
  images: MediaAsset[];
  modelSlug: string | null;
  completionDate: string | null;
}

export interface Testimonial {
  id: string;
  quote: string;
  customerDisplayName: string | null;
  projectSlug: string | null;
}

export interface SiteContentPublic {
  foundedYear: number | null;
  heroImage: { wide: MediaAsset; tall: MediaAsset } | null;
  whatsappNumber: string | null;
  contact: {
    phone: string | null;
    email: string | null;
    addressLines: string[];
    openingHours: string | null;
  };
  colourDisclaimer: string;
}

export interface VisualiserModelSummary {
  modelId: string;
  modelSlug: string;
  modelName: string;
  categoryName: string;
  fallbackImage: MediaAsset | null;
}

export interface VisualiserModelManifest extends VisualiserModelSummary {
  assetId: string;
  version: string;
  glbUrl: string;
  fileSizeBytes: number;
  triangleCount: number | null;
  compressionType: 'none' | 'draco' | 'meshopt';
  cameraConfig: Record<string, unknown>;
  materialSlots: unknown[];
  compatibleMaterials: MaterialWithVariants[];
  colourDisclaimer: string;
}

export interface CreateEnquiryResponse {
  enquiryId: string;
  whatsappUrl: string | null;
  previewMessage: string;
  canonicalProductUrl: string | null;
  status: EnquiryStatus;
}

export interface AuthUserContext {
  userId: string;
  email: string | null;
  fullName: string | null;
  role: UserRole;
  isActive: boolean;
}

export interface AdminEnquiryRecord {
  id: string;
  referenceCode: string | null;
  categoryName: string | null;
  modelName: string | null;
  materialName: string | null;
  colourName: string | null;
  configurationSummary: string | null;
  productUrl: string | null;
  customerName: string | null;
  customerPhone: string | null;
  customerMessage: string | null;
  enquiryStatus: EnquiryStatus;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}
