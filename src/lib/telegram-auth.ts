import crypto from 'node:crypto';

/**
 * Validate Telegram WebApp initData per official spec:
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 *
 * Returns parsed fields on success, null on invalid signature or missing fields.
 */
export type TelegramUser = {
  id: number;
  first_name?: string;
  last_name?: string;
  username?: string;
  language_code?: string;
};

export type InitData = {
  user: TelegramUser;
  auth_date: number;
  query_id?: string;
  raw: Record<string, string>;
};

export function validateInitData(
  initData: string,
  botToken: string,
  maxAgeSeconds = 60 * 60 * 24,
): InitData | null {
  if (!initData || !botToken) return null;

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash) return null;
  params.delete('hash');

  const pairs: string[] = [];
  const raw: Record<string, string> = {};
  for (const [k, v] of params.entries()) {
    pairs.push(`${k}=${v}`);
    raw[k] = v;
  }
  pairs.sort();
  const dataCheckString = pairs.join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expectedHash = crypto
    .createHmac('sha256', secretKey)
    .update(dataCheckString)
    .digest('hex');

  if (expectedHash !== hash) return null;

  const authDate = Number(raw.auth_date ?? '0');
  if (!authDate) return null;
  if (maxAgeSeconds > 0 && Date.now() / 1000 - authDate > maxAgeSeconds) return null;

  let user: TelegramUser | null = null;
  if (raw.user) {
    try {
      user = JSON.parse(raw.user) as TelegramUser;
    } catch {
      return null;
    }
  }
  if (!user || typeof user.id !== 'number') return null;

  return { user, auth_date: authDate, query_id: raw.query_id, raw };
}
