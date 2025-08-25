import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import WebSocketCharts from '../WebSocketCharts';
import { ScannerResult } from '../../lib/types';
import { ScannerWebSocketClient } from '../../lib/scanner-websocket';

// Mock WebSocket client
const mockWsClient = {
  onTick: jest.fn(),
  onPairStats: jest.fn(),
  onOpen: jest.fn(),
  onClose: jest.fn(),
  onError: jest.fn(),
  connect: jest.fn(),
  disconnect: jest.fn(),
  subscribeScannerFilter: jest.fn(),
  subscribePairStats: jest.fn(),
  forceReconnect: jest.fn(),
} as unknown as ScannerWebSocketClient;

// Mock hooks
let mockSelectedToken: ScannerResult | null = null;
const mockSelectToken = jest.fn();

jest.mock('../../hooks/useWebSocketData', () => ({
  __esModule: true,
  useWebSocketData: () => ({
    chartData: new Map(),
    selectedToken: mockSelectedToken,
    selectedTokenData: mockSelectedToken
      ? {
          data: [],
          pairStats: {
            token1IsHoneypot: false,
            isVerified: false,
            mintAuthorityRenounced: false,
            freezeAuthorityRenounced: false,
          },
        }
      : null,
    subscribeToToken: jest.fn(),
    subscribeToTokens: jest.fn(),
    selectToken: mockSelectToken,
    handleTickEvent: jest.fn(),
    handlePairStatsEvent: jest.fn(),
  }),
}));

jest.mock('../../hooks/useTokenHistory', () => ({
  useTokenHistory: () => ({
    data: null,
    isLoading: false,
    isError: false,
  }),
  useTokensHistory: () => ({
    data: new Map(),
    isLoading: false,
    isError: false,
  }),
  usePreloadTokenHistory: () => ({
    preloadTokensHistory: jest.fn(),
  }),
}));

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
  } as ScannerResult,
];

describe('WebSocketCharts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockSelectedToken = null;
    mockSelectToken.mockImplementation(token => {
      mockSelectedToken = token;
    });
  });

  it('renders without crashing', () => {
    render(
      <WebSocketCharts
        trendingTokens={mockTrendingTokens}
        newTokens={mockNewTokens}
        onTokenSelect={jest.fn()}
        wsClient={mockWsClient}
      />
    );

    expect(screen.getByText('Select Token for Details')).toBeInTheDocument();
    expect(screen.getByText('🔥 Trending')).toBeInTheDocument();
    expect(screen.getByText('🆕 New')).toBeInTheDocument();
  });

  it('displays trending tokens correctly', () => {
    render(
      <WebSocketCharts
        trendingTokens={mockTrendingTokens}
        newTokens={mockNewTokens}
        onTokenSelect={jest.fn()}
        wsClient={mockWsClient}
      />
    );

    expect(screen.getByText('TEST1')).toBeInTheDocument();
    expect(screen.getByText('0.001000')).toBeInTheDocument();
    expect(screen.getByText('↗️ 5.5%')).toBeInTheDocument();
  });

  it('displays new tokens correctly', () => {
    render(
      <WebSocketCharts
        trendingTokens={mockTrendingTokens}
        newTokens={mockNewTokens}
        onTokenSelect={jest.fn()}
        wsClient={mockWsClient}
      />
    );

    expect(screen.getByText('TEST2')).toBeInTheDocument();
    expect(screen.getByText('0.002000')).toBeInTheDocument();
    expect(screen.getByText('1/1/2024')).toBeInTheDocument();
  });

  it('calls onTokenSelect when token is clicked', () => {
    const mockOnTokenSelect = jest.fn();

    render(
      <WebSocketCharts
        trendingTokens={mockTrendingTokens}
        newTokens={mockNewTokens}
        onTokenSelect={mockOnTokenSelect}
        wsClient={mockWsClient}
      />
    );

    const tokenButton = screen.getByText('TEST1').closest('button');
    fireEvent.click(tokenButton!);

    expect(mockOnTokenSelect).toHaveBeenCalledWith(mockTrendingTokens[0]);
  });

  it('shows selected token details when token is selected', async () => {
    const mockOnTokenSelect = jest.fn();

    // Set selected token first
    mockSelectedToken = mockTrendingTokens[0];

    render(
      <WebSocketCharts
        trendingTokens={mockTrendingTokens}
        newTokens={mockNewTokens}
        onTokenSelect={mockOnTokenSelect}
        wsClient={mockWsClient}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Test Token 1')).toBeInTheDocument();
      expect(screen.getByText('TEST1', { selector: 'p' })).toBeInTheDocument();
      expect(screen.getByText('Live Price Chart - 1H')).toBeInTheDocument();
    });
  });

  it('changes time range when buttons are clicked', async () => {
    const mockOnTokenSelect = jest.fn();

    // Set selected token first
    mockSelectedToken = mockTrendingTokens[0];

    render(
      <WebSocketCharts
        trendingTokens={mockTrendingTokens}
        newTokens={mockNewTokens}
        onTokenSelect={mockOnTokenSelect}
        wsClient={mockWsClient}
      />
    );

    // Verify initial time range
    await waitFor(() => {
      expect(screen.getByText('Live Price Chart - 1H')).toBeInTheDocument();
    });

    // Click on 6H button
    const sixHourButton = screen.getByText('6H');
    fireEvent.click(sixHourButton);

    await waitFor(() => {
      expect(screen.getByText('Live Price Chart - 6H')).toBeInTheDocument();
    });

    // Click on 24H button
    const twentyFourHourButton = screen.getByText('24H');
    fireEvent.click(twentyFourHourButton);

    await waitFor(() => {
      expect(screen.getByText('Live Price Chart - 24H')).toBeInTheDocument();
    });
  });

  it('shows instructions when no token is selected', () => {
    render(
      <WebSocketCharts
        trendingTokens={mockTrendingTokens}
        newTokens={mockNewTokens}
        onTokenSelect={jest.fn()}
        wsClient={mockWsClient}
      />
    );

    expect(
      screen.getByText('Select Token for Detailed Information')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Click any token above to view details')
    ).toBeInTheDocument();
  });

  it('handles empty token arrays gracefully', () => {
    render(
      <WebSocketCharts
        trendingTokens={[]}
        newTokens={[]}
        onTokenSelect={jest.fn()}
        wsClient={mockWsClient}
      />
    );

    expect(screen.getByText('Select Token for Details')).toBeInTheDocument();
    expect(screen.getByText('🔥 Trending')).toBeInTheDocument();
    expect(screen.getByText('🆕 New')).toBeInTheDocument();
  });
});
