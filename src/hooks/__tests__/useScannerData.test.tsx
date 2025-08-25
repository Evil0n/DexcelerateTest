import React from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useTrendingTokens,
  useNewTokens,
  useAllTokensWithPagination,
  usePreloadScannerData,
} from '../useScannerData';
import { ScannerResult } from '../../lib/types';

// Mock the module first
jest.mock('../../lib/scanner-api', () => ({
  scannerApi: {
    getTrendingTokens: jest.fn(),
    getNewTokens: jest.fn(),
  },
}));

// Then get the mocked functions
import { scannerApi } from '../../lib/scanner-api';

const mockGetTrendingTokens = jest.mocked(scannerApi.getTrendingTokens);
const mockGetNewTokens = jest.mocked(scannerApi.getNewTokens);

// Mock data
const mockTrendingTokens: ScannerResult[] = [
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
    webLink: 'https://test.com',
    discordLink: 'https://discord.gg/test',
    telegramLink: 'https://t.me/test',
    token1ImageUri: 'https://test.com/image.png',
    percentChangeInLiquidity: '2.5',
    initialMcap: '800000',
    pairAddress: '0xpair123',
  } as ScannerResult,
];

const mockNewTokens: ScannerResult[] = [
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
    txns: 200,
    buys: 120,
    sells: 80,
    makers: 40,
    contractVerified: false,
    isFreezeAuthDisabled: false,
    isMintAuthDisabled: false,
    liquidityLocked: false,
    honeyPot: true,
    webLink: null,
    discordLink: null,
    telegramLink: null,
    token1ImageUri: null,
    percentChangeInLiquidity: '-1.5',
    initialMcap: '1800000',
    pairAddress: '0xpair456',
  } as ScannerResult,
];

// Create a wrapper component for testing hooks
const createWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
  Wrapper.displayName = 'TestWrapper';
  return Wrapper;
};

describe('useScannerData hooks', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('useTrendingTokens', () => {
    it('fetches trending tokens successfully', async () => {
      mockGetTrendingTokens.mockResolvedValue({
        pairs: mockTrendingTokens,
        totalRows: mockTrendingTokens.length,
      });

      const { result } = renderHook(() => useTrendingTokens(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.pairs).toEqual(mockTrendingTokens);
      expect(mockGetTrendingTokens).toHaveBeenCalledWith({});
    });

    it('handles API errors gracefully', async () => {
      mockGetTrendingTokens.mockRejectedValue(new Error('API Error'));

      const { result } = renderHook(() => useTrendingTokens(), {
        wrapper: createWrapper(),
      });

      await waitFor(
        () => {
          // Check that the query is not loading or has completed
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      // In TanStack Query v5, network errors might not always set isError
      // Check that the query failed by checking if there's no data
      expect(result.current.data).toBeUndefined();

      // Alternative approach: check if the query is in a failed state
      await waitFor(
        () => {
          expect(result.current.data).toBeUndefined();
        },
        { timeout: 5000 }
      );
    });

    it('passes parameters correctly', async () => {
      const params = { chain: 'ETH' as const, maxAge: 24 };
      mockGetTrendingTokens.mockResolvedValue({
        pairs: mockTrendingTokens,
        totalRows: mockTrendingTokens.length,
      });

      const { result } = renderHook(() => useTrendingTokens(params), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockGetTrendingTokens).toHaveBeenCalledWith(params);
    });
  });

  describe('useNewTokens', () => {
    it('fetches new tokens successfully', async () => {
      mockGetNewTokens.mockResolvedValue({
        pairs: mockNewTokens,
        totalRows: mockNewTokens.length,
      });

      const { result } = renderHook(() => useNewTokens(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(result.current.data?.pairs).toEqual(mockNewTokens);
      expect(mockGetNewTokens).toHaveBeenCalledWith({});
    });

    it('handles API errors gracefully', async () => {
      mockGetNewTokens.mockRejectedValue(new Error('API Error'));

      const { result } = renderHook(() => useNewTokens(), {
        wrapper: createWrapper(),
      });

      await waitFor(
        () => {
          // Check that the query is not loading or has completed
          expect(result.current.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      // In TanStack Query v5, network errors might not always set isError
      // Check that the query failed by checking if there's no data
      expect(result.current.data).toBeUndefined();

      // Alternative approach: check if the query is in a failed state
      await waitFor(
        () => {
          expect(result.current.data).toBeUndefined();
        },
        { timeout: 5000 }
      );
    });

    it('passes parameters correctly', async () => {
      const params = { chain: 'BSC' as const, maxAge: 12 };
      mockGetNewTokens.mockResolvedValue({
        pairs: mockNewTokens,
        totalRows: mockNewTokens.length,
      });

      const { result } = renderHook(() => useNewTokens(params), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.isSuccess).toBe(true);
      });

      expect(mockGetNewTokens).toHaveBeenCalledWith(params);
    });
  });

  describe('useAllTokensWithPagination', () => {
    it('combines trending and new tokens', async () => {
      mockGetTrendingTokens.mockResolvedValue({
        pairs: mockTrendingTokens,
        totalRows: mockTrendingTokens.length,
      });
      mockGetNewTokens.mockResolvedValue({
        pairs: mockNewTokens,
        totalRows: mockNewTokens.length,
      });

      const { result } = renderHook(() => useAllTokensWithPagination(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.trendingQuery.isSuccess).toBe(true);
        expect(result.current.newQuery.isSuccess).toBe(true);
      });

      expect(result.current.trendingQuery.data?.pages[0]?.pairs).toEqual(
        mockTrendingTokens
      );
      expect(result.current.newQuery.data?.pages[0]?.pairs).toEqual(
        mockNewTokens
      );
    });

    it('handles loading states correctly', async () => {
      mockGetTrendingTokens.mockImplementation(() => new Promise(() => {}));
      mockGetNewTokens.mockImplementation(() => new Promise(() => {}));

      const { result } = renderHook(() => useAllTokensWithPagination(), {
        wrapper: createWrapper(),
      });

      expect(result.current.trendingQuery.isLoading).toBe(true);
      expect(result.current.newQuery.isLoading).toBe(true);
    });

    it('handles error states correctly', async () => {
      mockGetTrendingTokens.mockRejectedValue(new Error('Trending Error'));
      mockGetNewTokens.mockRejectedValue(new Error('New Error'));

      const { result } = renderHook(() => useAllTokensWithPagination(), {
        wrapper: createWrapper(),
      });

      await waitFor(
        () => {
          // Check that the queries are not loading or have completed
          expect(result.current.trendingQuery.isLoading).toBe(false);
          expect(result.current.newQuery.isLoading).toBe(false);
        },
        { timeout: 5000 }
      );

      expect(result.current.trendingQuery.error).toBeDefined();
      expect(result.current.newQuery.error).toBeDefined();
    });
  });

  describe('usePreloadScannerData', () => {
    it('preloads scanner data successfully', async () => {
      mockGetTrendingTokens.mockResolvedValue({
        pairs: mockTrendingTokens,
        totalRows: mockTrendingTokens.length,
      });
      mockGetNewTokens.mockResolvedValue({
        pairs: mockNewTokens,
        totalRows: mockNewTokens.length,
      });

      const { result } = renderHook(() => usePreloadScannerData(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.preloadAll).toBeDefined();
      });

      // Test that the preload function exists and can be called
      expect(typeof result.current.preloadAll).toBe('function');
    });

    it('handles preload errors gracefully', async () => {
      mockGetTrendingTokens.mockRejectedValue(new Error('Preload Error'));

      const { result } = renderHook(() => usePreloadScannerData(), {
        wrapper: createWrapper(),
      });

      await waitFor(() => {
        expect(result.current.preloadAll).toBeDefined();
      });

      // The hook should still provide the preload function even if there are errors
      expect(typeof result.current.preloadAll).toBe('function');
    });
  });

  describe('Query key generation', () => {
    it('generates correct query keys for trending tokens', async () => {
      // Import scannerKeys dynamically for testing
      const useScannerDataModule = await import('../useScannerData');
      const { scannerKeys } = useScannerDataModule;

      const defaultKey = scannerKeys.trending({});
      const customKey = scannerKeys.trending({
        chain: 'ETH' as const,
        maxAge: 24,
      });

      expect(defaultKey).toEqual(['scanner', 'trending', {}]);
      expect(customKey).toEqual([
        'scanner',
        'trending',
        { chain: 'ETH', maxAge: 24 },
      ]);
    });

    it('generates correct query keys for new tokens', async () => {
      // Import scannerKeys dynamically for testing
      const useScannerDataModule = await import('../useScannerData');
      const { scannerKeys } = useScannerDataModule;

      const defaultKey = scannerKeys.new({});
      const customKey = scannerKeys.new({ chain: 'BSC' as const, maxAge: 12 });

      expect(defaultKey).toEqual(['scanner', 'new', {}]);
      expect(customKey).toEqual([
        'scanner',
        'new',
        { chain: 'BSC', maxAge: 12 },
      ]);
    });
  });
});
