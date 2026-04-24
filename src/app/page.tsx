import Link from 'next/link';

export default function RootPage() {
  return (
    <main className="mx-auto max-w-xl p-6">
      <h1 className="mb-2 text-2xl font-semibold">CABA Drive Exam</h1>
      <p className="mb-6 text-tg-hint">
        Telegram Mini App. Открывай через бота{' '}
        <a
          className="underline"
          href="https://t.me/deepseek_v4_ris_bot"
          target="_blank"
          rel="noreferrer"
        >
          @deepseek_v4_ris_bot
        </a>
        .
      </p>
      <Link
        href="/home"
        className="inline-flex rounded-xl bg-tg-button px-4 py-3 text-white"
      >
        Открыть Mini App (preview)
      </Link>
    </main>
  );
}
