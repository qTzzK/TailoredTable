import type { Metadata, Viewport } from 'next';
import { Baskervville, Source_Sans_3 } from 'next/font/google';
import './base.css';

const SITE_URL = process.env.SITE_URL || 'https://www.mytailoredtaste.com';

// Self-hosted by next/font (served from /_next/static/media), exposed as CSS
// variables that app/base.css turns into --font-serif, --font-signature and
// --font-sans.
const baskervville = Baskervville({
  subsets: ['latin'],
  style: ['normal'],
  variable: '--font-baskervville',
  display: 'swap',
});

// The italic sets two phrases, Gaby's sign-off and the signature line, and
// both sit below the first screen. It is declared on its own so it can opt out
// of preloading: it is fetched when one of them renders, not ahead of the
// opening photograph. Italic text names it through --font-signature; see
// app/base.css.
const baskervvilleItalic = Baskervville({
  subsets: ['latin'],
  style: ['italic'],
  variable: '--font-baskervville-italic',
  display: 'swap',
  preload: false,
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
  // The .ico and the touch icon are drawn from favicon.svg by
  // scripts/make-derived-images.mjs.
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '32x32' },
      { url: '/favicon.svg', type: 'image/svg+xml' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180' }],
  },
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
    <html lang="en" className={`${baskervville.variable} ${baskervvilleItalic.variable} ${sourceSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
