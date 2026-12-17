export const NO_STORE_HEADERS = {
  'Content-Type': 'application/json',
  'Cache-Control': 'no-store',
} as const;

export function jsonResponse(
  body: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...NO_STORE_HEADERS,
      ...extraHeaders,
    },
  });
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function isValidEmail(email: string): boolean {
  return email.length > 0 && email.length <= 254 && EMAIL_RE.test(email);
}

/** Strip CR/LF characters before placing user-provided values in email subjects. */
export function sanitizeEmailSubjectPart(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

/** Attach Netlify CDN stale-while-revalidate headers on dynamic public SSR pages. */
export function setPublicCdnCache(
  response: { headers: Headers },
  sMaxAgeSeconds: number,
  swrSeconds: number
): void {
  response.headers.set(
    'Netlify-CDN-Cache-Control',
    `public, durable, s-maxage=${sMaxAgeSeconds}, stale-while-revalidate=${swrSeconds}`
  );
  response.headers.set('Cache-Control', 'public, max-age=0, must-revalidate');
}
