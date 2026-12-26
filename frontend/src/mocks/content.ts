// SAMPLE CONTENT for development. Nothing here describes a real product or customer.
// The images are neutral renders made by scripts/render-samples.py.

import type {
  CustomerProject,
  Material,
  MaterialColour,
  MediaAsset,
  SiteContentPublic,
  SofaCategory,
  SofaModelSummary,
  Testimonial,
} from '@/types/domain';

const image = (file: string, altText: string): MediaAsset => ({
  id: `sample-${file}`,
  url: `/sample/${file}.webp`,
  altText,
});

const lShaped = image('sofa-l-shaped', 'L-shaped sofa in sage green fabric with two cream cushions');
const threeSeater = image('sofa-three-seater', 'Three-seater sofa in deep teal velvet with two gold cushions');
const twoSeater = image('sofa-two-seater', 'Two-seater sofa in sand-coloured fabric with a brown cushion');
const uShaped = image('sofa-u-shaped', 'U-shaped sofa in brown fabric with two cream cushions');

export const siteContent: SiteContentPublic = {
  foundedYear: null,
  heroImage: {
    wide: image('hero-wide', 'Gold velvet three-seater sofa against a deep teal wall'),
    tall: image('hero-tall', 'Gold velvet three-seater sofa against a deep teal wall'),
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
    categoryName,
    coverImage: image(`model-${number}`, altText),
  };
};

export const featuredModels: SofaModelSummary[] = [
  model('01', 'three-seater', 'Three-seater sofa in rust velvet with two cream cushions'),
  model('02', 'two-seater', 'Two-seater sofa in dark teal velvet with a gold cushion'),
  model('03', 'l-shaped', 'L-shaped sofa in cream linen with two teal cushions'),
  model('04', 'two-seater', 'Two-seater sofa in moss green linen with a cream cushion'),
];

const colour = (name: string, swatchHex: string): MaterialColour => ({
  id: `sample-colour-${name}`,
  name,
  swatchHex,
});

const material = (
  slug: string,
  name: string,
  description: string,
  textureAlt: string,
  variants: MaterialColour[],
): Material => ({
  id: `sample-material-${slug}`,
  slug,
  name,
  description,
  texture: image(`fabric-${slug}`, textureAlt),
  variants,
});

export const materials: Material[] = [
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
    title: 'Sample project 1',
    categoryName: 'L-shaped',
    materialName: 'Velvet',
    colourName: 'Rust',
    coverImage: image('room-one', 'L-shaped sofa in rust velvet on a pale rug'),
  },
  {
    id: 'sample-project-2',
    title: 'Sample project 2',
    categoryName: 'Two-seater',
    materialName: 'Linen',
    colourName: 'Sand',
    coverImage: image('room-two', 'Two-seater sofa in sand linen against a sage wall'),
  },
];

/** Stays empty: testimonials are only ever real ones. */
export const testimonials: Testimonial[] = [];
