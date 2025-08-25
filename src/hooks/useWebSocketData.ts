import { useState, useEffect, useCallback } from 'react';
import {
  ScannerResult,
  TickEventPayload,
  PairStatsMsgData,
  SupportedChainName,
} from '../lib/types';
import { useTokenHistory } from './useTokenHistory';

// Helper function to convert chain name to chain ID
const chainNameToId = (chainName: SupportedChainName): number => {
  switch (chainName) {
    case 'ETH':
      return 1;
    case 'BSC':
      return 56;
    case 'BASE':
      return 8453;
    case 'SOL':
      return 900;
    default:
      return 1;
  }
};

export interface ChartDataPoint {
  timestamp: number;
  price: number;
  volume: number;
  change: number;
  liquidity?: number;
  mcap?: number;
}

export interface TokenChartData {
  token: ScannerResult;
  data: ChartDataPoint[];
  lastUpdate: number;
  priceHistory: ChartDataPoint[];
  volumeHistory: ChartDataPoint[];
}

export function useWebSocketData() {
  const [chartData, setChartData] = useState<Map<string, TokenChartData>>(
    new Map()
  );
  const [selectedToken, setSelectedToken] = useState<ScannerResult | null>(
    null
  );

  // Загружаем исторические данные для выбранного токена
  const selectedTokenHistory = useTokenHistory(selectedToken, '1H');

  // Автоматически подписываемся на все токены
  const subscribeToToken = useCallback(
    (token: ScannerResult) => {
      const tokenKey = `${token.token1Address}-${token.chainId}`;

      if (!chartData.has(tokenKey)) {
        // Создаем пустые данные для токена - они будут заполнены при загрузке истории
        setChartData(prev =>
          new Map(prev).set(tokenKey, {
            token,
            data: [],
            priceHistory: [],
            volumeHistory: [],
            lastUpdate: Date.now(),
          })
        );
      }
    },
    [chartData]
  );

  // Подписываемся на все токены в массиве
  const subscribeToTokens = useCallback(
    (tokens: ScannerResult[]) => {
      tokens.forEach(subscribeToToken);
    },
    [subscribeToToken]
  );

  // Обновляем данные токена при загрузке истории
  useEffect(() => {
    if (selectedToken && selectedTokenHistory.data) {
      const tokenKey = `${selectedToken.token1Address}-${selectedToken.chainId}`;

      setChartData(prev => {
        const newMap = new Map(prev);
        const existing = newMap.get(tokenKey);

        if (existing) {
          newMap.set(tokenKey, {
            ...existing,
            data: selectedTokenHistory.data,
            priceHistory: selectedTokenHistory.data,
            lastUpdate: Date.now(),
          });
        } else {
          newMap.set(tokenKey, {
            token: selectedToken,
            data: selectedTokenHistory.data,
            priceHistory: selectedTokenHistory.data,
            volumeHistory: selectedTokenHistory.data,
            lastUpdate: Date.now(),
          });
        }

        return newMap;
      });
    }
  }, [selectedToken, selectedTokenHistory.data]);

  // Обработка tick событий (обновления цен)
  const handleTickEvent = useCallback((tickData: TickEventPayload) => {
    setChartData(prev => {
      const newMap = new Map(prev);
      // Convert chain name to chain ID for consistent key generation
      const chainId = chainNameToId(tickData.pair.chain);
      const tokenKey = `${tickData.pair.token}-${chainId}`;
      const existing = newMap.get(tokenKey);

      if (existing && tickData.swaps.length > 0) {
        // Берем последний swap (не outlier)
        const latestSwap = tickData.swaps.filter(swap => !swap.isOutlier).pop();

        if (latestSwap) {
          const newPoint: ChartDataPoint = {
            timestamp: Date.now(),
            price: parseFloat(latestSwap.priceToken1Usd),
            volume:
              parseFloat(latestSwap.amountToken1) *
              parseFloat(latestSwap.priceToken1Usd),
            change: existing.data[existing.data.length - 1]?.change || 0,
            liquidity: existing.data[existing.data.length - 1]?.liquidity,
            mcap: existing.data[existing.data.length - 1]?.mcap,
          };

          const newData = [...existing.data, newPoint];

          // Ограничиваем количество точек
          if (newData.length > 100) {
            newData.splice(0, newData.length - 100);
          }

          newMap.set(tokenKey, {
            ...existing,
            data: newData,
            priceHistory: [...existing.priceHistory, newPoint],
            lastUpdate: Date.now(),
          });
        }
      }

      return newMap;
    });
  }, []);

  // Обработка pair-stats событий (обновления статистики)
  const handlePairStatsEvent = useCallback((statsData: PairStatsMsgData) => {
    setChartData(prev => {
      const newMap = new Map(prev);
      // Convert chain name to chain ID for consistent key generation
      const chainId = chainNameToId(statsData.pair.chain);
      const tokenKey = `${statsData.pair.token1Address}-${chainId}`;
      const existing = newMap.get(tokenKey);

      if (existing) {
        // Обновляем существующие данные с новой информацией
        const updatedData = existing.data.map(point => ({
          ...point,
        }));

        newMap.set(tokenKey, {
          ...existing,
          data: updatedData,
          lastUpdate: Date.now(),
        });
      }

      return newMap;
    });
  }, []);

  // Выбор токена для отслеживания
  const selectToken = useCallback(
    (token: ScannerResult) => {
      setSelectedToken(token);
      subscribeToToken(token);
    },
    [subscribeToToken]
  );

  // Получение данных для выбранного токена
  const selectedTokenData = selectedToken
    ? chartData.get(`${selectedToken.token1Address}-${selectedToken.chainId}`)
    : null;

  // Очистка данных для неактивных токенов
  const cleanupInactiveTokens = useCallback(() => {
    const now = Date.now();
    const maxAge = 30 * 60 * 1000; // 30 минут

    setChartData(prev => {
      const newMap = new Map(prev);

      for (const [key, data] of newMap.entries()) {
        if (now - data.lastUpdate > maxAge) {
          newMap.delete(key);
        }
      }

      return newMap;
    });
  }, []);

  // Периодическая очистка
  useEffect(() => {
    const interval = setInterval(cleanupInactiveTokens, 5 * 60 * 1000); // каждые 5 минут
    return () => clearInterval(interval);
  }, [cleanupInactiveTokens]);

  return {
    chartData,
    selectedToken,
    selectedTokenData,
    selectedTokenHistory,
    selectToken,
    subscribeToTokens,
    handleTickEvent,
    handlePairStatsEvent,
  };
}
