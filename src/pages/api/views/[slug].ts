export const prerender = false;
import { db, PageViews, eq, sql } from 'astro:db';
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
  const limit = checkRateLimit(`view:${ip}:${slug}`, 30, 60_000);
  if (!limit.allowed) {
    return jsonResponse(
      { error: 'Too many requests.' },
      429,
      { 'Retry-After': String(limit.retryAfterSec) }
    );
  }

  try {
    const rows = await db
      .insert(PageViews)
      .values({ slug, count: 1 })
      .onConflictDoUpdate({
        target: PageViews.slug,
        set: { count: sql`${PageViews.count} + 1` },
      })
      .returning({ count: PageViews.count });

    return jsonResponse({ views: rows[0]?.count ?? 1 }, 200);
  } catch (e) {
    console.error('Views POST error:', e);
    return jsonResponse({ error: 'Internal Server Error' }, 500);
  }
};

export const GET: APIRoute = async ({ params }) => {
  const slug = params.slug;
  if (!isValidSlug(slug)) {
    return jsonResponse({ error: 'Invalid slug.' }, 400);
  }

  try {
    const views = await db.select().from(PageViews).where(eq(PageViews.slug, slug));
    const currentCount = views.length > 0 ? views[0].count : 0;
    return jsonResponse({ views: currentCount }, 200);
  } catch (e) {
    console.error('Views GET error:', e);
    return jsonResponse({ error: 'Internal Server Error' }, 500);
  }
};
