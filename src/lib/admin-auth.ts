import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { AstroCookies } from 'astro';

export const ADMIN_COOKIE_NAME = 'admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 12; // 12 hours

function getAdminPassword(): string | null {
  const pwd = import.meta.env.ADMIN_PASSWORD;
  if (typeof pwd !== 'string' || pwd.trim().length === 0) {
    return null;
  }
  return pwd;
}

function getSigningKey(adminPassword: string): Buffer {
  const explicitSecret = import.meta.env.ADMIN_SESSION_SECRET;
  const material =
    typeof explicitSecret === 'string' && explicitSecret.length > 0
      ? explicitSecret
      : `manthanank-admin-session:${adminPassword}`;
  return createHash('sha256').update(material).digest();
}

function sha256(value: string): Buffer {
  return createHash('sha256').update(value).digest();
}

/** Return true only when ADMIN_PASSWORD is explicitly configured in env. */
export function isAdminConfigured(): boolean {
  return getAdminPassword() !== null;
}

/** Constant-time password comparison (fails closed when unconfigured). */
export function verifyAdminPassword(candidate: string | undefined | null): boolean {
  const adminPassword = getAdminPassword();
  if (!adminPassword || typeof candidate !== 'string' || candidate.length === 0) {
    return false;
  }
  return timingSafeEqual(sha256(candidate), sha256(adminPassword));
}

function signPayload(payload: string, key: Buffer): string {
  return createHmac('sha256', key).update(payload).digest('base64url');
}

/** Create an opaque HMAC-signed session token so the password is never stored in cookies. */
export function createAdminSessionToken(): string | null {
  const adminPassword = getAdminPassword();
  if (!adminPassword) return null;

  const key = getSigningKey(adminPassword);
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const nonce = randomBytes(16).toString('base64url');
  const payload = `${exp}.${nonce}`;
  const sig = signPayload(payload, key);
  return `${payload}.${sig}`;
}

/** Validate the HMAC signature and expiration of the admin_session cookie. */
export function verifyAdminSessionCookie(cookies: AstroCookies): boolean {
  const adminPassword = getAdminPassword();
  if (!adminPassword) return false;

  const token = cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return false;

  const parts = token.split('.');
  if (parts.length !== 3) return false;

  const [expStr, nonce, providedSig] = parts;
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000) || !nonce || !providedSig) {
    return false;
  }

  const key = getSigningKey(adminPassword);
  const expectedSig = signPayload(`${expStr}.${nonce}`, key);
  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Set the hardened admin session cookie. */
export function setAdminSessionCookie(cookies: AstroCookies, requestUrl: URL): boolean {
  const token = createAdminSessionToken();
  if (!token) return false;

  cookies.set(ADMIN_COOKIE_NAME, token, {
    path: '/',
    httpOnly: true,
    sameSite: 'strict',
    secure: requestUrl.protocol === 'https:' || import.meta.env.PROD,
    maxAge: SESSION_TTL_SECONDS,
  });
  return true;
}

/** Derive a per-session CSRF token bound to the signed admin session token. */
export function getAdminCsrfToken(cookies: AstroCookies): string | null {
  const adminPassword = getAdminPassword();
  const sessionToken = cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!adminPassword || !sessionToken || !verifyAdminSessionCookie(cookies)) {
    return null;
  }
  const key = getSigningKey(adminPassword);
  return createHmac('sha256', key).update(`csrf:${sessionToken}`).digest('base64url');
}

/** Verify CSRF token against the current admin session cookie. */
export function verifyAdminCsrfToken(cookies: AstroCookies, candidate: string | undefined | null): boolean {
  if (typeof candidate !== 'string' || candidate.length === 0) return false;
  const expected = getAdminCsrfToken(cookies);
  if (!expected) return false;
  const a = Buffer.from(candidate);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Verify Origin/Referer headers match the current site origin for state-changing requests. */
export function isSameOriginRequest(request: Request, url: URL): boolean {
  const origin = request.headers.get('origin');
  if (origin) {
    return origin === url.origin;
  }
  const referer = request.headers.get('referer');
  if (referer) {
    try {
      return new URL(referer).origin === url.origin;
    } catch {
      return false;
    }
  }
  return false;
}
