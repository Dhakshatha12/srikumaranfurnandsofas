// Stores every picture at the widths the pages ask for. Run it after adding or changing a picture:
//   node scripts/render/sizes.mts
import { mkdirSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { pictureWidths } from '../../src/lib/picture-sizes.ts';

const pictures = new URL('../../public/images/', import.meta.url);
const files = readdirSync(pictures).filter((file) => file.endsWith('.webp'));

for (const width of pictureWidths) {
  const folder = new URL(`${width}/`, pictures);
  mkdirSync(folder, { recursive: true });
  for (const file of files) {
    await sharp(fileURLToPath(new URL(file, pictures)))
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 75, effort: 6 })
      .toFile(fileURLToPath(new URL(file, folder)));
  }
}
console.log(`${files.length} pictures at ${pictureWidths.length} widths`);
