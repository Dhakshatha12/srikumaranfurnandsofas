import type {
  AdminEnquiryRecord,
  AuthUserContext,
  AvailabilityStatus,
  ContentStatus,
  CustomerProject,
  CustomerProjectDetail,
  EnquiryStatus,
  MaterialWithVariants,
  PaginatedResponse,
  SiteContentPublic,
  SofaCategory,
  SofaModelDetail,
  SofaModelSummary,
  Testimonial,
  VisualiserModelManifest,
  VisualiserModelSummary,
} from '../../common/interfaces/api.interfaces';

export const DATA_REPOSITORY = Symbol('DATA_REPOSITORY');
export const TOKEN_VERIFIER = Symbol('TOKEN_VERIFIER');
export const BACKEND_ENV = Symbol('BACKEND_ENV');

export type TokenVerifier = (accessToken: string) => Promise<AuthUserContext | null>;

export interface ModelQuery {
  category?: string;
  featured?: boolean;
  customisable?: boolean;
  availability?: AvailabilityStatus;
  q?: string;
  sort: 'sort_order' | 'newest' | 'name_asc';
  page: number;
  pageSize: number;
}

export interface CreationQuery {
  category?: string;
  material?: string;
  featured?: boolean;
  page: number;
  pageSize: number;
}

export interface NewEnquiryInput {
  productId: string | null;
  materialId: string | null;
  materialColorId: string | null;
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
  whatsappUrlGenerated: boolean;
  sourcePath: string | null;
}

export interface DataRepository {
  getSiteContent(): Promise<SiteContentPublic>;
  getCategories(): Promise<SofaCategory[]>;
  createCategory(input: {
    name: string;
    slug: string;
    description?: string;
    availabilityStatus?: AvailabilityStatus;
    status?: ContentStatus;
    isFeatured?: boolean;
    displayOrder?: number;
    actorId: string;
  }): Promise<SofaCategory>;

  listModels(query: ModelQuery): Promise<PaginatedResponse<SofaModelSummary>>;
  getModelBySlug(slug: string): Promise<SofaModelDetail | null>;
  getModelLookupById(id: string): Promise<{ name: string; referenceCode: string; categoryName: string } | null>;

  listMaterials(availability?: AvailabilityStatus, type?: string): Promise<MaterialWithVariants[]>;
  getMaterialLookupById(id: string): Promise<{ name: string } | null>;
  getColourLookupById(id: string): Promise<{ name: string; materialId: string } | null>;

  listCreations(query: CreationQuery): Promise<PaginatedResponse<CustomerProject>>;
  getCreationBySlug(slug: string): Promise<CustomerProjectDetail | null>;

  listTestimonials(featuredOnly: boolean): Promise<Testimonial[]>;
  createTestimonial(input: {
    quote: string;
    customerDisplayName?: string;
    verifiedConsent: boolean;
    status: ContentStatus;
    isFeatured?: boolean;
    actorId: string;
  }): Promise<Testimonial>;

  listVisualiserModels(): Promise<VisualiserModelSummary[]>;
  getVisualiserManifest(slug: string): Promise<VisualiserModelManifest | null>;

  createEnquiry(input: NewEnquiryInput): Promise<{ id: string; status: EnquiryStatus }>;
  listEnquiries(page: number, pageSize: number, status?: EnquiryStatus): Promise<PaginatedResponse<AdminEnquiryRecord>>;
  updateEnquiry(
    id: string,
    patch: { enquiryStatus?: EnquiryStatus; adminNotes?: string | null },
  ): Promise<AdminEnquiryRecord | null>;

  listUsers(): Promise<AuthUserContext[]>;
}
