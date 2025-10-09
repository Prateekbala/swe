import { PrismaClient } from '@prisma/client';
import { NextResponse } from 'next/server';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const waterQualityData = await prisma.waterQuality.findMany({
      orderBy: {
        createdAt: 'asc',
      },
    });
    return NextResponse.json(waterQualityData);
  } catch (error) {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
