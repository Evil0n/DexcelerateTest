import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ScannerFilters from '../ScannerFilters';
import { SupportedChainName } from '@/lib/types';

describe('ScannerFilters', () => {
  const mockOnFiltersChange = jest.fn();
  const defaultFilters = {
    chain: null as SupportedChainName | null,
    maxAge: 24,
    excludeHoneypots: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    expect(screen.getByText('Chain')).toBeInTheDocument();
    expect(screen.getByText('Max Age (hours)')).toBeInTheDocument();
    expect(screen.getByText('Exclude Honeypots')).toBeInTheDocument();
  });

  it('displays current filter values', () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const chainSelect = screen.getByRole('combobox');
    expect(chainSelect).toHaveValue('');
    expect(screen.getByDisplayValue('24')).toBeInTheDocument();
    expect(screen.getByRole('checkbox')).not.toBeChecked();
  });

  it('calls onFiltersChange when chain is changed', async () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const chainSelect = screen.getByRole('combobox');
    fireEvent.change(chainSelect, { target: { value: 'ETH' } });

    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith({
        ...defaultFilters,
        chain: 'ETH',
      });
    });
  });

  it('calls onFiltersChange when max age is changed', async () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const maxAgeInput = screen.getByDisplayValue('24');
    fireEvent.change(maxAgeInput, { target: { value: '48' } });

    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith({
        ...defaultFilters,
        maxAge: 48,
      });
    });
  });

  it('calls onFiltersChange when honeypot exclusion is toggled', async () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const honeypotCheckbox = screen.getByLabelText('Exclude Honeypots');
    fireEvent.click(honeypotCheckbox);

    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith({
        ...defaultFilters,
        excludeHoneypots: true,
      });
    });
  });

  it('handles multiple filter changes correctly', async () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const chainSelect = screen.getByRole('combobox');
    const maxAgeInput = screen.getByDisplayValue('24');
    const honeypotCheckbox = screen.getByLabelText('Exclude Honeypots');

    // Change chain
    fireEvent.change(chainSelect, { target: { value: 'BSC' } });

    // Change max age
    fireEvent.change(maxAgeInput, { target: { value: '12' } });

    // Toggle honeypot exclusion
    fireEvent.click(honeypotCheckbox);

    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledTimes(3);
    });

    // Check that all changes were processed
    const calls = mockOnFiltersChange.mock.calls;
    expect(calls[0][0].chain).toBe('BSC');
    expect(calls[1][0].maxAge).toBe(12);
    expect(calls[2][0].excludeHoneypots).toBe(true);
  });

  it('displays all available chain options', () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const chainSelect = screen.getByRole('combobox');
    const options = Array.from(chainSelect.querySelectorAll('option')).map(
      option => option.value
    );

    expect(options).toContain('');
    expect(options).toContain('ETH');
    expect(options).toContain('BSC');
    expect(options).toContain('SOL');
    expect(options).toContain('BASE');
  });

  it('validates max age input', async () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const maxAgeInput = screen.getByDisplayValue('24');

    // Test negative value
    fireEvent.change(maxAgeInput, { target: { value: '-5' } });
    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith({
        ...defaultFilters,
        maxAge: -5,
      });
    });

    // Test very large value
    fireEvent.change(maxAgeInput, { target: { value: '999999' } });
    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith({
        ...defaultFilters,
        maxAge: 999999,
      });
    });

    // Test decimal value
    fireEvent.change(maxAgeInput, { target: { value: '12.5' } });
    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledWith({
        ...defaultFilters,
        maxAge: 12.5,
      });
    });
  });

  it('handles edge cases with different parameter combinations', async () => {
    const edgeCaseFilters = {
      chain: 'BSC' as SupportedChainName,
      maxAge: 48,
      excludeHoneypots: false,
    };

    render(
      <ScannerFilters
        filters={edgeCaseFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    expect(screen.getByText('Chain')).toBeInTheDocument();
    expect(screen.getByText('Max Age (hours)')).toBeInTheDocument();
    expect(screen.getByText('Exclude Honeypots')).toBeInTheDocument();
  });

  it('maintains filter state across re-renders', () => {
    const { rerender } = render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    // Change a filter
    const chainSelect = screen.getByRole('combobox');
    fireEvent.change(chainSelect, { target: { value: 'ETH' } });

    // Re-render with same filters
    rerender(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    // Should still show the original value
    expect(screen.getByDisplayValue('All Chains')).toBeInTheDocument();
  });

  it('calls onFiltersChange with correct initial values', () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    // Should not call onFiltersChange on initial render
    expect(mockOnFiltersChange).not.toHaveBeenCalled();
  });

  it('handles rapid filter changes', async () => {
    render(
      <ScannerFilters
        filters={defaultFilters}
        onFiltersChange={mockOnFiltersChange}
      />
    );

    const chainSelect = screen.getByRole('combobox');
    const maxAgeInput = screen.getByDisplayValue('24');

    // Rapidly change multiple filters
    fireEvent.change(chainSelect, { target: { value: 'ETH' } });
    fireEvent.change(maxAgeInput, { target: { value: '12' } });
    fireEvent.change(chainSelect, { target: { value: 'BSC' } });
    fireEvent.change(maxAgeInput, { target: { value: '6' } });

    await waitFor(() => {
      expect(mockOnFiltersChange).toHaveBeenCalledTimes(4);
    });

    // Check that all changes were processed
    const calls = mockOnFiltersChange.mock.calls;
    expect(calls[0][0].chain).toBe('ETH');
    expect(calls[1][0].maxAge).toBe(12);
    expect(calls[2][0].chain).toBe('BSC');
    expect(calls[3][0].maxAge).toBe(6);
  });
});
