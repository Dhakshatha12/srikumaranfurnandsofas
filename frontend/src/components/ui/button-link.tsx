import Link from 'next/link';
import type { EnquiryLink } from '@/lib/enquiry';

const base =
  'inline-flex min-h-12 items-center justify-center px-7 text-center font-medium transition-colors duration-200';

const tones = {
  teal: 'bg-teal text-ivory hover:bg-walnut',
  champagne: 'bg-champagne text-teal-deep hover:bg-ivory',
} as const;

interface ButtonLinkProps {
  href: string;
  tone: keyof typeof tones;
  children: React.ReactNode;
  className?: string;
}

export function ButtonLink({ href, tone, children, className = '' }: ButtonLinkProps) {
  return (
    <Link href={href} className={`${base} ${tones[tone]} ${className}`}>
      {children}
    </Link>
  );
}

export function EnquiryButton({ link, tone }: { link: EnquiryLink; tone: keyof typeof tones }) {
  if (!link.external) {
    return (
      <ButtonLink href={link.href} tone={tone}>
        {link.label}
      </ButtonLink>
    );
  }
  return (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={`${base} ${tones[tone]}`}>
      {link.label}
      <span className="sr-only"> (opens WhatsApp in a new tab)</span>
    </a>
  );
}
