'use client';

import { usePathname } from 'next/navigation';
import { ViewTransition } from 'react';

/** The next page is drawn over the last one (see motion.css). Links back up the site draw it from the other side. */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <ViewTransition
      key={usePathname()}
      default="none"
      enter={{ back: 'page-back', default: 'page-on' }}
      exit={{ back: 'page-off-back', default: 'page-off' }}
    >
      {/* It has a colour of its own, so the page beneath does not show through. */}
      <div className="flex-1 bg-ivory">{children}</div>
    </ViewTransition>
  );
}
