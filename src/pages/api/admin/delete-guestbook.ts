import type { APIRoute } from 'astro';
import { db, Guestbook, eq } from 'astro:db';
import {
  isAdminConfigured,
  isSameOriginRequest,
  verifyAdminCsrfToken,
  verifyAdminPassword,
  verifyAdminSessionCookie,
} from '../../../lib/admin-auth';
import { jsonResponse } from '../../../lib/api-utils';
import { checkRateLimit, getClientIp } from '../../../lib/rate-limit';

export const prerender = false;

export const POST: APIRoute = async ({ request, cookies, url }) => {
  try {
    if (!isAdminConfigured()) {
      return jsonResponse({ error: 'Admin authentication is not configured.' }, 503);
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`admin-del:${ip}`, 30, 60_000);
    if (!limit.allowed) {
      return jsonResponse(
        { error: 'Too many requests. Please slow down.' },
        429,
        { 'Retry-After': String(limit.retryAfterSec) }
      );
    }

    const body = await request.json().catch(() => ({}));
    const id = typeof body?.id === 'string' ? body.id.trim() : '';
    const passcode = typeof body?.passcode === 'string' ? body.passcode : undefined;
    const csrfToken =
      request.headers.get('x-csrf-token') ||
      (typeof body?.csrfToken === 'string' ? body.csrfToken : undefined);

    const hasCookieAuth = verifyAdminSessionCookie(cookies);
    const validCookieRequest =
      hasCookieAuth &&
      isSameOriginRequest(request, url) &&
      verifyAdminCsrfToken(cookies, csrfToken);

    const validPasscodeAuth = verifyAdminPassword(passcode);

    if (!validCookieRequest && !validPasscodeAuth) {
      return jsonResponse({ error: 'Unauthorized. Invalid session or passcode.' }, 401);
    }

    if (!id || id.length > 128) {
      return jsonResponse({ error: 'Valid entry ID is required.' }, 400);
    }

    const deleted = await db
      .delete(Guestbook)
      .where(eq(Guestbook.id, id))
      .returning({ id: Guestbook.id });

    if (deleted.length === 0) {
      return jsonResponse({ error: 'Entry not found.' }, 404);
    }

    return jsonResponse({ success: true }, 200);
  } catch (e) {
    console.error('Admin delete guestbook error:', e);
    return jsonResponse({ error: 'Internal Server Error' }, 500);
  }
};
