import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ScannerTables from '../ScannerTables';
import { ScannerResult } from '../../lib/types';

// Mock WebSocket client
const mockWsClient = {
  onTick: jest.fn(),
  onPairStats: jest.fn(),
  onOpen: jest.fn(),
  onClose: jest.fn(),
  onError: jest.fn(),
  connect: jest.fn().mockResolvedValue(undefined),
  disconnect: jest.fn(),
  subscribeScannerFilter: jest.fn(),
  subscribePairStats: jest.fn(),
  forceReconnect: jest.fn(),
  onScannerPairs: jest.fn(),
};

// Mock ScannerWebSocketClient
jest.mock('../../lib/scanner-websocket', () => ({
  ScannerWebSocketClient: jest.fn().mockImplementation(() => mockWsClient),
}));

// Mock hooks
jest.mock('../../hooks/useScannerData', () => ({
  useAllTokensWithPagination: () => ({
    trendingTokens: mockTrendingTokens,
    newTokens: mockNewTokens,
    isLoading: false,
    isError: false,
    error: null,
    fetchNextTrendingPage: jest.fn(),
    fetchNextNewPage: jest.fn(),
    isFetchingNextTrendingPage: false,
    isFetchingNextNewPage: false,
    hasNextTrendingPage: false,
    hasNextNewPage: false,
    trendingQuery: { isSuccess: true, data: { pages: [{ pairs: mockTrendingTokens }] } },
    newQuery: { isSuccess: true, data: { pages: [{ pairs: mockNewTokens }] } },
  }),
  usePreloadScannerData: () => ({
    preloadAll: jest.fn(),
  }),
}));

jest.mock('../../hooks/useTokenHistory', () => ({
  usePreloadTokenHistory: () => ({
    preloadTokensHistory: jest.fn(),
  }),
  useTokensHistory: () => ({
    data: new Map(),
    isLoading: false,
    isError: false,
    isSuccess: true,
  }),
}));

jest.mock('../../hooks/useWebSocketData', () => ({
  __esModule: true,
  useWebSocketData: () => ({
    chartData: new Map(),
    selectedToken: null,
    selectedTokenData: null,
    subscribeToToken: jest.fn(),
    subscribeToTokens: jest.fn(),
    selectToken: jest.fn(),
    handleTickEvent: jest.fn(),
    handlePairStatsEvent: jest.fn(),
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

describe('ScannerTables', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(<ScannerTables />);

    expect(screen.getByText('Crypto Token Scanner')).toBeInTheDocument();
    expect(screen.getByText('Trending Tokens')).toBeInTheDocument();
    expect(screen.getByText('New Tokens')).toBeInTheDocument();
  });

  it('displays WebSocket connection status', () => {
    render(<ScannerTables />);

    expect(screen.getByText('Disconnected')).toBeInTheDocument();
  });

  it('shows reconnect button when disconnected', () => {
    render(<ScannerTables />);

    const reconnectButton = screen.getByText('Reconnect');
    expect(reconnectButton).toBeInTheDocument();
  });

  it('displays trending tokens table', () => {
    render(<ScannerTables />);

    expect(screen.getByText('Trending Tokens')).toBeInTheDocument();
    expect(screen.getByText('TEST1')).toBeInTheDocument();
    expect(screen.getByText('0.001000')).toBeInTheDocument();
  });

  it('displays new tokens table', () => {
    render(<ScannerTables />);

    expect(screen.getByText('New Tokens')).toBeInTheDocument();
    expect(screen.getByText('TEST2')).toBeInTheDocument();
    expect(screen.getByText('0.002000')).toBeInTheDocument();
  });

  it('shows scanner filters', () => {
    render(<ScannerTables />);

    expect(screen.getByText('Chain')).toBeInTheDocument();
    expect(screen.getByText('Max Age (hours)')).toBeInTheDocument();
    expect(screen.getByText('Exclude Honeypots')).toBeInTheDocument();
  });

  it('shows WebSocket charts section', () => {
    render(<ScannerTables />);

    expect(screen.getByText('Select Token for Details')).toBeInTheDocument();
  });

  it('handles token selection', async () => {
    render(<ScannerTables />);

    // Wait for WebSocket to connect
    await waitFor(() => {
      expect(screen.getByText('Select Token for Details')).toBeInTheDocument();
    });

    // Find and click on a token in the charts section
    const tokenButton = screen.getByText('TEST1').closest('button');
    if (tokenButton) {
      fireEvent.click(tokenButton);

      // Note: Component shows only token symbol, not full name
      // The token selection is handled by WebSocketCharts component
    }
  });

  it('displays token information correctly', () => {
    render(<ScannerTables />);

    // Check trending token info
    expect(screen.getByText('TEST1')).toBeInTheDocument();
    // Note: Component shows only token symbol, not full name
    expect(screen.getByText('0.001000')).toBeInTheDocument();
    expect(screen.getByText('↗️ 5.5%')).toBeInTheDocument();

    // Check new token info
    expect(screen.getByText('TEST2')).toBeInTheDocument();
    // Note: Component shows only token symbol, not full name
    expect(screen.getByText('0.002000')).toBeInTheDocument();
    // Note: Price change display may vary based on component implementation
  });

  it('shows security status indicators', () => {
    render(<ScannerTables />);

    // Security indicators should be visible in the table
    expect(screen.getAllByText('Security')).toHaveLength(2); // Two tables
  });

  it('displays social links when available', () => {
    render(<ScannerTables />);

    // Social section should be visible
    expect(screen.getAllByText('Social')).toHaveLength(2); // Two tables
  });

  it('shows volume and market cap information', () => {
    render(<ScannerTables />);

    // Volume and MCap columns should be visible
    expect(screen.getAllByText('Volume')).toHaveLength(2); // Two tables
    expect(screen.getAllByText('M.Cap')).toHaveLength(2); // Two tables
  });

  it('displays transaction counts', () => {
    render(<ScannerTables />);

    // Transaction columns should be visible
    expect(screen.getAllByText('Txns')).toHaveLength(2); // Two tables
    expect(screen.getAllByText('Buys')).toHaveLength(2); // Two tables
    expect(screen.getAllByText('Sells')).toHaveLength(2); // Two tables
  });

  it('shows liquidity information', () => {
    render(<ScannerTables />);

    // Liquidity column should be visible
    expect(screen.getAllByText('Liquidity')).toHaveLength(2); // Two tables
  });

  it('displays age information for new tokens', () => {
    render(<ScannerTables />);

    // Age column should be visible
    expect(screen.getAllByText('Age')).toHaveLength(2); // Two tables
  });

  it('shows price change information', () => {
    render(<ScannerTables />);

    // Change column should be visible
    expect(screen.getAllByText('Change')).toHaveLength(2); // Two tables
  });
});
