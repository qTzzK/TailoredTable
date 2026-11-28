import { revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { INSTAGRAM_CACHE_TAG, getInstagramToken } from '@/lib/instagram';

// Weekly (see vercel.json): refreshes the long-lived Instagram token so it
// cannot lapse during a quiet stretch, then drops the cached feed. Vercel
// Cron sends `Authorization: Bearer $CRON_SECRET`; without that secret set,
// or without a matching header, this does nothing.

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const token = await getInstagramToken({ forceRefresh: true });
  revalidateTag(INSTAGRAM_CACHE_TAG);
  return NextResponse.json({ ok: true, connected: Boolean(token) });
}
