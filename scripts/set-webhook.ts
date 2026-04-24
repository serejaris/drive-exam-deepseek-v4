/**
 * Manual helper: register the bot webhook with Telegram.
 *
 * Usage:
 *   TELEGRAM_BOT_TOKEN=... WEBAPP_URL=https://... BOT_WEBHOOK_SECRET=... \
 *     npx tsx scripts/set-webhook.ts
 */

async function main() {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const base = process.env.WEBAPP_URL;
  const secret = process.env.BOT_WEBHOOK_SECRET;
  if (!token || !base || !secret) {
    throw new Error('Set TELEGRAM_BOT_TOKEN, WEBAPP_URL, BOT_WEBHOOK_SECRET');
  }
  const url = `${base.replace(/\/$/, '')}/api/telegram/webhook/${encodeURIComponent(secret)}`;
  const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      url,
      allowed_updates: ['message', 'callback_query'],
      drop_pending_updates: false,
    }),
  });
  const data = await res.json();
  console.log(JSON.stringify(data, null, 2));
  if (!data.ok) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
