'use client';

import React, { useState, useEffect, useMemo } from 'react';
import {
  ScannerResult,
  TickEventPayload,
  PairStatsMsgData,
} from '../lib/types';
import { useWebSocketData } from '../hooks/useWebSocketData';
import {
  useTokensHistory,
  usePreloadTokenHistory,
} from '../hooks/useTokenHistory';
import PriceChart from './PriceChart';

import { ScannerWebSocketClient } from '../lib/scanner-websocket';

interface WebSocketChartsProps {
  trendingTokens: ScannerResult[];
  newTokens: ScannerResult[];
  onTokenSelect: (token: ScannerResult) => void;
  wsClient: ScannerWebSocketClient;
}

export default function WebSocketCharts({
  trendingTokens,
  newTokens,
  onTokenSelect,
  wsClient,
}: WebSocketChartsProps) {
  const [timeRange, setTimeRange] = useState<'1H' | '6H' | '24H'>('1H');

  // Log when timeRange changes
  useEffect(() => {
    // Time range changed
  }, [timeRange]);

  const {
    chartData,
    selectedToken,
    selectedTokenData,
    selectToken,
    subscribeToTokens,
    handleTickEvent,
    handlePairStatsEvent,
  } = useWebSocketData();

  // Убираем дублирующиеся токены и создаем уникальные списки
  const uniqueTokens = useMemo(() => {
    const allTokens = [...trendingTokens, ...newTokens];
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
  }, [trendingTokens, newTokens]);

  // Разделяем на trending и new, убирая дубликаты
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

  // Загружаем исторические данные для всех уникальных токенов
  const tokensHistory = useTokensHistory(uniqueTokens, timeRange);

  // Preload hooks
  const { preloadTokensHistory } = usePreloadTokenHistory();

  // Автоматически подписываемся на все уникальные токены при их появлении
  useEffect(() => {
    if (uniqueTokens.length > 0) {
      // Subscribing to tokens
      subscribeToTokens(uniqueTokens);
    }
  }, [uniqueTokens, subscribeToTokens]);

  // Предзагружаем исторические данные при изменении timeRange
  useEffect(() => {
    if (uniqueTokens.length > 0) {
      // Preloading history
      preloadTokensHistory(uniqueTokens, timeRange);
    }
  }, [uniqueTokens, timeRange, preloadTokensHistory]);

  const handleTokenSelect = (token: ScannerResult) => {
    selectToken(token);
    onTokenSelect(token);
  };

  // Подписываемся на WebSocket события
  useEffect(() => {
    if (!wsClient) return;

    // Подписываемся на tick события (обновления цен)
    wsClient.onTick(data => {
      // Tick event received
      handleTickEvent(data as TickEventPayload);
    });

    // Подписываемся на pair-stats события (обновления статистики)
    wsClient.onPairStats(data => {
      // Pair stats event received
      handlePairStatsEvent(data as PairStatsMsgData);
    });

    return () => {
      // Очистка обработчиков при размонтировании
      wsClient.onTick(() => {});
      wsClient.onPairStats(() => {});
    };
  }, [wsClient, handleTickEvent, handlePairStatsEvent]);

  const formatPrice = (price: number) => {
    if (price < 0.0001) return price.toFixed(8);
    if (price < 0.01) return price.toFixed(6);
    if (price < 1) return price.toFixed(4);
    return price.toFixed(2);
  };

  const formatVolume = (volume: number) => {
    if (volume >= 1e9) return `${(volume / 1e9).toFixed(2)}B`;
    if (volume >= 1e6) return `${(volume / 1e6).toFixed(2)}M`;
    if (volume >= 1e3) return `${(volume / 1e3).toFixed(2)}K`;
    return volume.toFixed(2);
  };

  const getPriceChangeColor = (change: number) => {
    if (change > 0) return 'text-green-500';
    if (change < 0) return 'text-red-500';
    return 'text-gray-500';
  };

  const getPriceChangeIcon = (change: number) => {
    if (change > 0) return '↗️';
    if (change < 0) return '↘️';
    return '→';
  };

  // Получаем данные для токена (WebSocket + History)
  const getTokenData = (token: ScannerResult) => {
    const tokenKey = `${token.token1Address}-${token.chainId}`;

    // Сначала проверяем WebSocket данные
    const wsData = chartData.get(tokenKey);
    if (wsData && wsData.data.length > 0) {
      return wsData.data;
    }

    // Затем проверяем исторические данные
    const historyData = tokensHistory.data?.get(tokenKey);
    if (historyData && historyData.data.length > 0) {
      return historyData.data;
    }

    return null;
  };

  return (
    <div className='space-y-4'>
      {/* Token Selection */}
      <div className='bg-white rounded-lg shadow p-4'>
        <h3 className='text-base font-semibold mb-3'>
          Select Token for Details
        </h3>

        {/* Trending Tokens */}
        <div className='mb-3'>
          <h4 className='text-xs font-medium text-gray-600 mb-2'>
            🔥 Trending
          </h4>
          <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2'>
            {uniqueTrendingTokens.slice(0, 8).map(token => {
              const tokenData = getTokenData(token);
              return (
                <button
                  key={`trending-${token.token1Address}-${token.chainId}`}
                  onClick={() => handleTokenSelect(token)}
                  className={`p-2 text-xs rounded border transition-colors ${
                    selectedToken?.token1Address === token.token1Address
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className='font-medium'>{token.token1Symbol}</div>
                  <div className='text-gray-500'>
                    {formatPrice(parseFloat(token.price))}
                  </div>
                  <div
                    className={`text-xs ${getPriceChangeColor(parseFloat(token.diff24H || '0'))}`}
                  >
                    {getPriceChangeIcon(parseFloat(token.diff24H || '0'))}{' '}
                    {token.diff24H || '0'}%
                  </div>

                  {/* Mini Live Chart */}
                  <div className='mt-2 h-8'>
                    {tokenData && tokenData.length > 0 ? (
                      <PriceChart
                        data={tokenData}
                        width={80}
                        height={32}
                        color={
                          parseFloat(token.diff24H || '0') >= 0
                            ? '#10B981'
                            : '#EF4444'
                        }
                        showGrid={false}
                        showTooltip={false}
                      />
                    ) : (
                      <div className='h-8 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-xs'>
                        📊
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* New Tokens */}
        <div>
          <h4 className='text-xs font-medium text-gray-600 mb-2'>🆕 New</h4>
          <div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2'>
            {uniqueNewTokens.slice(0, 8).map(token => {
              const tokenData = getTokenData(token);
              return (
                <button
                  key={`new-${token.token1Address}-${token.chainId}`}
                  onClick={() => handleTokenSelect(token)}
                  className={`p-2 text-xs rounded border transition-colors ${
                    selectedToken?.token1Address === token.token1Address
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className='font-medium'>{token.token1Symbol}</div>
                  <div className='text-gray-500'>
                    {formatPrice(parseFloat(token.price))}
                  </div>
                  <div className='text-xs text-gray-400'>
                    {new Date(token.age).toLocaleDateString()}
                  </div>

                  {/* Mini Live Chart */}
                  <div className='mt-2 h-8'>
                    {tokenData && tokenData.length > 0 ? (
                      <PriceChart
                        data={tokenData}
                        width={80}
                        height={32}
                        color='#3B82F6'
                        showGrid={false}
                        showTooltip={false}
                      />
                    ) : (
                      <div className='h-8 bg-gray-100 rounded flex items-center justify-center text-gray-400 text-xs'>
                        📊
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Token */}
      {selectedToken && (
        <div className='bg-white rounded-lg shadow p-3'>
          <div className='flex items-center justify-between mb-3'>
            <div>
              <h2 className='text-base font-bold'>
                {selectedToken.token1Name}
              </h2>
              <p className='text-gray-600'>{selectedToken.token1Symbol}</p>
            </div>

            <div className='text-right'>
              <div className='text-sm text-gray-600'>Price</div>
              <div className='text-base font-bold'>
                ${formatPrice(parseFloat(selectedToken.price))}
              </div>
              <div
                className={`text-sm ${getPriceChangeColor(parseFloat(selectedToken.diff24H || '0'))}`}
              >
                {getPriceChangeIcon(parseFloat(selectedToken.diff24H || '0'))}{' '}
                {selectedToken.diff24H || '0'}%
              </div>
            </div>
          </div>

          <div className='grid grid-cols-3 gap-4 text-sm mb-4'>
            <div>
              <div className='text-gray-600'>Volume 24h</div>
              <div className='font-medium'>
                ${formatVolume(parseFloat(selectedToken.volume))}
              </div>
            </div>
            <div>
              <div className='text-gray-600'>MCap</div>
              <div className='font-medium'>
                ${formatVolume(parseFloat(selectedToken.currentMcap))}
              </div>
            </div>
            <div>
              <div className='text-gray-600'>Liquidity</div>
              <div className='font-medium'>
                ${formatVolume(parseFloat(selectedToken.liquidity))}
              </div>
            </div>
          </div>

          {/* Live Price Chart */}
          <div className='border-t pt-4'>
            <div className='flex items-center justify-between mb-3'>
              <h4 className='text-sm font-semibold'>
                Live Price Chart - {timeRange}
                {selectedTokenData && (
                  <span className='ml-2 text-xs text-gray-500 font-normal'>
                    ({selectedTokenData.data.length} points)
                  </span>
                )}
              </h4>
              <div className='flex items-center justify-between'>
                <div className='flex items-center space-x-2'>
                  {(['1H', '6H', '24H'] as const).map(range => (
                    <button
                      key={range}
                      onClick={() => setTimeRange(range)}
                      className={`px-3 py-1 text-xs rounded transition-colors ${
                        timeRange === range
                          ? 'bg-blue-500 text-white shadow-md'
                          : 'bg-gray-200 text-gray-600 hover:bg-gray-300 hover:shadow-sm'
                      }`}
                    >
                      {range}
                    </button>
                  ))}
                </div>

                <div className='text-xs text-gray-500'>
                  {tokensHistory.isLoading
                    ? 'Loading...'
                    : tokensHistory.isError
                      ? 'Error loading data'
                      : `${uniqueTokens.length} unique tokens loaded`}
                </div>
              </div>
            </div>

            {/* Chart Display */}
            <div className='h-48'>
              {selectedTokenData && selectedTokenData.data.length > 0 ? (
                <PriceChart
                  data={selectedTokenData.data}
                  timeRange={timeRange}
                  showTooltip={true}
                  width={400}
                  height={192}
                />
              ) : (
                <div className='h-48 bg-gray-50 rounded flex items-center justify-center text-gray-500'>
                  <div className='text-center'>
                    <div className='text-lg mb-2'>📊</div>
                    <div className='text-sm'>Waiting for live data...</div>
                    <div className='text-xs text-gray-400 mt-1'>
                      Data will appear as trades happen
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Instructions */}
      {!selectedToken && (
        <div className='bg-blue-50 border border-blue-200 rounded-lg p-4 text-center'>
          <h3 className='text-sm font-semibold text-blue-800 mb-1'>
            Select Token for Detailed Information
          </h3>
          <p className='text-blue-600 text-xs'>
            Click any token above to view details
          </p>
        </div>
      )}
    </div>
  );
}
