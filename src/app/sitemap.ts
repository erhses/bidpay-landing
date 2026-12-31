import type { MetadataRoute } from 'next';
import { allGuides } from '@/content/guides';
import { siteUrl } from '@/content/site';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, changeFrequency: 'monthly', priority: 1 },
    { url: `${siteUrl}/merchant`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${siteUrl}/zaavar`, changeFrequency: 'monthly', priority: 0.7 },
    ...allGuides.map((g) => ({ url: `${siteUrl}/zaavar/${g.slug}`, changeFrequency: 'monthly' as const, priority: 0.5 })),
  ];
}
