import { Photo } from '@/components/ui/photo';
import { TextLink } from '@/components/ui/text-link';
import { GoldRule } from '@/components/ui/gold-rule';
import type { CustomerProject } from '@/types/domain';

/** For example "L-shaped, rust velvet". Leaves out anything the project does not record. */
const describe = ({ categoryName, materialName, colourName }: CustomerProject) =>
  [categoryName, [colourName, materialName].filter(Boolean).join(' ').toLowerCase()].filter(Boolean).join(', ');

export function Creations({ projects }: { projects: CustomerProject[] }) {
  if (projects.length === 0) return null;
  return (
    <section aria-labelledby="creations" className="shell section-space">
      <GoldRule />
      <div className="mt-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <h2 id="creations" className="max-w-[16ch] type-heading">
          Sofas we have made for people
        </h2>
        <TextLink href="/creations">See our creations</TextLink>
      </div>
      <ul className="mt-12 grid gap-x-8 gap-y-12 md:mt-16 md:grid-cols-12">
        {projects.map((project, index) => (
          <li key={project.id} className={index % 2 === 0 ? 'md:col-span-7' : 'md:col-span-5 md:mt-40'}>
            <Photo
              image={project.coverImage}
              sizes="(min-width: 48rem) 55vw, 100vw"
              className={index % 2 === 0 ? 'aspect-[4/3]' : 'aspect-[4/3] md:aspect-[4/5]'}
            />
            <h3 className="mt-4 type-title">{project.title}</h3>
            <p className="text-stone">{describe(project)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
