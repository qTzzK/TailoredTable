import { instagramImageUrl } from '@/lib/instagram';

// Serves the still image of one post in the current Instagram feed from our
// own origin, so the page needs no Instagram hosts in its CSP and the CDN's
// expiring URLs never reach the browser. Not an open proxy: only ids that
// are in the cached feed resolve; anything else is a 404.

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^\d{1,32}$/.test(id)) return new Response(null, { status: 404 });

  const source = await instagramImageUrl(id);
  if (!source) return new Response(null, { status: 404 });

  let upstream: Response;
  try {
    upstream = await fetch(source, { cache: 'no-store' });
  } catch {
    return new Response(null, { status: 502 });
  }

  const type = upstream.headers.get('content-type') || '';
  if (!upstream.ok || !type.startsWith('image/')) return new Response(null, { status: 502 });

  return new Response(upstream.body, {
    headers: {
      'Content-Type': type,
      // A post's image never changes, so browsers and the CDN can hold it.
      'Cache-Control': 'public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
