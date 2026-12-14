import type { Metadata } from 'next';
import localFont from 'next/font/local';
import s from './welcome.module.css';
import { SiteNav } from './_components/nav';
import { Hero } from './_components/hero';
import { Pipeline } from './_components/pipeline';
import { Capabilities } from './_components/capabilities';
import { Simulation } from './_components/simulation';
import { Product } from './_components/product';
import { Developers } from './_components/developers';
import { Architecture, Closing, Footer, Pricing, UseCases } from './_components/sections';
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from '../../lib/site';

/*
 * Public product page. Design record: docs/marketing/ (audit, research, creative direction).
 * Every technical statement on this page is taken from the code or the evidence in docs/;
 * keep it that way when editing copy (see _components/content.ts).
 * Fonts are self-hosted (SIL OFL 1.1, licences in ./fonts).
 */
const geist = localFont({
  src: './fonts/Geist-Variable.woff2',
  variable: '--font-geist',
  weight: '100 900',
  display: 'swap',
});
const geistMono = localFont({
  src: './fonts/GeistMono-Variable.woff2',
  variable: '--font-geist-mono',
  weight: '100 900',
  display: 'swap',
});
const inter = localFont({
  src: './fonts/Inter-Variable-latin.woff2',
  variable: '--font-inter',
  weight: '100 900',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { absolute: SITE_TITLE },
  description: SITE_DESCRIPTION,
  // The page is served at "/" and at "/welcome"; "/" is the one to index.
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    url: '/',
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: 'en_US',
    images: [{ url: '/opengraph-image', width: 1200, height: 630, alt: SITE_TITLE }],
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ['/twitter-image'],
  },
};

// Structured data: only facts that are true today (free developer beta, web API, no ratings).
const JSON_LD = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: SITE_NAME,
      alternateName: 'SUG',
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${SITE_URL}/#software`,
      name: SITE_NAME,
      alternateName: 'SUG',
      url: `${SITE_URL}/`,
      description: SITE_DESCRIPTION,
      applicationCategory: 'SecurityApplication',
      operatingSystem: 'Web',
      image: `${SITE_URL}/opengraph-image`,
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  ],
};

export default function WelcomePage() {
  return (
    <div className={`${s.root} ${geist.variable} ${geistMono.variable} ${inter.variable}`}>
      <a href="#main" className={s.skip}>
        Skip to content
      </a>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped cannot close the script element.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD).replace(/</g, '\\u003c') }}
      />
      <SiteNav />
      <main id="main" tabIndex={-1}>
        <Hero />
        <Pipeline />
        <Capabilities />
        <Simulation />
        <Product />
        <Developers />
        <UseCases />
        <Architecture />
        <Pricing />
        <Closing />
      </main>
      <Footer />
    </div>
  );
}
