'use client';

import { Suspense, useEffect, useRef } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

export const dynamic = 'force-dynamic';

function NewSessionInner() {
  const router = useRouter();
  const params = useSearchParams();
  const mode = params.get('mode') ?? 'practice';
  const startedRef = useRef(false);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    (async () => {
      try {
        const res = await fetch('/api/sessions', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ mode }),
        });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          alert(body.error ?? 'Не удалось создать сессию. Открой приложение через бота.');
          router.replace('/home');
          return;
        }
        const data = (await res.json()) as { id: string };
        router.replace(`/session/${data.id}`);
      } catch (err) {
        console.error(err);
        router.replace('/home');
      }
    })();
  }, [mode, router]);

  return (
    <main className="flex min-h-[50vh] items-center justify-center">
      <p className="text-tg-hint">Готовим вопросы…</p>
    </main>
  );
}

export default function NewSessionPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-[50vh] items-center justify-center">
          <p className="text-tg-hint">Готовим вопросы…</p>
        </main>
      }
    >
      <NewSessionInner />
    </Suspense>
  );
}
