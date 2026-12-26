import Image from 'next/image';

const marks = {
  light: { src: '/brand/mark-simple-light.svg', name: 'text-teal' },
  dark: { src: '/brand/mark-dark.svg', name: 'text-ivory' },
} as const;

/**
 * The horizontal logo, without the "Since" line: the founding year is not confirmed.
 * `on` is the background it sits on.
 */
export function Logo({ on, size = 'small' }: { on: keyof typeof marks; size?: 'small' | 'large' }) {
  const large = size === 'large';
  return (
    <span className={`flex items-center ${large ? 'gap-4 sm:gap-6' : 'gap-3 sm:gap-4'} ${marks[on].name}`}>
      <Image
        src={marks[on].src}
        alt=""
        width={993}
        height={1422}
        unoptimized
        className={`w-auto ${large ? 'h-24 sm:h-32' : 'h-12 sm:h-14'}`}
      />
      <span className="flex flex-col whitespace-nowrap">
        <span
          className={`type-logo ${large ? 'text-[1.3125rem] sm:text-4xl' : 'text-lg sm:text-[1.375rem]'}`}
        >
          SRI KUMARAN
        </span>
        <span
          className={`leading-none tracking-[0.42em] ${large ? 'mt-2.5 text-[0.625rem] sm:mt-3 sm:text-sm' : 'mt-1.5 text-[0.5625rem] sm:mt-2 sm:text-[0.6875rem]'}`}
        >
          FURN AND SOFAS
        </span>
      </span>
    </span>
  );
}
