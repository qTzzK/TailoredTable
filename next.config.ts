import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { NextConfig } from 'next';
import { SAMPLE_MENUS } from './lib/site-content';

const isDev = process.env.NODE_ENV === 'development';

// Photographs present in public/photos, inlined at build time for lib/photos.ts
// (public/ is not readable from serverless functions at runtime).
const listImages = (dir: string) =>
  existsSync(dir) ? readdirSync(dir).filter(name => /\.(jpe?g|png|webp|avif)$/i.test(name)) : [];
const photos = listImages(join(process.cwd(), 'public', 'photos'));
// The carousel's photographs, in public/photos/gallery.
const gallery = listImages(join(process.cwd(), 'public', 'photos', 'gallery'));

// Content-Security-Policy: 'self' everywhere, plus the exact Stripe origins
// the site talks to. Fonts are self-hosted by next/font and Instagram images
// are served through /ig/[id], so neither needs a third-party origin.
// 'unsafe-eval' is dev-only (Next.js hot reload requires it); it is never
// sent in production.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://js.stripe.com`,
  'frame-src https://js.stripe.com https://checkout.stripe.com',
  "connect-src 'self' https://api.stripe.com https://checkout.stripe.com https://js.stripe.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: https://*.stripe.com",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

const securityHeaders = [
  { key: 'Content-Security-Policy', value: csp },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(self "https://js.stripe.com")',
  },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  env: {
    TT_PHOTOS: photos.join(','),
    TT_GALLERY: gallery.join(','),
  },
  async headers() {
    return [
      { source: '/(.*)', headers: securityHeaders },
      // Payment links and the admin area must never be indexed.
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
      { source: '/invoice/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] },
    ];
  },
  // The site is one scrolling page; the old standalone pages resolve to
  // their sections on it.
  async redirects() {
    return [
      // The menus section is left out while there are no sample menus.
      { source: '/menus', destination: SAMPLE_MENUS.length > 0 ? '/#menus' : '/', permanent: SAMPLE_MENUS.length > 0 },
      { source: '/services', destination: '/#services', permanent: true },
      { source: '/contact', destination: '/#inquire', permanent: true },
      { source: '/about', destination: '/#meet-gaby', permanent: true },
    ];
  },
};

export default nextConfig;
