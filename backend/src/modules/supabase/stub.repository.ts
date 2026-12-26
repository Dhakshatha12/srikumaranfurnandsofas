import { ConflictException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type {
  AdminEnquiryRecord,
  AuthUserContext,
  AvailabilityStatus,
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
import type {
  CreationQuery,
  DataRepository,
  ModelQuery,
  NewEnquiryInput,
} from './repository.interface';

/**
 * Isolated offline repository stub (`DATA_SOURCE=stub`).
 * Zero fabricated business claims, zero invented founding year (`foundedYear: null`),
 * zero invented phone numbers, zero fake testimonials, and zero live Supabase calls.
 */
@Injectable()
export class StubRepository implements DataRepository {
  private readonly categories: SofaCategory[] = [
    {
      id: '10000000-0000-4000-8000-000000000001',
      slug: 'dev-example-l-shaped',
      name: '[DEV EXAMPLE] L-Shaped Sofas',
      description: 'Development placeholder category.',
      coverImage: null,
      availabilityStatus: 'available',
      isFeatured: true,
      displayOrder: 1,
    },
  ];

  private readonly models: SofaModelDetail[] = [
    {
      id: '20000000-0000-4000-8000-000000000001',
      slug: 'dev-example-modular-l-shape',
      name: '[DEV EXAMPLE] Modular L-Shape Model',
      referenceCode: 'DEV-L-001',
      categorySlug: 'dev-example-l-shaped',
      categoryName: '[DEV EXAMPLE] L-Shaped Sofas',
      shortDescription: 'Development placeholder sofa model for API contract verification.',
      description: 'Replace with authentic owner-approved product details in Supabase.',
      coverImage: null,
      images: [],
      dimensions: [],
      specifications: null,
      materials: [],
      isCustomisable: true,
      availabilityStatus: 'available',
      has3dAsset: false,
    },
  ];

  private readonly materials: MaterialWithVariants[] = [
    {
      id: '30000000-0000-4000-8000-000000000001',
      slug: 'dev-example-velvet',
      name: '[DEV EXAMPLE] Velvet',
      description: 'Placeholder fabric entry for offline testing.',
      careNotes: null,
      textureImageUrl: '',
      textureImageAlt: 'Placeholder fabric texture',
      closeupImageUrl: null,
      closeupImageAlt: null,
      pbrMaps: null,
      availabilityStatus: 'available',
      variants: [
        {
          id: '40000000-0000-4000-8000-000000000001',
          slug: 'warm-taupe',
          name: '[DEV] Warm Taupe',
          swatchHex: '#8B7D6B',
          sampleImageUrl: null,
          sampleImageAlt: null,
          pbrAlbedoUrl: null,
          availabilityStatus: 'available',
        },
      ],
    },
  ];

  private readonly creations: CustomerProjectDetail[] = [];
  private readonly testimonials: Testimonial[] = [];
  private readonly enquiries: AdminEnquiryRecord[] = [];
  private readonly colourDisclaimer =
    'On-screen fabric colours and 3D lighting previews are approximate. Actual upholstery appearance may vary slightly with lighting and display calibration.';

  async getSiteContent(): Promise<SiteContentPublic> {
    return {
      foundedYear: null,
      heroImage: null,
      whatsappNumber: null,
      contact: { phone: null, email: null, addressLines: [], openingHours: null },
      colourDisclaimer: this.colourDisclaimer,
    };
  }

  async getCategories(): Promise<SofaCategory[]> {
    return [...this.categories].sort((a, b) => a.displayOrder - b.displayOrder);
  }

  async createCategory(input: {
    name: string;
    slug: string;
    description?: string;
    availabilityStatus?: AvailabilityStatus;
    isFeatured?: boolean;
    displayOrder?: number;
  }): Promise<SofaCategory> {
    if (this.categories.some((c) => c.slug === input.slug)) {
      throw new ConflictException('A category with this slug already exists');
    }
    const created: SofaCategory = {
      id: randomUUID(),
      slug: input.slug,
      name: input.name,
      description: input.description ?? '',
      coverImage: null,
      availabilityStatus: input.availabilityStatus ?? 'available',
      isFeatured: input.isFeatured ?? false,
      displayOrder: input.displayOrder ?? this.categories.length + 1,
    };
    this.categories.push(created);
    return created;
  }

  async listModels(query: ModelQuery): Promise<PaginatedResponse<SofaModelSummary>> {
    let list = this.models.filter((m) => {
      if (query.category && m.categorySlug !== query.category) return false;
      if (query.availability && m.availabilityStatus !== query.availability) return false;
      if (query.customisable !== undefined && m.isCustomisable !== query.customisable) return false;
      if (query.q) {
        const needle = query.q.toLowerCase();
        if (!`${m.name} ${m.shortDescription} ${m.referenceCode}`.toLowerCase().includes(needle)) {
          return false;
        }
      }
      return true;
    });
    if (query.sort === 'name_asc') list = list.sort((a, b) => a.name.localeCompare(b.name));
    const start = (query.page - 1) * query.pageSize;
    const data: SofaModelSummary[] = list.slice(start, start + query.pageSize).map((m) => ({
      id: m.id,
      slug: m.slug,
      name: m.name,
      referenceCode: m.referenceCode,
      categorySlug: m.categorySlug,
      categoryName: m.categoryName,
      shortDescription: m.shortDescription,
      coverImage: m.coverImage,
      isCustomisable: m.isCustomisable,
      availabilityStatus: m.availabilityStatus,
      has3dAsset: m.has3dAsset,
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

  async getModelBySlug(slug: string): Promise<SofaModelDetail | null> {
    return this.models.find((m) => m.slug === slug) ?? null;
  }

  async getModelLookupById(id: string) {
    const m = this.models.find((row) => row.id === id);
    return m ? { name: m.name, referenceCode: m.referenceCode, categoryName: m.categoryName } : null;
  }

  async listMaterials(availability?: AvailabilityStatus): Promise<MaterialWithVariants[]> {
    return this.materials.filter((m) => !availability || m.availabilityStatus === availability);
  }

  async getMaterialLookupById(id: string) {
    const m = this.materials.find((row) => row.id === id);
    return m ? { name: m.name } : null;
  }

  async getColourLookupById(id: string) {
    for (const m of this.materials) {
      const v = m.variants.find((col) => col.id === id);
      if (v) return { name: v.name, materialId: m.id };
    }
    return null;
  }

  async listCreations(query: CreationQuery): Promise<PaginatedResponse<CustomerProject>> {
    const start = (query.page - 1) * query.pageSize;
    return {
      data: this.creations.slice(start, start + query.pageSize),
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total: this.creations.length,
        totalPages: Math.max(1, Math.ceil(this.creations.length / query.pageSize)),
      },
    };
  }

  async getCreationBySlug(slug: string): Promise<CustomerProjectDetail | null> {
    return this.creations.find((c) => c.slug === slug) ?? null;
  }

  async listTestimonials(): Promise<Testimonial[]> {
    return [...this.testimonials];
  }

  async createTestimonial(input: {
    quote: string;
    customerDisplayName?: string;
    verifiedConsent: boolean;
    status: string;
  }): Promise<Testimonial> {
    const item: Testimonial = {
      id: randomUUID(),
      quote: input.quote,
      customerDisplayName: input.customerDisplayName ?? null,
      projectSlug: null,
    };
    if (input.status === 'published' && input.verifiedConsent) {
      this.testimonials.push(item);
    }
    return item;
  }

  async listVisualiserModels(): Promise<VisualiserModelSummary[]> {
    return [];
  }

  async getVisualiserManifest(): Promise<VisualiserModelManifest | null> {
    return null;
  }

  async createEnquiry(input: NewEnquiryInput): Promise<{ id: string; status: EnquiryStatus }> {
    const now = new Date().toISOString();
    const record: AdminEnquiryRecord = {
      id: randomUUID(),
      referenceCode: input.referenceCode,
      categoryName: input.categoryName,
      modelName: input.modelName,
      materialName: input.materialName,
      colourName: input.colourName,
      configurationSummary: input.configurationSummary,
      productUrl: input.productUrl,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerMessage: input.customerMessage,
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
