import Link from 'next/link';
import { Photo } from '@/components/ui/photo';
import type { SofaCategory } from '@/types/domain';

const SHOWN_LARGE = 3;

function CategoryTile({ category, large }: { category: SofaCategory; large: boolean }) {
  if (!category.coverImage) return null;
  return (
    <Link href="/sofas" className="group block">
      <Photo
        image={category.coverImage}
        sizes={large ? '(min-width: 48rem) 58vw, 100vw' : '(min-width: 48rem) 40vw, 100vw'}
        className={large ? 'aspect-[4/3] md:aspect-[5/6]' : 'aspect-[4/3]'}
      />
      <h3 className="mt-4 type-title underline-offset-8 group-hover:underline group-hover:decoration-gold group-hover:decoration-1">
        {category.name}
      </h3>
      <p className="text-stone">{category.description}</p>
    </Link>
  );
}

export function Categories({ categories }: { categories: SofaCategory[] }) {
  const available = categories
    .filter((category) => category.availabilityStatus !== 'unavailable')
    .sort((a, b) => a.displayOrder - b.displayOrder);
  if (available.length === 0) return null;

  const withPhotos = available.filter((category) => category.isFeatured && category.coverImage).slice(0, SHOWN_LARGE);
  const [first, ...others] = withPhotos;
  const rest = available.filter((category) => !withPhotos.includes(category));

  return (
    <section aria-labelledby="categories" className="shell pb-[clamp(5rem,3rem+7vw,9.5rem)]">
      <h2 id="categories" className="max-w-[14ch] type-heading">
        Start with the shape
      </h2>
      {first && (
        <div className="mt-12 grid gap-x-8 gap-y-12 md:mt-16 md:grid-cols-12">
          <div className="md:col-span-7">
            <CategoryTile category={first} large />
          </div>
          <div className="grid content-between gap-12 md:col-span-5">
            {others.map((category) => (
              <CategoryTile key={category.id} category={category} large={false} />
            ))}
          </div>
        </div>
      )}
      {rest.length > 0 && (
        <ul className="mt-16 grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">
          {rest.map((category) => (
            <li key={category.id} className="border-t border-teal/25">
              <Link href="/sofas" className="group block h-full py-6">
                <h3 className="type-title underline-offset-8 group-hover:underline group-hover:decoration-gold group-hover:decoration-1">
                  {category.name}
                </h3>
                <p className="mt-1 text-stone">{category.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
