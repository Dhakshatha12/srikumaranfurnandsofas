import Link from 'next/link';

/** Underlined link, tall enough to tap comfortably. */
export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-12 items-center underline decoration-1 underline-offset-8 transition-[text-underline-offset] duration-200 hover:underline-offset-4"
    >
      {children}
    </Link>
  );
}
