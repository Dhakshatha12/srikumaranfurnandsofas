import { getDataSource } from '@/lib/config';
import * as sample from '@/mocks/content';
import type { PaginatedResponse, SingleResponse } from '@/types/api';
import type {
  CustomerProject,
  MaterialWithVariants,
  SiteContentPublic,
  SofaCategory,
  SofaModelSummary,
  Testimonial,
} from '@/types/domain';
import { request } from './client';

/** Returns sample content, or reads the API and unwraps its `data`. */
async function read<T>(path: string, sampleContent: T): Promise<T> {
  const source = getDataSource();
  if (source.kind === 'sample') return sampleContent;
  return (await request<SingleResponse<T> | PaginatedResponse<unknown>>(source.baseUrl, path)).data as T;
}

export const getSiteContent = () => read<SiteContentPublic>('/site-content', sample.siteContent);

export const getCategories = () => read<SofaCategory[]>('/categories', sample.categories);

export const getFeaturedModels = () =>
  read<SofaModelSummary[]>('/models?featured=true&pageSize=4', sample.featuredModels);

export const getMaterials = () => read<MaterialWithVariants[]>('/materials?availability=available', sample.materials);

export const getFeaturedCreations = () =>
  read<CustomerProject[]>('/creations?featured=true&pageSize=2', sample.creations);

export const getTestimonials = () => read<Testimonial[]>('/testimonials?featured=true', sample.testimonials);
