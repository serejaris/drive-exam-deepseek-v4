import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { QuestionView } from '@/components/QuestionView';

export const dynamic = 'force-dynamic';

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/home');

  const session = await prisma.quizSession.findUnique({
    where: { id },
    include: { attempts: true },
  });
  if (!session || session.userId !== user.id) notFound();
  if (session.status === 'completed') redirect(`/session/${id}/results`);

  const qids = session.questionIds as string[];
  const currentQid = qids[session.currentIndex];
  if (!currentQid) redirect(`/session/${id}/results`);

  const question = await prisma.question.findUnique({
    where: { id: currentQid },
    include: { options: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!question) notFound();

  return (
    <main className="space-y-4">
      <div className="flex items-center justify-between text-sm text-tg-hint">
        <span>
          {session.currentIndex + 1} / {session.total}
        </span>
        <span className="uppercase">
          {session.mode === 'exam' ? 'Экзамен' : session.mode === 'mistakes' ? 'Ошибки' : 'Тренировка'}
        </span>
      </div>

      <QuestionView
        sessionId={session.id}
        mode={session.mode}
        question={{
          id: question.id,
          questionEs: question.questionEs,
          questionRu: question.questionRu,
          media: question.media as { type: string; url: string } | null,
          options: question.options.map((o) => ({
            id: o.optionId,
            textEs: o.textEs,
            textRu: o.textRu,
          })),
          type: question.type,
          explanationRu: question.explanationRu,
        }}
        total={session.total}
        index={session.currentIndex}
      />
    </main>
  );
}
