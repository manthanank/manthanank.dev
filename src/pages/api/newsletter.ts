import type { APIRoute } from 'astro';
import { db, Subscribers } from 'astro:db';
import { isValidEmail, jsonResponse } from '../../lib/api-utils';
import { isSameOriginRequest } from '../../lib/admin-auth';
import { checkRateLimit, getClientIp } from '../../lib/rate-limit';

export const prerender = false;

export const POST: APIRoute = async ({ request, url }) => {
  try {
    if ((request.headers.get('origin') || request.headers.get('referer')) && !isSameOriginRequest(request, url)) {
      return jsonResponse({ error: 'Invalid request origin.' }, 403);
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`newsletter:${ip}`, 5, 60_000);
    if (!limit.allowed) {
      return jsonResponse(
        { error: 'Too many requests. Please try again shortly.' },
        429,
        { 'Retry-After': String(limit.retryAfterSec) }
      );
    }

    const body = await request.json().catch(() => null);
    const rawEmail = body && typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';

    if (!isValidEmail(rawEmail)) {
      return jsonResponse({ error: 'Please provide a valid email address.' }, 400);
    }

    const id = crypto.randomUUID();
    const inserted = await db
      .insert(Subscribers)
      .values({ id, email: rawEmail, createdAt: new Date() })
      .onConflictDoNothing()
      .returning({ id: Subscribers.id });

    // Only send the welcome email for newly added subscribers to prevent repeat email abuse.
    if (inserted.length > 0) {
      try {
        const resendApiKey = import.meta.env.RESEND_API_KEY;
        if (resendApiKey) {
          const { Resend } = await import('resend');
          const resend = new Resend(resendApiKey);
          await resend.emails.send({
            from: 'Manthan Ankolekar <hello@manthanank.dev>',
            to: rawEmail,
            subject: 'Welcome to my Newsletter!',
            html: '<p>Hi there,</p><p>Thanks for subscribing to my newsletter! I will occasionally share my latest projects, articles, and technical deep-dives with you.</p><p>Best,<br>Manthan</p>',
          });
        }
      } catch (e) {
        console.warn('Failed to send welcome email', e);
      }
    }

    return jsonResponse({ success: true, alreadySubscribed: inserted.length === 0 }, 200);
  } catch (e) {
    console.error('Newsletter POST error:', e);
    return jsonResponse({ error: 'Internal Server Error' }, 500);
  }
};
