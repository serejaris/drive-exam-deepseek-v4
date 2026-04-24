import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function POST(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const { id } = await params;
  const session = await prisma.quizSession.findUnique({ where: { id } });
  if (!session || session.userId !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  if (session.status === 'completed') {
    return NextResponse.json({ ok: true, alreadyCompleted: true });
  }
  await prisma.quizSession.update({
    where: { id },
    data: { status: 'completed', completedAt: new Date() },
  });
  return NextResponse.json({ ok: true });
}
