/**
 * Integration Tests for Dashboard API
 * 
 * Note: These tests require a mock database setup.
 * In a production environment, you would use a test database or mock Prisma client.
 */

import { GET } from '@/app/api/dashboard/route';

// Mock Prisma Client
jest.mock('@/prisma/prisma', () => ({
  __esModule: true,
  default: {
    waterQuality: {
      findMany: jest.fn(),
    },
  },
}));

import prisma from '@/prisma/prisma';

describe('Dashboard API - Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should return latest and historical water quality data', async () => {
    const mockData = [
      {
        id: 1,
        location: 'Test Location',
        ph: 7.2,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 7,
        bod: null,
        cod: null,
        nitrates: null,
        chlorides: null,
        hardness: null,
        alkalinity: null,
        ec: null,
        totalColiform: null,
        fecalColiform: null,
        wqi: null,
        createdAt: new Date('2025-01-01T10:00:00Z'),
      },
      {
        id: 2,
        location: 'Test Location',
        ph: 7.3,
        turbidity: 2.5,
        tds: 190,
        temperature: 24,
        do: 7.5,
        bod: null,
        cod: null,
        nitrates: null,
        chlorides: null,
        hardness: null,
        alkalinity: null,
        ec: null,
        totalColiform: null,
        fecalColiform: null,
        wqi: null,
        createdAt: new Date('2025-01-01T09:00:00Z'),
      },
    ];

    (prisma.waterQuality.findMany as jest.Mock).mockResolvedValue(mockData);

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.latest).toEqual(mockData[0]);
    expect(data.data.historical).toHaveLength(2);
    expect(data.data.historical[0]).toEqual(mockData[1]); // Reversed order
  });

  it('should handle empty database gracefully', async () => {
    (prisma.waterQuality.findMany as jest.Mock).mockResolvedValue([]);

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.success).toBe(true);
    expect(data.data.latest).toBeNull();
    expect(data.data.historical).toHaveLength(0);
  });

  it('should handle database errors', async () => {
    (prisma.waterQuality.findMany as jest.Mock).mockRejectedValue(
      new Error('Database connection failed')
    );

    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(500);
    expect(data.success).toBe(false);
    expect(data.error).toBe('Failed to fetch water quality data');
  });

  it('should limit results to 50 readings', async () => {
    const mockData = Array.from({ length: 100 }, (_, i) => ({
      id: i + 1,
      location: 'Test Location',
      ph: 7.2,
      turbidity: 3,
      tds: 200,
      temperature: 25,
      do: 7,
      bod: null,
      cod: null,
      nitrates: null,
      chlorides: null,
      hardness: null,
      alkalinity: null,
      ec: null,
      totalColiform: null,
      fecalColiform: null,
      wqi: null,
      createdAt: new Date(),
    }));

    (prisma.waterQuality.findMany as jest.Mock).mockResolvedValue(
      mockData.slice(0, 50)
    );

    await GET();

    expect(prisma.waterQuality.findMany).toHaveBeenCalledWith({
      orderBy: {
        createdAt: 'desc',
      },
      take: 50,
    });
  });

  it('should order results by createdAt descending', async () => {
    const mockData = [
      {
        id: 2,
        location: 'Test Location',
        ph: 7.3,
        turbidity: 2.5,
        tds: 190,
        temperature: 24,
        do: 7.5,
        bod: null,
        cod: null,
        nitrates: null,
        chlorides: null,
        hardness: null,
        alkalinity: null,
        ec: null,
        totalColiform: null,
        fecalColiform: null,
        wqi: null,
        createdAt: new Date('2025-01-01T10:00:00Z'),
      },
      {
        id: 1,
        location: 'Test Location',
        ph: 7.2,
        turbidity: 3,
        tds: 200,
        temperature: 25,
        do: 7,
        bod: null,
        cod: null,
        nitrates: null,
        chlorides: null,
        hardness: null,
        alkalinity: null,
        ec: null,
        totalColiform: null,
        fecalColiform: null,
        wqi: null,
        createdAt: new Date('2025-01-01T09:00:00Z'),
      },
    ];

    (prisma.waterQuality.findMany as jest.Mock).mockResolvedValue(mockData);

    const response = await GET();
    const data = await response.json();

    expect(data.data.latest.id).toBe(2); // Most recent
    expect(data.data.historical[0].id).toBe(1); // Oldest after reverse
  });
});
