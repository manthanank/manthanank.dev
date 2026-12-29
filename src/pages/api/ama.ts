import type { APIRoute } from 'astro';
import { db, AMAQuestions, desc, eq, sql } from 'astro:db';
import { jsonResponse, sanitizeEmailSubjectPart } from '../../lib/api-utils';
import { isSameOriginRequest } from '../../lib/admin-auth';
import { checkRateLimit, getClientIp } from '../../lib/rate-limit';

export const prerender = false;

async function ensureTable() {
  try {
    await db.run(sql`CREATE TABLE IF NOT EXISTS AMAQuestions (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      question TEXT NOT NULL,
      answer TEXT,
      answered INTEGER DEFAULT 0,
      createdAt TEXT NOT NULL
    )`);
  } catch (err) {
    console.warn('ensureTable warning:', err);
  }
}

// POST /api/ama — submit a new question
export const POST: APIRoute = async ({ request, url }) => {
  try {
    if ((request.headers.get('origin') || request.headers.get('referer')) && !isSameOriginRequest(request, url)) {
      return jsonResponse({ error: 'Invalid request origin.' }, 403);
    }

    const ip = getClientIp(request);
    const limit = checkRateLimit(`ama-post:${ip}`, 5, 60_000);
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

    const botField = typeof body['bot-field'] === 'string' ? body['bot-field'].trim() : '';
    if (botField) {
      return jsonResponse({ error: 'Bot detected.' }, 400);
    }

    const name = typeof body.name === 'string' ? body.name.trim() : '';
    const question = typeof body.question === 'string' ? body.question.trim() : '';

    if (!name || !question) {
      return jsonResponse({ error: 'Name and question are required.' }, 400);
    }

    if (name.length > 80) {
      return jsonResponse({ error: 'Name must be 80 characters or fewer.' }, 400);
    }

    if (question.length > 1000) {
      return jsonResponse({ error: 'Question must be under 1000 characters.' }, 400);
    }

    await ensureTable();

    await db.insert(AMAQuestions).values({
      id: crypto.randomUUID(),
      name,
      question,
      answer: null,
      answered: false,
      createdAt: new Date(),
    });

    try {
      const resendApiKey = import.meta.env.RESEND_API_KEY;
      if (resendApiKey) {
        const { Resend } = await import('resend');
        const resend = new Resend(resendApiKey);
        await resend.emails.send({
          from: 'AMA <hello@manthanank.dev>',
          to: 'manthan.ank46@gmail.com',
          subject: `New AMA Question from ${sanitizeEmailSubjectPart(name)}`,
          text: `Name: ${name}\nQuestion: ${question}`,
        });
      }
    } catch (emailErr) {
      console.warn('Failed to send notification email', emailErr);
    }

    return jsonResponse({ success: true }, 201);
  } catch (err) {
    console.error('AMA POST error:', err);
    return jsonResponse({ error: 'Internal server error.' }, 500);
  }
};

// GET /api/ama — return only answered questions
export const GET: APIRoute = async () => {
  try {
    await ensureTable();

    const questions = await db
      .select({
        id: AMAQuestions.id,
        name: AMAQuestions.name,
        question: AMAQuestions.question,
        answer: AMAQuestions.answer,
        createdAt: AMAQuestions.createdAt,
      })
      .from(AMAQuestions)
      .where(eq(AMAQuestions.answered, true))
      .orderBy(desc(AMAQuestions.createdAt));

    return jsonResponse(questions, 200);
  } catch (err) {
    console.error('AMA GET error:', err);
    return jsonResponse({ error: 'Failed to load AMA questions.' }, 500);
  }
};
