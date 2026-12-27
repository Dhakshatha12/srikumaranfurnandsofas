'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useLayoutEffect, useRef } from 'react';

/**
 * Watches for everything marked data-reveal and says when it is reached. motion.css does the rest.
 *
 * Only what is still below the screen is held back. What a visitor can already see is never hidden and shown again.
 */
export function Reveals() {
  const pathname = usePathname();
  const opened = useRef(pathname);

  // Only the first page waits for the opening.
  useLayoutEffect(() => {
    if (pathname !== opened.current) delete document.documentElement.dataset.intro;
  }, [pathname]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const reached = new IntersectionObserver(
      (entries) => {
        const arriving = entries.filter(({ isIntersecting }) => isIntersecting);
        for (const [place, { target }] of arriving.entries()) {
          reached.unobserve(target);
          // Things that are reached together follow one another.
          (target as HTMLElement).style.setProperty('--wait', `${Math.min(place, 5) * 80}ms`);
          target.setAttribute('data-shown', 'yes');
        }
      },
      { rootMargin: '0px 0px -10% 0px' },
    );

    const prepare = () => {
      const fresh = [...document.querySelectorAll('[data-reveal]:not([data-shown])')];
      const below = fresh.map((element) => element.getBoundingClientRect().top >= window.innerHeight);
      for (const [index, element] of fresh.entries()) {
        element.setAttribute('data-shown', below[index] ? 'no' : 'already');
        if (below[index]) reached.observe(element);
      }
    };
    prepare();
    const newContent = new MutationObserver(prepare);
    newContent.observe(document.body, { childList: true, subtree: true });

    return () => {
      newContent.disconnect();
      reached.disconnect();
      for (const element of document.querySelectorAll('[data-shown="no"]')) element.removeAttribute('data-shown');
    };
  }, []);

  return null;
}
