import type { APIRoute } from 'astro';
import { jsonResponse } from '../../lib/api-utils';
import { isSameOriginRequest } from '../../lib/admin-auth';
import { createGuestbookEntry, validateGuestbookInput } from '../../lib/guestbook';
import { checkRateLimit, getClientIp } from '../../lib/rate-limit';

export const prerender = false;

export const POST: APIRoute = async ({ request, url }) => {
  try {
    if ((request.headers.get('origin') || request.headers.get('referer')) && !isSameOriginRequest(request, url)) {
      return jsonResponse({ error: 'Invalid request origin.' }, 403);
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`guestbook-post:${ip}`, 5, 60_000);
    if (!limit.allowed) {
      return jsonResponse(
        { error: 'Too many submissions. Please wait a minute and try again.' },
        429,
        { 'Retry-After': String(limit.retryAfterSec) }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return jsonResponse({ error: 'Invalid request body.' }, 400);
    }

    const validation = validateGuestbookInput({
      name: body.name,
      email: body.email,
      message: body.message,
      botField: body['bot-field'],
    });

    if (!validation.ok) {
      return jsonResponse({ error: validation.error }, validation.status);
    }

    await createGuestbookEntry(validation.data);

    return jsonResponse(
      {
        success: true,
        entry: {
          id: validation.data.id,
          name: validation.data.name,
          message: validation.data.message,
          createdAt: validation.data.createdAt.toISOString(),
        },
      },
      200
    );
  } catch (e) {
    console.error('Guestbook POST error:', e);
    return jsonResponse({ error: 'Internal Server Error' }, 500);
  }
};
