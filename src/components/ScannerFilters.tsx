'use client';

import { SupportedChainName } from '@/lib/types';

interface FilterState {
  chain?: null | SupportedChainName;
  maxAge: number;
  excludeHoneypots: boolean;
}

interface ScannerFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
}

export default function ScannerFilters({
  filters,
  onFiltersChange,
}: ScannerFiltersProps) {
  const handleChange = (
    field: keyof FilterState,
    value: string | number | boolean | null
  ) => {
    onFiltersChange({
      ...filters,
      [field]: value,
    });
  };

  return (
    <div className='bg-gray-800 rounded-lg p-6 mb-6'>
      <h3 className='text-lg font-semibold text-white mb-4'>Filters</h3>

      <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
        {/* Chain Selection */}
        <div>
          <label className='block text-sm font-medium text-gray-300 mb-2'>
            Chain
          </label>
          <select
            value={filters.chain || ''}
            onChange={e => handleChange('chain', e.target.value || null)}
            className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500'
          >
            <option value=''>All Chains</option>
            <option value='ETH'>Ethereum</option>
            <option value='SOL'>Solana</option>
            <option value='BASE'>Base</option>
            <option value='BSC'>BSC</option>
          </select>
        </div>

        {/* Maximum Age */}
        <div>
          <label className='block text-sm font-medium text-gray-300 mb-2'>
            Max Age (hours)
          </label>
          <input
            type='number'
            value={filters.maxAge}
            onChange={e =>
              handleChange('maxAge', parseFloat(e.target.value) || 0)
            }
            placeholder='24'
            className='w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500'
          />
        </div>

        {/* Exclude Honeypots */}
        <div className='flex items-center'>
          <input
            type='checkbox'
            id='excludeHoneypots'
            checked={filters.excludeHoneypots}
            onChange={e => handleChange('excludeHoneypots', e.target.checked)}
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
    </div>
  );
}
