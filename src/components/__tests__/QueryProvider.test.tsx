import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import QueryProvider from '../QueryProvider';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Mock TanStack Query
jest.mock('@tanstack/react-query', () => ({
  QueryClient: jest.fn(),
  QueryClientProvider: jest.fn(({ children }) => children),
}));

describe('QueryProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(
      <QueryProvider>
        <div>Test Content</div>
      </QueryProvider>
    );

    expect(screen.getByText('Test Content')).toBeInTheDocument();
  });

  it('creates a new QueryClient instance', () => {
    render(
      <QueryProvider>
        <div>Test Content</div>
      </QueryProvider>
    );

    expect(QueryClient).toHaveBeenCalledWith({
      defaultOptions: {
        queries: {
          staleTime: 1000 * 60 * 5, // 5 minutes
          gcTime: 1000 * 60 * 10, // 10 minutes
          retry: expect.any(Function),
          refetchOnWindowFocus: false,
        },
      },
    });
  });

  it('wraps children with QueryClientProvider', () => {
    render(
      <QueryProvider>
        <div>Test Content</div>
      </QueryProvider>
    );

    expect(QueryClientProvider).toHaveBeenCalled();
  });

  it('passes children correctly', () => {
    const testContent = <div data-testid='test-child'>Child Component</div>;

    render(<QueryProvider>{testContent}</QueryProvider>);

    expect(screen.getByTestId('test-child')).toBeInTheDocument();
    expect(screen.getByText('Child Component')).toBeInTheDocument();
  });

  it('handles multiple children', () => {
    render(
      <QueryProvider>
        <div>Child 1</div>
        <div>Child 2</div>
        <div>Child 3</div>
      </QueryProvider>
    );

    expect(screen.getByText('Child 1')).toBeInTheDocument();
    expect(screen.getByText('Child 2')).toBeInTheDocument();
    expect(screen.getByText('Child 3')).toBeInTheDocument();
  });

  it('handles empty children', () => {
    render(<QueryProvider>{null}</QueryProvider>);

    // Should render without crashing
    expect(document.body).toBeInTheDocument();
  });

  it('handles null children', () => {
    render(<QueryProvider>{null}</QueryProvider>);

    // Should render without crashing
    expect(document.body).toBeInTheDocument();
  });

  it('handles undefined children', () => {
    render(<QueryProvider>{undefined}</QueryProvider>);

    // Should render without crashing
    expect(document.body).toBeInTheDocument();
  });

  it('maintains QueryClient instance across re-renders', () => {
    const { rerender } = render(
      <QueryProvider>
        <div>Test Content</div>
      </QueryProvider>
    );

    const firstCallCount = (QueryClient as jest.MockedClass<typeof QueryClient>)
      .mock.calls.length;

    rerender(
      <QueryProvider>
        <div>Updated Content</div>
      </QueryProvider>
    );

    // QueryClient should only be called once (on first render)
    expect(QueryClient).toHaveBeenCalledTimes(firstCallCount);
  });

  it('provides correct default options', () => {
    render(
      <QueryProvider>
        <div>Test Content</div>
      </QueryProvider>
    );

    const queryClientCall = (
      QueryClient as jest.MockedClass<typeof QueryClient>
    ).mock.calls[0][0];

    expect(queryClientCall?.defaultOptions?.queries?.staleTime).toBe(
      1000 * 60 * 5
    ); // 5 minutes
    expect(queryClientCall?.defaultOptions?.queries?.gcTime).toBe(
      1000 * 60 * 10
    ); // 10 minutes
    expect(typeof queryClientCall?.defaultOptions?.queries?.retry).toBe(
      'function'
    );
    expect(queryClientCall?.defaultOptions?.queries?.refetchOnWindowFocus).toBe(
      false
    );
  });

  it('works with complex component trees', () => {
    const ComplexComponent = () => (
      <div>
        <header>Header</header>
        <main>
          <section>Section 1</section>
          <section>Section 2</section>
        </main>
        <footer>Footer</footer>
      </div>
    );

    render(
      <QueryProvider>
        <ComplexComponent />
      </QueryProvider>
    );

    expect(screen.getByText('Header')).toBeInTheDocument();
    expect(screen.getByText('Section 1')).toBeInTheDocument();
    expect(screen.getByText('Section 2')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });
});
