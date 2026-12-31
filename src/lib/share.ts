import type { Metadata } from 'next';

/** Title, description and share preview for a page below the landing page. */
export function shareTags(path: string, name: string, description: string): Metadata {
  const title = `${name} | BID Pay`;
  const images = ['/opengraph-image.png'];
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type: 'website', locale: 'mn_MN', siteName: 'BID Pay', title, description, url: path, images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
