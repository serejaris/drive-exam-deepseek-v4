import crypto from 'node:crypto';

const COOKIE_NAME = 'ds4_session';

type Payload = { uid: string; exp: number };

function b64url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=+$/, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function b64urlDecode(input: string): Buffer {
  const pad = 4 - (input.length % 4 || 4);
  const s = input.replace(/-/g, '+').replace(/_/g, '/') + (pad < 4 ? '='.repeat(pad) : '');
  return Buffer.from(s, 'base64');
}

function hmac(secret: string, data: string): string {
  return b64url(crypto.createHmac('sha256', secret).update(data).digest());
}

export function signSession(userId: string, secret: string, ttlSeconds = 60 * 60 * 24 * 30): string {
  const payload: Payload = { uid: userId, exp: Math.floor(Date.now() / 1000) + ttlSeconds };
  const body = b64url(JSON.stringify(payload));
  const sig = hmac(secret, body);
  return `${body}.${sig}`;
}

export function verifySession(token: string | undefined, secret: string): string | null {
  if (!token) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig) return null;
  const expected = hmac(secret, body);
  if (expected !== sig) return null;
  try {
    const payload = JSON.parse(b64urlDecode(body).toString()) as Payload;
    if (!payload.uid || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload.uid;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = COOKIE_NAME;
