import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

const schema = z.object({
  languageMode: z.enum(['es_ru', 'es_only', 'ru_only']).optional(),
  timezone: z.string().min(2).max(64).optional(),
  reminderEnabled: z.boolean().optional(),
  reminderTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .optional(),
});

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input', details: parsed.error.format() }, { status: 400 });
  }
  const { languageMode, timezone, reminderEnabled, reminderTime } = parsed.data;

  await prisma.user.update({
    where: { id: user.id },
    data: {
      ...(languageMode ? { languageMode } : {}),
      ...(timezone ? { timezone } : {}),
    },
  });

  if (reminderEnabled !== undefined || reminderTime || timezone) {
    await prisma.reminderSettings.upsert({
      where: { userId: user.id },
      update: {
        ...(reminderEnabled !== undefined ? { enabled: reminderEnabled } : {}),
        ...(reminderTime ? { timeLocal: reminderTime } : {}),
        ...(timezone ? { timezone } : {}),
      },
      create: {
        userId: user.id,
        enabled: reminderEnabled ?? true,
        timeLocal: reminderTime ?? '09:00',
        timezone: timezone ?? 'America/Argentina/Buenos_Aires',
      },
    });
  }

  return NextResponse.json({ ok: true });
}
