'use client';

import * as m from 'motion/react-m';
import { useReducedMotion, useScroll, useTransform } from 'motion/react';
import { getImageProps } from 'next/image';
import { useRef } from 'react';
import { ButtonLink, EnquiryButton } from '@/components/ui/button-link';
import { pictures } from '@/content/pictures';
import type { EnquiryLink } from '@/lib/enquiry';

const common = { fill: true, sizes: '100vw', loading: 'eager', fetchPriority: 'high' } as const;

/** Serves a different picture to phones, so the sofa stays whole on a tall screen. */
function HeroPicture() {
  const wide = getImageProps({ ...common, src: pictures.heroWide.url, alt: pictures.heroWide.altText }).props;
  const tall = getImageProps({ ...common, src: pictures.heroTall.url, alt: pictures.heroTall.altText }).props;
  return (
    <picture>
      <source media="(min-width: 48rem)" srcSet={wide.srcSet} sizes="100vw" />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt comes from getImageProps */}
      <img {...tall} className="absolute inset-0 size-full object-cover object-bottom md:object-[72%_100%]" />
    </picture>
  );
}

export function Hero({ enquiry, foundedYear }: { enquiry: EnquiryLink; foundedYear: number }) {
  const section = useRef<HTMLElement>(null);
  const still = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], ['0%', still ? '0%' : '14%']);

  return (
    <section
      ref={section}
      className="relative isolate flex min-h-[min(46rem,calc(100svh-5rem))] overflow-hidden bg-teal-deep text-ivory md:min-h-[min(58rem,calc(100svh-6rem))]"
    >
      <m.div className="absolute inset-0 -z-10" style={{ y: drift }}>
        <div className="enter-picture absolute inset-0">
          <HeroPicture />
        </div>
      </m.div>
      <div className="shell pt-10 pb-24 md:pt-[clamp(3rem,9svh,7rem)]">
        <h1 className="type-display">
          <span className="enter-heading block">Crafting</span>{' '}
          <span className="enter-heading block [--wait:0.12s]">Comfort</span>
        </h1>
        <p className="enter mt-6 max-w-[21rem] text-lead [--wait:0.35s] md:mt-8 md:max-w-[25rem]">
          Sofas made to your size, shape and fabric. A family business near Coimbatore since {foundedYear}.
        </p>
        <div className="enter mt-8 flex flex-wrap items-center gap-x-4 gap-y-3 [--wait:0.47s] md:mt-10">
          <ButtonLink href="/visualiser" tone="champagne">
            Design your sofa
          </ButtonLink>
          <span className="hidden sm:block">
            <EnquiryButton link={enquiry} tone="outline" />
          </span>
        </div>
      </div>
    </section>
  );
}
