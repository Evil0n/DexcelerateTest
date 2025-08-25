import {
  ScannerResult,
  ScannerApiResponse,
  GetScannerResultParams,
  SupportedChainName,
} from '../types';

describe('Types and Interfaces', () => {
  describe('ScannerResult interface', () => {
    it('validates required properties', () => {
      const result: ScannerResult = {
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
      };

      expect(result.token1Address).toBe('0x123');
      expect(result.chainId).toBe(1);
      expect(result.token1Symbol).toBe('TEST');
      expect(result.price).toBe('0.001');
      expect(result.volume).toBe('1000000');
      expect(result.diff24H).toBe('5.5');
      expect(result.currentMcap).toBe('1000000');
      expect(result.liquidity).toBe('500000');
      expect(result.fdv).toBe('2000000');
      expect(result.txns).toBe(100);
      expect(result.buys).toBe(60);
      expect(result.sells).toBe(40);
      expect(result.makers).toBe(20);
      expect(result.contractVerified).toBe(true);
      expect(result.isFreezeAuthDisabled).toBe(true);
      expect(result.isMintAuthDisabled).toBe(true);
      expect(result.liquidityLocked).toBe(true);
      expect(result.honeyPot).toBe(false);
      expect(result.webLink).toBe('https://test.com');
      expect(result.discordLink).toBe('https://discord.gg/test');
      expect(result.telegramLink).toBe('https://t.me/test');
      expect(result.token1ImageUri).toBe('https://test.com/image.png');
      expect(result.percentChangeInLiquidity).toBe('2.5');
      expect(result.initialMcap).toBe('800000');
      expect(result.pairAddress).toBe('0xpair123');
    });

    it('allows optional properties to be undefined', () => {
      const result: ScannerResult = {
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
        contractVerified: false,
        isFreezeAuthDisabled: false,
        isMintAuthDisabled: false,
        liquidityLocked: false,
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
      };

      expect(result.webLink).toBeNull();
      expect(result.discordLink).toBeNull();
      expect(result.telegramLink).toBeNull();
      expect(result.token1ImageUri).toBeNull();
      expect(result.contractVerified).toBe(false);
      expect(result.isFreezeAuthDisabled).toBe(false);
      expect(result.isMintAuthDisabled).toBe(false);
      expect(result.liquidityLocked).toBe(false);
    });

    it('handles edge cases', () => {
      const result: ScannerResult = {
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
      };

      // Test edge cases
      expect(result.token1Address).toMatch(/^0x[a-fA-F0-9]+$/);
      expect(result.chainId).toBeGreaterThan(0);
      expect(result.price).toMatch(/^\d+\.?\d*$/);
      expect(result.volume).toMatch(/^\d+$/);
      expect(result.diff24H).toMatch(/^-?\d+\.?\d*$/);
      expect(result.currentMcap).toMatch(/^\d+$/);
      expect(result.liquidity).toMatch(/^\d+$/);
      expect(result.fdv).toMatch(/^\d+$/);
      expect(result.txns).toBeGreaterThanOrEqual(0);
      expect(result.buys).toBeGreaterThanOrEqual(0);
      expect(result.sells).toBeGreaterThanOrEqual(0);
      expect(result.makers).toBeGreaterThanOrEqual(0);
      expect(typeof result.contractVerified).toBe('boolean');
      expect(typeof result.isFreezeAuthDisabled).toBe('boolean');
      expect(typeof result.isMintAuthDisabled).toBe('boolean');
      expect(typeof result.liquidityLocked).toBe('boolean');
      expect(typeof result.honeyPot).toBe('boolean');
    });

    it('handles different data types correctly', () => {
      const result: ScannerResult = {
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
      };

      // Test data types
      expect(typeof result.token1Address).toBe('string');
      expect(typeof result.chainId).toBe('number');
      expect(typeof result.token1Symbol).toBe('string');
      expect(typeof result.token1Name).toBe('string');
      expect(typeof result.price).toBe('string');
      expect(typeof result.volume).toBe('string');
      expect(typeof result.diff24H).toBe('string');
      expect(typeof result.age).toBe('string');
      expect(typeof result.currentMcap).toBe('string');
      expect(typeof result.liquidity).toBe('string');
      expect(typeof result.fdv).toBe('string');
      expect(typeof result.txns).toBe('number');
      expect(typeof result.buys).toBe('number');
      expect(typeof result.sells).toBe('number');
      expect(typeof result.makers).toBe('number');
      expect(typeof result.contractVerified).toBe('boolean');
      expect(typeof result.isFreezeAuthDisabled).toBe('boolean');
      expect(typeof result.isMintAuthDisabled).toBe('boolean');
      expect(typeof result.liquidityLocked).toBe('boolean');
      expect(typeof result.honeyPot).toBe('boolean');
      expect(typeof result.webLink).toBe('string');
      expect(typeof result.discordLink).toBe('string');
      expect(typeof result.telegramLink).toBe('string');
      expect(typeof result.token1ImageUri).toBe('string');
      expect(typeof result.percentChangeInLiquidity).toBe('string');
      expect(typeof result.initialMcap).toBe('string');
      expect(typeof result.pairAddress).toBe('string');
    });

    it('handles different chain IDs correctly', () => {
      const chains = [1, 56, 137, 42161, 10, 8453, 1399811150];

      chains.forEach(chainId => {
        const result: ScannerResult = {
          token1Address: '0x123',
          chainId,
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
          webLink: null,
          discordLink: null,
          telegramLink: null,
          token1ImageUri: null,
          percentChangeInLiquidity: '0',
          initialMcap: '1000000',
          pairAddress: '0xpair123',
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
        };

        expect(result.chainId).toBe(chainId);
      });
    });

    it('handles different price formats', () => {
      const prices = ['0.0000001', '0.001', '1.0', '1000.50', '999999.99'];

      prices.forEach(price => {
        const result: ScannerResult = {
          token1Address: '0x123',
          chainId: 1,
          token1Symbol: 'TEST',
          token1Name: 'Test Token',
          price,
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
        };

        expect(result.price).toBe(price);
      });
    });

    it('handles different volume formats', () => {
      const volumes = ['0', '100', '1000', '1000000', '999999999'];

      volumes.forEach(volume => {
        const result: ScannerResult = {
          token1Address: '0x123',
          chainId: 1,
          token1Symbol: 'TEST',
          token1Name: 'Test Token',
          price: '0.001',
          volume,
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
        };

        expect(result.volume).toBe(volume);
      });
    });

    it('handles different percentage change formats', () => {
      const changes = [
        '-99.99',
        '-50.0',
        '-1.5',
        '0.0',
        '1.5',
        '50.0',
        '999.99',
      ];

      changes.forEach(change => {
        const result: ScannerResult = {
          token1Address: '0x123',
          chainId: 1,
          token1Symbol: 'TEST',
          token1Name: 'Test Token',
          price: '0.001',
          volume: '1000000',
          diff24H: change,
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
        };

        expect(result.diff24H).toBe(change);
      });
    });
  });

  describe('ScannerApiResponse interface', () => {
    it('validates ScannerApiResponse structure', () => {
      const mockResponse: ScannerApiResponse = {
        pairs: [
          {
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

      expect(mockResponse.pairs).toHaveLength(1);
      expect(mockResponse.totalRows).toBe(1);
      expect(mockResponse.success).toBe(true);
      expect(mockResponse.message).toBe('Success');
      expect(mockResponse.timestamp).toBeDefined();
    });

    it('validates error response structure', () => {
      const errorResponse: ScannerApiResponse = {
        pairs: [],
        totalRows: 0,
        success: false,
        message: 'Error occurred',
        error: 'Something went wrong',
        timestamp: Date.now().toString(),
      };

      expect(errorResponse.pairs).toHaveLength(0);
      expect(errorResponse.totalRows).toBe(0);
      expect(errorResponse.success).toBe(false);
      expect(errorResponse.message).toBe('Error occurred');
      expect(errorResponse.error).toBe('Something went wrong');
      expect(errorResponse.timestamp).toBeDefined();
    });

    it('validates generic response types', () => {
      const stringResponse: ScannerApiResponse<string> = {
        pairs: 'test string',
        totalRows: 1,
        success: true,
        message: 'Success',
        timestamp: Date.now().toString(),
      };

      const numberResponse: ScannerApiResponse<number> = {
        pairs: 42,
        totalRows: 1,
        success: true,
        message: 'Success',
        timestamp: Date.now().toString(),
      };

      expect(stringResponse.pairs).toBe('test string');
      expect(numberResponse.pairs).toBe(42);
      expect(stringResponse.totalRows).toBe(1);
      expect(numberResponse.totalRows).toBe(1);
    });
  });

  describe('GetScannerResultParams interface', () => {
    it('validates GetScannerResultParams structure', () => {
      const mockParams: GetScannerResultParams = {
        chain: 'ETH',
        orderBy: 'desc',
        rankBy: 'volume',
        timeFrame: '24H',
        page: 1,
        isNotHP: true,
        isVerified: false,
        minVol24H: 1000,
        maxVol24H: 1000000,
        minAge: 1,
        maxAge: 24,
        minLiq: 100000,
        maxLiq: 1000000,
        minBuys24H: 10,
        minSells24H: 5,
        minTxns24H: 20,
        dexes: ['uniswap', 'sushiswap'],
        virtualDexes: ['pancakeswap'],
        excludeHoneypots: true,
        minLiquidity: '100000',
        maxLiquidity: '1000000',
        minVolume: '50000',
        maxVolume: '500000',
      };

      expect(mockParams.chain).toBe('ETH');
      expect(mockParams.orderBy).toBe('desc');
      expect(mockParams.rankBy).toBe('volume');
      expect(mockParams.timeFrame).toBe('24H');
      expect(mockParams.page).toBe(1);
      expect(mockParams.isNotHP).toBe(true);
      expect(mockParams.isVerified).toBe(false);
      expect(mockParams.minVol24H).toBe(1000);
      expect(mockParams.maxVol24H).toBe(1000000);
      expect(mockParams.minAge).toBe(1);
      expect(mockParams.maxAge).toBe(24);
      expect(mockParams.minLiq).toBe(100000);
      expect(mockParams.maxLiq).toBe(1000000);
      expect(mockParams.minBuys24H).toBe(10);
      expect(mockParams.minSells24H).toBe(5);
      expect(mockParams.minTxns24H).toBe(20);
      expect(mockParams.dexes).toEqual(['uniswap', 'sushiswap']);
      expect(mockParams.virtualDexes).toEqual(['pancakeswap']);
      expect(mockParams.excludeHoneypots).toBe(true);
      expect(mockParams.minLiquidity).toBe('100000');
      expect(mockParams.maxLiquidity).toBe('1000000');
      expect(mockParams.minVolume).toBe('50000');
      expect(mockParams.maxVolume).toBe('500000');
    });

    it('validates partial parameters', () => {
      const partialParams: Partial<GetScannerResultParams> = {
        chain: 'BSC',
        maxAge: 12,
      };

      expect(partialParams.chain).toBe('BSC');
      expect(partialParams.maxAge).toBe(12);
      expect(partialParams.excludeHoneypots).toBeUndefined();
      expect(partialParams.minLiquidity).toBeUndefined();
      expect(partialParams.maxLiquidity).toBeUndefined();
      expect(partialParams.minVolume).toBeUndefined();
      expect(partialParams.maxVolume).toBeUndefined();
    });

    it('validates chain parameter types', () => {
      const validChains: SupportedChainName[] = ['ETH', 'BSC', 'BASE', 'SOL'];

      validChains.forEach(chain => {
        const params: GetScannerResultParams = {
          chain,
          maxAge: 24,
        };

        expect(params.chain).toBe(chain);
        expect(params.maxAge).toBe(24);
      });
    });

    it('validates numeric parameter ranges', () => {
      const testCases = [
        { minLiquidity: '100000', expected: '100000' },
        { maxLiquidity: '1000000', expected: '1000000' },
        { minVolume: '50000', expected: '50000' },
        { maxVolume: '500000', expected: '500000' },
      ];

      testCases.forEach(testCase => {
        const params: GetScannerResultParams = {
          minLiquidity: testCase.minLiquidity,
          maxLiquidity: testCase.maxLiquidity,
          minVolume: testCase.minVolume,
          maxVolume: testCase.maxVolume,
        };

        expect(params.minLiquidity).toBe(testCase.minLiquidity);
        expect(params.maxLiquidity).toBe(testCase.maxLiquidity);
        expect(params.minVolume).toBe(testCase.minVolume);
        expect(params.maxVolume).toBe(testCase.maxVolume);
      });
    });

    it('validates array parameters', () => {
      const mockResponse: ScannerApiResponse = {
        pairs: [
          {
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
            token0Symbol: 'WBNB',
            token1Decimals: '18',
            token1TotalSupplyFormatted: '2000000',
            top10Holdings: '0',
            twitterLink: null,
            buyFee: null,
            sellFee: null,
          } as ScannerResult,
        ],
        totalRows: 2,
        success: true,
        message: 'Success',
        timestamp: Date.now().toString(),
      };

      expect(mockResponse.pairs).toHaveLength(2);
      expect(mockResponse.totalRows).toBe(2);
      expect(mockResponse.pairs[0].token1Address).toBe('0x123');
      expect(mockResponse.pairs[1].token1Address).toBe('0x456');
      expect(mockResponse.pairs[0].chainId).toBe(1);
      expect(mockResponse.pairs[1].chainId).toBe(56);
    });

    it('validates parameter combinations', () => {
      const params: GetScannerResultParams = {
        chain: 'ETH',
        maxAge: 24,
      };

      // Test that the params object can be used in a function
      const testFunction = (params: GetScannerResultParams) => {
        if (params.chain && params.maxAge) {
          return params.chain + params.maxAge;
        }
        return 'default';
      };

      expect(testFunction(params)).toBe('ETH24');
    });
  });

  describe('Type compatibility', () => {
    it('allows ScannerResult to be used in arrays', () => {
      const results: ScannerResult[] = [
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
        },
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
          token0Symbol: 'WBNB',
          token1Decimals: '18',
          token1TotalSupplyFormatted: '2000000',
          top10Holdings: '0',
          twitterLink: null,
          buyFee: null,
          sellFee: null,
        },
      ];

      expect(results).toHaveLength(2);
      expect(results[0].token1Symbol).toBe('TEST1');
      expect(results[1].token1Symbol).toBe('TEST2');
    });

    it('allows ScannerApiResponse to wrap ScannerResult arrays', () => {
      const response: ScannerApiResponse<ScannerResult[]> = {
        pairs: [],
        totalRows: 0,
        success: true,
        message: 'Success',
        timestamp: Date.now().toString(),
      };

      expect(response.success).toBe(true);
      expect(Array.isArray(response.pairs)).toBe(true);
    });

    it('allows GetScannerResultParams to be used in function parameters', () => {
      const mockFunction = (params: GetScannerResultParams) => {
        return (params.chain || '') + (params.maxAge || '');
      };

      const result = mockFunction({ chain: 'ETH', maxAge: 24 });
      expect(result).toBe('ETH24');
    });
  });
});
