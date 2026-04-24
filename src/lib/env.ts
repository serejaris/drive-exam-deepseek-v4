function required(name: string): string {
  const v = process.env[name];
  if (!v || v.length === 0) {
    // At build time we tolerate missing envs; at runtime the API routes will throw.
    if (process.env.NEXT_PHASE === 'phase-production-build') return '';
    throw new Error(`Missing required env var: ${name}`);
  }
  return v;
}

export const env = {
  get TELEGRAM_BOT_TOKEN() {
    return required('TELEGRAM_BOT_TOKEN');
  },
  get TELEGRAM_BOT_USERNAME() {
    return process.env.TELEGRAM_BOT_USERNAME ?? '';
  },
  get WEBAPP_URL() {
    return process.env.WEBAPP_URL ?? '';
  },
  get BOT_WEBHOOK_SECRET() {
    return required('BOT_WEBHOOK_SECRET');
  },
  get CRON_SECRET() {
    return required('CRON_SECRET');
  },
  get APP_TIMEZONE() {
    return process.env.APP_TIMEZONE ?? 'America/Argentina/Buenos_Aires';
  },
  get EXAM_QUESTION_COUNT() {
    return Number(process.env.EXAM_QUESTION_COUNT ?? '40');
  },
  get PASS_THRESHOLD() {
    return Number(process.env.PASS_THRESHOLD ?? '0.85');
  },
};
