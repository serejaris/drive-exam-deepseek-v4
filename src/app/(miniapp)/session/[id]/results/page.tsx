import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/auth';
import { env } from '@/lib/env';

export const dynamic = 'force-dynamic';

export default async function ResultsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) redirect('/home');

  const session = await prisma.quizSession.findUnique({
    where: { id },
    include: {
      attempts: {
        include: {
          question: { include: { options: { orderBy: { sortOrder: 'asc' } } } },
        },
      },
    },
  });
  if (!session || session.userId !== user.id) notFound();

  const total = session.total;
  const correct = session.attempts.filter((a) => a.isCorrect).length;
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  const passed = percent / 100 >= env.PASS_THRESHOLD;
  const mistakes = session.attempts.filter((a) => !a.isCorrect);

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">Результат</h1>
        <p className="text-tg-hint">
          {session.mode === 'exam' ? 'Экзамен' : session.mode === 'mistakes' ? 'Ошибки' : 'Тренировка'}
        </p>
      </header>

      <div className="rounded-2xl bg-tg-secondary p-5">
        <div className="text-4xl font-bold">
          {correct} / {total}
        </div>
        <div className="text-lg">
          {percent}% ·{' '}
          <span className={passed ? 'text-green-600' : 'text-red-600'}>
            {passed ? 'Сдано' : 'Не сдано'}
          </span>
        </div>
        <div className="mt-1 text-sm text-tg-hint">Порог: {Math.round(env.PASS_THRESHOLD * 100)}%</div>
      </div>

      {mistakes.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Ошибки ({mistakes.length})</h2>
          <ul className="space-y-3">
            {mistakes.map((a) => {
              const correctIds = a.question.correctOptionIds as string[];
              return (
                <li key={a.id} className="rounded-xl border border-tg-hint/30 p-3">
                  <div className="font-medium">{a.question.questionEs}</div>
                  <div className="text-sm text-tg-hint">{a.question.questionRu}</div>
                  <div className="mt-2 text-sm">
                    Правильно:{' '}
                    <b>
                      {a.question.options
                        .filter((o) => correctIds.includes(o.optionId))
                        .map((o) => o.textEs)
                        .join(', ')}
                    </b>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ) : (
        <p className="text-green-600">Без ошибок. Отлично.</p>
      )}

      <nav className="grid grid-cols-1 gap-2 pt-2">
        {mistakes.length > 0 ? (
          <Link
            href="/session/new?mode=mistakes"
            className="rounded-xl bg-tg-button px-4 py-3 text-center text-tg-buttonText"
          >
            Повторить ошибки
          </Link>
        ) : null}
        <Link
          href="/session/new?mode=exam"
          className="rounded-xl border border-tg-button px-4 py-3 text-center text-tg-button"
        >
          Новый экзамен
        </Link>
        <Link href="/home" className="rounded-xl border border-tg-hint px-4 py-3 text-center">
          На главную
        </Link>
      </nav>
    </main>
  );
}
