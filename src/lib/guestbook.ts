import { db, Guestbook as GuestbookTable } from 'astro:db';
import { isValidEmail, sanitizeEmailSubjectPart } from './api-utils';

export interface GuestbookInput {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  botField?: unknown;
}

export interface GuestbookValidationResult {
  ok: true;
  data: {
    id: string;
    name: string;
    email: string | null;
    message: string;
    createdAt: Date;
  };
}

export interface GuestbookValidationError {
  ok: false;
  status: number;
  error: string;
}

export function validateGuestbookInput(
  input: GuestbookInput
): GuestbookValidationResult | GuestbookValidationError {
  if (typeof input.botField === 'string' && input.botField.trim().length > 0) {
    return { ok: false, status: 400, error: 'Bot detected.' };
  }

  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const message = typeof input.message === 'string' ? input.message.trim() : '';
  const rawEmail = typeof input.email === 'string' ? input.email.trim() : '';

  if (!name || !message) {
    return { ok: false, status: 400, error: 'Name and message are required.' };
  }

  if (name.length > 80) {
    return { ok: false, status: 400, error: 'Name must be 80 characters or fewer.' };
  }

  if (message.length > 1000) {
    return { ok: false, status: 400, error: 'Message must be 1000 characters or fewer.' };
  }

  if (rawEmail && !isValidEmail(rawEmail)) {
    return { ok: false, status: 400, error: 'Please provide a valid email address.' };
  }

  return {
    ok: true,
    data: {
      id: crypto.randomUUID(),
      name,
      email: rawEmail || null,
      message,
      createdAt: new Date(),
    },
  };
}

export async function createGuestbookEntry(entry: {
  id: string;
  name: string;
  email: string | null;
  message: string;
  createdAt: Date;
}): Promise<void> {
  await db.insert(GuestbookTable).values(entry);

  try {
    const resendApiKey = import.meta.env.RESEND_API_KEY;
    if (resendApiKey) {
      const { Resend } = await import('resend');
      const resend = new Resend(resendApiKey);
      await resend.emails.send({
        from: 'Guestbook <hello@manthanank.dev>',
        to: 'manthan.ank46@gmail.com',
        subject: `New Guestbook Entry from ${sanitizeEmailSubjectPart(entry.name)}`,
        text: `Name: ${entry.name}\nEmail: ${entry.email || 'N/A'}\nMessage: ${entry.message}`,
      });
    }
  } catch (emailErr) {
    console.warn('Failed to send notification email', emailErr);
  }
}
