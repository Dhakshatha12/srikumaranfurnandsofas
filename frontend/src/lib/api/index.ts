import { unstable_rethrow } from 'next/navigation';
import { connection } from 'next/server';
import { isSampleContent, resolveBackendUrl } from '@/lib/config';
import * as sample from '@/mocks/content';
import type {
  CategoryDto,
  CustomerProjectDto,
  MaterialDto,
  PaginatedResponse,
  ProductSummaryDto,
  PublicSiteSettingDto,
  SingleResponse,
  TestimonialDto,
} from '@/types/api';
import type {
  CustomerProject,
  Material,
  SiteContentPublic,
  SofaCategory,
  SofaModelSummary,
  Testimonial,
} from '@/types/domain';
import { request } from './client';
import { toCategory, toCreations, toMaterial, toModel, toSiteContent, toTestimonial } from './from-api';

const storage = process.env.NEXT_PUBLIC_SUPABASE_URL;

/** Reads a list. Waits for a visitor first: the backend address does not exist while the site is being built. */
async function read<T>(path: string): Promise<T[]> {
  await connection();
  const baseUrl = resolveBackendUrl(process.env.BACKEND_URL);
  return (await request<SingleResponse<T[]> | PaginatedResponse<T>>(baseUrl, path)).data;
}

export async function getSiteContent(): Promise<SiteContentPublic> {
  if (isSampleContent()) return sample.siteContent;
  return toSiteContent(await read<PublicSiteSettingDto>('/site-settings'));
}

/** For the header and footer, which must still appear when the backend is down. */
export async function getSiteContentOrEmpty(): Promise<SiteContentPublic> {
  try {
    return await getSiteContent();
  } catch (error) {
    unstable_rethrow(error); // lets Next.js handle its own signals
    console.error('Contact details could not be loaded for the header and footer.', error);
    return toSiteContent([]);
  }
}

export async function getCategories(): Promise<SofaCategory[]> {
  if (isSampleContent()) return sample.categories;
  return (await read<CategoryDto>('/categories')).map((category) => toCategory(category, storage));
}

export async function getFeaturedModels(): Promise<SofaModelSummary[]> {
  if (isSampleContent()) return sample.featuredModels;
  const products = await read<ProductSummaryDto>('/products?featured=true&pageSize=4');
  return products.map((product) => toModel(product, storage));
}

export async function getMaterials(): Promise<Material[]> {
  if (isSampleContent()) return sample.materials;
  return (await read<MaterialDto>('/materials')).map((material) => toMaterial(material, storage));
}

export async function getFeaturedCreations(): Promise<CustomerProject[]> {
  if (isSampleContent()) return sample.creations;
  const [projects, categories] = await Promise.all([
    read<CustomerProjectDto>('/projects?featured=true&pageSize=2'),
    read<CategoryDto>('/categories'),
  ]);
  return toCreations(projects, categories, storage);
}

export async function getTestimonials(): Promise<Testimonial[]> {
  if (isSampleContent()) return sample.testimonials;
  return (await read<TestimonialDto>('/testimonials?featured=true')).map(toTestimonial);
}
