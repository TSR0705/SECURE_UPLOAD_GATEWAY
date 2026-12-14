import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '../lib/providers';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '../lib/site';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_NAME, template: `%s | ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  // Google Search Console ownership (URL-prefix property). The same check also exists as the
  // file public/googlefbab74ecddd57027.html. Keep both while the property is in use.
  verification: { google: 'xNAxrW8mmPtmmFIViHJAPP5MpPYPqv2JnOJLfsg4sGE' },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[var(--color-bg)] text-[var(--color-text-primary)] antialiased bg-dotted-grid selection:bg-[var(--color-accent)] selection:text-[#101110]">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
