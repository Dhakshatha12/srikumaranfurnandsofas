import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import pictureAddress, { pictureWidths } from './picture-sizes';

const files = (folder: string) => readdirSync(new URL(`../../public/images/${folder}`, import.meta.url)).filter((file) => file.endsWith('.webp'));

describe('pictures', () => {
  it.each(pictureWidths)('are all stored at %i wide (if not, run node scripts/render/sizes.mts)', (width) => {
    expect(files(`${width}/`)).toEqual(files(''));
  });

  it('are asked for at the right width', () => {
    expect(pictureAddress({ src: '/images/hero-wide.webp', width: 640 })).toBe('/images/640/hero-wide.webp');
  });

  it('from Supabase keep their own address', () => {
    const src = 'https://demo.supabase.co/storage/v1/object/public/product-images/a.webp';
    expect(pictureAddress({ src, width: 640 })).toBe(src);
  });
});
