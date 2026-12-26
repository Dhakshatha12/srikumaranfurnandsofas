// SAMPLE CONTENT for development. Nothing here describes a real product or customer.
// The images are neutral renders made by scripts/render-samples.py.

import type {
  CustomerProject,
  MaterialColourVariant,
  MaterialWithVariants,
  MediaAsset,
  SiteContentPublic,
  SofaCategory,
  SofaModelSummary,
  Testimonial,
} from '@/types/domain';

const image = (file: string, altText: string, width: number, height: number): MediaAsset => ({
  id: `sample-${file}`,
  url: `/sample/${file}.webp`,
  altText,
  width,
  height,
  displayOrder: 1,
});

const sofaImage = (file: string, altText: string) => image(file, altText, 1500, 1125);

const lShaped = image('sofa-l-shaped', 'L-shaped sofa in sage green fabric with two cream cushions', 1250, 1500);
const threeSeater = sofaImage('sofa-three-seater', 'Three-seater sofa in deep teal velvet with two gold cushions');
const twoSeater = sofaImage('sofa-two-seater', 'Two-seater sofa in sand-coloured fabric with a brown cushion');
const uShaped = sofaImage('sofa-u-shaped', 'U-shaped sofa in brown fabric with two cream cushions');

export const siteContent: SiteContentPublic = {
  foundedYear: null,
  heroImage: {
    wide: image('hero-wide', 'Gold velvet three-seater sofa against a deep teal wall', 2400, 1200),
    tall: image('hero-tall', 'Gold velvet three-seater sofa against a deep teal wall', 1080, 1920),
  },
  whatsappNumber: null,
  contact: { phone: null, email: null, addressLines: [], openingHours: null },
};

const category = (
  displayOrder: number,
  slug: string,
  name: string,
  description: string,
  coverImage: MediaAsset | null,
): SofaCategory => ({
  id: `sample-category-${slug}`,
  slug,
  name,
  description,
  coverImage,
  availabilityStatus: 'available',
  isFeatured: coverImage !== null,
  displayOrder,
});

export const categories: SofaCategory[] = [
  category(1, 'l-shaped', 'L-shaped', 'Fits a corner and leaves room to stretch out.', lShaped),
  category(2, 'three-seater', 'Three-seater', 'The main sofa for a family living room.', threeSeater),
  category(3, 'two-seater', 'Two-seater', 'For smaller rooms, or to face a larger sofa.', twoSeater),
  category(4, 'u-shaped', 'U-shaped', 'Seats a large family facing each other.', uShaped),
  category(5, 'recliner', 'Recliner', 'Leans back when you do.', null),
  category(6, 'designer', 'Designer', 'Shapes made to be noticed.', null),
  category(7, 'custom', 'Custom', 'Built to your size, shape and fabric.', null),
];

const model = (number: string, categorySlug: string, altText: string): SofaModelSummary => {
  const categoryName = categories.find((c) => c.slug === categorySlug)?.name ?? categorySlug;
  return {
    id: `sample-model-${number}`,
    slug: `sample-sofa-${number}`,
    name: `Sample sofa ${number}`,
    referenceCode: `SAMPLE-${number}`,
    categorySlug,
    categoryName,
    shortDescription: '',
    coverImage: image(`model-${number}`, altText, 1200, 1200),
    isCustomisable: true,
    availabilityStatus: 'available',
    has3dAsset: false,
  };
};

export const featuredModels: SofaModelSummary[] = [
  model('01', 'three-seater', 'Three-seater sofa in rust velvet with two cream cushions'),
  model('02', 'two-seater', 'Two-seater sofa in dark teal velvet with a gold cushion'),
  model('03', 'l-shaped', 'L-shaped sofa in cream linen with two teal cushions'),
  model('04', 'two-seater', 'Two-seater sofa in moss green linen with a cream cushion'),
];

const colour = (name: string, swatchHex: string): MaterialColourVariant => ({
  id: `sample-colour-${name}`,
  slug: name.toLowerCase(),
  name,
  swatchHex,
  sampleImageUrl: null,
  sampleImageAlt: null,
  pbrAlbedoUrl: null,
  availabilityStatus: 'available',
});

const material = (
  slug: string,
  name: string,
  description: string,
  textureImageAlt: string,
  variants: MaterialColourVariant[],
): MaterialWithVariants => ({
  id: `sample-material-${slug}`,
  slug,
  name,
  description,
  careNotes: null,
  textureImageUrl: `/sample/fabric-${slug}.webp`,
  textureImageAlt,
  closeupImageUrl: null,
  closeupImageAlt: null,
  pbrMaps: null,
  availabilityStatus: 'available',
  variants,
});

export const materials: MaterialWithVariants[] = [
  material('velvet', 'Velvet', 'Soft pile that changes tone as you brush it.', 'Folds of teal velvet', [
    colour('Teal', '#0F4A50'),
    colour('Gold', '#C0862F'),
    colour('Rust', '#7A3B22'),
  ]),
  material('linen', 'Linen', 'A plain, open weave that stays cool to sit on.', 'Folds of sand-coloured linen', [
    colour('Sand', '#CDBB98'),
    colour('Sage', '#5F7F7C'),
  ]),
  material('boucle', 'Bouclé', 'Looped yarn with a thick, springy surface.', 'Close-up of cream bouclé loops', [
    colour('Cream', '#E6DAC2'),
  ]),
  material('leather', 'Leather', 'Smooth and firm, and softer with use.', 'Folds of tan leather', [
    colour('Tan', '#7A4218'),
    colour('Walnut', '#4B2B0A'),
  ]),
];

export const creations: CustomerProject[] = [
  {
    id: 'sample-project-1',
    slug: 'sample-project-1',
    title: 'Sample project 1',
    description: 'A finished customer sofa will be shown here.',
    categoryName: 'L-shaped',
    modelName: null,
    materialName: 'Velvet',
    colourName: 'Rust',
    coverImage: image('room-one', 'L-shaped sofa in rust velvet on a pale rug', 1600, 1200),
  },
  {
    id: 'sample-project-2',
    slug: 'sample-project-2',
    title: 'Sample project 2',
    description: 'A finished customer sofa will be shown here.',
    categoryName: 'Two-seater',
    modelName: null,
    materialName: 'Linen',
    colourName: 'Sand',
    coverImage: image('room-two', 'Two-seater sofa in sand linen against a sage wall', 1600, 1200),
  },
];

/** Stays empty: testimonials are only ever real ones. */
export const testimonials: Testimonial[] = [];
