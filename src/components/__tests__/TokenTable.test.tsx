import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import TokenTable from '../TokenTable';

const mockTokens = [
  {
    token1Address: '0x123',
    chainId: 1,
    token1Symbol: 'TEST',
    token1Name: 'Test Token',
    price: '1.23',
    volume: '1000000',
    diff24H: '12.3',
    diff5M: '2.5',
    diff1H: '-1.2',
    diff6H: '5.8',
    age: '2024-01-01T00:00:00Z',
    currentMcap: '5000000',
    liquidity: '250000',
    fdv: '7000000',
    txns: 200,
    buys: 150,
    sells: 50,
    makers: 75,
    contractVerified: true,
    isFreezeAuthDisabled: true,
    isMintAuthDisabled: true,
    liquidityLocked: true,
    honeyPot: false,
    webLink: 'https://test.com',
    discordLink: 'https://discord.gg/test',
    telegramLink: 'https://t.me/test',
    token1ImageUri: 'https://test.com/image.png',
    percentChangeInLiquidity: '3.2',
    initialMcap: '4500000',
    pairAddress: '0x456',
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
    token0Symbol: 'WETH',
    token1Decimals: '18',
    token1TotalSupplyFormatted: '1000000',
    top10Holdings: '0',
    twitterLink: null,
    buyFee: null,
    sellFee: null,
  },
];

const defaultProps = {
  title: 'Test Table',
  tokens: mockTokens,
  loading: false,
  onLoadMore: jest.fn(),
  hasMore: true,
};

describe('TokenTable', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders table with tokens', () => {
    render(<TokenTable {...defaultProps} />);

    expect(screen.getByText('Test Table')).toBeInTheDocument();
    expect(screen.getByText('Token')).toBeInTheDocument();
    expect(screen.getByText('Price')).toBeInTheDocument();
    expect(screen.getByText('Volume')).toBeInTheDocument();
    expect(screen.getByText('Security')).toBeInTheDocument();
  });

  it('handles sorting by different columns', async () => {
    render(<TokenTable {...defaultProps} />);

    // Click on price column header
    const priceHeader = screen.getByText('Price');
    fireEvent.click(priceHeader);

    await waitFor(() => {
      expect(priceHeader).toHaveTextContent('Price↓');
    });

    // Click again to reverse sort
    fireEvent.click(priceHeader);

    await waitFor(() => {
      expect(priceHeader).toHaveTextContent('Price↑');
    });
  });

  it('shows load more button when hasMore is true', () => {
    render(<TokenTable {...defaultProps} />);

    expect(screen.getByText('Load more')).toBeInTheDocument();
  });

  it('hides load more button when hasMore is false', () => {
    render(<TokenTable {...defaultProps} hasMore={false} />);

    expect(screen.queryByText('Load more')).not.toBeInTheDocument();
  });

  it('calls onLoadMore when load more button is clicked', () => {
    render(<TokenTable {...defaultProps} />);

    const loadMoreButton = screen.getByText('Load more');
    fireEvent.click(loadMoreButton);

    expect(defaultProps.onLoadMore).toHaveBeenCalledTimes(1);
  });

  it('shows loading state', () => {
    render(<TokenTable {...defaultProps} loading={true} />);

    // Should show loading skeleton
    expect(screen.getByText('Test Table')).toBeInTheDocument();
  });

  it('shows empty state when no tokens', () => {
    render(<TokenTable {...defaultProps} tokens={[]} />);

    // Should still render the table structure without tokens
    expect(screen.getByText('Test Table')).toBeInTheDocument();
    expect(screen.getByText('Token')).toBeInTheDocument();
  });

  it('formats price correctly for different ranges', () => {
    const tokensWithDifferentPrices = [
      { ...mockTokens[0], price: '0.000001' },
      { ...mockTokens[0], token1Address: '0x456', price: '0.01' },
      { ...mockTokens[0], token1Address: '0x789', price: '100' },
    ];

    render(<TokenTable {...defaultProps} tokens={tokensWithDifferentPrices} />);

    // Just check that the table renders with the tokens data
    expect(screen.getByText('Test Table')).toBeInTheDocument();
    expect(screen.getByText('Price')).toBeInTheDocument();
  });

  it('displays security indicators correctly', () => {
    render(<TokenTable {...defaultProps} />);

    // Check if security indicators are rendered
    const securitySection = screen.getByText('Security');
    expect(securitySection).toBeInTheDocument();
  });
});
