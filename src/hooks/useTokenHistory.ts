import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ScannerResult } from '../lib/types';

export interface ChartDataPoint {
  timestamp: number;
  price: number;
  volume: number;
  change: number;
  liquidity?: number;
  mcap?: number;
}

interface TokenHistoryResponse {
  success: boolean;
  data: ChartDataPoint[];
  token: string;
  chain: string;
  timeRange: string;
  startTime: string;
  endTime: string;
}

export const tokenHistoryKeys = {
  all: ['tokenHistory'] as const,
  token: (tokenAddress: string, chainId: number, timeRange: string) =>
    [...tokenHistoryKeys.all, tokenAddress, chainId, timeRange] as const,
  tokens: (tokens: ScannerResult[], timeRange: string) =>
    [
      ...tokenHistoryKeys.all,
      'multiple',
      tokens.map(t => `${t.token1Address}-${t.chainId}`),
      timeRange,
    ] as const,
};

const fetchTokenHistory = async (
  tokenAddress: string,
  chainId: number,
  timeRange: '1H' | '6H' | '24H'
): Promise<ChartDataPoint[]> => {
  const chainName = getChainName(chainId);

  const response = await fetch(
    `/api/token-history?token=${tokenAddress}&chain=${chainName}&timeRange=${timeRange}`
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const result: TokenHistoryResponse = await response.json();

  if (!result.success || !result.data) {
    throw new Error('Invalid response format');
  }

  return result.data;
};

const getChainName = (chainId: number): string => {
  switch (chainId) {
    case 1:
      return 'ETH';
    case 56:
      return 'BSC';
    case 8453:
      return 'BASE';
    case 900:
      return 'SOL';
    default:
      return 'ETH';
  }
};

export const useTokenHistory = (
  token: ScannerResult | null,
  timeRange: '1H' | '6H' | '24H' = '1H'
) => {
  return useQuery({
    queryKey: tokenHistoryKeys.token(
      token?.token1Address || '',
      token?.chainId || 0,
      timeRange
    ),
    queryFn: () => {
      if (!token) throw new Error('Token is required');
      return fetchTokenHistory(token.token1Address, token.chainId, timeRange);
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    retry: 2,
    refetchOnWindowFocus: false,
  });
};

export const useTokensHistory = (
  tokens: ScannerResult[],
  timeRange: '1H' | '6H' | '24H' = '1H'
) => {
  return useQuery({
    queryKey: tokenHistoryKeys.tokens(tokens, timeRange),
    queryFn: async () => {
      const results = await Promise.all(
        tokens.map(token =>
          fetchTokenHistory(token.token1Address, token.chainId, timeRange)
            .then(data => ({ token, data, error: null }))
            .catch(error => ({ token, data: [], error }))
        )
      );

      const historyMap = new Map<
        string,
        { token: ScannerResult; data: ChartDataPoint[] }
      >();

      results.forEach(result => {
        if (result.error === null) {
          const key = `${result.token.token1Address}-${result.token.chainId}`;
          historyMap.set(key, result);
        }
      });

      return historyMap;
    },
    enabled: tokens.length > 0,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    retry: 2,
    refetchOnWindowFocus: false,
  });
};

export const usePreloadTokenHistory = () => {
  const queryClient = useQueryClient();

  const preloadTokenHistory = (
    token: ScannerResult,
    timeRange: '1H' | '6H' | '24H' = '1H'
  ) => {
    queryClient.prefetchQuery({
      queryKey: tokenHistoryKeys.token(
        token.token1Address,
        token.chainId,
        timeRange
      ),
      queryFn: () =>
        fetchTokenHistory(token.token1Address, token.chainId, timeRange),
      staleTime: 1000 * 60 * 2,
      gcTime: 1000 * 60 * 10,
    });
  };

  const preloadTokensHistory = (
    tokens: ScannerResult[],
    timeRange: '1H' | '6H' | '24H' = '1H'
  ) => {
    tokens.forEach(token => preloadTokenHistory(token, timeRange));
  };

  return {
    preloadTokenHistory,
    preloadTokensHistory,
  };
};
