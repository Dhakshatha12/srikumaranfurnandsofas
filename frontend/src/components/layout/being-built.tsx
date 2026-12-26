import { notFound } from 'next/navigation';
import { ButtonLink } from '@/components/ui/button-link';
import { isSampleContent } from '@/lib/config';

/** Holds the place of a page from a later stage. It never appears on the live site. */
export function BeingBuilt({ title, children }: { title: string; children: React.ReactNode }) {
  if (!isSampleContent()) notFound();
  return (
    <section className="shell pt-16 pb-32 md:pt-24">
      <h1 className="type-page">{title}</h1>
      <p className="mt-8 mb-10 max-w-[36rem] text-lead text-stone">{children}</p>
      <ButtonLink href="/" tone="teal">
        Back to the homepage
      </ButtonLink>
    </section>
  );
}
