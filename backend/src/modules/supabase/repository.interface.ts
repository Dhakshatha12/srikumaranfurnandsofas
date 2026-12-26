import type {
  AdminEnquiryRecord,
  AuthUserContext,
  AvailabilityStatus,
  CategoryDto,
  ContentStatus,
  CustomerProjectDto,
  EnquiryChannel,
  EnquiryStatus,
  MaterialDto,
  PaginatedResponse,
  ProductDetailDto,
  ProductSummaryDto,
  PublicSiteSettingDto,
  TestimonialDto,
  VisualiserModelSummaryDto,
} from '../../common/interfaces/api.interfaces';

export const DATA_REPOSITORY = Symbol('DATA_REPOSITORY');
export const TOKEN_VERIFIER = Symbol('TOKEN_VERIFIER');
export const BACKEND_ENV = Symbol('BACKEND_ENV');

export type TokenVerifier = (accessToken: string) => Promise<AuthUserContext | null>;

export interface ProductQuery {
  category?: string;
  featured?: boolean;
  customizable?: boolean;
  availability?: AvailabilityStatus;
  q?: string;
  sort: 'sort_order' | 'newest' | 'name_asc';
  page: number;
  pageSize: number;
}

export interface ProjectQuery {
  categoryId?: string;
  materialId?: string;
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
  colorName: string | null;
  configurationSummary: string | null;
  productUrl: string | null;
  customerName: string | null;
  customerPhone: string | null;
  customerMessage: string | null;
  enquiryChannel: EnquiryChannel;
  whatsappUrlGenerated: boolean;
  sourcePath: string | null;
}

export interface DataRepository {
  getSiteSettings(keys?: string[]): Promise<PublicSiteSettingDto[]>;
  getCategories(): Promise<CategoryDto[]>;
  createCategory(input: {
    name: string;
    slug: string;
    description?: string;
    availabilityStatus?: AvailabilityStatus;
    status?: ContentStatus;
    isFeatured?: boolean;
    sortOrder?: number;
    actorId: string;
  }): Promise<CategoryDto>;

  listProducts(query: ProductQuery): Promise<PaginatedResponse<ProductSummaryDto>>;
  getProductBySlug(slug: string): Promise<ProductDetailDto | null>;
  getProductLookupById(id: string): Promise<{ name: string; referenceCode: string; categoryName: string | null } | null>;

  listMaterials(availability?: AvailabilityStatus, type?: string): Promise<MaterialDto[]>;
  getMaterialLookupById(id: string): Promise<{ name: string } | null>;
  getColorLookupById(id: string): Promise<{ name: string; materialId: string } | null>;

  listProjects(query: ProjectQuery): Promise<PaginatedResponse<CustomerProjectDto>>;
  getProjectBySlug(slug: string): Promise<CustomerProjectDto | null>;

  listTestimonials(featuredOnly: boolean): Promise<TestimonialDto[]>;
  createTestimonial(input: {
    quote: string;
    customerDisplayName?: string;
    verifiedConsent: boolean;
    status: ContentStatus;
    isFeatured?: boolean;
    actorId: string;
  }): Promise<TestimonialDto>;

  listVisualizerModels(): Promise<VisualiserModelSummaryDto[]>;
  getVisualizerModelBySlug(slug: string): Promise<VisualiserModelSummaryDto | null>;

  createEnquiry(input: NewEnquiryInput): Promise<{ id: string; status: EnquiryStatus }>;
  listEnquiries(page: number, pageSize: number, status?: EnquiryStatus): Promise<PaginatedResponse<AdminEnquiryRecord>>;
  updateEnquiry(
    id: string,
    patch: { enquiryStatus?: EnquiryStatus; adminNotes?: string | null },
  ): Promise<AdminEnquiryRecord | null>;

  listUsers(): Promise<AuthUserContext[]>;
}
