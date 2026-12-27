import { SiteLink } from './site-link';

/** Underlined link, tall enough to tap comfortably. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <SiteLink
      href={href}
      className="inline-flex min-h-12 items-center text-link"
    >
      {children}
    </SiteLink>
  );
}
