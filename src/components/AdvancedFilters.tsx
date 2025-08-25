'use client';

import { useState, useEffect } from 'react';

interface AdvancedFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onReset?: () => void;
}

interface FilterState {
  chain?: string | null;
  maxAge: number;
  excludeHoneypots: boolean;
  minVolume: number;
  maxVolume: number;
  minMcap: number;
  maxMcap: number;
  minPrice: number;
  maxPrice: number;
  minLiquidity: number;
  maxLiquidity: number;
  priceChangeRange: {
    min: number;
    max: number;
  };
  transactionFilters: {
    minBuys: number;
    minSells: number;
    buySellRatio: number;
  };
  auditFilters: {
    verifiedOnly: boolean;
    nonMintable: boolean;
    nonFreezable: boolean;
    nonHoneypot: boolean;
  };
  timeRange: {
    start: string;
    end: string;
  };
}

const defaultFilters: FilterState = {
  chain: null,
  maxAge: 24,
  excludeHoneypots: true,
  minVolume: 0,
  maxVolume: 1000000000,
  minMcap: 0,
  maxMcap: 1000000000,
  minPrice: 0,
  maxPrice: 1000000,
  minLiquidity: 0,
  maxLiquidity: 1000000000,
  priceChangeRange: {
    min: -100,
    max: 100,
  },
  transactionFilters: {
    minBuys: 0,
    minSells: 0,
    buySellRatio: 0,
  },
  auditFilters: {
    verifiedOnly: false,
    nonMintable: false,
    nonFreezable: false,
    nonHoneypot: true,
  },
  timeRange: {
    start: new Date(Date.now() - 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 16),
    end: new Date().toISOString().slice(0, 16),
  },
};

export default function AdvancedFilters({
  filters,
  onFiltersChange,
  onReset,
}: AdvancedFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [localFilters, setLocalFilters] = useState<FilterState>(filters);

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleFilterChange = (key: keyof FilterState, value: unknown) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleNestedFilterChange = (
    parentKey: keyof FilterState,
    childKey: string,
    value: unknown
  ) => {
    const parentValue = localFilters[parentKey];
    if (typeof parentValue === 'object' && parentValue !== null) {
      const newFilters = {
        ...localFilters,
        [parentKey]: {
          ...parentValue,
          [childKey]: value,
        },
      };
      setLocalFilters(newFilters);
      onFiltersChange(newFilters);
    }
  };

  const handleReset = () => {
    setLocalFilters(defaultFilters);
    onFiltersChange(defaultFilters);
    onReset?.();
  };

  const formatNumber = (value: number) => {
    if (value >= 1e9) return `${(value / 1e9).toFixed(2)}B`;
    if (value >= 1e6) return `${(value / 1e6).toFixed(2)}M`;
    if (value >= 1e3) return `${(value / 1e3).toFixed(2)}K`;
    return value.toString();
  };

  return (
    <div className='bg-gray-800 rounded-lg border border-gray-700'>
      {/* Header with expand/collapse */}
      <div
        className='p-4 cursor-pointer hover:bg-gray-700 transition-colors'
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className='flex items-center justify-between'>
          <h3 className='text-lg font-semibold text-white'>Advanced Filters</h3>
          <div className='flex items-center space-x-2'>
            <span className='text-sm text-gray-400'>
              {
                Object.values(localFilters).filter(
                  v => v !== null && v !== 0 && v !== false
                ).length
              }{' '}
              active
            </span>
            <button
              className='text-gray-400 hover:text-white transition-colors'
              onClick={e => {
                e.stopPropagation();
                handleReset();
              }}
            >
              Reset
            </button>
            <svg
              className={`w-5 h-5 text-gray-400 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M19 9l-7 7-7-7'
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Expanded content */}
      {isExpanded && (
        <div className='px-4 pb-4 space-y-6'>
          {/* Basic Filters */}
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
            <div>
              <label className='block text-sm font-medium text-gray-300 mb-2'>
                Chain
              </label>
              <select
                value={localFilters.chain || ''}
                onChange={e =>
                  handleFilterChange('chain', e.target.value || null)
                }
                className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
              >
                <option value=''>All Chains</option>
                <option value='ETH'>Ethereum</option>
                <option value='SOL'>Solana</option>
                <option value='BASE'>Base</option>
                <option value='BSC'>BSC</option>
              </select>
            </div>

            <div>
              <label className='block text-sm font-medium text-gray-300 mb-2'>
                Max Age (hours)
              </label>
              <input
                type='number'
                value={localFilters.maxAge}
                onChange={e =>
                  handleFilterChange('maxAge', parseInt(e.target.value) || 0)
                }
                className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
              />
            </div>

            <div className='flex items-center'>
              <input
                type='checkbox'
                id='excludeHoneypots'
                checked={localFilters.excludeHoneypots}
                onChange={e =>
                  handleFilterChange('excludeHoneypots', e.target.checked)
                }
                className='w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2'
              />
              <label
                htmlFor='excludeHoneypots'
                className='ml-2 text-sm font-medium text-gray-300'
              >
                Exclude Honeypots
              </label>
            </div>
          </div>

          {/* Volume Range */}
          <div>
            <h4 className='text-md font-medium text-white mb-3'>
              Volume Range
            </h4>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Min Volume
                </label>
                <input
                  type='number'
                  value={localFilters.minVolume}
                  onChange={e =>
                    handleFilterChange(
                      'minVolume',
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder='0'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
                <span className='text-xs text-gray-400'>
                  {formatNumber(localFilters.minVolume)}
                </span>
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Max Volume
                </label>
                <input
                  type='number'
                  value={localFilters.maxVolume}
                  onChange={e =>
                    handleFilterChange(
                      'maxVolume',
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder='1B'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
                <span className='text-xs text-gray-400'>
                  {formatNumber(localFilters.maxVolume)}
                </span>
              </div>
            </div>
          </div>

          {/* Market Cap Range */}
          <div>
            <h4 className='text-md font-medium text-white mb-3'>
              Market Cap Range
            </h4>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Min Market Cap
                </label>
                <input
                  type='number'
                  value={localFilters.minMcap}
                  onChange={e =>
                    handleFilterChange(
                      'minMcap',
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder='0'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
                <span className='text-xs text-gray-400'>
                  {formatNumber(localFilters.minMcap)}
                </span>
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Max Market Cap
                </label>
                <input
                  type='number'
                  value={localFilters.maxMcap}
                  onChange={e =>
                    handleFilterChange(
                      'maxMcap',
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder='1B'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
                <span className='text-xs text-gray-400'>
                  {formatNumber(localFilters.maxMcap)}
                </span>
              </div>
            </div>
          </div>

          {/* Price Range */}
          <div>
            <h4 className='text-md font-medium text-white mb-3'>Price Range</h4>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Min Price ($)
                </label>
                <input
                  type='number'
                  step='0.000001'
                  value={localFilters.minPrice}
                  onChange={e =>
                    handleFilterChange(
                      'minPrice',
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder='0'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Max Price ($)
                </label>
                <input
                  type='number'
                  step='0.000001'
                  value={localFilters.maxPrice}
                  onChange={e =>
                    handleFilterChange(
                      'maxPrice',
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder='1000000'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
            </div>
          </div>

          {/* Price Change Range */}
          <div>
            <h4 className='text-md font-medium text-white mb-3'>
              Price Change Range (%)
            </h4>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Min Change
                </label>
                <input
                  type='number'
                  value={localFilters.priceChangeRange.min}
                  onChange={e =>
                    handleNestedFilterChange(
                      'priceChangeRange',
                      'min',
                      parseFloat(e.target.value) || -100
                    )
                  }
                  placeholder='-100'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Max Change
                </label>
                <input
                  type='number'
                  value={localFilters.priceChangeRange.max}
                  onChange={e =>
                    handleNestedFilterChange(
                      'priceChangeRange',
                      'max',
                      parseFloat(e.target.value) || 100
                    )
                  }
                  placeholder='100'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
            </div>
          </div>

          {/* Transaction Filters */}
          <div>
            <h4 className='text-md font-medium text-white mb-3'>
              Transaction Filters
            </h4>
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Min Buys
                </label>
                <input
                  type='number'
                  value={localFilters.transactionFilters.minBuys}
                  onChange={e =>
                    handleNestedFilterChange(
                      'transactionFilters',
                      'minBuys',
                      parseInt(e.target.value) || 0
                    )
                  }
                  placeholder='0'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Min Sells
                </label>
                <input
                  type='number'
                  value={localFilters.transactionFilters.minSells}
                  onChange={e =>
                    handleNestedFilterChange(
                      'transactionFilters',
                      'minSells',
                      parseInt(e.target.value) || 0
                    )
                  }
                  placeholder='0'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Min Buy/Sell Ratio
                </label>
                <input
                  type='number'
                  step='0.1'
                  value={localFilters.transactionFilters.buySellRatio}
                  onChange={e =>
                    handleNestedFilterChange(
                      'transactionFilters',
                      'buySellRatio',
                      parseFloat(e.target.value) || 0
                    )
                  }
                  placeholder='0'
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
            </div>
          </div>

          {/* Audit Filters */}
          <div>
            <h4 className='text-md font-medium text-white mb-3'>
              Audit Filters
            </h4>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div className='flex items-center'>
                <input
                  type='checkbox'
                  id='verifiedOnly'
                  checked={localFilters.auditFilters.verifiedOnly}
                  onChange={e =>
                    handleNestedFilterChange(
                      'auditFilters',
                      'verifiedOnly',
                      e.target.checked
                    )
                  }
                  className='w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2'
                />
                <label
                  htmlFor='verifiedOnly'
                  className='ml-2 text-sm font-medium text-gray-300'
                >
                  Verified Contracts Only
                </label>
              </div>
              <div className='flex items-center'>
                <input
                  type='checkbox'
                  id='nonMintable'
                  checked={localFilters.auditFilters.nonMintable}
                  onChange={e =>
                    handleNestedFilterChange(
                      'auditFilters',
                      'nonMintable',
                      e.target.checked
                    )
                  }
                  className='w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2'
                />
                <label
                  htmlFor='nonMintable'
                  className='ml-2 text-sm font-medium text-gray-300'
                >
                  Non-Mintable Only
                </label>
              </div>
              <div className='flex items-center'>
                <input
                  type='checkbox'
                  id='nonFreezable'
                  checked={localFilters.auditFilters.nonFreezable}
                  onChange={e =>
                    handleNestedFilterChange(
                      'auditFilters',
                      'nonFreezable',
                      e.target.checked
                    )
                  }
                  className='w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2'
                />
                <label
                  htmlFor='nonFreezable'
                  className='ml-2 text-sm font-medium text-gray-300'
                >
                  Non-Freezable Only
                </label>
              </div>
              <div className='flex items-center'>
                <input
                  type='checkbox'
                  id='nonHoneypot'
                  checked={localFilters.auditFilters.nonHoneypot}
                  onChange={e =>
                    handleNestedFilterChange(
                      'auditFilters',
                      'nonHoneypot',
                      e.target.checked
                    )
                  }
                  className='w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500 focus:ring-2'
                />
                <label
                  htmlFor='nonHoneypot'
                  className='ml-2 text-sm font-medium text-gray-300'
                >
                  Non-Honeypot Only
                </label>
              </div>
            </div>
          </div>

          {/* Time Range */}
          <div>
            <h4 className='text-md font-medium text-white mb-3'>Time Range</h4>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  Start Time
                </label>
                <input
                  type='datetime-local'
                  value={localFilters.timeRange.start}
                  onChange={e =>
                    handleNestedFilterChange(
                      'timeRange',
                      'start',
                      e.target.value
                    )
                  }
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
              <div>
                <label className='block text-sm font-medium text-gray-300 mb-2'>
                  End Time
                </label>
                <input
                  type='datetime-local'
                  value={localFilters.timeRange.end}
                  onChange={e =>
                    handleNestedFilterChange('timeRange', 'end', e.target.value)
                  }
                  className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
