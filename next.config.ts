import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { NextConfig } from 'next';
import { SAMPLE_WEEKS } from './lib/site-content';

const isDev = process.env.NODE_ENV === 'development';

// A short hash of a file's bytes. It rides on the photograph's URL, so a file
// replaced under the same name gets a new address.
const version = (file: string) => createHash('sha1').update(readFileSync(file)).digest('hex').slice(0, 8);

// Photographs present in public/photos, inlined at build time for lib/photos.ts
// (public/ is not readable from serverless functions at runtime). Each entry
// is "file:version".
const listImages = (dir: string) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter(name => /\.(jpe?g|png|webp|avif)$/i.test(name))
        .map(name => `${name}:${version(join(dir, name))}`)
    : [];
const photos = listImages(join(process.cwd(), 'public', 'photos'));
// The carousel's photographs, in public/photos/gallery.
const gallery = listImages(join(process.cwd(), 'public', 'photos', 'gallery'));
// The landscape crop of the opening photograph for link previews, if made.
const linkPreviewFile = join(process.cwd(), 'public', 'link-preview.jpg');
const linkPreview = existsSync(linkPreviewFile) ? `/link-preview.jpg?v=${version(linkPreviewFile)}` : '';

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
    TT_LINK_PREVIEW: linkPreview,
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    // A month, in place of the default minute. Safe because every photograph's
    // URL carries a hash of its bytes (see `version` above).
    minimumCacheTTL: 60 * 60 * 24 * 31,
    // Only the site's own photographs go through the optimiser; the ?v= query
    // is allowed because `search` is left unset.
    localPatterns: [{ pathname: '/photos/**' }],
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
      { source: '/menus', destination: SAMPLE_WEEKS.length > 0 ? '/#menus' : '/', permanent: SAMPLE_WEEKS.length > 0 },
      { source: '/services', destination: '/#services', permanent: true },
      { source: '/contact', destination: '/#inquire', permanent: true },
      { source: '/about', destination: '/#meet-gaby', permanent: true },
    ];
  },
};

export default nextConfig;
