import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { getWebhookHandler } from '@/lib/bot';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  req: Request,
  { params }: { params: Promise<{ secret: string }> },
) {
  const { secret } = await params;
  if (secret !== env.BOT_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }
  const handler = getWebhookHandler();
  // grammY's webhookCallback('std/http') expects a Request and returns a Response.
  return handler(req);
}
