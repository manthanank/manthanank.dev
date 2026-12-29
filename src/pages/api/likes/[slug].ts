export const prerender = false;
import { db, PageLikes, eq, sql } from 'astro:db';
import type { APIRoute } from 'astro';
import { jsonResponse } from '../../../lib/api-utils';
import { isSameOriginRequest } from '../../../lib/admin-auth';
import { checkRateLimit, getClientIp } from '../../../lib/rate-limit';
import { isValidSlug } from '../../../lib/slugs';

export const POST: APIRoute = async ({ params, request, url }) => {
  if ((request.headers.get('origin') || request.headers.get('referer')) && !isSameOriginRequest(request, url)) {
    return jsonResponse({ error: 'Invalid request origin.' }, 403);
  }

  const slug = params.slug;
  if (!isValidSlug(slug)) {
    return jsonResponse({ error: 'Invalid slug.' }, 400);
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`like:${ip}:${slug}`, 20, 60_000);
  if (!limit.allowed) {
    return jsonResponse(
      { error: 'Too many requests.' },
      429,
      { 'Retry-After': String(limit.retryAfterSec) }
    );
  }

  const body = await request.json().catch(() => null);
  const action = body?.action;
  if (action !== 'like' && action !== 'unlike') {
    return jsonResponse({ error: 'Action must be "like" or "unlike".' }, 400);
  }

  try {
    let currentCount = 0;

    if (action === 'like') {
      const rows = await db
        .insert(PageLikes)
        .values({ slug, count: 1 })
        .onConflictDoUpdate({
          target: PageLikes.slug,
          set: { count: sql`${PageLikes.count} + 1` },
        })
        .returning({ count: PageLikes.count });
      currentCount = rows[0]?.count ?? 1;
    } else {
      const rows = await db
        .update(PageLikes)
        .set({ count: sql`MAX(0, ${PageLikes.count} - 1)` })
        .where(eq(PageLikes.slug, slug))
        .returning({ count: PageLikes.count });
      currentCount = rows[0]?.count ?? 0;
    }

    return jsonResponse({ likes: currentCount }, 200);
  } catch (e) {
    console.error('Likes POST error:', e);
    return jsonResponse({ error: 'Internal Server Error' }, 500);
  }
};

export const GET: APIRoute = async ({ params }) => {
  const slug = params.slug;
  if (!isValidSlug(slug)) {
    return jsonResponse({ error: 'Invalid slug.' }, 400);
  }

  try {
    const likes = await db.select().from(PageLikes).where(eq(PageLikes.slug, slug));
    const currentCount = likes.length > 0 ? likes[0].count : 0;
    return jsonResponse({ likes: currentCount }, 200);
  } catch (e) {
    console.error('Likes GET error:', e);
    return jsonResponse({ error: 'Internal Server Error' }, 500);
  }
};
