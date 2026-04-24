import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

const schema = z.object({
  question_id: z.string().min(1),
  selected_option_ids: z.array(z.string()).min(1),
});

function sameSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  const s = new Set(a);
  for (const x of b) if (!s.has(x)) return false;
  return true;
}

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id: sessionId } = await params;
  const body = await req.json().catch(() => ({}));
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
  const { question_id, selected_option_ids } = parsed.data;

  const session = await prisma.quizSession.findUnique({ where: { id: sessionId } });
  if (!session || session.userId !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  if (session.status !== 'active') {
    return NextResponse.json({ error: 'Session is not active' }, { status: 409 });
  }

  const qids = session.questionIds as string[];
  const expectedQid = qids[session.currentIndex];
  if (expectedQid !== question_id) {
    return NextResponse.json({ error: 'Wrong question order' }, { status: 409 });
  }

  const question = await prisma.question.findUnique({ where: { id: question_id } });
  if (!question) return NextResponse.json({ error: 'Question missing' }, { status: 404 });

  const correctOptionIds = question.correctOptionIds as string[];
  const isCorrect = sameSet(selected_option_ids, correctOptionIds);

  // Persist attempt
  await prisma.attempt.create({
    data: {
      userId: user.id,
      sessionId,
      questionId: question_id,
      selectedOptionIds: selected_option_ids,
      isCorrect,
    },
  });

  // Update user_question_stats
  const existingStat = await prisma.userQuestionStat.findUnique({
    where: { userId_questionId: { userId: user.id, questionId: question_id } },
  });
  const nextStreak = isCorrect ? (existingStat?.correctStreak ?? 0) + 1 : 0;
  const status: 'new' | 'learning' | 'mastered' | 'weak' = isCorrect
    ? nextStreak >= 2
      ? 'mastered'
      : 'learning'
    : 'weak';
  await prisma.userQuestionStat.upsert({
    where: { userId_questionId: { userId: user.id, questionId: question_id } },
    update: {
      attemptsCount: { increment: 1 },
      correctCount: { increment: isCorrect ? 1 : 0 },
      wrongCount: { increment: isCorrect ? 0 : 1 },
      correctStreak: nextStreak,
      lastAnsweredAt: new Date(),
      status,
    },
    create: {
      userId: user.id,
      questionId: question_id,
      attemptsCount: 1,
      correctCount: isCorrect ? 1 : 0,
      wrongCount: isCorrect ? 0 : 1,
      correctStreak: nextStreak,
      lastAnsweredAt: new Date(),
      status,
    },
  });

  // Advance session
  const nextIndex = session.currentIndex + 1;
  const done = nextIndex >= session.total;
  await prisma.quizSession.update({
    where: { id: sessionId },
    data: {
      currentIndex: nextIndex,
      score: { increment: isCorrect ? 1 : 0 },
      status: done ? 'completed' : 'active',
      completedAt: done ? new Date() : null,
    },
  });

  return NextResponse.json({
    isCorrect,
    correctOptionIds,
    explanationRu: question.explanationRu,
    done,
    nextIndex,
  });
}
