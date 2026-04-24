import Link from 'next/link';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const user = await getCurrentUser();

  const totalQuestions = await prisma.question.count();
  let todayCount = 0;
  let weakCount = 0;
  if (user) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    todayCount = await prisma.attempt.count({
      where: { userId: user.id, answeredAt: { gte: startOfDay } },
    });
    weakCount = await prisma.userQuestionStat.count({
      where: { userId: user.id, status: { in: ['weak', 'learning'] } },
    });
  }

  return (
    <main className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold">
          {user ? `Привет, ${user.firstName ?? 'водитель'}` : 'CABA Drive Exam'}
        </h1>
        <p className="text-sm text-tg-hint">
          Категория B · ES + RU · Всего вопросов: {totalQuestions}
        </p>
      </header>

      {user ? (
        <div className="rounded-xl bg-tg-secondary p-4 text-sm">
          Сегодня отвечено: <b>{todayCount}</b> · В работе над ошибками: <b>{weakCount}</b>
        </div>
      ) : (
        <div className="rounded-xl bg-tg-secondary p-4 text-sm">
          Открой приложение через Telegram-бот, чтобы прогресс сохранился.
        </div>
      )}

      <nav className="grid grid-cols-1 gap-3">
        <Link
          className="rounded-xl bg-tg-button px-4 py-4 text-center font-semibold text-tg-buttonText"
          href="/session/new?mode=practice"
        >
          Тренировка
        </Link>
        <Link
          className="rounded-xl bg-tg-button px-4 py-4 text-center font-semibold text-tg-buttonText"
          href="/session/new?mode=exam"
        >
          Экзамен (40 вопросов)
        </Link>
        <Link
          className="rounded-xl border border-tg-button px-4 py-4 text-center font-semibold text-tg-button"
          href="/session/new?mode=mistakes"
        >
          Ошибки
        </Link>
        <Link
          className="rounded-xl border border-tg-hint px-4 py-4 text-center text-tg-text"
          href="/settings"
        >
          Настройки
        </Link>
      </nav>
    </main>
  );
}
