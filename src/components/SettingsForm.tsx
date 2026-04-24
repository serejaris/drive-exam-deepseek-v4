'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

type Initial = {
  languageMode: 'es_ru' | 'es_only' | 'ru_only';
  timezone: string;
  reminderEnabled: boolean;
  reminderTime: string;
};

export function SettingsForm({ initial }: { initial: Initial }) {
  const router = useRouter();
  const [state, setState] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/me/settings', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(state),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setSavedAt(Date.now());
      router.refresh();
    } catch (err) {
      console.error(err);
      alert('Не удалось сохранить.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <label className="flex items-center justify-between rounded-xl bg-tg-secondary p-4">
        <span className="font-medium">Ежедневное напоминание</span>
        <input
          type="checkbox"
          checked={state.reminderEnabled}
          onChange={(e) => setState({ ...state, reminderEnabled: e.target.checked })}
        />
      </label>

      <label className="block rounded-xl bg-tg-secondary p-4">
        <span className="mb-2 block text-sm text-tg-hint">Время напоминания (локальное)</span>
        <input
          type="time"
          value={state.reminderTime}
          onChange={(e) => setState({ ...state, reminderTime: e.target.value })}
          className="w-full rounded-md bg-tg-bg p-2"
        />
      </label>

      <label className="block rounded-xl bg-tg-secondary p-4">
        <span className="mb-2 block text-sm text-tg-hint">Часовой пояс</span>
        <input
          type="text"
          value={state.timezone}
          onChange={(e) => setState({ ...state, timezone: e.target.value })}
          className="w-full rounded-md bg-tg-bg p-2"
          placeholder="America/Argentina/Buenos_Aires"
        />
      </label>

      <label className="block rounded-xl bg-tg-secondary p-4">
        <span className="mb-2 block text-sm text-tg-hint">Режим отображения</span>
        <select
          value={state.languageMode}
          onChange={(e) =>
            setState({ ...state, languageMode: e.target.value as Initial['languageMode'] })
          }
          className="w-full rounded-md bg-tg-bg p-2"
        >
          <option value="es_ru">ES + RU (рекомендуется)</option>
          <option value="es_only">Только испанский</option>
          <option value="ru_only">Только русский</option>
        </select>
      </label>

      <button
        type="button"
        disabled={saving}
        onClick={save}
        className="w-full rounded-xl bg-tg-button px-4 py-4 font-semibold text-tg-buttonText disabled:opacity-50"
      >
        {saving ? 'Сохраняем…' : savedAt ? 'Сохранено' : 'Сохранить'}
      </button>
    </div>
  );
}
