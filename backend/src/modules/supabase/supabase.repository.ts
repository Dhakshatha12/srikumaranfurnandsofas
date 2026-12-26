import { ConflictException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminEnquiryRecord,
  AuthUserContext,
  AvailabilityStatus,
  CategoryDto,
  CustomerProjectDto,
  EnquiryChannel,
  EnquiryStatus,
  ImageMimeType,
  MaterialColorDto,
  MaterialDto,
  MaterialImageDto,
  MaterialImageRole,
  MediaAssetDto,
  PaginatedResponse,
  ProductDetailDto,
  ProductMaterialCompatibilityDto,
  ProductSummaryDto,
  PublicSiteSettingDto,
  StorageBucketName,
  TestimonialDto,
  UserRole,
  VisualiserModelSummaryDto,
} from '../../common/interfaces/api.interfaces';
import type {
  DataRepository,
  NewEnquiryInput,
  ProductQuery,
  ProjectQuery,
} from './repository.interface';

interface RawMediaRow {
  id: string;
  storage_bucket: StorageBucketName;
  storage_path: string;
  optimized_path: string | null;
  alt_text: string;
  width: number | null;
  height: number | null;
  mime_type: ImageMimeType;
  file_size_bytes: number;
  is_primary: boolean;
  sort_order: number;
  status?: string;
}

/**
 * Supabase SDK repository (server-only).
 * - Public reads use the publishable key client so PostgreSQL RLS actively filters every row.
 * - Admin & controlled enquiry operations use the secret key client strictly AFTER AuthGuard/RolesGuard.
 */
@Injectable()
export class SupabaseRepository implements DataRepository {
  private readonly publicClient: SupabaseClient;
  private readonly adminClient: SupabaseClient;

  constructor(
    supabaseUrl: string,
    supabasePublishableKey: string,
    supabaseSecretKey: string,
  ) {
    if (!supabasePublishableKey?.trim()) {
      throw new Error('SUPABASE_PUBLISHABLE_KEY is required so public reads enforce PostgreSQL RLS');
    }
    this.publicClient = createClient(supabaseUrl, supabasePublishableKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    this.adminClient = createClient(supabaseUrl, supabaseSecretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  private toMediaAssetDto(row: RawMediaRow): MediaAssetDto {
    return {
      id: row.id,
      storageBucket: row.storage_bucket,
      storagePath: row.storage_path,
      optimizedPath: row.optimized_path ?? null,
      altText: row.alt_text,
      width: row.width ?? null,
      height: row.height ?? null,
      mimeType: row.mime_type,
      fileSizeBytes: Number(row.file_size_bytes),
      isPrimary: Boolean(row.is_primary),
      sortOrder: Number(row.sort_order ?? 0),
    };
  }

  async verifyAccessToken(accessToken: string): Promise<AuthUserContext | null> {
    const { data: userData, error: userErr } = await this.adminClient.auth.getUser(accessToken);
    if (userErr || !userData.user) return null;

    const { data: profile, error: profErr } = await this.adminClient
      .from('profiles')
      .select('id, email, full_name, role, is_active')
      .eq('id', userData.user.id)
      .maybeSingle();

    if (profErr || !profile) {
      return {
        userId: userData.user.id,
        email: userData.user.email ?? null,
        fullName: null,
        role: 'user',
        isActive: false,
      };
    }

    return {
      userId: profile.id as string,
      email: (profile.email as string | null) ?? userData.user.email ?? null,
      fullName: (profile.full_name as string | null) ?? null,
      role: profile.role as UserRole,
      isActive: Boolean(profile.is_active),
    };
  }

  async getSiteSettings(keys?: string[]): Promise<PublicSiteSettingDto[]> {
    let builder = this.publicClient
      .from('site_settings')
      .select('key, value')
      .eq('is_public', true);
    if (keys && keys.length > 0) builder = builder.in('key', keys);

    const { data, error } = await builder;
    if (error) throw new ServiceUnavailableException('Unable to load site settings');
    return (data ?? []).map((r) => ({ key: r.key as string, value: r.value }));
  }

  async getCategories(): Promise<CategoryDto[]> {
    const { data, error } = await this.publicClient
      .from('categories')
      .select('id, name, slug, description, cover_image_bucket, cover_image_path, cover_image_alt, availability_status, is_featured, sort_order')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('sort_order', { ascending: true });
    if (error) throw new ServiceUnavailableException('Unable to load categories');

    return (data ?? []).map((c) => ({
      id: c.id as string,
      name: c.name as string,
      slug: c.slug as string,
      description: (c.description as string | null) ?? null,
      coverImageBucket: (c.cover_image_bucket as 'product-images' | 'brand-assets' | null) ?? null,
      coverImagePath: (c.cover_image_path as string | null) ?? null,
      coverImageAlt: (c.cover_image_alt as string | null) ?? null,
      availabilityStatus: c.availability_status as AvailabilityStatus,
      isFeatured: Boolean(c.is_featured),
      sortOrder: Number(c.sort_order ?? 0),
    }));
  }

  async createCategory(input: {
    name: string;
    slug: string;
    description?: string;
    availabilityStatus?: AvailabilityStatus;
    status?: string;
    isFeatured?: boolean;
    sortOrder?: number;
    actorId: string;
  }): Promise<CategoryDto> {
    const { data, error } = await this.adminClient
      .from('categories')
      .insert({
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
        availability_status: input.availabilityStatus ?? 'available',
        status: input.status ?? 'draft',
        is_featured: Boolean(input.isFeatured),
        sort_order: input.sortOrder ?? 0,
        created_by: input.actorId,
        updated_by: input.actorId,
      })
      .select('id, name, slug, description, cover_image_bucket, cover_image_path, cover_image_alt, availability_status, is_featured, sort_order')
      .single();

    if (error?.code === '23505') throw new ConflictException('Category slug already exists');
    if (error || !data) throw new ServiceUnavailableException('Unable to create category');

    return {
      id: data.id as string,
      name: data.name as string,
      slug: data.slug as string,
      description: (data.description as string | null) ?? null,
      coverImageBucket: (data.cover_image_bucket as 'product-images' | 'brand-assets' | null) ?? null,
      coverImagePath: (data.cover_image_path as string | null) ?? null,
      coverImageAlt: (data.cover_image_alt as string | null) ?? null,
      availabilityStatus: data.availability_status as AvailabilityStatus,
      isFeatured: Boolean(data.is_featured),
      sortOrder: Number(data.sort_order ?? 0),
    };
  }

  async listProducts(query: ProductQuery): Promise<PaginatedResponse<ProductSummaryDto>> {
    let builder = this.publicClient
      .from('products')
      .select(
        'id, category_id, reference_code, name, slug, short_description, is_customizable, is_featured, availability_status, sort_order, categories!inner(slug, name), product_images(id, storage_bucket, storage_path, optimized_path, alt_text, width, height, mime_type, file_size_bytes, is_primary, sort_order, status), visualizer_models(id, is_active, status)',
        { count: 'exact' },
      )
      .eq('status', 'published')
      .is('deleted_at', null);

    if (query.category) builder = builder.eq('categories.slug', query.category);
    if (query.featured !== undefined) builder = builder.eq('is_featured', query.featured);
    if (query.customizable !== undefined) builder = builder.eq('is_customizable', query.customizable);
    if (query.availability) builder = builder.eq('availability_status', query.availability);
    if (query.q) {
      const safe = query.q.replace(/[,()*"\\%]/g, ' ').trim();
      if (safe) builder = builder.or(`name.ilike.%${safe}%,reference_code.ilike.%${safe}%`);
    }

    if (query.sort === 'name_asc') builder = builder.order('name', { ascending: true });
    else if (query.sort === 'newest') builder = builder.order('created_at', { ascending: false });
    else builder = builder.order('sort_order', { ascending: true });

    const from = (query.page - 1) * query.pageSize;
    const { data, count, error } = await builder.range(from, from + query.pageSize - 1);
    if (error) throw new ServiceUnavailableException('Unable to load products');

    const rows = (data ?? []).map((p): ProductSummaryDto => {
      const cat = p.categories as unknown as { slug: string; name: string } | null;
      const imgs = ((p.product_images as RawMediaRow[] | null) ?? []).filter((i) => !i.status || i.status === 'published');
      const primary = imgs.find((i) => i.is_primary) ?? imgs[0] ?? null;
      const vModels = (p.visualizer_models as Array<{ is_active: boolean; status: string }> | null) ?? [];

      return {
        id: p.id as string,
        categoryId: p.category_id as string,
        categorySlug: cat?.slug ?? null,
        categoryName: cat?.name ?? null,
        referenceCode: p.reference_code as string,
        name: p.name as string,
        slug: p.slug as string,
        shortDescription: (p.short_description as string | null) ?? null,
        primaryImage: primary ? this.toMediaAssetDto(primary) : null,
        isCustomizable: Boolean(p.is_customizable),
        isFeatured: Boolean(p.is_featured),
        availabilityStatus: p.availability_status as AvailabilityStatus,
        has3dModel: vModels.some((v) => v.is_active && v.status === 'published'),
        sortOrder: Number(p.sort_order ?? 0),
      };
    });

    const total = count ?? rows.length;
    return {
      data: rows,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
      },
    };
  }

  async getProductBySlug(slug: string): Promise<ProductDetailDto | null> {
    const { data: p, error } = await this.publicClient
      .from('products')
      .select(
        'id, category_id, reference_code, name, slug, short_description, description, dimensions, specifications, configuration_options, seo_title, seo_description, is_customizable, is_featured, availability_status, sort_order, categories!inner(slug, name), product_images(id, storage_bucket, storage_path, optimized_path, alt_text, width, height, mime_type, file_size_bytes, is_primary, sort_order, status), product_materials(id, product_id, material_id, material_color_id, is_default, is_available, notes, materials(name, slug), material_colors(name, hex_code)), visualizer_models(id, is_active, status)',
      )
      .eq('slug', slug)
      .eq('status', 'published')
      .is('deleted_at', null)
      .maybeSingle();

    if (error) throw new ServiceUnavailableException('Unable to load product');
    if (!p) return null;

    const cat = p.categories as unknown as { slug: string; name: string } | null;
    const imgs = ((p.product_images as RawMediaRow[] | null) ?? [])
      .filter((i) => !i.status || i.status === 'published')
      .sort((a, b) => a.sort_order - b.sort_order);
    const primary = imgs.find((i) => i.is_primary) ?? imgs[0] ?? null;
    const vModels = (p.visualizer_models as Array<{ id: string; is_active: boolean; status: string }> | null) ?? [];
    const active3d = vModels.find((v) => v.is_active && v.status === 'published') ?? null;

    const pmRows = (p.product_materials as unknown as Array<{
      id: string;
      product_id: string;
      material_id: string;
      material_color_id: string | null;
      is_default: boolean;
      is_available: boolean;
      notes: string | null;
      materials: { name: string; slug: string } | Array<{ name: string; slug: string }> | null;
      material_colors: { name: string; hex_code: string } | Array<{ name: string; hex_code: string }> | null;
    }> | null) ?? [];

    const compatibleMaterials: ProductMaterialCompatibilityDto[] = pmRows.flatMap((pm) => {
      const mat = Array.isArray(pm.materials) ? pm.materials[0] ?? null : pm.materials;
      if (!mat) return [];
      const col = Array.isArray(pm.material_colors)
        ? pm.material_colors[0] ?? null
        : pm.material_colors;
      return [
        {
          id: pm.id,
          productId: pm.product_id,
          materialId: pm.material_id,
          materialName: mat.name,
          materialSlug: mat.slug,
          materialColorId: pm.material_color_id,
          colorName: col?.name ?? null,
          hexCode: col?.hex_code ?? null,
          isDefault: Boolean(pm.is_default),
          isAvailable: Boolean(pm.is_available),
          notes: pm.notes,
        },
      ];
    });

    return {
      id: p.id as string,
      categoryId: p.category_id as string,
      categorySlug: cat?.slug ?? null,
      categoryName: cat?.name ?? null,
      referenceCode: p.reference_code as string,
      name: p.name as string,
      slug: p.slug as string,
      shortDescription: (p.short_description as string | null) ?? null,
      description: (p.description as string | null) ?? null,
      dimensions: (p.dimensions as Record<string, unknown> | null) ?? null,
      specifications: (p.specifications as Record<string, unknown> | null) ?? null,
      configurationOptions: (p.configuration_options as Record<string, unknown> | unknown[] | null) ?? null,
      seoTitle: (p.seo_title as string | null) ?? null,
      seoDescription: (p.seo_description as string | null) ?? null,
      primaryImage: primary ? this.toMediaAssetDto(primary) : null,
      images: imgs.map((i) => this.toMediaAssetDto(i)),
      compatibleMaterials,
      activeVisualizerModelId: active3d?.id ?? null,
      isCustomizable: Boolean(p.is_customizable),
      isFeatured: Boolean(p.is_featured),
      availabilityStatus: p.availability_status as AvailabilityStatus,
      has3dModel: active3d !== null,
      sortOrder: Number(p.sort_order ?? 0),
    };
  }

  async getProductLookupById(id: string) {
    const { data } = await this.publicClient
      .from('products')
      .select('name, reference_code, categories!inner(name)')
      .eq('id', id)
      .eq('status', 'published')
      .is('deleted_at', null)
      .maybeSingle();
    if (!data) return null;
    const cat = data.categories as unknown as { name: string } | null;
    return {
      name: data.name as string,
      referenceCode: data.reference_code as string,
      categoryName: cat?.name ?? null,
    };
  }

  async listMaterials(availability?: AvailabilityStatus, type?: string): Promise<MaterialDto[]> {
    let builder = this.publicClient
      .from('materials')
      .select(
        'id, name, slug, material_type, description, care_instructions, pbr_tiling_scale, is_active, sort_order, material_colors(id, material_id, name, slug, hex_code, color_code, is_available, status, sort_order), material_images(id, material_id, material_color_id, storage_bucket, storage_path, optimized_path, image_role, alt_text, width, height, mime_type, file_size_bytes, is_primary, status, sort_order)',
      )
      .eq('status', 'published')
      .eq('is_active', true)
      .is('deleted_at', null)
      .order('sort_order', { ascending: true });

    if (type) builder = builder.eq('material_type', type);
    const { data, error } = await builder;
    if (error) throw new ServiceUnavailableException('Unable to load materials');

    return (data ?? [])
      .filter((m) => {
        if (availability === 'available') return Boolean(m.is_active);
        if (availability === 'unavailable') return !m.is_active;
        return true;
      })
      .map((m): MaterialDto => {
        const rawColors = (m.material_colors as Array<{
          id: string;
          material_id: string;
          name: string;
          slug: string;
          hex_code: string;
          color_code: string | null;
          is_available: boolean;
          status: string;
          sort_order: number;
        }> | null) ?? [];
        const colors: MaterialColorDto[] = rawColors
          .filter((c) => c.status === 'published')
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((c) => ({
            id: c.id,
            materialId: c.material_id,
            name: c.name,
            slug: c.slug,
            hexCode: c.hex_code,
            colorCode: c.color_code,
            isAvailable: Boolean(c.is_available),
            sortOrder: Number(c.sort_order ?? 0),
          }));

        const rawImages = (m.material_images as Array<RawMediaRow & {
          material_id: string;
          material_color_id: string | null;
          image_role: MaterialImageRole;
        }> | null) ?? [];
        const images: MaterialImageDto[] = rawImages
          .filter((i) => !i.status || i.status === 'published')
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((i) => ({
            ...this.toMediaAssetDto(i),
            materialId: i.material_id,
            materialColorId: i.material_color_id,
            imageRole: i.image_role,
          }));

        return {
          id: m.id as string,
          name: m.name as string,
          slug: m.slug as string,
          materialType: m.material_type as string,
          description: (m.description as string | null) ?? null,
          careInstructions: (m.care_instructions as string | null) ?? null,
          pbrTilingScale: (m.pbr_tiling_scale as Record<string, unknown> | null) ?? null,
          isActive: Boolean(m.is_active),
          sortOrder: Number(m.sort_order ?? 0),
          colors,
          images,
        };
      });
  }

  async getMaterialLookupById(id: string) {
    const { data } = await this.publicClient
      .from('materials')
      .select('name')
      .eq('id', id)
      .eq('status', 'published')
      .maybeSingle();
    return data ? { name: data.name as string } : null;
  }

  async getColorLookupById(id: string) {
    const { data } = await this.publicClient
      .from('material_colors')
      .select('name, material_id')
      .eq('id', id)
      .eq('status', 'published')
      .maybeSingle();
    return data ? { name: data.name as string, materialId: data.material_id as string } : null;
  }

  async listProjects(query: ProjectQuery): Promise<PaginatedResponse<CustomerProjectDto>> {
    let builder = this.publicClient
      .from('customer_projects')
      .select(
        'id, title, slug, category_id, product_id, model_name_label, material_id, material_label, material_color_id, color_label, description, completion_date, is_featured, sort_order, project_images(id, storage_bucket, storage_path, optimized_path, alt_text, width, height, mime_type, file_size_bytes, is_primary, sort_order, status)',
        { count: 'exact' },
      )
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('sort_order', { ascending: true });

    if (query.categoryId) builder = builder.eq('category_id', query.categoryId);
    if (query.materialId) builder = builder.eq('material_id', query.materialId);
    if (query.featured !== undefined) builder = builder.eq('is_featured', query.featured);

    const from = (query.page - 1) * query.pageSize;
    const { data, count, error } = await builder.range(from, from + query.pageSize - 1);
    if (error) throw new ServiceUnavailableException('Unable to load projects');

    const rows: CustomerProjectDto[] = (data ?? []).map((p) => {
      const imgs = ((p.project_images as RawMediaRow[] | null) ?? [])
        .filter((i) => !i.status || i.status === 'published')
        .sort((a, b) => a.sort_order - b.sort_order);
      return {
        id: p.id as string,
        title: p.title as string,
        slug: p.slug as string,
        categoryId: (p.category_id as string | null) ?? null,
        productId: (p.product_id as string | null) ?? null,
        modelNameLabel: (p.model_name_label as string | null) ?? null,
        materialId: (p.material_id as string | null) ?? null,
        materialLabel: (p.material_label as string | null) ?? null,
        materialColorId: (p.material_color_id as string | null) ?? null,
        colorLabel: (p.color_label as string | null) ?? null,
        description: (p.description as string | null) ?? null,
        completionDate: (p.completion_date as string | null) ?? null,
        isFeatured: Boolean(p.is_featured),
        sortOrder: Number(p.sort_order ?? 0),
        images: imgs.map((i) => this.toMediaAssetDto(i)),
      };
    });

    const total = count ?? rows.length;
    return {
      data: rows,
      meta: {
        page: query.page,
        pageSize: query.pageSize,
        total,
        totalPages: Math.max(1, Math.ceil(total / query.pageSize)),
      },
    };
  }

  async getProjectBySlug(slug: string): Promise<CustomerProjectDto | null> {
    const { data: p, error } = await this.publicClient
      .from('customer_projects')
      .select(
        'id, title, slug, category_id, product_id, model_name_label, material_id, material_label, material_color_id, color_label, description, completion_date, is_featured, sort_order, project_images(id, storage_bucket, storage_path, optimized_path, alt_text, width, height, mime_type, file_size_bytes, is_primary, sort_order, status)',
      )
      .eq('slug', slug)
      .eq('status', 'published')
      .is('deleted_at', null)
      .maybeSingle();

    if (error) throw new ServiceUnavailableException('Unable to load project');
    if (!p) return null;

    const imgs = ((p.project_images as RawMediaRow[] | null) ?? [])
      .filter((i) => !i.status || i.status === 'published')
      .sort((a, b) => a.sort_order - b.sort_order);

    return {
      id: p.id as string,
      title: p.title as string,
      slug: p.slug as string,
      categoryId: (p.category_id as string | null) ?? null,
      productId: (p.product_id as string | null) ?? null,
      modelNameLabel: (p.model_name_label as string | null) ?? null,
      materialId: (p.material_id as string | null) ?? null,
      materialLabel: (p.material_label as string | null) ?? null,
      materialColorId: (p.material_color_id as string | null) ?? null,
      colorLabel: (p.color_label as string | null) ?? null,
      description: (p.description as string | null) ?? null,
      completionDate: (p.completion_date as string | null) ?? null,
      isFeatured: Boolean(p.is_featured),
      sortOrder: Number(p.sort_order ?? 0),
      images: imgs.map((i) => this.toMediaAssetDto(i)),
    };
  }

  async listTestimonials(featuredOnly: boolean): Promise<TestimonialDto[]> {
    let builder = this.publicClient
      .from('testimonials')
      .select('id, project_id, customer_display_name, quote, verified_consent, recorded_date, is_featured, sort_order')
      .eq('status', 'published')
      .eq('verified_consent', true)
      .order('sort_order', { ascending: true });

    if (featuredOnly) builder = builder.eq('is_featured', true);
    const { data, error } = await builder;
    if (error) throw new ServiceUnavailableException('Unable to load testimonials');

    return (data ?? []).map((t) => ({
      id: t.id as string,
      projectId: (t.project_id as string | null) ?? null,
      customerDisplayName: (t.customer_display_name as string | null) ?? null,
      quote: t.quote as string,
      verifiedConsent: Boolean(t.verified_consent),
      recordedDate: (t.recorded_date as string | null) ?? null,
      isFeatured: Boolean(t.is_featured),
      sortOrder: Number(t.sort_order ?? 0),
    }));
  }

  async createTestimonial(input: {
    quote: string;
    customerDisplayName?: string;
    verifiedConsent: boolean;
    status: string;
    isFeatured?: boolean;
    actorId: string;
  }): Promise<TestimonialDto> {
    const { data, error } = await this.adminClient
      .from('testimonials')
      .insert({
        quote: input.quote,
        customer_display_name: input.customerDisplayName ?? null,
        verified_consent: input.verifiedConsent,
        status: input.status,
        is_featured: Boolean(input.isFeatured),
        created_by: input.actorId,
        updated_by: input.actorId,
      })
      .select('id, project_id, customer_display_name, quote, verified_consent, recorded_date, is_featured, sort_order')
      .single();
    if (error || !data) throw new ServiceUnavailableException('Unable to save testimonial');
    return {
      id: data.id as string,
      projectId: (data.project_id as string | null) ?? null,
      customerDisplayName: (data.customer_display_name as string | null) ?? null,
      quote: data.quote as string,
      verifiedConsent: Boolean(data.verified_consent),
      recordedDate: (data.recorded_date as string | null) ?? null,
      isFeatured: Boolean(data.is_featured),
      sortOrder: Number(data.sort_order ?? 0),
    };
  }

  async listVisualizerModels(): Promise<VisualiserModelSummaryDto[]> {
    const { data, error } = await this.publicClient
      .from('visualizer_models')
      .select(
        'id, product_id, version, storage_bucket, glb_storage_path, fallback_image_bucket, fallback_image_path, file_size_bytes, triangle_count, compression_type, camera_config, material_slots, is_active, sort_order, products!inner(slug, name, categories(name))',
      )
      .eq('status', 'published')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error) throw new ServiceUnavailableException('Unable to load 3D models');

    return (data ?? []).map((v) => {
      const prod = v.products as unknown as { slug: string; name: string; categories: { name: string } | null } | null;
      return {
        id: v.id as string,
        productId: v.product_id as string,
        productSlug: prod?.slug ?? null,
        productName: prod?.name ?? null,
        categoryName: prod?.categories?.name ?? null,
        version: v.version as string,
        storageBucket: 'sofa-3d-models',
        glbStoragePath: v.glb_storage_path as string,
        fallbackImageBucket: (v.fallback_image_bucket as 'product-images' | 'brand-assets' | null) ?? null,
        fallbackImagePath: (v.fallback_image_path as string | null) ?? null,
        fileSizeBytes: Number(v.file_size_bytes),
        triangleCount: v.triangle_count ? Number(v.triangle_count) : null,
        compressionType: v.compression_type as 'none' | 'draco' | 'meshopt',
        cameraConfig: (v.camera_config as Record<string, unknown> | null) ?? {},
        materialSlots: (v.material_slots as unknown[] | null) ?? [],
        isActive: Boolean(v.is_active),
        sortOrder: Number(v.sort_order ?? 0),
      };
    });
  }

  async getVisualizerModelBySlug(slug: string): Promise<VisualiserModelSummaryDto | null> {
    const all = await this.listVisualizerModels();
    return all.find((m) => m.productSlug === slug) ?? null;
  }

  async createEnquiry(input: NewEnquiryInput): Promise<{ id: string; status: EnquiryStatus }> {
    const { data, error } = await this.adminClient
      .from('enquiries')
      .insert({
        product_id: input.productId,
        material_id: input.materialId,
        material_color_id: input.materialColorId,
        reference_code: input.referenceCode,
        category_name: input.categoryName,
        model_name: input.modelName,
        material_name: input.materialName,
        color_name: input.colorName,
        configuration_summary: input.configurationSummary,
        product_url: input.productUrl,
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
        customer_message: input.customerMessage,
        enquiry_channel: input.enquiryChannel,
        whatsapp_url_generated: input.whatsappUrlGenerated,
        source_path: input.sourcePath,
      })
      .select('id, enquiry_status')
      .single();
    if (error || !data) throw new ServiceUnavailableException('Unable to submit enquiry');
    return { id: data.id as string, status: data.enquiry_status as EnquiryStatus };
  }

  async listEnquiries(
    page: number,
    pageSize: number,
    status?: EnquiryStatus,
  ): Promise<PaginatedResponse<AdminEnquiryRecord>> {
    let builder = this.adminClient
      .from('enquiries')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });
    if (status) builder = builder.eq('enquiry_status', status);
    const from = (page - 1) * pageSize;
    const { data, count, error } = await builder.range(from, from + pageSize - 1);
    if (error) throw new ServiceUnavailableException('Unable to load enquiries');

    const rows: AdminEnquiryRecord[] = (data ?? []).map((e) => ({
      id: e.id as string,
      referenceCode: e.reference_code as string | null,
      categoryName: e.category_name as string | null,
      modelName: e.model_name as string | null,
      materialName: e.material_name as string | null,
      colorName: e.color_name as string | null,
      configurationSummary: e.configuration_summary as string | null,
      productUrl: e.product_url as string | null,
      customerName: e.customer_name as string | null,
      customerPhone: e.customer_phone as string | null,
      customerMessage: e.customer_message as string | null,
      enquiryChannel: e.enquiry_channel as EnquiryChannel,
      enquiryStatus: e.enquiry_status as EnquiryStatus,
      adminNotes: e.admin_notes as string | null,
      createdAt: e.created_at as string,
      updatedAt: e.updated_at as string,
    }));
    const total = count ?? rows.length;
    return {
      data: rows,
      meta: { page, pageSize, total, totalPages: Math.max(1, Math.ceil(total / pageSize)) },
    };
  }

  async updateEnquiry(
    id: string,
    patch: { enquiryStatus?: EnquiryStatus; adminNotes?: string | null },
  ): Promise<AdminEnquiryRecord | null> {
    const body: Record<string, unknown> = {};
    if (patch.enquiryStatus !== undefined) body.enquiry_status = patch.enquiryStatus;
    if (patch.adminNotes !== undefined) body.admin_notes = patch.adminNotes;

    const { data, error } = await this.adminClient
      .from('enquiries')
      .update(body)
      .eq('id', id)
      .select('*')
      .maybeSingle();
    if (error) throw new ServiceUnavailableException('Unable to update enquiry');
    if (!data) return null;

    return {
      id: data.id as string,
      referenceCode: data.reference_code as string | null,
      categoryName: data.category_name as string | null,
      modelName: data.model_name as string | null,
      materialName: data.material_name as string | null,
      colorName: data.color_name as string | null,
      configurationSummary: data.configuration_summary as string | null,
      productUrl: data.product_url as string | null,
      customerName: data.customer_name as string | null,
      customerPhone: data.customer_phone as string | null,
      customerMessage: data.customer_message as string | null,
      enquiryChannel: data.enquiry_channel as EnquiryChannel,
      enquiryStatus: data.enquiry_status as EnquiryStatus,
      adminNotes: data.admin_notes as string | null,
      createdAt: data.created_at as string,
      updatedAt: data.updated_at as string,
    };
  }

  async listUsers(): Promise<AuthUserContext[]> {
    const { data, error } = await this.adminClient
      .from('profiles')
      .select('id, email, full_name, role, is_active')
      .order('created_at', { ascending: false });
    if (error) throw new ServiceUnavailableException('Unable to load user profiles');
    return (data ?? []).map((p) => ({
      userId: p.id as string,
      email: p.email as string | null,
      fullName: p.full_name as string | null,
      role: p.role as UserRole,
      isActive: Boolean(p.is_active),
    }));
  }
}
