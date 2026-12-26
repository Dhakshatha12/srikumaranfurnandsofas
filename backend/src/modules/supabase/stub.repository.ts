import { ConflictException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type {
  AdminEnquiryRecord,
  AuthUserContext,
  AvailabilityStatus,
  CategoryDto,
  CustomerProjectDto,
  EnquiryStatus,
  MaterialDto,
  PaginatedResponse,
  ProductDetailDto,
  ProductSummaryDto,
  PublicSiteSettingDto,
  TestimonialDto,
  VisualiserModelSummaryDto,
} from '../../common/interfaces/api.interfaces';
import type {
  DataRepository,
  NewEnquiryInput,
  ProductQuery,
  ProjectQuery,
} from './repository.interface';

/**
 * Isolated offline repository stub (`DATA_SOURCE=stub`).
 * Used only in local development/tests and Vercel Preview (`VERCEL_ENV=preview`).
 * Leaves founding year and contact numbers unconfigured (frontend holds confirmed owner details).
 */
@Injectable()
export class StubRepository implements DataRepository {
  private readonly siteSettings: PublicSiteSettingDto[] = [
    { key: 'business.name', value: 'Sri Kumaran Furn and Sofas' },
    {
      key: 'ui.colour_disclaimer',
      value:
        'On-screen fabric colours and 3D lighting previews are approximate. Actual upholstery appearance may vary slightly with lighting and display calibration.',
    },
  ];

  private readonly categories: CategoryDto[] = [
    {
      id: '10000000-0000-4000-8000-000000000001',
      name: '[DEV EXAMPLE] L-Shaped Sofas',
      slug: 'l-shaped',
      description: 'Preview placeholder category.',
      coverImageBucket: null,
      coverImagePath: null,
      coverImageAlt: null,
      availabilityStatus: 'available',
      isFeatured: true,
      sortOrder: 1,
    },
  ];

  private readonly products: ProductDetailDto[] = [
    {
      id: '20000000-0000-4000-8000-000000000001',
      categoryId: '10000000-0000-4000-8000-000000000001',
      categorySlug: 'l-shaped',
      categoryName: '[DEV EXAMPLE] L-Shaped Sofas',
      referenceCode: 'DEV-L-001',
      name: '[DEV EXAMPLE] Modular L-Shape Model',
      slug: 'dev-example-modular-l-shape',
      shortDescription: 'Placeholder sofa product for preview contract verification.',
      description: null,
      dimensions: null,
      specifications: null,
      configurationOptions: null,
      seoTitle: null,
      seoDescription: null,
      primaryImage: null,
      images: [],
      compatibleMaterials: [
        {
          id: '50000000-0000-4000-8000-000000000001',
          productId: '20000000-0000-4000-8000-000000000001',
          materialId: '30000000-0000-4000-8000-000000000001',
          materialName: '[DEV EXAMPLE] Velvet',
          materialSlug: 'velvet',
          materialColorId: '40000000-0000-4000-8000-000000000001',
          colorName: '[DEV] Warm Taupe',
          hexCode: '#8B7D6B',
          isDefault: true,
          isAvailable: true,
          notes: null,
        },
      ],
      activeVisualizerModelId: null,
      isCustomizable: true,
      isFeatured: true,
      availabilityStatus: 'available',
      has3dModel: false,
      sortOrder: 1,
    },
  ];

  private readonly materials: MaterialDto[] = [
    {
      id: '30000000-0000-4000-8000-000000000001',
      name: '[DEV EXAMPLE] Velvet',
      slug: 'velvet',
      materialType: 'velvet',
      description: 'Placeholder fabric entry for preview contract verification.',
      careInstructions: null,
      pbrTilingScale: null,
      isActive: true,
      sortOrder: 1,
      colors: [
        {
          id: '40000000-0000-4000-8000-000000000001',
          materialId: '30000000-0000-4000-8000-000000000001',
          name: '[DEV] Warm Taupe',
          slug: 'warm-taupe',
          hexCode: '#8B7D6B',
          colorCode: 'DEV-VLV-01',
          isAvailable: true,
          sortOrder: 1,
        },
      ],
      images: [],
    },
  ];

  private readonly projects: CustomerProjectDto[] = [];
  private readonly testimonials: TestimonialDto[] = [];
  private readonly enquiries: AdminEnquiryRecord[] = [];
  private readonly visualiserModels: VisualiserModelSummaryDto[] = [];

  async getSiteSettings(keys?: string[]): Promise<PublicSiteSettingDto[]> {
    if (!keys || keys.length === 0) return [...this.siteSettings];
    return this.siteSettings.filter((s) => keys.includes(s.key));
  }

  async getCategories(): Promise<CategoryDto[]> {
    return [...this.categories].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async createCategory(input: {
    name: string;
    slug: string;
    description?: string;
    availabilityStatus?: AvailabilityStatus;
    isFeatured?: boolean;
    sortOrder?: number;
  }): Promise<CategoryDto> {
    if (this.categories.some((c) => c.slug === input.slug)) {
      throw new ConflictException('A category with this slug already exists');
    }
    const created: CategoryDto = {
      id: randomUUID(),
      name: input.name,
      slug: input.slug,
      description: input.description ?? null,
      coverImageBucket: null,
      coverImagePath: null,
      coverImageAlt: null,
      availabilityStatus: input.availabilityStatus ?? 'available',
      isFeatured: input.isFeatured ?? false,
      sortOrder: input.sortOrder ?? this.categories.length + 1,
    };
    this.categories.push(created);
    return created;
  }

  async listProducts(query: ProductQuery): Promise<PaginatedResponse<ProductSummaryDto>> {
    let list = this.products.filter((p) => {
      if (query.category && p.categorySlug !== query.category) return false;
      if (query.featured !== undefined && p.isFeatured !== query.featured) return false;
      if (query.customizable !== undefined && p.isCustomizable !== query.customizable) return false;
      if (query.availability && p.availabilityStatus !== query.availability) return false;
      if (query.q) {
        const needle = query.q.toLowerCase();
        if (!`${p.name} ${p.shortDescription ?? ''} ${p.referenceCode}`.toLowerCase().includes(needle)) {
          return false;
        }
      }
      return true;
    });

    if (query.sort === 'name_asc') list = list.sort((a, b) => a.name.localeCompare(b.name));
    else list = list.sort((a, b) => a.sortOrder - b.sortOrder);

    const start = (query.page - 1) * query.pageSize;
    const data: ProductSummaryDto[] = list.slice(start, start + query.pageSize).map((p) => ({
      id: p.id,
      categoryId: p.categoryId,
      categorySlug: p.categorySlug,
      categoryName: p.categoryName,
      referenceCode: p.referenceCode,
      name: p.name,
      slug: p.slug,
      shortDescription: p.shortDescription,
      primaryImage: p.primaryImage,
      isCustomizable: p.isCustomizable,
      isFeatured: p.isFeatured,
      availabilityStatus: p.availabilityStatus,
      has3dModel: p.has3dModel,
      sortOrder: p.sortOrder,
    }));

    return {
      data,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total: list.length,
        totalPages: Math.max(1, Math.ceil(list.length / query.pageSize)),
      },
    };
  }

  async getProductBySlug(slug: string): Promise<ProductDetailDto | null> {
    return this.products.find((p) => p.slug === slug) ?? null;
  }

  async getProductLookupById(id: string) {
    const p = this.products.find((row) => row.id === id);
    return p ? { name: p.name, referenceCode: p.referenceCode, categoryName: p.categoryName } : null;
  }

  async listMaterials(availability?: AvailabilityStatus, type?: string): Promise<MaterialDto[]> {
    return this.materials.filter((m) => {
      if (availability === 'available' && !m.isActive) return false;
      if (availability === 'unavailable' && m.isActive) return false;
      if (type && m.materialType !== type) return false;
      return true;
    });
  }

  async getMaterialLookupById(id: string) {
    const m = this.materials.find((row) => row.id === id);
    return m ? { name: m.name } : null;
  }

  async getColorLookupById(id: string) {
    for (const m of this.materials) {
      const c = m.colors.find((col) => col.id === id);
      if (c) return { name: c.name, materialId: m.id };
    }
    return null;
  }

  async listProjects(query: ProjectQuery): Promise<PaginatedResponse<CustomerProjectDto>> {
    const filtered = this.projects.filter((p) => {
      if (query.categoryId && p.categoryId !== query.categoryId) return false;
      if (query.materialId && p.materialId !== query.materialId) return false;
      if (query.featured !== undefined && p.isFeatured !== query.featured) return false;
      return true;
    });
    const start = (query.page - 1) * query.pageSize;
    return {
      data: filtered.slice(start, start + query.pageSize),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total: filtered.length,
        totalPages: Math.max(1, Math.ceil(filtered.length / query.pageSize)),
      },
    };
  }

  async getProjectBySlug(slug: string): Promise<CustomerProjectDto | null> {
    return this.projects.find((p) => p.slug === slug) ?? null;
  }

  async listTestimonials(featuredOnly: boolean): Promise<TestimonialDto[]> {
    return this.testimonials.filter((t) => (!featuredOnly || t.isFeatured) && t.verifiedConsent);
  }

  async createTestimonial(input: {
    quote: string;
    customerDisplayName?: string;
    verifiedConsent: boolean;
    status: string;
    isFeatured?: boolean;
  }): Promise<TestimonialDto> {
    const item: TestimonialDto = {
      id: randomUUID(),
      projectId: null,
      customerDisplayName: input.customerDisplayName ?? null,
      quote: input.quote,
      verifiedConsent: input.verifiedConsent,
      recordedDate: null,
      isFeatured: input.isFeatured ?? false,
      sortOrder: this.testimonials.length + 1,
    };
    if (input.status === 'published' && input.verifiedConsent) {
      this.testimonials.push(item);
    }
    return item;
  }

  async listVisualizerModels(): Promise<VisualiserModelSummaryDto[]> {
    return [...this.visualiserModels];
  }

  async getVisualizerModelBySlug(slug: string): Promise<VisualiserModelSummaryDto | null> {
    return this.visualiserModels.find((v) => v.productSlug === slug) ?? null;
  }

  async createEnquiry(input: NewEnquiryInput): Promise<{ id: string; status: EnquiryStatus }> {
    const now = new Date().toISOString();
    const record: AdminEnquiryRecord = {
      id: randomUUID(),
      referenceCode: input.referenceCode,
      categoryName: input.categoryName,
      modelName: input.modelName,
      materialName: input.materialName,
      colorName: input.colorName,
      configurationSummary: input.configurationSummary,
      productUrl: input.productUrl,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerMessage: input.customerMessage,
      enquiryChannel: input.enquiryChannel,
      enquiryStatus: 'new',
      adminNotes: null,
      createdAt: now,
      updatedAt: now,
    };
    this.enquiries.unshift(record);
    return { id: record.id, status: record.enquiryStatus };
  }

  async listEnquiries(
    page: number,
    pageSize: number,
    status?: EnquiryStatus,
  ): Promise<PaginatedResponse<AdminEnquiryRecord>> {
    const filtered = this.enquiries.filter((e) => !status || e.enquiryStatus === status);
    const start = (page - 1) * pageSize;
    return {
      data: filtered.slice(start, start + pageSize),
      meta: {
        page,
        pageSize,
        total: filtered.length,
        totalPages: Math.max(1, Math.ceil(filtered.length / pageSize)),
      },
    };
  }

  async updateEnquiry(
    id: string,
    patch: { enquiryStatus?: EnquiryStatus; adminNotes?: string | null },
  ): Promise<AdminEnquiryRecord | null> {
    const found = this.enquiries.find((e) => e.id === id);
    if (!found) return null;
    if (patch.enquiryStatus !== undefined) found.enquiryStatus = patch.enquiryStatus;
    if (patch.adminNotes !== undefined) found.adminNotes = patch.adminNotes;
    found.updatedAt = new Date().toISOString();
    return found;
  }

  async listUsers(): Promise<AuthUserContext[]> {
    return [];
  }
}
