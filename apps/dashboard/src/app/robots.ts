import type { MetadataRoute } from 'next';
import { PRIVATE_SECTIONS, SITE_URL } from '../lib/site';

/**
 * Public: the product page. Private: the operator dashboard, the customer console's inner pages
 * and the API proxy. Sign-in and sign-up pages stay crawlable so that their `noindex` header is
 * seen (they are linked from the product page).
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          ...PRIVATE_SECTIONS.map((p) => `/${p}`),
          '/console/projects/',
          '/console/files/',
          '/console/team',
          '/console/docs',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
