import { Categories } from '@/components/home/categories';
import { Creations } from '@/components/home/creations';
import { FabricBand, type PicturedMaterial } from '@/components/home/fabric-band';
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
      <FabricBand materials={materials.filter((material): material is PicturedMaterial => material.texture !== null)} sampleTag={<SampleTag className="top-0 right-0" />} />
      <Creations projects={creations} />
      <Testimonials testimonials={testimonials} />
      <EnquiryBand enquiry={enquiry} />
    </>
  );
}
