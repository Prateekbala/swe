import { NextResponse } from 'next/server';
import prisma from '@/prisma/prisma';

export async function GET() {
  try {
    // Fetch the latest 50 water quality readings for historical data
    const readings = await prisma.waterQuality.findMany({
      orderBy: {
        createdAt: 'desc'
      },
      take: 50
    });

    // Get the latest reading for current metrics (first item since ordered desc)
    const latestReading = readings.length > 0 ? readings[0] : null;

    // Reverse to show oldest to newest in charts
    const historicalData = [...readings].reverse();

    return NextResponse.json({
      success: true,
      data: {
        latest: latestReading,
        historical: historicalData
      }
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch water quality data'
      },
      { status: 500 }
    );
  }
}
