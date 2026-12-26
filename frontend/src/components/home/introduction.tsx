import { GoldRule } from '@/components/ui/gold-rule';
import { TextLink } from '@/components/ui/text-link';
import { AnimatedMark } from './animated-mark';

export function Introduction() {
  return (
    <section className="shell section-space grid gap-12 md:grid-cols-12 md:gap-8">
      <AnimatedMark className="h-56 md:col-span-4 md:h-[26rem]" />
      <div className="md:col-span-8 lg:col-span-7">
        <GoldRule />
        <h2 className="mt-8 type-heading">We make sofas, and we make them to fit the room you have.</h2>
        <div className="mt-10 grid gap-8 text-stone sm:grid-cols-2">
          <p>
            <strong className="block font-medium text-teal">Ready-made</strong>
            Finished designs you can choose as they are, in the shape and size you see.
          </p>
          <p>
            <strong className="block font-medium text-teal">Made for you</strong>
            Tell us the size, the shape, the fabric and the colour, and we build the sofa around them.
          </p>
        </div>
        <div className="mt-6">
          <TextLink href="/about">More about us</TextLink>
        </div>
      </div>
    </section>
  );
}
