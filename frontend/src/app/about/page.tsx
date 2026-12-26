import type { Metadata } from 'next';
import { EnquiryBand } from '@/components/ui/enquiry-band';
import { GoldRule } from '@/components/ui/gold-rule';
import { Photo } from '@/components/ui/photo';
import { getFeaturedCreations, getSiteContent } from '@/lib/api';
import { getEnquiryLink } from '@/lib/enquiry';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'About us',
  description: 'Sri Kumaran Furn and Sofas makes ready-made and custom sofas.',
};

const choices = [
  { name: 'Shape', detail: 'From a two-seater to a sofa that wraps around the room.' },
  { name: 'Size', detail: 'Built to the space you measure, not to a fixed list.' },
  { name: 'Fabric', detail: 'Woven, looped, brushed or leather, chosen from real samples.' },
  { name: 'Colour', detail: 'Picked to sit with your walls, floor and light.' },
];

export default async function AboutPage() {
  const [{ foundedYear, whatsappNumber }, [project]] = await Promise.all([getSiteContent(), getFeaturedCreations()]);

  return (
    <>
      <section className="shell pt-16 pb-20 md:pt-24">
        <h1 className="max-w-[12ch] type-page">
          Sofas, made by us
        </h1>
        <p className="mt-8 max-w-[38rem] text-lead text-stone">
          Sri Kumaran Furn and Sofas is a sofa manufacturer. We build ready-made designs, and we build sofas from
          scratch for people who need a particular size, shape or fabric.
          {foundedYear !== null && ` We have been doing this since ${foundedYear}.`}
        </p>
      </section>
      {project && <Photo image={project.coverImage} sizes="100vw" className="aspect-[4/3] md:aspect-[21/9]" />}
      <section className="shell section-space grid gap-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <GoldRule />
          <h2 className="mt-8 type-heading">Four things you decide</h2>
        </div>
        <dl className="md:col-span-7">
          {choices.map(({ name, detail }) => (
            <div key={name} className="grid gap-x-8 border-t border-teal/25 py-7 sm:grid-cols-[10rem_1fr] sm:items-baseline">
              <dt className="type-title">{name}</dt>
              <dd className="text-lead text-stone">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
      <EnquiryBand enquiry={getEnquiryLink(whatsappNumber)} />
    </>
  );
}
