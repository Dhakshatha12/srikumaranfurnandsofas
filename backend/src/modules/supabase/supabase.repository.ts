import { ConflictException, Injectable, ServiceUnavailableException } from '@nestjs/common';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminEnquiryRecord,
  AuthUserContext,
  AvailabilityStatus,
  CustomerProject,
  CustomerProjectDetail,
  EnquiryStatus,
  MaterialColourVariant,
  MaterialWithVariants,
  MediaAsset,
  PaginatedResponse,
  SiteContentPublic,
  SofaCategory,
  SofaModelDetail,
  SofaModelDimension,
  SofaModelSummary,
  Testimonial,
  UserRole,
  VisualiserModelManifest,
  VisualiserModelSummary,
} from '../../common/interfaces/api.interfaces';
import type {
  CreationQuery,
  DataRepository,
  ModelQuery,
  NewEnquiryInput,
} from './repository.interface';

const DEFAULT_COLOUR_DISCLAIMER =
  'On-screen fabric colours and 3D lighting previews are approximate. Actual upholstery appearance may vary slightly with lighting and display calibration.';

/**
 * Supabase SDK repository (server-only).
 * - Public reads use the publishable/anon key client so PostgreSQL RLS actively guards every row.
 * - Privileged admin & controlled enquiry writes use the secret-key client strictly server-side
 *   AFTER AuthGuard + RolesGuard + ValidationPipe succeed.
 */
@Injectable()
export class SupabaseRepository implements DataRepository {
  private readonly publicClient: SupabaseClient;
  private readonly adminClient: SupabaseClient;

  constructor(
    private readonly supabaseUrl: string,
    supabasePublishableKey: string | null,
    supabaseSecretKey: string,
  ) {
    this.publicClient = createClient(supabaseUrl, supabasePublishableKey ?? supabaseSecretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    this.adminClient = createClient(supabaseUrl, supabaseSecretKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
  }

  private storageUrl(bucket: string, path: string): string {
    return `${this.supabaseUrl.replace(/\/+$/, '')}/storage/v1/object/public/${bucket}/${path}`;
  }

  private toMediaAsset(row: {
    id: string;
    storage_bucket: string;
    storage_path: string;
    optimized_path?: string | null;
    alt_text: string;
    width?: number | null;
    height?: number | null;
    is_primary?: boolean;
    sort_order?: number;
  }): MediaAsset {
    return {
      id: row.id,
      url: this.storageUrl(row.storage_bucket, row.optimized_path ?? row.storage_path),
      altText: row.alt_text,
      width: row.width ?? 1200,
      height: row.height ?? 900,
      isCover: row.is_primary,
      displayOrder: row.sort_order ?? 0,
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

  async getSiteContent(): Promise<SiteContentPublic> {
    const { data, error } = await this.publicClient
      .from('site_settings')
      .select('key, value')
      .eq('is_public', true);
    if (error) throw new ServiceUnavailableException('Unable to load site content');

    const map = new Map((data ?? []).map((r) => [r.key as string, r.value]));
    const foundedRaw = map.get('business.founded_year');
    const foundedYear = typeof foundedRaw === 'number' && Number.isInteger(foundedRaw) ? foundedRaw : null;
    const whatsappRaw = map.get('contact.whatsapp_number');
    const whatsappNumber = typeof whatsappRaw === 'string' && whatsappRaw.trim() ? whatsappRaw.trim() : null;
    const contactRaw = (map.get('contact.details') as Record<string, unknown> | undefined) ?? {};
    const heroRaw = map.get('home.hero_image') as { wide?: MediaAsset; tall?: MediaAsset } | null | undefined;
    const disclaimerRaw = map.get('ui.colour_disclaimer');

    return {
      foundedYear,
      heroImage: heroRaw?.wide && heroRaw?.tall ? { wide: heroRaw.wide, tall: heroRaw.tall } : null,
      whatsappNumber,
      contact: {
        phone: typeof contactRaw.phone === 'string' ? contactRaw.phone : null,
        email: typeof contactRaw.email === 'string' ? contactRaw.email : null,
        addressLines: Array.isArray(contactRaw.addressLines)
          ? contactRaw.addressLines.map(String)
          : [],
        openingHours: typeof contactRaw.openingHours === 'string' ? contactRaw.openingHours : null,
      },
      colourDisclaimer: typeof disclaimerRaw === 'string' ? disclaimerRaw : DEFAULT_COLOUR_DISCLAIMER,
    };
  }

  async getCategories(): Promise<SofaCategory[]> {
    const { data, error } = await this.publicClient
      .from('categories')
      .select('id, slug, name, description, cover_image_bucket, cover_image_path, cover_image_alt, availability_status, is_featured, sort_order')
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('sort_order', { ascending: true });
    if (error) throw new ServiceUnavailableException('Unable to load categories');

    return (data ?? []).map((c) => ({
      id: c.id as string,
      slug: c.slug as string,
      name: c.name as string,
      description: (c.description as string | null) ?? '',
      coverImage: c.cover_image_path
        ? {
            id: `cat-${c.id}`,
            url: this.storageUrl((c.cover_image_bucket as string | null) ?? 'product-images', c.cover_image_path as string),
            altText: (c.cover_image_alt as string | null) ?? (c.name as string),
            width: 1200,
            height: 900,
            displayOrder: 0,
          }
        : null,
      availabilityStatus: c.availability_status as AvailabilityStatus,
      isFeatured: Boolean(c.is_featured),
      displayOrder: Number(c.sort_order ?? 0),
    }));
  }

  async createCategory(input: {
    name: string;
    slug: string;
    description?: string;
    availabilityStatus?: AvailabilityStatus;
    status?: string;
    isFeatured?: boolean;
    displayOrder?: number;
    actorId: string;
  }): Promise<SofaCategory> {
    const { data, error } = await this.adminClient
      .from('categories')
      .insert({
        name: input.name,
        slug: input.slug,
        description: input.description ?? null,
        availability_status: input.availabilityStatus ?? 'available',
        status: input.status ?? 'draft',
        is_featured: Boolean(input.isFeatured),
        sort_order: input.displayOrder ?? 0,
        created_by: input.actorId,
        updated_by: input.actorId,
      })
      .select('id, slug, name, description, availability_status, is_featured, sort_order')
      .single();

    if (error?.code === '23505') throw new ConflictException('Category slug already exists');
    if (error || !data) throw new ServiceUnavailableException('Unable to create category');

    return {
      id: data.id as string,
      slug: data.slug as string,
      name: data.name as string,
      description: (data.description as string | null) ?? '',
      coverImage: null,
      availabilityStatus: data.availability_status as AvailabilityStatus,
      isFeatured: Boolean(data.is_featured),
      displayOrder: Number(data.sort_order ?? 0),
    };
  }

  async listModels(query: ModelQuery): Promise<PaginatedResponse<SofaModelSummary>> {
    let builder = this.publicClient
      .from('products')
      .select(
        'id, slug, name, reference_code, short_description, is_customizable, availability_status, categories!inner(slug, name), product_images(id, storage_bucket, storage_path, optimized_path, alt_text, width, height, is_primary, sort_order), visualizer_models(id, is_active, status)',
        { count: 'exact' },
      )
      .eq('status', 'published')
      .is('deleted_at', null);

    if (query.category) builder = builder.eq('categories.slug', query.category);
    if (query.featured !== undefined) builder = builder.eq('is_featured', query.featured);
    if (query.customisable !== undefined) builder = builder.eq('is_customizable', query.customisable);
    if (query.availability) builder = builder.eq('availability_status', query.availability);
    if (query.q) {
      const safe = query.q.replace(/[,()*]/g, ' ').trim();
      if (safe) builder = builder.or(`name.ilike.%${safe}%,reference_code.ilike.%${safe}%`);
    }

    if (query.sort === 'name_asc') builder = builder.order('name', { ascending: true });
    else if (query.sort === 'newest') builder = builder.order('created_at', { ascending: false });
    else builder = builder.order('sort_order', { ascending: true });

    const from = (query.page - 1) * query.pageSize;
    const { data, count, error } = await builder.range(from, from + query.pageSize - 1);
    if (error) throw new ServiceUnavailableException('Unable to load sofa models');

    const rows = (data ?? []).map((p): SofaModelSummary => {
      const cat = p.categories as unknown as { slug: string; name: string };
      const imgs = (p.product_images as Array<Parameters<typeof this.toMediaAsset>[0]> | null) ?? [];
      const cover = imgs.find((i) => i.is_primary) ?? imgs[0] ?? null;
      const vModels = (p.visualizer_models as Array<{ is_active: boolean; status: string }> | null) ?? [];

      return {
        id: p.id as string,
        slug: p.slug as string,
        name: p.name as string,
        referenceCode: p.reference_code as string,
        categorySlug: cat.slug,
        categoryName: cat.name,
        shortDescription: (p.short_description as string | null) ?? '',
        coverImage: cover ? this.toMediaAsset(cover) : null,
        isCustomisable: Boolean(p.is_customizable),
        availabilityStatus: p.availability_status as AvailabilityStatus,
        has3dAsset: vModels.some((v) => v.is_active && v.status === 'published'),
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

  async getModelBySlug(slug: string): Promise<SofaModelDetail | null> {
    const { data: p, error } = await this.publicClient
      .from('products')
      .select(
        'id, slug, name, reference_code, short_description, description, dimensions, specifications, is_customizable, availability_status, categories!inner(slug, name), product_images(id, storage_bucket, storage_path, optimized_path, alt_text, width, height, is_primary, sort_order), visualizer_models(id, is_active, status)',
      )
      .eq('slug', slug)
      .eq('status', 'published')
      .is('deleted_at', null)
      .maybeSingle();

    if (error) throw new ServiceUnavailableException('Unable to load sofa model');
    if (!p) return null;

    const cat = p.categories as unknown as { slug: string; name: string };
    const imgs = ((p.product_images as Array<Parameters<typeof this.toMediaAsset>[0]> | null) ?? []).sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
    const cover = imgs.find((i) => i.is_primary) ?? imgs[0] ?? null;
    const vModels = (p.visualizer_models as Array<{ is_active: boolean; status: string }> | null) ?? [];
    const dims = Array.isArray(p.dimensions) ? (p.dimensions as SofaModelDimension[]) : [];

    return {
      id: p.id as string,
      slug: p.slug as string,
      name: p.name as string,
      referenceCode: p.reference_code as string,
      categorySlug: cat.slug,
      categoryName: cat.name,
      shortDescription: (p.short_description as string | null) ?? '',
      description: (p.description as string | null) ?? '',
      coverImage: cover ? this.toMediaAsset(cover) : null,
      images: imgs.map((i) => this.toMediaAsset(i)),
      dimensions: dims,
      specifications: (p.specifications as Record<string, string | number | boolean> | null) ?? null,
      materials: [],
      isCustomisable: Boolean(p.is_customizable),
      availabilityStatus: p.availability_status as AvailabilityStatus,
      has3dAsset: vModels.some((v) => v.is_active && v.status === 'published'),
    };
  }

  async getModelLookupById(id: string) {
    const { data } = await this.publicClient
      .from('products')
      .select('name, reference_code, categories!inner(name)')
      .eq('id', id)
      .eq('status', 'published')
      .is('deleted_at', null)
      .maybeSingle();
    if (!data) return null;
    const cat = data.categories as unknown as { name: string };
    return { name: data.name as string, referenceCode: data.reference_code as string, categoryName: cat.name };
  }

  async listMaterials(availability?: AvailabilityStatus, type?: string): Promise<MaterialWithVariants[]> {
    let builder = this.publicClient
      .from('materials')
      .select(
        'id, slug, name, description, care_instructions, pbr_tiling_scale, is_active, material_colors(id, slug, name, hex_code, is_available, status, sort_order), material_images(id, storage_bucket, storage_path, optimized_path, alt_text, image_role, material_color_id, status)',
      )
      .eq('status', 'published')
      .eq('is_active', true)
      .is('deleted_at', null)
      .order('sort_order', { ascending: true });

    if (type) builder = builder.eq('material_type', type);
    const { data, error } = await builder;
    if (error) throw new ServiceUnavailableException('Unable to load materials');

    return (data ?? [])
      .map((m): MaterialWithVariants => {
        const imgs = (m.material_images as Array<{
          storage_bucket: string;
          storage_path: string;
          optimized_path: string | null;
          alt_text: string;
          image_role: string;
          material_color_id: string | null;
          status: string;
        }> | null) ?? [];
        const swatch = imgs.find((i) => i.image_role === 'swatch' && i.status === 'published');
        const closeup = imgs.find((i) => i.image_role === 'closeup' && i.status === 'published');
        const colors = (m.material_colors as Array<{
          id: string;
          slug: string;
          name: string;
          hex_code: string;
          is_available: boolean;
          status: string;
          sort_order: number;
        }> | null) ?? [];

        const variants: MaterialColourVariant[] = colors
          .filter((c) => c.status === 'published')
          .sort((a, b) => a.sort_order - b.sort_order)
          .map((c) => {
            const sample = imgs.find((i) => i.material_color_id === c.id && i.image_role === 'swatch');
            const albedo = imgs.find((i) => i.material_color_id === c.id && i.image_role === 'pbr_albedo');
            return {
              id: c.id,
              slug: c.slug,
              name: c.name,
              swatchHex: c.hex_code,
              sampleImageUrl: sample ? this.storageUrl(sample.storage_bucket, sample.optimized_path ?? sample.storage_path) : null,
              sampleImageAlt: sample?.alt_text ?? null,
              pbrAlbedoUrl: albedo ? this.storageUrl(albedo.storage_bucket, albedo.storage_path) : null,
              availabilityStatus: c.is_available ? 'available' : 'unavailable',
            };
          });

        const normal = imgs.find((i) => i.image_role === 'pbr_normal');
        const rough = imgs.find((i) => i.image_role === 'pbr_roughness');
        const ao = imgs.find((i) => i.image_role === 'pbr_ao');
        const sheen = imgs.find((i) => i.image_role === 'pbr_sheen');

        return {
          id: m.id as string,
          slug: m.slug as string,
          name: m.name as string,
          description: (m.description as string | null) ?? '',
          careNotes: (m.care_instructions as string | null) ?? null,
          textureImageUrl: swatch ? this.storageUrl(swatch.storage_bucket, swatch.optimized_path ?? swatch.storage_path) : '',
          textureImageAlt: swatch?.alt_text ?? (m.name as string),
          closeupImageUrl: closeup ? this.storageUrl(closeup.storage_bucket, closeup.optimized_path ?? closeup.storage_path) : null,
          closeupImageAlt: closeup?.alt_text ?? null,
          pbrMaps:
            normal || rough || ao || sheen
              ? {
                  normalUrl: normal ? this.storageUrl(normal.storage_bucket, normal.storage_path) : null,
                  roughnessUrl: rough ? this.storageUrl(rough.storage_bucket, rough.storage_path) : null,
                  aoUrl: ao ? this.storageUrl(ao.storage_bucket, ao.storage_path) : null,
                  sheenUrl: sheen ? this.storageUrl(sheen.storage_bucket, sheen.storage_path) : null,
                  tilingScale: (m.pbr_tiling_scale as { u: number; v: number } | null) ?? null,
                }
              : null,
          availabilityStatus: m.is_active ? 'available' : 'unavailable',
          variants,
        };
      })
      .filter((m) => !availability || m.availabilityStatus === availability);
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

  async getColourLookupById(id: string) {
    const { data } = await this.publicClient
      .from('material_colors')
      .select('name, material_id')
      .eq('id', id)
      .eq('status', 'published')
      .maybeSingle();
    return data ? { name: data.name as string, materialId: data.material_id as string } : null;
  }

  async listCreations(query: CreationQuery): Promise<PaginatedResponse<CustomerProject>> {
    let builder = this.publicClient
      .from('customer_projects')
      .select(
        'id, slug, title, description, model_name_label, material_label, color_label, completion_date, categories(name), project_images(id, storage_bucket, storage_path, optimized_path, alt_text, width, height, is_primary, sort_order)',
        { count: 'exact' },
      )
      .eq('status', 'published')
      .is('deleted_at', null)
      .order('sort_order', { ascending: true });

    if (query.featured !== undefined) builder = builder.eq('is_featured', query.featured);
    const from = (query.page - 1) * query.pageSize;
    const { data, count, error } = await builder.range(from, from + query.pageSize - 1);
    if (error) throw new ServiceUnavailableException('Unable to load customer projects');

    const rows: CustomerProject[] = [];
    for (const proj of data ?? []) {
      const imgs = (proj.project_images as Array<Parameters<typeof this.toMediaAsset>[0]> | null) ?? [];
      const cover = imgs.find((i) => i.is_primary) ?? imgs[0];
      if (!cover) continue; // Per Elango's contract: a project without a photo is not published
      const cat = proj.categories as unknown as { name?: string } | null;
      rows.push({
        id: proj.id as string,
        slug: proj.slug as string,
        title: proj.title as string,
        description: (proj.description as string | null) ?? '',
        categoryName: cat?.name ?? 'Custom Sofa',
        modelName: (proj.model_name_label as string | null) ?? null,
        materialName: (proj.material_label as string | null) ?? null,
        colourName: (proj.color_label as string | null) ?? null,
        coverImage: this.toMediaAsset(cover),
      });
    }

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

  async getCreationBySlug(slug: string): Promise<CustomerProjectDetail | null> {
    const { data: proj, error } = await this.publicClient
      .from('customer_projects')
      .select(
        'id, slug, title, description, model_name_label, material_label, color_label, completion_date, categories(name), products(slug), project_images(id, storage_bucket, storage_path, optimized_path, alt_text, width, height, is_primary, sort_order)',
      )
      .eq('slug', slug)
      .eq('status', 'published')
      .is('deleted_at', null)
      .maybeSingle();
    if (error) throw new ServiceUnavailableException('Unable to load project');
    if (!proj) return null;

    const imgs = ((proj.project_images as Array<Parameters<typeof this.toMediaAsset>[0]> | null) ?? []).sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
    );
    const cover = imgs.find((i) => i.is_primary) ?? imgs[0];
    if (!cover) return null;

    const cat = proj.categories as unknown as { name?: string } | null;
    const prod = proj.products as unknown as { slug?: string } | null;

    return {
      id: proj.id as string,
      slug: proj.slug as string,
      title: proj.title as string,
      description: (proj.description as string | null) ?? '',
      categoryName: cat?.name ?? 'Custom Sofa',
      modelName: (proj.model_name_label as string | null) ?? null,
      modelSlug: prod?.slug ?? null,
      materialName: (proj.material_label as string | null) ?? null,
      colourName: (proj.color_label as string | null) ?? null,
      completionDate: (proj.completion_date as string | null) ?? null,
      coverImage: this.toMediaAsset(cover),
      images: imgs.map((i) => this.toMediaAsset(i)),
    };
  }

  async listTestimonials(featuredOnly: boolean): Promise<Testimonial[]> {
    let builder = this.publicClient
      .from('testimonials')
      .select('id, quote, customer_display_name, customer_projects(slug)')
      .eq('status', 'published')
      .eq('verified_consent', true)
      .order('sort_order', { ascending: true });

    if (featuredOnly) builder = builder.eq('is_featured', true);
    const { data, error } = await builder;
    if (error) throw new ServiceUnavailableException('Unable to load testimonials');

    return (data ?? []).map((t) => {
      const proj = t.customer_projects as unknown as { slug?: string } | null;
      return {
        id: t.id as string,
        quote: t.quote as string,
        customerDisplayName: (t.customer_display_name as string | null) ?? null,
        projectSlug: proj?.slug ?? null,
      };
    });
  }

  async createTestimonial(input: {
    quote: string;
    customerDisplayName?: string;
    verifiedConsent: boolean;
    status: string;
    isFeatured?: boolean;
    actorId: string;
  }): Promise<Testimonial> {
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
      .select('id, quote, customer_display_name')
      .single();
    if (error || !data) throw new ServiceUnavailableException('Unable to save testimonial');
    return {
      id: data.id as string,
      quote: data.quote as string,
      customerDisplayName: (data.customer_display_name as string | null) ?? null,
      projectSlug: null,
    };
  }

  async listVisualiserModels(): Promise<VisualiserModelSummary[]> {
    const { data, error } = await this.publicClient
      .from('visualizer_models')
      .select(
        'fallback_image_bucket, fallback_image_path, products!inner(id, slug, name, categories!inner(name))',
      )
      .eq('status', 'published')
      .eq('is_active', true)
      .order('sort_order', { ascending: true });
    if (error) throw new ServiceUnavailableException('Unable to load 3D models');

    return (data ?? []).map((row) => {
      const prod = row.products as unknown as { id: string; slug: string; name: string; categories: { name: string } };
      return {
        modelId: prod.id,
        modelSlug: prod.slug,
        modelName: prod.name,
        categoryName: prod.categories.name,
        fallbackImage: row.fallback_image_path
          ? {
              id: `vfb-${prod.id}`,
              url: this.storageUrl((row.fallback_image_bucket as string | null) ?? 'product-images', row.fallback_image_path as string),
              altText: prod.name,
              width: 1200,
              height: 900,
              displayOrder: 0,
            }
          : null,
      };
    });
  }

  async getVisualiserManifest(slug: string): Promise<VisualiserModelManifest | null> {
    const { data, error } = await this.publicClient
      .from('visualizer_models')
      .select(
        'id, version, storage_bucket, glb_storage_path, fallback_image_bucket, fallback_image_path, file_size_bytes, triangle_count, compression_type, camera_config, material_slots, products!inner(id, slug, name, categories!inner(name))',
      )
      .eq('status', 'published')
      .eq('is_active', true)
      .eq('products.slug', slug)
      .maybeSingle();
    if (error) throw new ServiceUnavailableException('Unable to load 3D manifest');
    if (!data) return null;

    const prod = data.products as unknown as { id: string; slug: string; name: string; categories: { name: string } };
    const [compatibleMaterials, siteContent] = await Promise.all([
      this.listMaterials('available'),
      this.getSiteContent(),
    ]);

    return {
      modelId: prod.id,
      modelSlug: prod.slug,
      modelName: prod.name,
      categoryName: prod.categories.name,
      assetId: data.id as string,
      version: data.version as string,
      glbUrl: this.storageUrl(data.storage_bucket as string, data.glb_storage_path as string),
      fileSizeBytes: Number(data.file_size_bytes),
      triangleCount: data.triangle_count ? Number(data.triangle_count) : null,
      compressionType: data.compression_type as 'none' | 'draco' | 'meshopt',
      cameraConfig: (data.camera_config as Record<string, unknown> | null) ?? {},
      materialSlots: (data.material_slots as unknown[] | null) ?? [],
      fallbackImage: data.fallback_image_path
        ? {
            id: `vfb-${prod.id}`,
            url: this.storageUrl((data.fallback_image_bucket as string | null) ?? 'product-images', data.fallback_image_path as string),
            altText: prod.name,
            width: 1200,
            height: 900,
            displayOrder: 0,
          }
        : null,
      compatibleMaterials,
      colourDisclaimer: siteContent.colourDisclaimer,
    };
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
        color_name: input.colourName,
        configuration_summary: input.configurationSummary,
        product_url: input.productUrl,
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
        customer_message: input.customerMessage,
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
      colourName: e.color_name as string | null,
      configurationSummary: e.configuration_summary as string | null,
      productUrl: e.product_url as string | null,
      customerName: e.customer_name as string | null,
      customerPhone: e.customer_phone as string | null,
      customerMessage: e.customer_message as string | null,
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
      colourName: data.color_name as string | null,
      configurationSummary: data.configuration_summary as string | null,
      productUrl: data.product_url as string | null,
      customerName: data.customer_name as string | null,
      customerPhone: data.customer_phone as string | null,
      customerMessage: data.customer_message as string | null,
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
