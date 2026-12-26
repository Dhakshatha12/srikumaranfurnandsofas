import { Categories } from '@/components/home/categories';
import { Creations } from '@/components/home/creations';
import { FabricBand } from '@/components/home/fabric-band';
import { Hero } from '@/components/home/hero';
import { Introduction } from '@/components/home/introduction';
import { PopularSofas } from '@/components/home/popular-sofas';
import { Testimonials } from '@/components/home/testimonials';
import { EnquiryBand } from '@/components/ui/enquiry-band';
import { SampleTag } from '@/components/ui/photo';
import {
  getCategories,
  getFeaturedCreations,
  getFeaturedModels,
  getMaterials,
  getSiteContent,
  getTestimonials,
} from '@/lib/api';
import { getEnquiryLink } from '@/lib/enquiry';

// If the API fails during a refresh, the error is left to throw: Next.js then keeps the last good page.
export const revalidate = 300;

export default async function HomePage() {
  const [content, categories, models, materials, creations, testimonials] = await Promise.all([
    getSiteContent(),
    getCategories(),
    getFeaturedModels(),
    getMaterials(),
    getFeaturedCreations(),
    getTestimonials(),
  ]);
  const enquiry = getEnquiryLink(content.whatsappNumber);

  return (
    <>
      <Hero image={content.heroImage} enquiry={enquiry} />
      <Introduction />
      <Categories categories={categories} />
      <PopularSofas models={models} />
      <FabricBand materials={materials} sampleTag={<SampleTag className="top-0 right-0" />} />
      <Creations projects={creations} />
      <Testimonials testimonials={testimonials} />
      <EnquiryBand enquiry={enquiry} />
    </>
  );
}
