import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';
import { validateInitData } from '@/lib/telegram-auth';
import { SESSION_COOKIE, signSession } from '@/lib/session-cookie';

export const runtime = 'nodejs';

export async function POST(req: Request) {
  let body: { initData?: string } = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }
  const initData = body.initData;
  if (!initData) return NextResponse.json({ error: 'Missing initData' }, { status: 400 });

  const parsed = validateInitData(initData, env.TELEGRAM_BOT_TOKEN);
  if (!parsed) return NextResponse.json({ error: 'Invalid initData' }, { status: 401 });

  const { user } = parsed;
  const dbUser = await prisma.user.upsert({
    where: { telegramUserId: BigInt(user.id) },
    update: {
      username: user.username,
      firstName: user.first_name,
      lastSeenAt: new Date(),
    },
    create: {
      telegramUserId: BigInt(user.id),
      chatId: BigInt(user.id), // chat_id gets updated via /start; fallback to user id
      username: user.username,
      firstName: user.first_name,
      reminder: { create: {} },
    },
  });

  const token = signSession(dbUser.id, env.BOT_WEBHOOK_SECRET);
  const c = await cookies();
  c.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'none',
    secure: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });

  return NextResponse.json({ ok: true, userId: dbUser.id });
}
