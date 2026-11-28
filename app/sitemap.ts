import type { MetadataRoute } from 'next';

const BASE = 'https://www.mytailoredtaste.com';

// The site is one scrolling page plus the terms. /menus, /services and
// /contact redirect to sections of the homepage (see next.config.ts).
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${BASE}/`, changeFrequency: 'monthly', priority: 1 },
    { url: `${BASE}/terms`, changeFrequency: 'yearly', priority: 0.3 },
  ];
}
