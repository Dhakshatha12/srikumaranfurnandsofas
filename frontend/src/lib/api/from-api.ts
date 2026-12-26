import type {
  CategoryDto,
  CustomerProjectDto,
  MaterialDto,
  MediaAssetDto,
  ProductSummaryDto,
  PublicSiteSettingDto,
  StorageBucketName,
  TestimonialDto,
} from '@/types/api';
import type {
  CustomerProject,
  Material,
  MediaAsset,
  SiteContentPublic,
  SofaCategory,
  SofaModelSummary,
  Testimonial,
} from '@/types/domain';

/** Address of the Supabase project, which serves the photos. */
type Storage = string | undefined;

function photoUrl(bucket: StorageBucketName, path: string, storage: Storage): string {
  if (!storage) throw new Error('NEXT_PUBLIC_SUPABASE_URL is not set, so stored photos cannot be shown.');
  const escaped = path.split('/').map(encodeURIComponent).join('/');
  return `${storage.replace(/\/+$/, '')}/storage/v1/object/public/${bucket}/${escaped}`;
}

const toPhoto = (image: MediaAssetDto, storage: Storage): MediaAsset => ({
  id: image.id,
  url: photoUrl(image.storageBucket, image.optimizedPath ?? image.storagePath, storage),
  altText: image.altText,
});

export const toCategory = (category: CategoryDto, storage: Storage): SofaCategory => ({
  id: category.id,
  slug: category.slug,
  name: category.name,
  description: category.description,
  coverImage:
    category.coverImageBucket && category.coverImagePath
      ? {
          id: `${category.id}-cover`,
          url: photoUrl(category.coverImageBucket, category.coverImagePath, storage),
          altText: category.coverImageAlt ?? '',
        }
      : null,
  availabilityStatus: category.availabilityStatus,
  isFeatured: category.isFeatured,
  displayOrder: category.sortOrder,
});

export const toModel = (product: ProductSummaryDto, storage: Storage): SofaModelSummary => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  referenceCode: product.referenceCode,
  categoryName: product.categoryName,
  coverImage: product.primaryImage && toPhoto(product.primaryImage, storage),
});

export function toMaterial(material: MaterialDto, storage: Storage): Material {
  const closeups = material.images.filter(({ imageRole }) => imageRole === 'closeup');
  const texture = closeups.find(({ materialColorId }) => materialColorId === null) ?? closeups[0];
  return {
    id: material.id,
    slug: material.slug,
    name: material.name,
    description: material.description,
    texture: texture ? toPhoto(texture, storage) : null,
    variants: material.colors
      .filter(({ isAvailable }) => isAvailable)
      .map(({ id, name, hexCode }) => ({ id, name, swatchHex: hexCode })),
  };
}

/** A project without a photo is left out: the page exists to show finished sofas. */
export const toCreations = (
  projects: CustomerProjectDto[],
  categories: Pick<CategoryDto, 'id' | 'name'>[],
  storage: Storage,
): CustomerProject[] =>
  projects.flatMap((project) => {
    const image = project.images.find(({ isPrimary }) => isPrimary) ?? project.images[0];
    if (!image) return [];
    return {
      id: project.id,
      title: project.title,
      categoryName: categories.find(({ id }) => id === project.categoryId)?.name ?? null,
      materialName: project.materialLabel,
      colourName: project.colorLabel,
      coverImage: toPhoto(image, storage),
    };
  });

export const toTestimonial = ({ id, quote, customerDisplayName }: TestimonialDto): Testimonial => ({
  id,
  quote,
  customerDisplayName,
});

/** Unconfirmed settings hold text such as "[CONFIRM: ...]". None of it may reach a page. */
const confirmedText = (value: unknown): string | null => {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  return text === '' || text.startsWith('[') ? null : text;
};

export function toSiteContent(settings: PublicSiteSettingDto[]): SiteContentPublic {
  const values = new Map(settings.map(({ key, value }) => [key, value]));
  const text = (key: string) => confirmedText(values.get(key));

  const year = String(values.get('business.established_year') ?? '');
  const addressLines = values.get('contact.address_lines');
  return {
    foundedYear: /^\d{4}$/.test(year) ? Number(year) : null,
    heroImage: null, // the backend has no hero photo yet
    whatsappNumber: text('contact.whatsapp_number'),
    contact: {
      phone: text('contact.phone'),
      email: text('contact.email'),
      addressLines: Array.isArray(addressLines) ? addressLines.flatMap((line) => confirmedText(line) ?? []) : [],
      openingHours: text('contact.opening_hours'),
    },
  };
}
