'use client';

import { useState, useEffect, useCallback, useMemo } from 'react';
import { ScannerResult, SupportedChainName, chainIdToName } from '@/lib/types';
import { ScannerWebSocketClient } from '@/lib/scanner-websocket';
import TokenTable from './TokenTable';
import ScannerFilters from './ScannerFilters';
import WebSocketCharts from './WebSocketCharts';
import {
  useAllTokensWithPagination,
  usePreloadScannerData,
} from '@/hooks/useScannerData';
import { usePreloadTokenHistory } from '@/hooks/useTokenHistory';

interface FilterState {
  chain?: null | SupportedChainName;
  maxAge: number;
  excludeHoneypots: boolean;
}

export default function ScannerTables() {
  // Component rendered

  // State
  const [wsConnected, setWsConnected] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    chain: null,
    maxAge: 24,
    excludeHoneypots: true,
  });

  // const [selectedToken, setSelectedToken] = useState<ScannerResult | null>(null); // Not used yet

  // WebSocket
  const wsClient = useMemo(() => {
    // Creating WebSocket client
    return new ScannerWebSocketClient();
  }, []);

  // TanStack Query hooks с пагинацией
  const {
    trendingTokens,
    newTokens,
    isLoading,
    isError,
    fetchNextTrendingPage,
    fetchNextNewPage,
    isFetchingNextTrendingPage,
    isFetchingNextNewPage,
    hasNextTrendingPage,
    hasNextNewPage,
  } = useAllTokensWithPagination({
    chain: filters.chain || 'SOL',
    maxAge: filters.maxAge * 60 * 60, // convert hours to seconds
    isNotHP: filters.excludeHoneypots,
  });

  // Создаем уникальные списки токенов
  const uniqueTrendingTokens = useMemo(() => {
    const seen = new Set<string>();
    return trendingTokens.filter(token => {
      const key = `${token.token1Address}-${token.chainId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [trendingTokens]);

  const uniqueNewTokens = useMemo(() => {
    const seen = new Set<string>();
    return newTokens.filter(token => {
      const key = `${token.token1Address}-${token.chainId}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [newTokens]);

  const allUniqueTokens = useMemo(() => {
    const allTokens = [...uniqueTrendingTokens, ...uniqueNewTokens];
    const seen = new Set<string>();
    const unique: ScannerResult[] = [];

    allTokens.forEach(token => {
      const key = `${token.token1Address}-${token.chainId}`;
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(token);
      }
    });

    return unique;
  }, [uniqueTrendingTokens, uniqueNewTokens]);

  // Preload hooks
  const { preloadAll: preloadScannerData } = usePreloadScannerData();
  const { preloadTokensHistory } = usePreloadTokenHistory();

  // Предзагружаем данные при изменении фильтров
  useEffect(() => {
    const params = {
      chain: filters.chain || 'SOL',
      maxAge: filters.maxAge * 60 * 60,
      isNotHP: filters.excludeHoneypots,
    };

    // Preloading scanner data
    preloadScannerData(params);
  }, [filters, preloadScannerData]);

  // Предзагружаем исторические данные для всех уникальных токенов
  useEffect(() => {
    if (allUniqueTokens.length > 0) {
      // Preloading history
      preloadTokensHistory(allUniqueTokens, '1H');
    }
  }, [allUniqueTokens, preloadTokensHistory]);

  // WebSocket handlers
  const handleScannerPairs = useCallback((_data: ScannerResult[]) => {
    // WebSocket обновления будут обрабатываться в WebSocketCharts
  }, []);

  const handleTick = useCallback((data: unknown) => {
    // Update token prices from tick events
    if (
      data &&
      typeof data === 'object' &&
      'swaps' in data &&
      Array.isArray(data.swaps)
    ) {
      const swaps = data.swaps;
      const latestSwap = swaps
        .filter(
          (swap: unknown) =>
            swap &&
            typeof swap === 'object' &&
            'isOutlier' in swap &&
            !swap.isOutlier
        )
        .pop();

      if (
        latestSwap &&
        typeof latestSwap === 'object' &&
        'priceToken1Usd' in latestSwap
      ) {
        // const newPrice = String(latestSwap.priceToken1Usd); // Not used yet
      }
    }
  }, []);

  const handlePairStats = useCallback((_data: unknown) => {
    // Update audit fields from pair-stats events
    if (_data && typeof _data === 'object' && 'pair' in _data) {
      // const pairData = _data.pair as {
      //   mintAuthorityRenounced?: boolean;
      //   freezeAuthorityRenounced?: boolean;
      //   token1IsHoneypot?: boolean;
      //   isVerified?: boolean;
      // };
    }
  }, []);

  // Setup WebSocket
  useEffect(() => {
    wsClient.onOpen(() => {
      setWsConnected(true);
    });

    wsClient.onClose(() => {
      setWsConnected(false);
    });

    wsClient.onError(_error => {
      setWsConnected(false);
    });

    wsClient.onScannerPairs(handleScannerPairs);
    wsClient.onTick(handleTick);
    wsClient.onPairStats(handlePairStats);

    wsClient
      .connect()
      .then(() => {})
      .catch(_error => {
        setWsConnected(false);
      });

    return () => {
      wsClient.disconnect();
    };
  }, [wsClient, handleScannerPairs, handleTick, handlePairStats]);

  // Subscribe to scanner updates
  useEffect(() => {
    if (wsConnected) {
      try {
        wsClient.subscribeScannerFilter(
          'volume',
          filters.chain || 'SOL',
          filters.excludeHoneypots
        );
        wsClient.subscribeScannerFilter(
          'age',
          filters.chain || 'SOL',
          filters.excludeHoneypots
        );
      } catch {}
    } else {
      // Not connected
    }
  }, [wsConnected, filters.chain, filters.excludeHoneypots, wsClient]);

  // Subscribe to pair-stats for existing tokens
  useEffect(() => {
    if (wsConnected) {
      allUniqueTokens.forEach(token => {
        try {
          const chainName = chainIdToName(token.chainId);
          wsClient.subscribePairStats(
            token.pairAddress,
            token.token1Address,
            chainName
          );
        } catch {}
      });
    }
  }, [wsConnected, allUniqueTokens, wsClient]);

  const handleTokenSelect = useCallback(
    (token: ScannerResult) => {
      // setSelectedToken(token); // Not used yet

      // Подписываемся на WebSocket обновления для выбранного токена
      try {
        const chainName = chainIdToName(token.chainId);
        wsClient.subscribePairStats(
          token.pairAddress,
          token.token1Address,
          chainName
        );
      } catch {}
    },
    [wsClient]
  );

  // Error handling
  if (isError) {
    return (
      <div className='min-h-screen bg-gray-900 py-6'>
        <div className='mx-auto px-4 text-center'>
          <h1 className='text-2xl font-bold text-white mb-4'>
            Crypto Token Scanner
          </h1>
          <div className='bg-red-900/50 border border-red-700 rounded-lg p-6'>
            <h2 className='text-xl font-semibold text-red-400 mb-2'>
              Failed to load data
            </h2>
            <p className='text-red-300'>Please try refreshing the page</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='min-h-screen bg-gray-900 py-6'>
      <div className='mx-auto px-4'>
        {/* Header */}
        <div className='text-center mb-4'>
          <h1 className='text-2xl font-bold text-white mb-1'>
            Crypto Token Scanner
          </h1>

          {/* WebSocket Status */}
          <div className='flex items-center justify-center gap-2'>
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                wsConnected
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full mr-1 ${
                  wsConnected ? 'bg-green-400' : 'bg-red-400'
                }`}
              ></span>
              {wsConnected ? 'Connected' : 'Disconnected'}
            </span>

            {!wsConnected && (
              <button
                onClick={() => wsClient.forceReconnect()}
                className='px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors'
              >
                Reconnect
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <ScannerFilters filters={filters} onFiltersChange={setFilters} />

        {/* WebSocket Charts */}
        <div className='mb-4'>
          <WebSocketCharts
            trendingTokens={uniqueTrendingTokens}
            newTokens={uniqueNewTokens}
            onTokenSelect={handleTokenSelect}
            wsClient={wsClient}
          />
        </div>

        {/* Tables */}
        <div className='grid grid-cols-1 xl:grid-cols-2 gap-4'>
          {/* Trending Tokens */}
          <TokenTable
            title='Trending Tokens'
            tokens={uniqueTrendingTokens}
            loading={isLoading}
            onLoadMore={() => fetchNextTrendingPage()}
            hasMore={hasNextTrendingPage}
            isLoadingMore={isFetchingNextTrendingPage}
          />

          {/* New Tokens */}
          <TokenTable
            title='New Tokens'
            tokens={uniqueNewTokens}
            loading={isLoading}
            onLoadMore={() => fetchNextNewPage()}
            hasMore={hasNextNewPage}
            isLoadingMore={isFetchingNextNewPage}
          />
        </div>
      </div>
    </div>
  );
}
