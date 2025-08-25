import { renderHook, act } from '@testing-library/react';
import { useWebSocketData } from '../useWebSocketData';
import { ScannerResult } from '../../lib/types';

// Import the correct types from lib/types
import { TickEventPayload, PairStatsMsgData } from '../../lib/types';

// Mock useTokenHistory hook
jest.mock('../useTokenHistory', () => ({
  useTokenHistory: () => ({
    data: null,
    isLoading: false,
    isError: false,
  }),
}));

// Mock data
const mockToken: ScannerResult = {
  token1Address: '0x123',
  chainId: 1,
  token1Symbol: 'TEST',
  token1Name: 'Test Token',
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
} as ScannerResult;

describe('useWebSocketData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('initializes with empty state', () => {
    const { result } = renderHook(() => useWebSocketData());

    expect(result.current.chartData.size).toBe(0);
    expect(result.current.selectedToken).toBeNull();
    expect(result.current.selectedTokenData).toBeNull();
  });

  it('subscribes to token correctly', () => {
    const { result } = renderHook(() => useWebSocketData());

    act(() => {
      result.current.subscribeToTokens([mockToken]);
    });

    const tokenKey = `${mockToken.token1Address}-${mockToken.chainId}`;
    expect(result.current.chartData.has(tokenKey)).toBe(true);

    const tokenData = result.current.chartData.get(tokenKey);
    expect(tokenData).toBeDefined();
    expect(tokenData?.token).toEqual(mockToken);
    expect(tokenData?.data).toEqual([]);
  });

  it('subscribes to multiple tokens correctly', () => {
    const { result } = renderHook(() => useWebSocketData());

    const tokens = [
      mockToken,
      { ...mockToken, token1Address: '0x456', token1Symbol: 'TEST2' },
    ];

    act(() => {
      result.current.subscribeToTokens(tokens);
    });

    expect(result.current.chartData.size).toBe(2);

    tokens.forEach(token => {
      const tokenKey = `${token.token1Address}-${token.chainId}`;
      expect(result.current.chartData.has(tokenKey)).toBe(true);
    });
  });

  it('selects token correctly', () => {
    const { result } = renderHook(() => useWebSocketData());

    act(() => {
      result.current.selectToken(mockToken);
    });

    expect(result.current.selectedToken).toEqual(mockToken);
  });

  it('handles tick events correctly', () => {
    const { result } = renderHook(() => useWebSocketData());

    // First subscribe to token
    act(() => {
      result.current.subscribeToTokens([mockToken]);
    });

    const mockTickData: TickEventPayload = {
      pair: {
        pair: '0xpair123',
        token: mockToken.token1Address,
        chain: 'ETH',
      },
      swaps: [
        {
          timestamp: '2024-01-01T00:00:00Z',
          addressTo: '0x123',
          addressFrom: '0x456',
          token0Address: '0x789',
          amountToken0: '1000',
          amountToken1: '1000',
          priceToken0Usd: '0.0012',
          priceToken1Usd: '0.0012',
          tokenInAddress: '0x789',
          isOutlier: false,
        },
      ],
    };

    act(() => {
      result.current.handleTickEvent(mockTickData as TickEventPayload);
    });

    // But the subscription uses token1Address-chainId, so we need to check that key
    const subscriptionKey = `${mockToken.token1Address}-${mockToken.chainId}`;
    const tokenData = result.current.chartData.get(subscriptionKey);

    // The tick event should add data to the chart
    expect(tokenData?.data.length).toBeGreaterThan(0);
    expect(tokenData?.data[0].price).toBe(0.0012);
  });

  it('handles pair stats events correctly', () => {
    const { result } = renderHook(() => useWebSocketData());

    // First subscribe to token
    act(() => {
      result.current.subscribeToTokens([mockToken]);
    });

    const mockStatsData: PairStatsMsgData = {
      pair: {
        token1Address: mockToken.token1Address,
        chain: 'ETH',
        mintAuthorityRenounced: false,
        freezeAuthorityRenounced: true,
        token1IsHoneypot: true,
        isVerified: false,
        // Add required properties for ScannerPairDetails
        token1SniperWalletToTotalSupplyRatio: '0.1',
        token1BundlerWalletToTotalSupplyRatio: '0.1',
        traders: 10,
        bundlers: 2,
        burnedSupply: '1000000',
        dexPaid: false,
        fdv: '1000000',
        insiders: 1,
        pairAddress: '0xpair123',
        pairCreatedAt: '2024-01-01T00:00:00Z',
        pairMarketcapUsd: '1000000',
        pairPrice0Usd: '0.001',
        pairPrice1Usd: '0.001',
        pairReserves0: '1000000',
        pairReserves0Usd: '1000',
        pairReserves1: '1000000',
        pairReserves1Usd: '1000',
        pairTotalSupply: '1000000',
        renounced: false,
        routerAddress: '0xrouter123',
        routerType: 'v2',
        snipers: 1,
        token0Address: '0xtoken0',
        token0Decimals: 18,
        token0Symbol: 'TOKEN0',
        token1Decimals: 18,
        token1IsProxy: false,
        token1Name: 'Test Token',
        token1Symbol: 'TEST',
        token1TotalSupply: '1000000',
        token1TotalSupplyFormatted: '1000000',
        migratedFromVirtualRouter: null,
        virtualRouterType: null,
      },
      pairStats: {
        fiveMin: {
          buyVolume: '1000',
          buyers: 5,
          buys: 10,
          change: '5.5',
          diff: '5.5',
          first: '0.001',
          last: '0.001',
          makers: 3,
          sellVolume: '500',
          sellers: 3,
          sells: 5,
          txns: 15,
          volume: '1500',
        },
        oneHour: {
          buyVolume: '1000',
          buyers: 5,
          buys: 10,
          change: '5.5',
          diff: '5.5',
          first: '0.001',
          last: '0.001',
          makers: 3,
          sellVolume: '500',
          sellers: 3,
          sells: 5,
          txns: 15,
          volume: '1500',
        },
        sixHour: {
          buyVolume: '1000',
          buyers: 5,
          buys: 10,
          change: '5.5',
          diff: '5.5',
          first: '0.001',
          last: '0.001',
          makers: 3,
          sellVolume: '500',
          sellers: 3,
          sells: 5,
          txns: 15,
          volume: '1500',
        },
        twentyFourHour: {
          buyVolume: '1000',
          buyers: 5,
          buys: 10,
          change: '5.5',
          diff: '5.5',
          first: '0.001',
          last: '0.001',
          makers: 3,
          sellVolume: '500',
          sellers: 3,
          sells: 5,
          txns: 15,
          volume: '1500',
        },
      },
      migrationProgress: '0%',
      callCount: 100,
    };

    act(() => {
      result.current.handlePairStatsEvent(mockStatsData as PairStatsMsgData);
    });

    // But the subscription uses token1Address-chainId, so we need to check that key
    const subscriptionKey = `${mockToken.token1Address}-${mockToken.chainId}`;
    const tokenData = result.current.chartData.get(subscriptionKey);

    expect(tokenData).toBeDefined();
    expect(tokenData?.lastUpdate).toBeGreaterThan(0);
  });

  it('prevents duplicate subscriptions', () => {
    const { result } = renderHook(() => useWebSocketData());

    act(() => {
      result.current.subscribeToTokens([mockToken]);
    });

    act(() => {
      result.current.subscribeToTokens([mockToken]);
    });

    expect(result.current.chartData.size).toBe(1);
  });

  it('handles empty tick events gracefully', () => {
    const { result } = renderHook(() => useWebSocketData());

    act(() => {
      result.current.subscribeToTokens([mockToken]);
    });

    const emptyTickData: TickEventPayload = {
      pair: {
        pair: '0xpair123',
        token: mockToken.token1Address,
        chain: 'ETH',
      },
      swaps: [],
    };

    act(() => {
      result.current.handleTickEvent(emptyTickData);
    });

    // But the subscription uses token1Address-chainId, so we need to check that key
    const subscriptionKey = `${mockToken.token1Address}-${mockToken.chainId}`;
    const tokenData = result.current.chartData.get(subscriptionKey);

    // Should not add data when no swaps
    expect(tokenData?.data.length).toBe(0);
  });

  it('handles outlier swaps correctly', () => {
    const { result } = renderHook(() => useWebSocketData());

    act(() => {
      result.current.subscribeToTokens([mockToken]);
    });

    const outlierTickData: TickEventPayload = {
      pair: {
        pair: '0xpair123',
        token: mockToken.token1Address,
        chain: 'ETH',
      },
      swaps: [
        {
          timestamp: '2024-01-01T00:00:00Z',
          addressTo: '0x123',
          addressFrom: '0x456',
          token0Address: '0x789',
          amountToken0: '1',
          amountToken1: '1',
          priceToken0Usd: '0.0012',
          priceToken1Usd: '0.0012',
          tokenInAddress: '0x789',
          isOutlier: true, // This should be filtered out
        },
      ],
    };

    act(() => {
      result.current.handleTickEvent(outlierTickData);
    });

    // But the subscription uses token1Address-chainId, so we need to check that key
    const subscriptionKey = `${mockToken.token1Address}-${mockToken.chainId}`;
    const tokenData = result.current.chartData.get(subscriptionKey);

    // Should not add outlier data
    expect(tokenData?.data.length).toBe(0);
  });

  it('returns correct interface', () => {
    const { result } = renderHook(() => useWebSocketData());

    expect(result.current).toHaveProperty('chartData');
    expect(result.current).toHaveProperty('selectedToken');
    expect(result.current).toHaveProperty('selectedTokenData');
    expect(result.current).toHaveProperty('selectedTokenHistory');
    expect(result.current).toHaveProperty('selectToken');
    expect(result.current).toHaveProperty('subscribeToTokens');
    expect(result.current).toHaveProperty('handleTickEvent');
    expect(result.current).toHaveProperty('handlePairStatsEvent');
  });

  it('handles token selection and subscription', () => {
    const { result } = renderHook(() => useWebSocketData());

    act(() => {
      result.current.selectToken(mockToken);
    });

    expect(result.current.selectedToken).toEqual(mockToken);

    // Should also subscribe to the token
    const tokenKey = `${mockToken.token1Address}-${mockToken.chainId}`;
    expect(result.current.chartData.has(tokenKey)).toBe(true);
  });
});
