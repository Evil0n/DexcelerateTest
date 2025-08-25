import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const tokenAddress = searchParams.get('token');
    const chain = searchParams.get('chain');
    const timeRange = searchParams.get('timeRange') || '1H';

    if (!tokenAddress || !chain) {
      return NextResponse.json(
        { error: 'Missing required parameters: token and chain' },
        { status: 400 }
      );
    }

    // Validate timeRange
    if (!['1H', '6H', '24H'].includes(timeRange)) {
      return NextResponse.json(
        { error: 'Invalid timeRange. Must be 1H, 6H, or 24H' },
        { status: 400 }
      );
    }

    // Validate chain is a number
    if (isNaN(Number(chain))) {
      return NextResponse.json(
        { error: 'chain must be a number' },
        { status: 400 }
      );
    }

    // Fetching token history

    // Вычисляем временной диапазон
    const now = Date.now();
    let startTime: number;

    switch (timeRange) {
      case '1H':
        startTime = now - 60 * 60 * 1000; // 1 hour
        break;
      case '6H':
        startTime = now - 6 * 60 * 60 * 1000; // 6 hours
        break;
      case '24H':
        startTime = now - 24 * 60 * 60 * 1000; // 24 hours
        break;
      default:
        startTime = now - 60 * 60 * 1000; // default to 1 hour
    }

    // Создаем mock исторические данные (в реальном API здесь был бы запрос к базе данных)
    const mockHistoryData = generateMockHistoryData(startTime, now, timeRange);

    // Generated historical data points

    return NextResponse.json({
      success: true,
      data: mockHistoryData,
      token: tokenAddress,
      chain,
      timeRange,
      startTime: new Date(startTime).toISOString(),
      endTime: new Date(now).toISOString(),
    });
  } catch {
    // Token history API error
    return NextResponse.json(
      { error: 'Failed to fetch token history' },
      { status: 500 }
    );
  }
}

// Генерируем mock исторические данные
function generateMockHistoryData(
  startTime: number,
  endTime: number,
  timeRange: string
) {
  const dataPoints: Array<{
    timestamp: number;
    price: number;
    volume: number;
    change: number;
    liquidity?: number;
    mcap?: number;
  }> = [];

  // Базовые значения для генерации
  const basePrice = 0.0001 + Math.random() * 0.001; // $0.0001 - $0.0011
  const baseVolume = 1000 + Math.random() * 9000; // $1K - $10K
  const baseLiquidity = 50000 + Math.random() * 150000; // $50K - $200K
  const baseMcap = 100000 + Math.random() * 900000; // $100K - $1M

  // Определяем количество точек данных
  let pointCount: number;
  let timeStep: number;

  switch (timeRange) {
    case '1H':
      pointCount = 60; // каждую минуту
      timeStep = 60 * 1000;
      break;
    case '6H':
      pointCount = 72; // каждые 5 минут
      timeStep = 5 * 60 * 1000;
      break;
    case '24H':
      pointCount = 96; // каждые 15 минут
      timeStep = 15 * 60 * 1000;
      break;
    default:
      pointCount = 60;
      timeStep = 60 * 1000;
  }

  // Генерируем данные
  for (let i = 0; i < pointCount; i++) {
    const timestamp = startTime + i * timeStep;
    const progress = i / (pointCount - 1); // 0 to 1

    // Создаем реалистичное изменение цены
    const priceVariation = Math.sin(progress * Math.PI * 4) * 0.1; // волнообразное изменение
    const randomNoise = (Math.random() - 0.5) * 0.05; // случайный шум
    const price = basePrice * (1 + priceVariation + randomNoise);

    // Объем меняется в зависимости от цены
    const volumeVariation = 0.5 + Math.abs(priceVariation) * 2; // больше объема при изменении цены
    const volume = baseVolume * volumeVariation * (0.8 + Math.random() * 0.4);

    // Изменение цены в процентах
    const change = priceVariation * 100;

    // Ликвидность и MCap меняются медленнее
    const liquidity = baseLiquidity * (1 + priceVariation * 0.1);
    const mcap = baseMcap * (1 + priceVariation * 0.2);

    dataPoints.push({
      timestamp,
      price: Math.max(price, 0.000001), // минимальная цена $0.000001
      volume: Math.max(volume, 100), // минимальный объем $100
      change,
      liquidity: Math.max(liquidity, 10000), // минимальная ликвидность $10K
      mcap: Math.max(mcap, 50000), // минимальный MCap $50K
    });
  }

  return dataPoints;
}
