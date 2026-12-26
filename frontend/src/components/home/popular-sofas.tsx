import Link from 'next/link';
import { Photo } from '@/components/ui/photo';
import { TextLink } from '@/components/ui/text-link';
import type { SofaModelSummary } from '@/types/domain';

export function PopularSofas({ models }: { models: SofaModelSummary[] }) {
  if (models.length === 0) return null;
  return (
    <section aria-labelledby="popular" className="section-space bg-linen">
      <div className="shell flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 id="popular" className="type-heading">
          Some of our sofas
        </h2>
        <TextLink href="/sofas">See every sofa</TextLink>
      </div>
      {/* Phones swipe sideways; larger screens show the full row. */}
      <ul
        tabIndex={0}
        aria-label="Some of our sofas"
        className="mt-12 flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-4 focus-visible:-outline-offset-2 lg:mx-auto lg:grid lg:max-w-[86rem] lg:grid-cols-4 lg:gap-8 lg:overflow-visible lg:px-12"
      >
        {models.map((model) => (
          <li key={model.id} className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-auto">
            <Link href="/sofas" className="group block">
              {model.coverImage && (
                <Photo
                  image={model.coverImage}
                  sizes="(min-width: 64rem) 22vw, (min-width: 40rem) 44vw, 78vw"
                  className="aspect-square"
                />
              )}
              <h3 className="mt-4 text-lead font-medium underline-offset-8 group-hover:underline group-hover:decoration-gold group-hover:decoration-1">
                {model.name}
              </h3>
              <p className="text-stone">{model.categoryName}</p>
              <p className="text-stone">Reference {model.referenceCode}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
