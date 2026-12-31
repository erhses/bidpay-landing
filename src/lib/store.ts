import { links } from '@/content/site';

/** The store for a phone, from its user agent. Null for computers and anything else we cannot place. */
export function storeFor(userAgent: string): string | null {
  if (/iPhone|iPad|iPod/.test(userAgent)) return links.appStore;
  if (/Android/.test(userAgent)) return links.googlePlay;
  return null;
}
