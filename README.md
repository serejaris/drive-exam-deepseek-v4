<!-- hq-readme-ru: 2026-05-09 -->
# drive-exam-deepseek-v4

Коротко: Прототип по подготовке к экзамену на вождение CABA.

## Что здесь

- Назначение: Прототип по подготовке к экзамену на вождение CABA.
- Основной стек: TypeScript.
- Видимость: публичный репозиторий.
- Статус: активный репозиторий; актуальность проверять по issues и последним коммитам.

## Где смотреть работу

- Задачи и текущие решения: GitHub Issues этого репозитория.
- Код и материалы: файлы в корне и профильные папки проекта.
- Связь с HQ: если проект влияет на продукт, контент или воронку, сверяйте канон в `0_hq` и репозитории-владельце.

## Для агентов

- Сначала прочитайте этот README и открытые issues.
- Не переносите сюда канон соседних проектов без ссылки на источник.
- Перед правками проверьте существующие scripts, package.json/pyproject и локальные инструкции.

---

## Исходный README

# drive-exam-deepseek-v4

CABA driving-exam Telegram Mini App.
**Model under test:** DeepSeek V4 (DeepSeek).
**Bot:** [@deepseek_v4_ris_bot](https://t.me/deepseek_v4_ris_bot).

Part of live stream `chinese-models` (2026-04-24) — see
[live.sereja.tech/chinese-models](https://live.sereja.tech/chinese-models/).

Six clones of the same PRD built in parallel by six different models.
This repo holds the DeepSeek V4 implementation.

## PRD

[`docs/PRD.md`](./docs/PRD.md) — canonical product spec (mirror of
[serejaris/tg-drive-exam](https://github.com/serejaris/tg-drive-exam/blob/main/docs/PRD.md)).

## Stack

- **Framework:** Next.js 15 (App Router) + TypeScript + React 19
- **UI:** Tailwind CSS + Telegram `WebApp.themeParams`
- **Bot:** grammY via webhook at `/api/telegram/webhook/:secret`
- **DB:** Prisma + PostgreSQL (Railway Postgres)
- **Cron:** Railway Cron hitting `/api/cron/send-reminders`
- **Hosting:** Railway

## Local dev

```bash
cp .env.example .env     # fill TELEGRAM_BOT_TOKEN, DATABASE_URL, secrets
npm install
npx prisma migrate dev --name init
npm run db:seed
npm run dev              # http://localhost:3000
```

To test the bot locally, expose `http://localhost:3000` via tunnel (`ngrok http 3000`),
then run:

```bash
WEBAPP_URL=https://<tunnel>.ngrok.app \
TELEGRAM_BOT_TOKEN=... \
BOT_WEBHOOK_SECRET=... \
  npx tsx scripts/set-webhook.ts
```

## Deploy to Railway

1. **Create a Railway project** at [railway.app](https://railway.app/).
2. **Add a Postgres service** to the project (`+ New → Database → PostgreSQL`). Railway auto-injects
   `DATABASE_URL` into the web service (reference it via `${{ Postgres.DATABASE_URL }}` if needed).
3. **Deploy this repo**: `+ New → GitHub Repo → drive-exam-deepseek-v4`. Railway detects
   `railway.json` and runs `npm ci && npm run build`, then `npx prisma migrate deploy && npm run start`.
4. **Set environment variables** on the web service:
   - `TELEGRAM_BOT_TOKEN`
   - `TELEGRAM_BOT_USERNAME=deepseek_v4_ris_bot`
   - `WEBAPP_URL` — the public Railway URL (e.g. `https://drive-exam-deepseek-v4.up.railway.app`)
   - `BOT_WEBHOOK_SECRET` — random string, used in the webhook URL path
   - `CRON_SECRET` — random string for the cron endpoint
   - `APP_TIMEZONE=America/Argentina/Buenos_Aires`
   - `DATABASE_URL` — auto-injected by Postgres plugin
5. **Run the seed** after first deploy:
   ```bash
   railway run npm run db:seed
   ```
6. **Register the Telegram webhook** once `WEBAPP_URL` is live:
   ```bash
   railway run npm run bot:setwebhook
   ```
   Or call `https://api.telegram.org/bot<TOKEN>/setWebhook?url=<WEBAPP_URL>/api/telegram/webhook/<BOT_WEBHOOK_SECRET>` directly.
7. **Wire up the Mini App in BotFather**:
   - Send `/mybots` → pick `@deepseek_v4_ris_bot` → `Bot Settings` → `Menu Button` → set URL to `WEBAPP_URL`.
   - Optionally `/newapp` to register a full Mini App tile.
8. **Schedule the reminder cron** on the Railway service:
   - `Settings → Cron Schedule` on the service: e.g. `*/15 * * * *` (every 15 min).
   - Command: `curl -X POST -H "x-cron-secret: $CRON_SECRET" $WEBAPP_URL/api/cron/send-reminders`.
   - Alternative: a second Railway service running `curl` on the schedule.

## Layout

| Path | What |
|---|---|
| `src/app/(miniapp)/...` | Mini App screens — Home, Session, Results, Settings |
| `src/app/api/auth/telegram/route.ts` | initData HMAC-SHA256 validation → session cookie |
| `src/app/api/sessions/**` | Create session, answer, complete |
| `src/app/api/telegram/webhook/[secret]/route.ts` | grammY webhook — `/start /practice /exam /settings /status` |
| `src/app/api/cron/send-reminders/route.ts` | Per-user daily reminder, protected by `CRON_SECRET` |
| `src/lib/telegram-auth.ts` | HMAC-SHA256 initData verification per Telegram spec |
| `src/lib/bot.ts` | grammY Bot + inline keyboards with `web_app` button |
| `prisma/schema.prisma` | Data model per PRD §7 |
| `prisma/seed.ts` | 8 bilingual CABA sample questions |

## Manual QA

See PRD §13. Smoke path:

1. `/start` in the bot → get a message with `Открыть тренировку` button.
2. Tap the button → Mini App opens, backend validates `initData`, session cookie set.
3. Home shows `Тренировка / Экзамен / Ошибки / Настройки` plus today's counter.
4. Start practice → answer → feedback shown immediately, explanation in Russian.
5. Start exam (40) → no feedback until the final screen; results show score + mistakes + `Повторить ошибки`.
6. Mistakes mode → only previously-wrong questions.
7. `/settings` → change reminder time → POST Railway Cron with `x-cron-secret` → Telegram message arrives at the scheduled time.

## Acceptance

See [issue #1](../../issues/1) for the MVP task + checklist.
