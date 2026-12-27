import type { ImageLoaderProps } from 'next/image';

/** Every picture in public/images is also stored at these widths. `node scripts/render/sizes.mts` makes the copies. */
export const pictureWidths = [384, 640, 1200, 1920, 2560];

/**
 * Points at the copy of the right size. Vercel does not resize pictures for a site with several services, so
 * Next's own address for that, /_next/image, answers 404 there. Photos from Supabase are stored ready to show.
 */
export default function pictureAddress({ src, width }: ImageLoaderProps) {
  return src.replace(/^\/images\//, `/images/${width}/`);
}
