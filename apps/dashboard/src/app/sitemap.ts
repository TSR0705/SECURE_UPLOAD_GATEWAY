import type { MetadataRoute } from 'next';
import { SITE_URL } from '../lib/site';

/** Only public, indexable pages. Add new public pages here when they are published. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${SITE_URL}/`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
  ];
}
