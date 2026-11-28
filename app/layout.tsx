import type { Metadata, Viewport } from 'next';
import { Baskervville, Source_Sans_3 } from 'next/font/google';
import './base.css';
import './admin-invoice.css';
import './terms-invoice-extras.css';

const SITE_URL = process.env.SITE_URL || 'https://www.mytailoredtaste.com';

// Self-hosted by next/font (served from /_next/static/media), exposed as CSS
// variables that app/base.css turns into --font-serif and --font-sans.
const baskervville = Baskervville({
  subsets: ['latin'],
  style: ['normal', 'italic'],
  variable: '--font-baskervville',
  display: 'swap',
});

const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  variable: '--font-source-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Miami Private Chef, Retreat Chef & Catering | Tailored Taste',
  description:
    'Gaby Mendez is a Cuban-American private chef in Miami. Weekly cooking at home, specialized meal prep, retreats, and dinner parties across South Florida.',
  icons: { icon: [{ url: '/favicon.svg', type: 'image/svg+xml' }] },
  openGraph: {
    type: 'website',
    siteName: 'Tailored Taste',
    locale: 'en_US',
  },
  twitter: { card: 'summary' },
  other: {
    'geo.region': 'US-FL',
    'geo.placename': 'Miami',
    ICBM: '25.7617, -80.1918',
  },
};

export const viewport: Viewport = {
  themeColor: '#FCFAF5',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${baskervville.variable} ${sourceSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
