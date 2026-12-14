/**
 * Public origin of the product site, used for canonical URLs, the sitemap, robots.txt and social
 * previews. Override with NEXT_PUBLIC_SITE_URL when a custom domain is attached.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://sug-dashboard.vercel.app'
).replace(/\/+$/, '');

export const SITE_NAME = 'Secure Upload Gateway';

export const SITE_TITLE = 'Secure Upload Gateway: secure file upload API with malware scanning';

export const SITE_DESCRIPTION =
  'A secure file upload API. Every upload is quarantined, scanned (format checks, ClamAV, YARA-X) and re-verified byte for byte before your app can use it. Free beta.';

/**
 * Signed-in areas and sign-in pages. They are served with `X-Robots-Tag: noindex` (next.config.ts),
 * and the ones that are never linked from public pages are also disallowed in robots.txt.
 */
export const PRIVATE_SECTIONS = [
  'overview',
  'upload',
  'files',
  'threats',
  'quarantine',
  'storage',
  'policies',
  'audit',
  'analytics',
  'admin',
  'users',
  'health',
  'settings',
] as const;
