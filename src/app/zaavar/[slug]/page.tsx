import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Download from '@/components/Download';
import Footer from '@/components/Footer';
import GuideCard from '@/components/GuideCard';
import GuidePlayer from '@/components/GuidePlayer';
import Header from '@/components/Header';
import { allGuides, guideGroups, guidesCopy } from '@/content/guides';
import { shareTags } from '@/lib/share';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => allGuides.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = allGuides.find((g) => g.slug === slug);
  if (!guide) return {};
  return shareTags(`/zaavar/${slug}`, guide.title, `BID Pay апп дээр хэрхэн хийх вэ: ${guide.steps.map((s) => s.title).join(', ')}.`);
}

/** One how-to video. This is the address support sends to a customer. */
export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  const guide = allGuides.find((g) => g.slug === slug);
  const group = guideGroups.find((g) => guide && g.guides.includes(guide));
  if (!guide || !group) notFound();

  return (
    <div className="page">
      <Header base="/" />
      <main id="top" className="gpage one">
        <div className="wrap">
          <GuidePlayer key={guide.slug} guide={guide} />
          <section className="ggroup">
            <h2>{guidesCopy.others}</h2>
            <div className="gcards three">
              {group.guides
                .filter((g) => g !== guide)
                .map((g) => (
                  <GuideCard guide={g} key={g.slug} />
                ))}
            </div>
          </section>
        </div>
        <Download />
      </main>
      <Footer base="/" />
    </div>
  );
}
