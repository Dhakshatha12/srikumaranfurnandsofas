const GREETING = 'Hello Sri Kumaran Furn and Sofas, I would like to enquire about a sofa.';

/** International numbers have 8 to 15 digits, country code included. */
const isDialable = (digits: string) => digits.length >= 8 && digits.length <= 15;

export interface EnquiryLink {
  href: string;
  label: string;
  external: boolean;
}

/** General enquiry link. Without a confirmed number it leads to the contact page. */
export function getEnquiryLink(whatsappNumber: string | null): EnquiryLink {
  const digits = whatsappNumber?.replace(/\D/g, '') ?? '';
  if (!isDialable(digits)) return { href: '/contact', label: 'Contact us', external: false };
  return {
    href: `https://wa.me/${digits}?text=${encodeURIComponent(GREETING)}`,
    label: 'Enquire on WhatsApp',
    external: true,
  };
}
