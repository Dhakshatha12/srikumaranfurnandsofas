import { isSampleContent } from '@/lib/config';

export function SampleRibbon() {
  if (!isSampleContent()) return null;
  return (
    <p role="note" className="bg-champagne px-4 py-2 text-center text-sm text-teal-deep">
      Sample content. These sofas, fabrics and projects are stand-ins, not real products.
    </p>
  );
}
