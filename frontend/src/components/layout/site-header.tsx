import Link from 'next/link';
import { EnquiryButton } from '@/components/ui/button-link';
import { getSiteContentOrEmpty } from '@/lib/api';
import { getEnquiryLink } from '@/lib/enquiry';
import { navigation } from '@/lib/navigation';
import { Logo } from './logo';
import { MobileMenu } from './mobile-menu';

export async function SiteHeader() {
  const enquiry = getEnquiryLink((await getSiteContentOrEmpty()).whatsappNumber);

  return (
    <header className="bg-ivory">
      <div className="shell flex h-20 items-center justify-between gap-8 lg:h-24">
        <Link href="/" aria-label="Sri Kumaran Furn and Sofas, home">
          <Logo on="light" />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-9">
            {navigation
              .filter(({ href }) => href !== '/contact')
              .map(({ href, label }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-12 items-center decoration-gold decoration-1 underline-offset-8 hover:underline"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            <li>
              <EnquiryButton link={enquiry} tone="teal" />
            </li>
          </ul>
        </nav>
        <MobileMenu logo={<Logo on="dark" />} enquiry={<EnquiryButton link={enquiry} tone="champagne" />} />
      </div>
    </header>
  );
}
