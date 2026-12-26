import { getImageProps } from 'next/image';
import Image from 'next/image';
import { ButtonLink, EnquiryButton } from '@/components/ui/button-link';
import { SampleTag } from '@/components/ui/photo';
import type { EnquiryLink } from '@/lib/enquiry';
import type { SiteContentPublic } from '@/types/domain';

type HeroImage = NonNullable<SiteContentPublic['heroImage']>;

/** Serves a different crop to phones, so the sofa stays whole on a tall screen. */
function HeroPicture({ image }: { image: HeroImage }) {
  const common = { sizes: '100vw', loading: 'eager', fetchPriority: 'high' } as const;
  const wide = getImageProps({
    ...common,
    src: image.wide.url,
    alt: image.wide.altText,
    width: image.wide.width,
    height: image.wide.height,
  }).props;
  const tall = getImageProps({
    ...common,
    src: image.tall.url,
    alt: image.tall.altText,
    width: image.tall.width,
    height: image.tall.height,
  }).props;

  return (
    <picture>
      <source media="(min-width: 48rem)" srcSet={wide.srcSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...tall} className="absolute inset-0 size-full object-cover object-bottom md:object-[70%_100%]" />
    </picture>
  );
}

export function Hero({ image, enquiry }: { image: HeroImage | null; enquiry: EnquiryLink }) {
  return (
    <section className="relative isolate flex min-h-[min(46rem,calc(100svh-7.5rem))] overflow-hidden bg-teal text-ivory md:min-h-[min(54rem,calc(100svh-8.5rem))]">
      {image ? (
        <div className="absolute inset-0 -z-10">
          <HeroPicture image={image} />
        </div>
      ) : (
        <Image
          src="/brand/mark-dark.svg"
          alt=""
          width={993}
          height={1422}
          unoptimized
          className="absolute right-[8%] bottom-[8%] -z-10 h-1/2 w-auto md:h-4/5"
        />
      )}
      <div className="shell pt-12 pb-24 md:pt-20">
        <h1 className="type-display">
          Crafting
          <br />
          Comfort
        </h1>
        <p className="mt-6 max-w-[22rem] text-lead md:mt-8 md:max-w-[26rem]">
          Sofas ready to choose, or made to your size, shape and fabric.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 md:mt-10">
          <ButtonLink href="/sofas" tone="champagne">
            Explore sofas
          </ButtonLink>
          <span className="hidden md:block">
            <EnquiryButton link={enquiry} tone="teal" />
          </span>
        </div>
      </div>
      {image && <SampleTag />}
    </section>
  );
}
