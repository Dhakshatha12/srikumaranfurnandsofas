'use client';

import { useMotionValueEvent, useScroll } from 'motion/react';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';

/** Slides away while reading down the page and returns as soon as the visitor heads back up. */
export function HeaderFrame({ children }: { children: React.ReactNode }) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [away, setAway] = useState(false);
  const turn = useRef(0);
  const pathname = usePathname();
  // The design tool uses the full height of the screen, so the header scrolls off with the page there.
  const sticks = pathname !== '/visualiser';

  useMotionValueEvent(scrollY, 'change', (now) => {
    setAway(now > 8);
    const before = scrollY.getPrevious() ?? 0;
    if (now > before === hidden || now < 120) turn.current = now; // still going the way that is already shown
    if (now < 120) setHidden(false);
    else if (Math.abs(now - turn.current) > 24) setHidden(now > turn.current);
  });

  return (
    <header
      style={{ viewTransitionName: 'site-header' }}
      className={`z-5 bg-ivory transition-[translate,box-shadow] duration-400 ease-settle focus-within:translate-y-0 ${sticks ? 'sticky top-0' : 'relative'} ${sticks && hidden ? '-translate-y-full' : ''} ${sticks && away ? 'shadow-[0_1px_0_--alpha(var(--color-teal)/12%)]' : ''}`}
    >
      {children}
    </header>
  );
}
