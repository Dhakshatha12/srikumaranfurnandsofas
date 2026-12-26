import Link from 'next/link';
import { getSiteContentOrEmpty } from '@/lib/api';
import { navigation } from '@/lib/navigation';
import { Logo } from './logo';

export async function SiteFooter() {
  const { contact } = await getSiteContentOrEmpty();

  return (
    <footer className="bg-teal-deep text-ivory">
      <div className="shell grid gap-14 py-20 md:grid-cols-12">
        <div className="md:col-span-6">
          <Logo on="dark" size="large" />
        </div>
        <nav aria-label="Footer" className="md:col-span-3">
          <ul>
            {navigation.map(({ href, label }) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-11 items-center underline-offset-8 hover:underline">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <address className="not-italic md:col-span-3">
          {contact.addressLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
          {contact.phone && (
            <a href={`tel:${contact.phone.replace(/[^\d+]/g, '')}`} className="flex min-h-11 items-center">
              {contact.phone}
            </a>
          )}
          {contact.email && (
            <a href={`mailto:${contact.email}`} className="flex min-h-11 items-center">
              {contact.email}
            </a>
          )}
        </address>
      </div>
      <p className="shell pb-10 text-ivory/80">
        Colours vary between screens. Please see a real fabric sample before you decide.
      </p>
    </footer>
  );
}
