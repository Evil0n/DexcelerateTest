'use client';

import { useEffect, useRef, useState, useMemo } from 'react';

import { ChartDataPoint } from '../hooks/useWebSocketData';

interface PriceChartProps {
  data: ChartDataPoint[] | null;
  width?: number;
  height?: number;
  color?: string;
  showGrid?: boolean;
  showTooltip?: boolean;
  timeRange?: '1H' | '6H' | '24H';
}

export default function PriceChart({
  data,
  width = 120,
  height = 40,
  color = '#3B82F6',
  showGrid = false,
  timeRange = '1H',
}: PriceChartProps) {
  // Filter data based on timeRange
  const filteredData = useMemo(() => {
    if (!data || data.length === 0) {
      // No data provided
      return [];
    }

    // Валидация данных
    const validData = data.filter(
      point =>
        point &&
        typeof point.timestamp === 'number' &&
        typeof point.price === 'number' &&
        point.price > 0 &&
        !isNaN(point.price)
    );

    if (validData.length === 0) {
      // No valid data points after filtering
      return [];
    }

    const baseTime = validData[validData.length - 1]?.timestamp || Date.now();
    let cutoffTime: number;

    switch (timeRange) {
      case '1H':
        cutoffTime = baseTime - 60 * 60 * 1000; // 1 hour
        break;
      case '6H':
        cutoffTime = baseTime - 6 * 60 * 60 * 1000; // 6 hours
        break;
      case '24H':
        cutoffTime = baseTime - 24 * 60 * 60 * 1000; // 24 hours
        break;
      default:
        cutoffTime = baseTime - 60 * 60 * 1000;
    }

    const filtered = validData.filter(point => point.timestamp >= cutoffTime);
    const sorted = filtered.sort((a, b) => a.timestamp - b.timestamp);

    return sorted;
  }, [data, timeRange]);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredPoint, setHoveredPoint] = useState<ChartDataPoint | null>(null);

  useEffect(() => {
    if (!canvasRef.current || filteredData.length === 0) {
      return;
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Extract price data from ChartDataPoint array
    const prices = filteredData.map(point => point.price);

    // Calculate price range
    const minPrice = Math.min(...prices);
    const maxPrice = Math.max(...prices);
    const priceRange = maxPrice - minPrice || 1;

    // Calculate scaling factors
    const xStep = width / (filteredData.length - 1);
    const yScale = height / priceRange;

    // Draw grid if enabled
    if (showGrid) {
      ctx.strokeStyle = '#374151';
      ctx.lineWidth = 0.5;

      // Vertical grid lines
      for (let i = 0; i <= 4; i++) {
        const x = (width / 4) * i;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }

      // Horizontal grid lines
      for (let i = 0; i <= 3; i++) {
        const y = (height / 3) * i;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    }

    // Draw price line
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    filteredData.forEach((point, index) => {
      const x = index * xStep;
      const y = height - (point.price - minPrice) * yScale;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Draw area fill
    ctx.fillStyle = `${color}20`;
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    // Draw price points on hover
    if (isHovered) {
      ctx.fillStyle = color;
      filteredData.forEach((point, index) => {
        const x = index * xStep;
        const y = height - (point.price - minPrice) * yScale;

        ctx.beginPath();
        ctx.arc(x, y, 2, 0, 2 * Math.PI);
        ctx.fill();
      });
    }
  }, [filteredData, width, height, color, showGrid, isHovered]);

  const handleMouseEnter = () => setIsHovered(true);
  const handleMouseLeave = () => setIsHovered(false);

  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!filteredData.length) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const xIndex = Math.floor((x / width) * (filteredData.length - 1));

    if (xIndex >= 0 && xIndex < filteredData.length) {
      setHoveredPoint(filteredData[xIndex]);
    }
  };

  // Если нет данных, показываем placeholder
  if (!filteredData || filteredData.length === 0) {
    return (
      <div
        className='flex items-center justify-center text-gray-400 text-xs'
        style={{ width, height }}
      >
        No data
      </div>
    );
  }

  return (
    <div className='relative'>
      <canvas
        ref={canvasRef}
        width={width}
        height={height}
        className='cursor-pointer'
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onMouseMove={handleMouseMove}
      />

      {/* Enhanced tooltip on hover */}
      {isHovered && hoveredPoint && (
        <div className='absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-800 text-white text-xs rounded shadow-lg z-10 min-w-[120px]'>
          <div className='font-medium'>${hoveredPoint.price.toFixed(6)}</div>
          <div className='text-gray-300'>
            {new Date(hoveredPoint.timestamp).toLocaleTimeString()}
          </div>
          <div className='text-gray-300'>
            Vol: ${hoveredPoint.volume.toFixed(2)}
          </div>
          {hoveredPoint.change !== 0 && (
            <div
              className={`${hoveredPoint.change > 0 ? 'text-green-400' : 'text-red-400'}`}
            >
              {hoveredPoint.change > 0 ? '+' : ''}
              {hoveredPoint.change.toFixed(2)}%
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// Hook for working with WebSocket price data
export const useWebSocketPriceData = (
  chartData: ChartDataPoint[],
  timeRange: '1H' | '6H' | '24H' = '1H'
) => {
  // Use useMemo to calculate filtered data
  const filteredData = useMemo(() => {
    if (!chartData || chartData.length === 0) {
      return [];
    }

    // Use stable time for filtering
    const baseTime = chartData[chartData.length - 1]?.timestamp || Date.now();
    let cutoffTime: number;

    switch (timeRange) {
      case '1H':
        cutoffTime = baseTime - 60 * 60 * 1000; // 1 hour
        break;
      case '6H':
        cutoffTime = baseTime - 6 * 60 * 60 * 1000; // 6 hours
        break;
      case '24H':
        cutoffTime = baseTime - 24 * 60 * 60 * 1000; // 24 hours
        break;
      default:
        cutoffTime = baseTime - 60 * 60 * 1000;
    }

    // Filter data by time range
    const filtered = chartData.filter(point => point.timestamp >= cutoffTime);

    // Sort by time
    return filtered.sort((a, b) => a.timestamp - b.timestamp);
  }, [chartData, timeRange]);

  return filteredData;
};
