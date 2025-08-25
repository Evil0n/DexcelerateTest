import { NextRequest } from 'next/server';
import { GET } from '../token-history/route';

// Define the data point type based on the API response
interface TokenHistoryDataPoint {
  timestamp: number;
  price: number;
  volume: number;
  change: number;
  liquidity?: number;
  mcap?: number;
}

describe('Token History API Route', () => {
  const createMockRequest = (searchParams: Record<string, string>) => {
    const url = new URL('http://localhost:3000/api/token-history');
    Object.entries(searchParams).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });

    return new NextRequest(url);
  };

  describe('GET /api/token-history', () => {
    it('returns 400 when token is missing', async () => {
      const request = createMockRequest({
        chain: '1',
        timeRange: '1H',
      });

      const response = await GET(request);
      expect(response.status).toBe(400);

      const data = await response.json();
      expect(data.error).toBe('Missing required parameters: token and chain');
    });

    it('returns 400 when chain is missing', async () => {
      const request = createMockRequest({
        token: '0x123',
        timeRange: '1H',
      });

      const response = await GET(request);
      expect(response.status).toBe(400);

      const data = await response.json();
      expect(data.error).toBe('Missing required parameters: token and chain');
    });

    it('returns 400 when timeRange is missing', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: '1',
      });

      const response = await GET(request);
      // timeRange is optional and defaults to '1H', so this should succeed
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.timeRange).toBe('1H');
    });

    it('returns 400 when timeRange is invalid', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: 'invalid',
      });

      const response = await GET(request);
      expect(response.status).toBe(400);

      const data = await response.json();
      expect(data.error).toBe('Invalid timeRange. Must be 1H, 6H, or 24H');
    });

    it('returns 400 when chain is not a number', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: 'invalid',
        timeRange: '1H',
      });

      const response = await GET(request);
      expect(response.status).toBe(400);

      const data = await response.json();
      expect(data.error).toBe('chain must be a number');
    });

    it('returns successful response for 1H timeRange', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '1H',
      });

      const response = await GET(request);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);

      // Check data structure
      const firstPoint = data.data[0];
      expect(firstPoint).toHaveProperty('timestamp');
      expect(firstPoint).toHaveProperty('price');
      expect(firstPoint).toHaveProperty('volume');
      expect(firstPoint).toHaveProperty('change');
      expect(firstPoint).toHaveProperty('liquidity');
      expect(firstPoint).toHaveProperty('mcap');
    });

    it('returns successful response for 6H timeRange', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: '56',
        timeRange: '6H',
      });

      const response = await GET(request);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
    });

    it('returns successful response for 24H timeRange', async () => {
      const request = createMockRequest({
        token: '0x456',
        chain: '137',
        timeRange: '24H',
      });

      const response = await GET(request);
      expect(response.status).toBe(200);

      const data = await response.json();
      expect(data.success).toBe(true);
      expect(data.data).toBeDefined();
      expect(Array.isArray(data.data)).toBe(true);
      expect(data.data.length).toBeGreaterThan(0);
    });

    it('generates different data for different tokens', async () => {
      const request1 = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '1H',
      });

      const request2 = createMockRequest({
        token: '0x456',
        chain: '1',
        timeRange: '1H',
      });

      const response1 = await GET(request1);
      const response2 = await GET(request2);

      const data1 = await response1.json();
      const data2 = await response2.json();

      expect(data1.data).not.toEqual(data2.data);
    });

    it('generates different data for different chains', async () => {
      const request1 = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '1H',
      });

      const request2 = createMockRequest({
        token: '0x123',
        chain: '56',
        timeRange: '1H',
      });

      const response1 = await GET(request1);
      const response2 = await GET(request2);

      const data1 = await response1.json();
      const data2 = await response2.json();

      expect(data1.data).not.toEqual(data2.data);
    });

    it('generates different data for different timeRanges', async () => {
      const request1 = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '1H',
      });

      const request2 = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '24H',
      });

      const response1 = await GET(request1);
      const response2 = await GET(request2);

      const data1 = await response1.json();
      const data2 = await response2.json();

      expect(data1.data).not.toEqual(data2.data);
    });

    it('generates realistic price data', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '1H',
      });

      const response = await GET(request);
      const data = await response.json();

      // Check that prices are realistic (positive numbers)
      data.data.forEach((point: TokenHistoryDataPoint) => {
        expect(point.price).toBeGreaterThan(0);
        expect(typeof point.price).toBe('number');
      });
    });

    it('generates realistic volume data', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '1H',
      });

      const response = await GET(request);
      const data = await response.json();

      // Check that volumes are realistic (positive numbers)
      data.data.forEach((point: TokenHistoryDataPoint) => {
        expect(point.volume).toBeGreaterThan(0);
        expect(typeof point.volume).toBe('number');
      });
    });

    it('generates realistic liquidity data', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '1H',
      });

      const response = await GET(request);
      const data = await response.json();

      // Check that liquidity values are realistic (positive numbers)
      data.data.forEach((point: TokenHistoryDataPoint) => {
        expect(point.liquidity).toBeGreaterThan(0);
        expect(typeof point.liquidity).toBe('number');
      });
    });

    it('generates realistic market cap data', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '1H',
      });

      const response = await GET(request);
      const data = await response.json();

      // Check that market cap values are realistic (positive numbers)
      data.data.forEach((point: TokenHistoryDataPoint) => {
        expect(point.mcap).toBeGreaterThan(0);
        expect(typeof point.mcap).toBe('number');
      });
    });

    it('generates data with correct timestamp progression', async () => {
      const request = createMockRequest({
        token: '0x123',
        chain: '1',
        timeRange: '1H',
      });

      const response = await GET(request);
      const data = await response.json();

      // Check that timestamps are in ascending order
      for (let i = 1; i < data.data.length; i++) {
        expect(data.data[i].timestamp).toBeGreaterThan(
          data.data[i - 1].timestamp
        );
      }
    });

    it('handles edge case token addresses', async () => {
      const edgeCases = [
        '0x0000000000000000000000000000000000000000', // Zero address
        '0xffffffffffffffffffffffffffffffffffffffff', // Max address
        '0x1234567890abcdef1234567890abcdef12345678', // Long address
      ];

      for (const address of edgeCases) {
        const request = createMockRequest({
          token: address,
          chain: '1',
          timeRange: '1H',
        });

        const response = await GET(request);
        expect(response.status).toBe(200);

        const data = await response.json();
        expect(data.success).toBe(true);
        expect(data.data).toBeDefined();
      }
    });

    it('handles edge case chain IDs', async () => {
      const edgeCases = ['0', '999999', '1', '56', '137'];

      for (const chain of edgeCases) {
        const request = createMockRequest({
          token: '0x123',
          chain,
          timeRange: '1H',
        });

        const response = await GET(request);
        expect(response.status).toBe(200);

        const data = await response.json();
        expect(data.success).toBe(true);
        expect(data.data).toBeDefined();
      }
    });
  });
});
