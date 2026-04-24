'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Option = { id: string; textEs: string; textRu: string };

type Props = {
  sessionId: string;
  mode: 'practice' | 'exam' | 'mistakes';
  question: {
    id: string;
    questionEs: string;
    questionRu: string;
    media: { type: string; url: string } | null;
    options: Option[];
    type: 'single_choice' | 'multiple_choice' | 'true_false';
    explanationRu: string | null;
  };
  total: number;
  index: number;
};

export function QuestionView({ sessionId, mode, question, total, index }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<
    | null
    | { isCorrect: boolean; correctOptionIds: string[]; explanationRu?: string | null }
  >(null);

  const isMulti = question.type === 'multiple_choice';

  const toggle = (id: string) => {
    if (feedback) return;
    setSelected((prev) => {
      if (isMulti) {
        return prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      }
      return [id];
    });
  };

  const submit = async () => {
    if (selected.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/sessions/${sessionId}/answer`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          question_id: question.id,
          selected_option_ids: selected,
        }),
      });
      const data = (await res.json()) as {
        isCorrect: boolean;
        correctOptionIds: string[];
        explanationRu?: string | null;
        done?: boolean;
        nextIndex?: number;
      };

      if (mode === 'practice' || mode === 'mistakes') {
        setFeedback({
          isCorrect: data.isCorrect,
          correctOptionIds: data.correctOptionIds,
          explanationRu: data.explanationRu,
        });
      } else {
        // exam: no feedback, go to next
        if (data.done) {
          router.push(`/session/${sessionId}/results`);
        } else {
          router.refresh();
        }
      }
    } catch (err) {
      console.error(err);
      alert('Не удалось отправить ответ.');
    } finally {
      setSubmitting(false);
    }
  };

  const next = async () => {
    setFeedback(null);
    setSelected([]);
    // Check if this was the last question
    if (index + 1 >= total) {
      await fetch(`/api/sessions/${sessionId}/complete`, { method: 'POST' });
      router.push(`/session/${sessionId}/results`);
    } else {
      router.refresh();
    }
  };

  return (
    <div className="space-y-4">
      {question.media?.url ? (
        <div className="overflow-hidden rounded-xl bg-tg-secondary">
          {/* Using native img — remote images from seed may not be covered by next.config domains and we want zero config surprises */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={question.media.url}
            alt="Señal de tránsito"
            className="h-auto w-full object-cover"
            loading="eager"
          />
        </div>
      ) : null}

      <div className="space-y-1">
        <p className="text-lg font-semibold leading-snug">{question.questionEs}</p>
        <p className="text-sm text-tg-hint">{question.questionRu}</p>
      </div>

      <ul className="space-y-2">
        {question.options.map((opt) => {
          const isSelected = selected.includes(opt.id);
          const isCorrect = feedback?.correctOptionIds.includes(opt.id);
          const wasPicked = feedback && isSelected;
          const cls = [
            'w-full rounded-xl border px-4 py-3 text-left transition',
            feedback
              ? isCorrect
                ? 'border-green-500 bg-green-500/10'
                : wasPicked
                  ? 'border-red-500 bg-red-500/10'
                  : 'border-tg-hint/30'
              : isSelected
                ? 'border-tg-button bg-tg-button/10'
                : 'border-tg-hint/30',
          ].join(' ');
          return (
            <li key={opt.id}>
              <button type="button" className={cls} onClick={() => toggle(opt.id)}>
                <div className="font-medium">{opt.textEs}</div>
                <div className="mt-0.5 text-sm text-tg-hint">{opt.textRu}</div>
              </button>
            </li>
          );
        })}
      </ul>

      {feedback ? (
        <div
          className={`rounded-xl p-3 text-sm ${
            feedback.isCorrect ? 'bg-green-500/10 text-green-700' : 'bg-red-500/10 text-red-700'
          }`}
        >
          <div className="font-semibold">
            {feedback.isCorrect ? 'Правильно.' : 'Неправильно.'}
          </div>
          {feedback.explanationRu ? <p className="mt-1">{feedback.explanationRu}</p> : null}
        </div>
      ) : null}

      <div className="sticky bottom-2 pt-2">
        {feedback ? (
          <button
            type="button"
            onClick={next}
            className="w-full rounded-xl bg-tg-button px-4 py-4 font-semibold text-tg-buttonText"
          >
            {index + 1 >= total ? 'Показать результат' : 'Следующий вопрос'}
          </button>
        ) : (
          <button
            type="button"
            disabled={selected.length === 0 || submitting}
            onClick={submit}
            className="w-full rounded-xl bg-tg-button px-4 py-4 font-semibold text-tg-buttonText disabled:opacity-50"
          >
            {submitting ? 'Отправляем…' : 'Ответить'}
          </button>
        )}
      </div>
    </div>
  );
}
