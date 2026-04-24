import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const question = await prisma.question.findUnique({
    where: { id },
    include: { options: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!question) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ question });
}
