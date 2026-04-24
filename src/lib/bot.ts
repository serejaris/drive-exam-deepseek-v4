import { Bot, InlineKeyboard, webhookCallback } from 'grammy';
import { prisma } from './prisma';
import { env } from './env';

let _bot: Bot | null = null;

export function getBot(): Bot {
  if (_bot) return _bot;
  const bot = new Bot(env.TELEGRAM_BOT_TOKEN);

  bot.command('start', async (ctx) => {
    const tgUser = ctx.from;
    const chatId = ctx.chat?.id;
    if (!tgUser || chatId === undefined) return;

    await prisma.user.upsert({
      where: { telegramUserId: BigInt(tgUser.id) },
      update: {
        chatId: BigInt(chatId),
        username: tgUser.username,
        firstName: tgUser.first_name,
        lastSeenAt: new Date(),
      },
      create: {
        telegramUserId: BigInt(tgUser.id),
        chatId: BigInt(chatId),
        username: tgUser.username,
        firstName: tgUser.first_name,
        reminder: { create: {} },
      },
    });

    const kb = new InlineKeyboard();
    if (env.WEBAPP_URL) {
      kb.webApp('Открыть тренировку', env.WEBAPP_URL);
    }

    await ctx.reply(
      'Привет! Это помощник для подготовки к теоретическому экзамену на права в CABA (категория B).\n\n' +
        'Каждый вопрос будет показан на испанском с переводом на русский. Нажми кнопку ниже, чтобы открыть тренировку.',
      { reply_markup: kb },
    );
  });

  bot.command('practice', async (ctx) => {
    const kb = new InlineKeyboard();
    if (env.WEBAPP_URL) kb.webApp('Начать тренировку', `${env.WEBAPP_URL}?mode=practice`);
    await ctx.reply('Режим тренировки: открывай app и поехали.', { reply_markup: kb });
  });

  bot.command('exam', async (ctx) => {
    const kb = new InlineKeyboard();
    if (env.WEBAPP_URL) kb.webApp('Пройти экзамен', `${env.WEBAPP_URL}?mode=exam`);
    await ctx.reply('Симуляция экзамена: 40 вопросов, порог 85%.', { reply_markup: kb });
  });

  bot.command('settings', async (ctx) => {
    const kb = new InlineKeyboard();
    if (env.WEBAPP_URL) kb.webApp('Настройки', `${env.WEBAPP_URL}/settings`);
    await ctx.reply('Настройки напоминаний и языка:', { reply_markup: kb });
  });

  bot.command('status', async (ctx) => {
    const tgUser = ctx.from;
    if (!tgUser) return;
    const user = await prisma.user.findUnique({
      where: { telegramUserId: BigInt(tgUser.id) },
    });
    if (!user) {
      await ctx.reply('Сначала запусти /start.');
      return;
    }
    const attempts = await prisma.attempt.count({ where: { userId: user.id } });
    const correct = await prisma.attempt.count({
      where: { userId: user.id, isCorrect: true },
    });
    const accuracy = attempts ? Math.round((correct / attempts) * 100) : 0;
    await ctx.reply(
      `Прогресс:\n• Всего ответов: ${attempts}\n• Правильных: ${correct}\n• Accuracy: ${accuracy}%`,
    );
  });

  _bot = bot;
  return bot;
}

export function getWebhookHandler() {
  return webhookCallback(getBot(), 'std/http');
}

export async function sendReminder(chatId: bigint): Promise<boolean> {
  try {
    const bot = getBot();
    const kb = new InlineKeyboard();
    if (env.WEBAPP_URL) {
      kb.webApp('Начать тренировку', `${env.WEBAPP_URL}?mode=practice`)
        .webApp('Пройти экзамен', `${env.WEBAPP_URL}?mode=exam`);
    }
    await bot.api.sendMessage(
      Number(chatId),
      'Пора потренироваться 🚗\nСегодня цель: 20 вопросов или 1 тестовый экзамен.',
      { reply_markup: kb },
    );
    return true;
  } catch (err) {
    console.error('sendReminder failed', err);
    return false;
  }
}
