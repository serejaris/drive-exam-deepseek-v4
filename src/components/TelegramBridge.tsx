'use client';

import { useEffect } from 'react';

type TgWebApp = {
  ready: () => void;
  expand: () => void;
  initData?: string;
  initDataUnsafe?: unknown;
  themeParams?: Record<string, string>;
  colorScheme?: 'light' | 'dark';
  onEvent?: (event: string, cb: () => void) => void;
};

declare global {
  interface Window {
    Telegram?: { WebApp?: TgWebApp };
  }
}

function applyTheme(tp: Record<string, string> | undefined, scheme: 'light' | 'dark' | undefined) {
  if (!tp) return;
  const root = document.documentElement.style;
  if (tp.bg_color) root.setProperty('--tg-bg', tp.bg_color);
  if (tp.text_color) root.setProperty('--tg-text', tp.text_color);
  if (tp.hint_color) root.setProperty('--tg-hint', tp.hint_color);
  if (tp.link_color) root.setProperty('--tg-link', tp.link_color);
  if (tp.button_color) root.setProperty('--tg-button', tp.button_color);
  if (tp.button_text_color) root.setProperty('--tg-button-text', tp.button_text_color);
  if (tp.secondary_bg_color) root.setProperty('--tg-secondary-bg', tp.secondary_bg_color);
  if (scheme) document.documentElement.dataset.theme = scheme;
}

/**
 * Initializes Telegram WebApp SDK, exchanges initData for our session cookie,
 * applies themeParams, and expands viewport.
 */
export function TelegramBridge() {
  useEffect(() => {
    let cancelled = false;
    let tries = 0;

    async function init() {
      const tg = window.Telegram?.WebApp;
      if (!tg) {
        if (tries++ < 20 && !cancelled) setTimeout(init, 150);
        return;
      }
      tg.ready?.();
      tg.expand?.();
      applyTheme(tg.themeParams, tg.colorScheme);

      const initData = tg.initData;
      if (!initData) return; // Running outside Telegram — preview mode.

      try {
        await fetch('/api/auth/telegram', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ initData }),
        });
      } catch (err) {
        console.error('auth/telegram failed', err);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
