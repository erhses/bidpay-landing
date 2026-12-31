import Link from 'next/link';
import { guideGroups, guidesCopy } from '@/content/guides';
import GuideCard from './GuideCard';
import SectionHead from './SectionHead';

/** Landing page: the four videos a new customer needs, in order, and the way to all the others. */
export default function Guides() {
  return (
    <section className="sec alt" id="zaavar">
      <div className="wrap">
        <SectionHead step={4} name={guidesCopy.name} title={guidesCopy.title} lede={guidesCopy.lede} />
        <div className="gcards" data-rv="">
          {guideGroups[0].guides.map((g) => (
            <GuideCard guide={g} key={g.slug} />
          ))}
        </div>
        <Link className="btn line gmore" href="/zaavar">
          {guidesCopy.more}
        </Link>
      </div>
    </section>
  );
}
