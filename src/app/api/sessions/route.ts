import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';

export const runtime = 'nodejs';

const schema = z.object({
  mode: z.enum(['practice', 'exam', 'mistakes']),
  limit: z.number().int().positive().max(100).optional(),
});

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  }
  const { mode } = parsed.data;
  const defaultLimit =
    mode === 'exam' ? env.EXAM_QUESTION_COUNT : mode === 'practice' ? 20 : 20;
  const limit = parsed.data.limit ?? defaultLimit;

  let questionIds: string[] = [];

  if (mode === 'mistakes') {
    // Pull questions the user has gotten wrong (or marked weak/learning)
    const weakStats = await prisma.userQuestionStat.findMany({
      where: {
        userId: user.id,
        status: { in: ['weak', 'learning'] },
      },
      take: limit,
      orderBy: { lastAnsweredAt: 'asc' },
    });
    questionIds = weakStats.map((s) => s.questionId);

    if (questionIds.length === 0) {
      // Fallback: any wrong attempts
      const wrongAttempts = await prisma.attempt.findMany({
        where: { userId: user.id, isCorrect: false },
        take: limit * 2,
        orderBy: { answeredAt: 'desc' },
        select: { questionId: true },
      });
      questionIds = Array.from(new Set(wrongAttempts.map((a) => a.questionId))).slice(0, limit);
    }

    if (questionIds.length === 0) {
      return NextResponse.json(
        { error: 'Нет ошибок для повторения. Пройди тренировку.' },
        { status: 400 },
      );
    }
  } else {
    const all = await prisma.question.findMany({ select: { id: true } });
    if (all.length === 0) {
      return NextResponse.json({ error: 'База вопросов пуста. Запусти seed.' }, { status: 500 });
    }
    questionIds = shuffle(all.map((q) => q.id)).slice(0, limit);
  }

  const session = await prisma.quizSession.create({
    data: {
      userId: user.id,
      mode,
      questionIds,
      total: questionIds.length,
    },
  });

  return NextResponse.json({ id: session.id, total: session.total, mode: session.mode });
}
