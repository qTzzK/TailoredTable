import 'server-only';
import { unstable_cache } from 'next/cache';
import { dbSelect, dbUpsert } from './db';
import { INSTAGRAM_HANDLE } from './site-content';

// Recent posts from @miaprivatechef via the Instagram API with Instagram
// Login. Everything here is server-side: the token never reaches the browser,
// and images are re-served from our own origin by app/ig/[id]/route.ts so the
// CSP needs no Instagram hosts.
//
// Nothing in this file throws to its caller. Any failure — no token, an
// expired token, Instagram down — yields an empty feed, and the homepage
// falls back to the profile link.

const GRAPH = 'https://graph.instagram.com';
const TOKEN_KEY = 'instagram';
const FEED_SIZE = 4;
const FEED_TTL_SECONDS = 60 * 60;
// Long-lived tokens last 60 days and can be refreshed once they are a day
// old. Refreshing weekly leaves a wide margin.
const REFRESH_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

export const INSTAGRAM_CACHE_TAG = 'instagram';

interface FeedItem {
  id: string;
  permalink: string;
  /** Instagram CDN URL of a still image. Server-side only: it expires. */
  imageUrl: string;
  alt: string;
}

/** What the page is allowed to see. */
export interface InstagramPost {
  id: string;
  permalink: string;
  alt: string;
}

interface TokenRow {
  value: string;
  updated_at: string;
}

function databaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

const TOKEN_TABLE = 'integration_tokens';

async function storeToken(value: string): Promise<void> {
  await dbUpsert(TOKEN_TABLE, { key: TOKEN_KEY, value, updated_at: new Date().toISOString() }, 'key');
}

async function requestRefresh(token: string): Promise<string | null> {
  const res = await fetch(
    `${GRAPH}/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`,
    { cache: 'no-store' }
  );
  if (!res.ok) {
    // Never log the URL: it carries the token.
    console.error(`Instagram token refresh failed: ${res.status}`);
    return null;
  }
  const body = (await res.json()) as { access_token?: unknown };
  return typeof body.access_token === 'string' ? body.access_token : null;
}

/**
 * The current access token. The stored copy (kept fresh by this function)
 * wins; INSTAGRAM_ACCESS_TOKEN seeds it the first time and is the fallback
 * when there is no database.
 */
export async function getInstagramToken(opts: { forceRefresh?: boolean } = {}): Promise<string | null> {
  const seed = process.env.INSTAGRAM_ACCESS_TOKEN || null;
  if (!databaseConfigured()) return seed;

  try {
    const [row] = await dbSelect<TokenRow>(TOKEN_TABLE, `key=eq.${TOKEN_KEY}&select=value,updated_at`);

    if (!row) {
      if (!seed) return null;
      await storeToken(seed);
      return seed;
    }

    const age = Date.now() - new Date(row.updated_at).getTime();
    if (opts.forceRefresh || age > REFRESH_AFTER_MS) {
      const refreshed = await requestRefresh(row.value);
      if (refreshed) {
        await storeToken(refreshed);
        return refreshed;
      }
    }
    return row.value;
  } catch (err) {
    console.error('Instagram token lookup failed:', err);
    return seed;
  }
}

interface MediaItem {
  id?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
  caption?: string;
  alt_text?: string;
}

// `caption` and `alt_text` are not guaranteed on every API flavour, and an
// unknown field fails the whole request — so ask for them first and fall
// back to the fields every flavour serves.
const FIELD_SETS = [
  'id,media_type,media_url,thumbnail_url,permalink,timestamp,caption,alt_text',
  'id,media_type,media_url,thumbnail_url,permalink,timestamp',
];

async function fetchMedia(token: string): Promise<MediaItem[]> {
  for (const fields of FIELD_SETS) {
    const res = await fetch(
      `${GRAPH}/me/media?fields=${fields}&limit=12&access_token=${encodeURIComponent(token)}`,
      { cache: 'no-store' }
    );
    if (res.ok) {
      const body = (await res.json()) as { data?: MediaItem[] };
      return Array.isArray(body.data) ? body.data : [];
    }
    console.error(`Instagram media request failed: ${res.status}`);
  }
  return [];
}

function describe(item: MediaItem): string {
  if (item.alt_text?.trim()) return item.alt_text.trim();
  // A caption's first sentence, without the hashtag block, reads naturally.
  const firstLine = item.caption?.split('\n')[0]?.replace(/#\S+/g, '').trim();
  if (firstLine) return firstLine.length > 140 ? `${firstLine.slice(0, 137).trimEnd()}…` : firstLine;
  const date = item.timestamp
    ? new Date(item.timestamp).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
    : null;
  return date ? `Instagram post from @${INSTAGRAM_HANDLE}, ${date}` : `Instagram post from @${INSTAGRAM_HANDLE}`;
}

class EmptyFeed extends Error {}

// Throws when there is nothing to show, so that an empty result is never
// cached: the feed appears on the next request after a token is connected,
// not an hour later.
async function loadFeed(): Promise<FeedItem[]> {
  const token = await getInstagramToken();
  if (!token) throw new EmptyFeed('no token');

  const items: FeedItem[] = [];
  for (const item of await fetchMedia(token)) {
    // Videos and reels expose a still as thumbnail_url; media_url can be
    // missing entirely (licensed audio), so it is always optional.
    const imageUrl = item.media_type === 'VIDEO' ? item.thumbnail_url : item.media_url;
    if (!item.id || !item.permalink || !imageUrl) continue;
    items.push({ id: item.id, permalink: item.permalink, imageUrl, alt: describe(item) });
    if (items.length === FEED_SIZE) break;
  }
  if (items.length === 0) throw new EmptyFeed('no posts');
  return items;
}

const storedFeed = unstable_cache(loadFeed, ['instagram-feed'], {
  revalidate: FEED_TTL_SECONDS,
  tags: [INSTAGRAM_CACHE_TAG],
});

async function cachedFeed(): Promise<FeedItem[]> {
  try {
    return await storedFeed();
  } catch (err) {
    if (!(err instanceof EmptyFeed)) console.error('Instagram feed failed:', err);
    return [];
  }
}

/** Up to four recent posts, or an empty list when the feed is unavailable. */
export async function getInstagramPosts(): Promise<InstagramPost[]> {
  const feed = await cachedFeed();
  return feed.map(({ id, permalink, alt }) => ({ id, permalink, alt }));
}

/** The CDN URL behind one of the posts currently in the feed, and nothing else. */
export async function instagramImageUrl(id: string): Promise<string | null> {
  const feed = await cachedFeed();
  return feed.find(item => item.id === id)?.imageUrl ?? null;
}
