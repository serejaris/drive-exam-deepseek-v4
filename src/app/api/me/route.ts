import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';

export const runtime = 'nodejs';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  return NextResponse.json({
    id: user.id,
    firstName: user.firstName,
    username: user.username,
    languageMode: user.languageMode,
    timezone: user.timezone,
    reminder: user.reminder
      ? {
          enabled: user.reminder.enabled,
          timeLocal: user.reminder.timeLocal,
          timezone: user.reminder.timezone,
        }
      : null,
  });
}
