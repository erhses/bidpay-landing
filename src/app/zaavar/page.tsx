import type { Metadata } from 'next';
import Download from '@/components/Download';
import Footer from '@/components/Footer';
import GuideCard from '@/components/GuideCard';
import Header from '@/components/Header';
import { guideGroups, guidesCopy } from '@/content/guides';
import { shareTags } from '@/lib/share';

export const metadata: Metadata = shareTags('/zaavar', guidesCopy.name, guidesCopy.pageDescription);

/** Every how-to video, grouped by what the customer is trying to do. */
export default function GuidesPage() {
  return (
    <div className="page">
      <Header base="/" />
      <main id="top" className="gpage">
        <div className="wrap">
          <div className="ghead">
            <h1>{guidesCopy.name}</h1>
            <p>{guidesCopy.pageLede}</p>
          </div>
          {guideGroups.map((group) => (
            <section className="ggroup" key={group.title}>
              <h2>{group.title}</h2>
              <div className="gcards">
                {group.guides.map((g) => (
                  <GuideCard guide={g} key={g.slug} />
                ))}
              </div>
            </section>
          ))}
        </div>
        <Download />
      </main>
      <Footer base="/" />
    </div>
  );
}
