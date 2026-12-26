'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { navigation } from '@/lib/navigation';

// The browser's own dialog traps focus, closes on Escape and returns focus to the button.
export function MobileMenu({ logo, enquiry }: { logo: React.ReactNode; enquiry: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-haspopup="dialog"
        className="-mr-3 inline-flex min-h-12 items-center px-3 font-medium"
      >
        Menu
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-teal text-ivory backdrop:bg-teal-deep"
      >
        <div className="flex min-h-full flex-col">
          <div className="shell flex h-20 shrink-0 items-center justify-between">
            {logo}
            <button
              type="button"
              onClick={close}
              className="-mr-3 inline-flex min-h-12 items-center px-3 font-medium"
            >
              Close
            </button>
          </div>
          <nav aria-label="Main" className="shell flex flex-1 flex-col justify-center py-8">
            <ul>
              {navigation.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} onClick={close} className="block py-2.5 type-option">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="shell pb-10" onClick={close}>
            {enquiry}
          </div>
        </div>
      </dialog>
    </div>
  );
}
