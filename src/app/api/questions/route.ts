import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export const runtime = 'nodejs';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const limit = Math.min(Math.max(Number(url.searchParams.get('limit') ?? '20'), 1), 100);
  const questions = await prisma.question.findMany({
    take: limit,
    include: { options: { orderBy: { sortOrder: 'asc' } } },
  });
  return NextResponse.json({ questions });
}
