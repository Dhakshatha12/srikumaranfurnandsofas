import Image from 'next/image';
import { isSampleContent } from '@/lib/config';
import type { MediaAsset } from '@/types/domain';

export function SampleTag({ className = 'right-0 bottom-0' }: { className?: string }) {
  if (!isSampleContent()) return null;
  return (
    <span className={`absolute bg-ivory px-2 py-0.5 text-xs text-teal ${className}`}>Sample image</span>
  );
}

interface PhotoProps {
  image: MediaAsset;
  sizes: string;
  /** Sets the shape of the frame, for example aspect-[4/3]. */
  className: string;
}

export function Photo({ image, sizes, className }: PhotoProps) {
  return (
    <div className={`relative overflow-hidden bg-linen ${className}`}>
      <Image src={image.url} alt={image.altText} fill sizes={sizes} className="object-cover" />
      <SampleTag />
    </div>
  );
}
