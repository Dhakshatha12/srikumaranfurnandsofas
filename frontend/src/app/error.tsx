'use client';

import { useEffect } from 'react';

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="shell pt-16 pb-32 md:pt-24">
      <h1 className="max-w-[14ch] type-heading">This page did not load</h1>
      <p className="mt-6 mb-10 max-w-[34rem] text-lead text-stone">
        Check your connection, then try again. If it keeps happening, come back in a few minutes.
      </p>
      <button
        type="button"
        onClick={retry}
        className="min-h-12 bg-teal px-7 font-medium text-ivory transition-colors duration-200 hover:bg-walnut"
      >
        Try again
      </button>
    </section>
  );
}
