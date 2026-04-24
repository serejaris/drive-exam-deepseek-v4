import { cookies } from 'next/headers';
import { prisma } from './prisma';
import { SESSION_COOKIE, verifySession } from './session-cookie';
import { env } from './env';

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const userId = verifySession(token, env.BOT_WEBHOOK_SECRET);
  if (!userId) return null;
  return prisma.user.findUnique({
    where: { id: userId },
    include: { reminder: true },
  });
}
