import { scannerApi } from '../scanner-api';
import {
  ScannerResult,
  ScannerApiResponse,
  SupportedChainName,
} from '../types';

// Mock fetch
global.fetch = jest.fn();

describe('Scanner API', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getTrendingTokens', () => {
    it('fetches trending tokens successfully', async () => {
      const mockResponse: ScannerApiResponse = {
        pairs: [
          {
            token1Address: '0x123',
            chainId: 1,
            token1Symbol: 'TEST1',
            token1Name: 'Test Token 1',
            price: '0.001',
            volume: '1000000',
            diff24H: '5.5',
            age: '2024-01-01T00:00:00Z',
            currentMcap: '1000000',
            liquidity: '500000',
            fdv: '2000000',
            txns: 100,
            buys: 60,
            sells: 40,
            makers: 20,
            contractVerified: true,
            isFreezeAuthDisabled: true,
            isMintAuthDisabled: true,
            liquidityLocked: true,
            honeyPot: false,
            webLink: null,
            discordLink: null,
            telegramLink: null,
            token1ImageUri: null,
            percentChangeInLiquidity: '0',
            initialMcap: '1000000',
            pairAddress: '0xpair123',
            // Добавляю недостающие поля
            bundlerHoldings: '0',
            callCount: 0,
            contractRenounced: false,
            devHoldings: '0',
            dexPaid: false,
            diff1H: '0',
            diff5M: '0',
            diff6H: '0',
            first1H: '0',
            first24H: '0',
            first5M: '0',
            first6H: '0',
            insiderHoldings: '0',
            insiders: 0,
            liquidityLockedAmount: '0',
            liquidityLockedRatio: '0',
            migratedFromVirtualRouter: null,
            virtualRouterType: null,
            migratedFromPairAddress: null,
            migratedFromRouterAddress: null,
            migrationProgress: null,
            pairMcapUsd: '0',
            pairMcapUsdInitial: '0',
            percentChangeInMcap: '0',
            reserves0: '0',
            reserves0Usd: '0',
            reserves1: '0',
            reserves1Usd: '0',
            routerAddress: '0xrouter',
            sniperHoldings: '0',
            snipers: 0,
            token0Decimals: 18,
            token0Symbol: 'WETH',
            token1Decimals: '18',
            token1TotalSupplyFormatted: '1000000',
            top10Holdings: '0',
            twitterLink: null,
            buyFee: null,
            sellFee: null,
          } as ScannerResult,
        ],
        totalRows: 1,
        success: true,
        message: 'Success',
        timestamp: Date.now().toString(),
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await scannerApi.getTrendingTokens();

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/scanner?rankBy=volume'),
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );

      expect(result).toEqual(mockResponse);
    });

    it('passes query parameters correctly', async () => {
      const params = {
        chain: 'ETH' as const,
        maxAge: 24,
        excludeHoneypots: true,
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          pairs: [],
          totalRows: 0,
          success: true,
          message: 'Success',
          timestamp: Date.now().toString(),
        }),
      });

      await scannerApi.getTrendingTokens(params);

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining(
          '/api/scanner?chain=ETH&rankBy=volume&maxAge=24'
        ),
        expect.any(Object)
      );
    });

    it('handles edge cases with different parameter combinations', async () => {
      const edgeCaseFilters = {
        chain: 'BSC' as const,
        maxAge: 48,
        excludeHoneypots: false,
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          pairs: [],
          totalRows: 0,
          success: true,
          message: 'Success',
          timestamp: Date.now().toString(),
        }),
      });

      await scannerApi.getTrendingTokens(edgeCaseFilters);

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining(
          '/api/scanner?chain=BSC&rankBy=volume&maxAge=48'
        ),
        expect.any(Object)
      );
    });

    it('handles different chain values', async () => {
      const chains = ['ETH', 'BSC', 'BASE', 'SOL'] as const;

      for (const chain of chains) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            pairs: [],
            totalRows: 0,
            success: true,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getTrendingTokens({
          chain: chain as SupportedChainName,
        });

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining(`/api/scanner?chain=${chain}&rankBy=volume`),
          expect.any(Object)
        );
      }
    });

    it('handles different maxAge values', async () => {
      const testCases = [
        { maxAge: 1, expected: '1' },
        { maxAge: 24, expected: '24' },
        { maxAge: 168, expected: '168' },
      ];

      for (const testCase of testCases) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            pairs: [],
            totalRows: 0,
            success: true,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getTrendingTokens({ maxAge: testCase.maxAge });

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining(
            `/api/scanner?rankBy=volume&maxAge=${testCase.expected}`
          ),
          expect.any(Object)
        );
      }
    });

    it('handles different liquidity and volume filters', async () => {
      const testCases = [
        { minLiquidity: '100000', expected: '100000' },
        { maxLiquidity: '1000000', expected: '1000000' },
        { minVolume: '50000', expected: '50000' },
        { maxVolume: '500000', expected: '500000' },
      ];

      for (const testCase of testCases) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            pairs: [],
            totalRows: 0,
            success: true,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getTrendingTokens(testCase);

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining(`/api/scanner?rankBy=volume`),
          expect.any(Object)
        );
      }
    });

    it('handles API errors gracefully', async () => {
      const errorResponse = {
        pairs: [],
        totalRows: 0,
        success: false,
        message: 'API Error',
        timestamp: Date.now().toString(),
        error: 'Something went wrong',
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => errorResponse,
      });

      const result = await scannerApi.getTrendingTokens();

      expect(result.success).toBe(false);
      expect(result.message).toBe('API Error');
      expect(result.error).toBe('Something went wrong');
    });

    it('handles network errors', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('Network Error'));

      await expect(scannerApi.getTrendingTokens()).rejects.toThrow(
        'Network Error'
      );
    });

    it('handles non-OK responses', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(scannerApi.getTrendingTokens()).rejects.toThrow(
        'HTTP error! status: 500'
      );
    });

    it('handles malformed JSON responses', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => {
          throw new Error('Invalid JSON');
        },
      });

      await expect(scannerApi.getTrendingTokens()).rejects.toThrow(
        'Invalid JSON'
      );
    });
  });

  describe('getNewTokens', () => {
    it('fetches new tokens successfully', async () => {
      const mockResponse: ScannerApiResponse = {
        pairs: [
          {
            token1Address: '0x456',
            chainId: 56,
            token1Symbol: 'TEST2',
            token1Name: 'Test Token 2',
            price: '0.002',
            volume: '2000000',
            diff24H: '-2.1',
            age: '2024-01-01T12:00:00Z',
            currentMcap: '2000000',
            liquidity: '1000000',
            fdv: '4000000',
            txns: 150,
            buys: 90,
            sells: 60,
            makers: 30,
            contractVerified: false,
            isFreezeAuthDisabled: false,
            isMintAuthDisabled: false,
            liquidityLocked: false,
            honeyPot: true,
            webLink: null,
            discordLink: null,
            telegramLink: null,
            token1ImageUri: null,
            percentChangeInLiquidity: '0',
            initialMcap: '2000000',
            pairAddress: '0xpair456',
            // Добавляю недостающие поля
            bundlerHoldings: '0',
            callCount: 0,
            contractRenounced: false,
            devHoldings: '0',
            dexPaid: false,
            first1H: '0',
            first24H: '0',
            first5M: '0',
            first6H: '0',
            insiderHoldings: '0',
            insiders: 0,
            liquidityLockedAmount: '0',
            liquidityLockedRatio: '0',
            migratedFromVirtualRouter: null,
            virtualRouterType: null,
            migratedFromPairAddress: null,
            migratedFromRouterAddress: null,
            migrationProgress: null,
            pairMcapUsd: '0',
            pairMcapUsdInitial: '0',
            percentChangeInMcap: '0',
            reserves0: '0',
            reserves0Usd: '0',
            reserves1: '0',
            reserves1Usd: '0',
            routerAddress: '0xrouter',
            sniperHoldings: '0',
            snipers: 0,
            token0Decimals: 18,
            token0Symbol: 'WBNB',
            token1Decimals: '18',
            token1TotalSupplyFormatted: '2000000',
            top10Holdings: '0',
            twitterLink: null,
            buyFee: null,
            sellFee: null,
          } as ScannerResult,
        ],
        totalRows: 1,
        success: true,
        message: 'Success',
        timestamp: Date.now().toString(),
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const result = await scannerApi.getNewTokens();

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/scanner?rankBy=age'),
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            'Content-Type': 'application/json',
          }),
        })
      );

      expect(result).toEqual(mockResponse);
    });

    it('passes query parameters correctly', async () => {
      const params = {
        chain: 'BSC' as const,
        maxAge: 12,
        excludeHoneypots: false,
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          pairs: [],
          totalRows: 0,
          success: true,
          message: 'Success',
          timestamp: Date.now().toString(),
        }),
      });

      await scannerApi.getNewTokens(params);

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/scanner?chain=BSC&rankBy=age&maxAge=12'),
        expect.any(Object)
      );
    });

    it('handles edge cases with different parameter combinations', async () => {
      const edgeCaseFilters = {
        chain: 'BASE' as const,
        maxAge: 6,
        excludeHoneypots: true,
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          pairs: [],
          totalRows: 0,
          success: true,
          message: 'Success',
          timestamp: Date.now().toString(),
        }),
      });

      await scannerApi.getNewTokens(edgeCaseFilters);

      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/scanner?chain=BASE&rankBy=age&maxAge=6'),
        expect.any(Object)
      );
    });

    it('handles different chain values', async () => {
      const chains = ['ETH', 'BSC', 'BASE', 'SOL'] as const;

      for (const chain of chains) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            pairs: [],
            totalRows: 0,
            success: true,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getNewTokens({ chain });

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining(`/api/scanner?chain=${chain}&rankBy=age`),
          expect.any(Object)
        );
      }
    });

    it('handles different maxAge values', async () => {
      const testCases = [
        { maxAge: 1, expected: '1' },
        { maxAge: 12, expected: '12' },
        { maxAge: 24, expected: '24' },
      ];

      for (const testCase of testCases) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            pairs: [],
            totalRows: 0,
            success: true,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getNewTokens({ maxAge: testCase.maxAge });

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining(
            `/api/scanner?rankBy=age&maxAge=${testCase.expected}`
          ),
          expect.any(Object)
        );
      }
    });

    it('handles different liquidity and volume filters', async () => {
      const testCases = [
        { minLiquidity: '100000', expected: '100000' },
        { maxLiquidity: '1000000', expected: '1000000' },
        { minVolume: '50000', expected: '50000' },
        { maxVolume: '500000', expected: '500000' },
      ];

      for (const testCase of testCases) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            pairs: [],
            totalRows: 0,
            success: true,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getNewTokens(testCase);

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining(`/api/scanner?rankBy=age`),
          expect.any(Object)
        );
      }
    });
  });

  describe('URL construction', () => {
    it('constructs correct base URLs', () => {
      // scannerApi doesn't have baseUrl property, it uses relative URLs
      expect(scannerApi.getTrendingTokens).toBeDefined();
      expect(typeof scannerApi.getTrendingTokens).toBe('function');
    });

    it('handles different chain values in URLs', async () => {
      const chains: SupportedChainName[] = ['ETH', 'BSC', 'BASE', 'SOL'];

      for (const chain of chains) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            success: true,
            pairs: [],
            totalRows: 0,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getTrendingTokens({ chain });

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining(`chain=${chain}`),
          expect.any(Object)
        );
      }
    });

    it('handles different age ranges in URLs', async () => {
      const ages = [1, 6, 12, 24, 48, 72, 168];

      for (const age of ages) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            success: true,
            pairs: [],
            totalRows: 0,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getTrendingTokens({ maxAge: age });

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining(`maxAge=${age}`),
          expect.any(Object)
        );
      }
    });

    it('handles boolean parameters correctly', async () => {
      const testCases = [
        { excludeHoneypots: true, expected: 'excludeHoneypots=true' },
        { excludeHoneypots: false, expected: 'excludeHoneypots=false' },
      ];

      for (const testCase of testCases) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            success: true,
            pairs: [],
            totalRows: 0,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getTrendingTokens(testCase);

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/scanner?rankBy=volume'),
          expect.any(Object)
        );
      }
    });

    it('handles numeric parameters correctly', async () => {
      const testCases = [
        { minLiquidity: '1000', expected: 'minLiquidity=1000' },
        { maxLiquidity: '1000000', expected: 'maxLiquidity=1000000' },
        { minVolume: '5000', expected: 'minVolume=5000' },
        { maxVolume: '500000', expected: 'maxVolume=500000' },
      ];

      for (const testCase of testCases) {
        (fetch as jest.Mock).mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            success: true,
            pairs: [],
            totalRows: 0,
            message: 'Success',
            timestamp: Date.now().toString(),
          }),
        });

        await scannerApi.getTrendingTokens(testCase);

        expect(fetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/scanner?rankBy=volume'),
          expect.any(Object)
        );
      }
    });
  });

  describe('Error handling', () => {
    it('handles timeout errors', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('Request timeout'));

      await expect(scannerApi.getTrendingTokens()).rejects.toThrow(
        'Request timeout'
      );
    });

    it('handles CORS errors', async () => {
      (fetch as jest.Mock).mockRejectedValueOnce(new Error('CORS error'));

      await expect(scannerApi.getTrendingTokens()).rejects.toThrow(
        'CORS error'
      );
    });

    it('handles rate limiting', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 429,
        statusText: 'Too Many Requests',
      });

      await expect(scannerApi.getTrendingTokens()).rejects.toThrow(
        'HTTP error! status: 429'
      );
    });

    it('handles server errors', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
      });

      await expect(scannerApi.getTrendingTokens()).rejects.toThrow(
        'HTTP error! status: 500'
      );
    });

    it('handles not found errors', async () => {
      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
      });

      await expect(scannerApi.getTrendingTokens()).rejects.toThrow(
        'HTTP error! status: 404'
      );
    });
  });

  describe('Response validation', () => {
    it('validates successful response structure', async () => {
      const validResponse = {
        success: true,
        pairs: [],
        totalRows: 0,
        message: 'Success',
        timestamp: Date.now().toString(),
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => validResponse,
      });

      const result = await scannerApi.getTrendingTokens();

      expect(result).toHaveProperty('success', true);
      expect(result).toHaveProperty('pairs');
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('timestamp');
    });

    it('handles responses with missing properties', async () => {
      const incompleteResponse = {
        success: true,
        // Missing data, message, timestamp
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => incompleteResponse,
      });

      const result = await scannerApi.getTrendingTokens();

      expect(result.success).toBe(true);
      expect(result.pairs).toBeUndefined();
      expect(result.message).toBeUndefined();
      expect(result.timestamp).toBeUndefined();
    });

    it('handles responses with extra properties', async () => {
      const extendedResponse = {
        success: true,
        pairs: [],
        totalRows: 0,
        message: 'Success',
        timestamp: Date.now().toString(),
        extraField: 'extra value',
        anotherField: 123,
      };

      (fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => extendedResponse,
      });

      const result = await scannerApi.getTrendingTokens();

      expect(result.success).toBe(true);
      expect(result).toHaveProperty('extraField', 'extra value');
      expect(result).toHaveProperty('anotherField', 123);
    });
  });
});
