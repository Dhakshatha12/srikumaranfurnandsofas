import type { Metadata, Viewport } from 'next';
import { Bodoni_Moda, Jost } from 'next/font/google';
import { SampleRibbon } from '@/components/layout/sample-ribbon';
import { SiteFooter } from '@/components/layout/site-footer';
import { SiteHeader } from '@/components/layout/site-header';
import { MotionProvider } from '@/components/ui/motion-provider';
import { isSampleContent } from '@/lib/config';
import './globals.css';

const bodoni = Bodoni_Moda({ subsets: ['latin'], axes: ['opsz'], variable: '--font-bodoni', display: 'swap' });
const jost = Jost({ subsets: ['latin'], variable: '--font-jost', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Sri Kumaran Furn and Sofas', template: '%s | Sri Kumaran Furn and Sofas' },
  description: 'Sofa makers. Ready-made sofas and sofas made to your size, shape and fabric.',
  robots: isSampleContent() ? { index: false, follow: false } : undefined,
};

export const viewport: Viewport = { themeColor: '#fbf7ee' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={`${bodoni.variable} ${jost.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="absolute left-4 z-10 -translate-y-full bg-teal px-5 py-3 text-ivory focus:translate-y-4"
        >
          Skip to content
        </a>
        <MotionProvider>
          <SampleRibbon />
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
        </MotionProvider>
      </body>
    </html>
  );
}
