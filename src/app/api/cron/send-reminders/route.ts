import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { prisma } from '@/lib/prisma';
import { sendReminder } from '@/lib/bot';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * Triggered by Railway Cron. Expects header `x-cron-secret: <CRON_SECRET>`.
 *
 * For each user whose reminder is enabled and whose local reminder time is within
 * the last 15 minutes of `now` (in their timezone), send a Telegram message and
 * update `last_sent_at`.
 *
 * This is a best-effort MVP implementation — simple and idempotent per ~15-min cron.
 */
export async function POST(req: Request) {
  const provided = req.headers.get('x-cron-secret') ?? new URL(req.url).searchParams.get('secret');
  if (provided !== env.CRON_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const now = new Date();

  const settings = await prisma.reminderSettings.findMany({
    where: { enabled: true },
    include: { user: true },
  });

  let sent = 0;
  let skipped = 0;

  for (const s of settings) {
    try {
      const tz = s.timezone || 'America/Argentina/Buenos_Aires';
      const localHM = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: tz,
      }).format(now); // "HH:MM"
      const [lh, lm] = localHM.split(':').map(Number);
      const [th, tm] = s.timeLocal.split(':').map(Number);
      const diff = Math.abs(lh * 60 + lm - (th * 60 + tm));
      if (diff > 15) {
        skipped++;
        continue;
      }

      // Debounce: don't resend within 20 hours
      if (s.lastSentAt && now.getTime() - s.lastSentAt.getTime() < 20 * 3600_000) {
        skipped++;
        continue;
      }

      const ok = await sendReminder(s.user.chatId);
      if (ok) {
        await prisma.reminderSettings.update({
          where: { userId: s.userId },
          data: { lastSentAt: now },
        });
        sent++;
      }
    } catch (err) {
      console.error('reminder failed for user', s.userId, err);
    }
  }

  return NextResponse.json({ ok: true, sent, skipped, total: settings.length });
}

export async function GET(req: Request) {
  // Allow GET for Railway Cron which may use GET by default
  return POST(req);
}
