import type { Metadata, Viewport } from 'next';
import { Bodoni_Moda, Jost } from 'next/font/google';
import { BusinessData } from '@/components/layout/business-data';
import { EarlyChoices } from '@/components/layout/early-choices';
import { Intro } from '@/components/layout/intro';
import { PageTransition } from '@/components/layout/page-transition';
import { Reveals } from '@/components/layout/reveals';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { MotionProvider } from '@/components/ui/motion-provider';
import { business } from '@/content/business';
import { isBackendOff, siteUrl } from '@/lib/config';
import './globals.css';

const bodoni = Bodoni_Moda({ subsets: ['latin'], axes: ['opsz'], variable: '--font-bodoni', display: 'swap' });
const jost = Jost({ subsets: ['latin'], variable: '--font-jost', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: siteUrl(),
  title: { default: `${business.name}, sofa makers near Coimbatore`, template: `%s | ${business.name}` },
  description: `A family business making sofas to your size, shape and fabric since ${business.foundedYear}, near Coimbatore.`,
  openGraph: { siteName: business.name, locale: 'en_IN', type: 'website' },
  // A preview without the backend is not the real site, so search engines should pass it by.
  robots: isBackendOff() ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = {
  themeColor: '#fbf7ee',
  // Lets the page know where the notch and the home bar are (see globals.css).
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // The opening is announced on <html> before React arrives, and the scroll attribute keeps new pages from gliding to their top.
    <html lang="en-IN" data-scroll-behavior="smooth" suppressHydrationWarning className={`${bodoni.variable} ${jost.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <Intro />
        <a
          href="#main"
          className="absolute left-4 z-10 -translate-y-full bg-teal px-5 py-3 text-ivory focus:translate-y-4"
        >
          Skip to content
        </a>
        <MotionProvider>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex flex-1 flex-col outline-none">
            <PageTransition>{children}</PageTransition>
          </main>
          <SiteFooter />
          <BusinessData />
          <EarlyChoices />
          <Reveals />
        </MotionProvider>
      </body>
    </html>
  );
}
