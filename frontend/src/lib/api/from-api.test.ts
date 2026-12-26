import { describe, expect, it } from 'vitest';
import type { CategoryDto, CustomerProjectDto, MaterialDto, MediaAssetDto, ProductSummaryDto } from '@/types/api';
import { toCategory, toCreations, toMaterial, toModel, toSiteContent } from './from-api';

const STORAGE = 'https://demo.supabase.co';

const photo = (over: Partial<MediaAssetDto> = {}): MediaAssetDto => ({
  id: 'i1',
  storageBucket: 'customer-projects',
  storagePath: 'originals/p1/a.jpg',
  optimizedPath: 'optimized/p1/a-w1600.webp',
  altText: 'A sofa',
  width: null,
  height: null,
  mimeType: 'image/webp',
  fileSizeBytes: 1,
  isPrimary: false,
  sortOrder: 0,
  ...over,
});

const category: CategoryDto = {
  id: 'c1',
  name: 'L-shaped',
  slug: 'l-shaped',
  description: null,
  coverImageBucket: 'product-images',
  coverImagePath: 'optimized/c 1/cover.webp',
  coverImageAlt: 'An L-shaped sofa',
  availabilityStatus: 'available',
  isFeatured: true,
  sortOrder: 3,
};

const product: ProductSummaryDto = {
  id: 'p1',
  categoryId: 'c1',
  categorySlug: null,
  categoryName: null,
  referenceCode: 'SK-1',
  name: 'Sofa',
  slug: 'sofa',
  shortDescription: null,
  primaryImage: null,
  isCustomizable: true,
  isFeatured: true,
  availabilityStatus: 'enquiry_only',
  has3dModel: false,
  sortOrder: 0,
};

const project: CustomerProjectDto = {
  id: 'pr1',
  title: 'Corner sofa',
  slug: 'corner-sofa',
  categoryId: 'c1',
  productId: null,
  modelNameLabel: null,
  materialId: null,
  materialLabel: 'Velvet',
  materialColorId: null,
  colorLabel: 'Rust',
  description: null,
  completionDate: null,
  isFeatured: true,
  sortOrder: 0,
  images: [photo()],
};

const material: MaterialDto = {
  id: 'm1',
  name: 'Velvet',
  slug: 'velvet',
  materialType: 'velvet',
  description: null,
  careInstructions: null,
  pbrTilingScale: null,
  isActive: true,
  sortOrder: 0,
  colors: [
    { id: 'k1', materialId: 'm1', name: 'Teal', slug: 'teal', hexCode: '#0F4A50', colorCode: null, isAvailable: true, sortOrder: 0 },
    { id: 'k2', materialId: 'm1', name: 'Gone', slug: 'gone', hexCode: '#000000', colorCode: null, isAvailable: false, sortOrder: 1 },
  ],
  images: [],
};

const materialPhoto = (imageRole: MaterialDto['images'][number]['imageRole'], materialColorId: string | null, id: string) => ({
  ...photo({ id, storageBucket: 'material-textures' }),
  materialId: 'm1',
  materialColorId,
  imageRole,
});

describe('photos', () => {
  it('builds the public storage address, escaping each part of the path', () => {
    expect(toCategory(category, STORAGE).coverImage?.url).toBe(
      'https://demo.supabase.co/storage/v1/object/public/product-images/optimized/c%201/cover.webp',
    );
  });

  it('prefers the optimised copy and falls back to the original', () => {
    const url = (images: MediaAssetDto[]) => toCreations([{ ...project, images }], [category], STORAGE)[0]?.coverImage.url;
    expect(url([photo()])).toMatch(/optimized\/p1\/a-w1600\.webp$/);
    expect(url([photo({ optimizedPath: null })])).toMatch(/originals\/p1\/a\.jpg$/);
  });

  it('names the missing setting when a photo exists but the storage address does not', () => {
    expect(() => toCategory(category, undefined)).toThrow(/NEXT_PUBLIC_SUPABASE_URL/);
  });

  it('needs no storage address when there is no photo', () => {
    expect(toCategory({ ...category, coverImagePath: null }, undefined).coverImage).toBeNull();
    expect(toModel(product, undefined).coverImage).toBeNull();
  });
});

describe('toCreations', () => {
  it('finds the category name and uses the primary photo', () => {
    const images = [photo({ id: 'first' }), photo({ id: 'main', isPrimary: true })];
    const [creation] = toCreations([{ ...project, images }], [category], STORAGE);
    expect(creation).toMatchObject({ categoryName: 'L-shaped', materialName: 'Velvet', colourName: 'Rust' });
    expect(creation?.coverImage.id).toBe('main');
  });

  it('leaves out projects without a photo and copes with an unknown category', () => {
    const list = [{ ...project, id: 'none', images: [] }, { ...project, categoryId: null }];
    const creations = toCreations(list, [category], STORAGE);
    expect(creations.map(({ id }) => id)).toEqual(['pr1']);
    expect(creations[0]?.categoryName).toBeNull();
  });
});

describe('toMaterial', () => {
  it('shows only available colours', () => {
    expect(toMaterial(material, STORAGE).variants.map(({ name }) => name)).toEqual(['Teal']);
  });

  it('uses a close-up as the texture, preferring one that is not tied to a colour', () => {
    const images = [materialPhoto('pbr_normal', null, 'n'), materialPhoto('closeup', 'k1', 'teal'), materialPhoto('closeup', null, 'plain')];
    expect(toMaterial({ ...material, images }, STORAGE).texture?.id).toBe('plain');
    expect(toMaterial({ ...material, images: images.slice(0, 2) }, STORAGE).texture?.id).toBe('teal');
    expect(toMaterial({ ...material, images: images.slice(0, 1) }, STORAGE).texture).toBeNull();
  });
});

describe('toSiteContent', () => {
  it('treats everything missing as not confirmed', () => {
    expect(toSiteContent([])).toEqual({
      foundedYear: null,
      heroImage: null,
      whatsappNumber: null,
      contact: { phone: null, email: null, addressLines: [], openingHours: null },
    });
  });

  it('never lets a placeholder reach the page', () => {
    const content = toSiteContent([
      { key: 'business.established_year', value: '[CONFIRM: 2000 OR 2018]' },
      { key: 'contact.whatsapp_number', value: '[PLACEHOLDER_SET_IN_PROD]' },
      { key: 'contact.phone', value: '  ' },
    ]);
    expect(content.foundedYear).toBeNull();
    expect(content.whatsappNumber).toBeNull();
    expect(content.contact.phone).toBeNull();
  });

  it.each([2000, '2000'])('reads a confirmed year given as %j', (value) => {
    expect(toSiteContent([{ key: 'business.established_year', value }]).foundedYear).toBe(2000);
  });

  it('reads confirmed contact details', () => {
    const { contact, whatsappNumber } = toSiteContent([
      { key: 'contact.whatsapp_number', value: '919876543210' },
      { key: 'contact.address_lines', value: ['1 Test Street', 'Test Town'] },
    ]);
    expect(whatsappNumber).toBe('919876543210');
    expect(contact.addressLines).toEqual(['1 Test Street', 'Test Town']);
  });
});
