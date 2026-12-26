import type {
  CategoryDto,
  CustomerProjectDto,
  MaterialDto,
  MediaAssetDto,
  ProductDetailDto,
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
  SofaModel,
  SofaModelSummary,
  Testimonial,
} from '@/types/domain';
import { business } from '@/content/business';

/** Address of the Supabase project, which serves the photos. */
type Storage = string | undefined;

function photoUrl(bucket: StorageBucketName, path: string, storage: string): string {
  const escaped = path.split('/').map(encodeURIComponent).join('/');
  return `${storage.replace(/\/+$/, '')}/storage/v1/object/public/${bucket}/${escaped}`;
}

/** Without the storage address there is no photo to show. A page is better without its photos than not there at all. */
function toPhoto(image: MediaAssetDto, storage: Storage): MediaAsset | null {
  if (!storage) {
    console.error('NEXT_PUBLIC_SUPABASE_URL was not set when the site was built, so stored photos cannot be shown.');
    return null;
  }
  return { id: image.id, url: photoUrl(image.storageBucket, image.optimizedPath ?? image.storagePath, storage), altText: image.altText };
}

const toPhotos = (images: MediaAssetDto[], storage: Storage) => primaryFirst(images).flatMap((image) => toPhoto(image, storage) ?? []);

const primaryFirst = (images: MediaAssetDto[]) =>
  [...images].sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || a.sortOrder - b.sortOrder);

export const toModel = (product: ProductSummaryDto, storage: Storage): SofaModelSummary => ({
  id: product.id,
  slug: product.slug,
  name: product.name,
  referenceCode: product.referenceCode,
  categorySlug: product.categorySlug,
  categoryName: product.categoryName,
  coverImage: product.primaryImage && toPhoto(product.primaryImage, storage),
});

/** "seat_height_cm" becomes "Seat height" and "cm". */
function toDetail([key, value]: [string, unknown]): { label: string; value: string }[] {
  if (typeof value !== 'string' && typeof value !== 'number') return [];
  const text = confirmedText(String(value));
  if (!text) return [];
  const words = key.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase().split(/[_\s]+/);
  const unit = words.length > 1 && /^(cm|mm|m|kg|in|ft)$/.test(words.at(-1)!) ? words.pop() : undefined;
  const label = words.join(' ');
  return [{ label: label.charAt(0).toUpperCase() + label.slice(1), value: unit ? `${text} ${unit}` : text }];
}

export const toModelDetail = (product: ProductDetailDto, storage: Storage): SofaModel => ({
  ...toModel(product, storage),
  description: product.description ?? product.shortDescription,
  photos: toPhotos(product.images, storage),
  details: [...Object.entries(product.dimensions ?? {}), ...Object.entries(product.specifications ?? {})].flatMap(toDetail),
  fabrics: product.compatibleMaterials
    .filter(({ isAvailable }) => isAvailable)
    .map(({ id, materialName, colorName, hexCode }) => ({ id, name: materialName, colour: colorName, hex: hexCode })),
});

export function toMaterial(material: MaterialDto, storage: Storage): Material {
  const closeups = material.images.filter(({ imageRole }) => imageRole === 'closeup');
  const texture = closeups.find(({ materialColorId }) => materialColorId === null) ?? closeups[0];
  return {
    id: material.id,
    slug: material.slug,
    name: material.name,
    description: material.description,
    care: material.careInstructions,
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
    const photos = toPhotos(project.images, storage);
    const [coverImage] = photos;
    if (!coverImage) return [];
    return {
      id: project.id,
      slug: project.slug,
      title: project.title,
      description: project.description,
      photos,
      categoryName: categories.find(({ id }) => id === project.categoryId)?.name ?? null,
      materialName: project.materialLabel,
      colourName: project.colorLabel,
      coverImage,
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
  const saved = values.get('contact.address_lines');
  const lines = Array.isArray(saved) ? saved.flatMap((line) => confirmedText(line) ?? []) : [];
  return {
    foundedYear: /^\d{4}$/.test(year) ? Number(year) : business.foundedYear,
    whatsappNumber: text('contact.whatsapp_number') ?? business.whatsappNumber,
    contact: {
      phone: text('contact.phone') ?? business.phone,
      email: text('contact.email'),
      addressLines: lines.length > 0 ? lines : business.addressLines,
      openingHours: text('contact.opening_hours'),
    },
  };
}
