import type { Metadata } from 'next';
import { EnquiryButton } from '@/components/ui/button-link';
import { getSiteContent } from '@/lib/api';
import { getEnquiryLink } from '@/lib/enquiry';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact Sri Kumaran Furn and Sofas about a ready-made or custom sofa.',
};

const helpful = [
  { name: 'The space', detail: 'The length of the wall, and how far the sofa can come into the room.' },
  { name: 'The way in', detail: 'The width of your door, stairs or lift.' },
  { name: 'The shape', detail: 'How many people sit there, and whether anyone likes to lie down.' },
  { name: 'The fabric', detail: 'A material and colour you like, or a photo of the room.' },
];

export default async function ContactPage() {
  const { contact, whatsappNumber } = await getSiteContent();
  const enquiry = getEnquiryLink(whatsappNumber);
  const hasDetails = enquiry.external || contact.phone || contact.email || contact.addressLines.length > 0;

  return (
    <div className="shell grid gap-16 pt-16 pb-28 md:grid-cols-12 md:pt-24">
      <section className="md:col-span-5">
        <h1 className="type-page">Talk to us about a sofa</h1>
        {hasDetails ? (
          <address className="mt-10 grid gap-4 text-lead not-italic">
            {contact.phone && (
              <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="underline underline-offset-8">
                {contact.phone}
              </a>
            )}
            {contact.email && (
              <a href={`mailto:${contact.email}`} className="underline underline-offset-8">
                {contact.email}
              </a>
            )}
            {contact.addressLines.length > 0 && (
              <p>
                {contact.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </p>
            )}
            {contact.openingHours && <p>{contact.openingHours}</p>}
            {enquiry.external && (
              <div className="mt-4">
                <EnquiryButton link={enquiry} tone="teal" />
              </div>
            )}
          </address>
        ) : (
          <p className="mt-10 max-w-[26rem] text-lead text-stone">
            Our phone and WhatsApp details will be here soon. Until then, the list on this page shows what to measure.
          </p>
        )}
      </section>
      <section className="md:col-span-6 md:col-start-7">
        <h2 className="type-title">What to have ready</h2>
        <dl className="mt-8">
          {helpful.map(({ name, detail }) => (
            <div key={name} className="border-t border-teal/25 py-6">
              <dt className="font-medium">{name}</dt>
              <dd className="text-stone">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
