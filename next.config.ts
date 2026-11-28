import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { NextConfig } from 'next';

const isDev = process.env.NODE_ENV === 'development';

// Photographs present in public/photos, inlined at build time for lib/photos.ts
// (public/ is not readable from serverless functions at runtime).
const photosDir = join(process.cwd(), 'public', 'photos');
const photos = existsSync(photosDir)
  ? readdirSync(photosDir).filter(name => /\.(jpe?g|png|webp|avif)$/i.test(name))
  : [];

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
      { source: '/menus', destination: '/#menus', permanent: true },
      { source: '/services', destination: '/#services', permanent: true },
      { source: '/contact', destination: '/#inquire', permanent: true },
      { source: '/about', destination: '/#meet-gaby', permanent: true },
    ];
  },
};

export default nextConfig;
