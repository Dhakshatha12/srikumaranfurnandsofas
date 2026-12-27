import Image from 'next/image';
import type { MediaAsset } from '@/types/domain';

interface PhotoProps {
  image: MediaAsset;
  sizes: string;
  /** Sets the shape of the frame, for example aspect-[4/3]. */
  className: string;
  priority?: boolean;
  /** Moves a little slower than the page. For large photographs. */
  drift?: boolean;
}

export function Photo({ image, sizes, className, priority = false, drift = false }: PhotoProps) {
  return (
    <div data-reveal="photo" className={`frame relative overflow-hidden bg-linen ${drift ? 'drift' : ''} ${className}`}>
      <Image src={image.url} alt={image.altText} fill sizes={sizes} preload={priority} className="object-cover" />
    </div>
  );
}
