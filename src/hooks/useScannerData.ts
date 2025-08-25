import {
  useQuery,
  useQueryClient,
  useInfiniteQuery,
} from '@tanstack/react-query';
import { GetScannerResultParams } from '../lib/types';
import { scannerApi } from '../lib/scanner-api';

export const scannerKeys = {
  all: ['scanner'] as const,
  trending: (params: Partial<GetScannerResultParams>) =>
    [...scannerKeys.all, 'trending', params] as const,
  new: (params: Partial<GetScannerResultParams>) =>
    [...scannerKeys.all, 'new', params] as const,
  lists: () => [...scannerKeys.all, 'list'] as const,
  list: (params: GetScannerResultParams) =>
    [...scannerKeys.lists(), params] as const,
  // Ключи для бесконечной пагинации
  infiniteTrending: (params: Partial<GetScannerResultParams>) =>
    [...scannerKeys.all, 'infinite', 'trending', params] as const,
  infiniteNew: (params: Partial<GetScannerResultParams>) =>
    [...scannerKeys.all, 'infinite', 'new', params] as const,
};

export const useTrendingTokens = (
  params: Partial<GetScannerResultParams> = {}
) => {
  return useQuery({
    queryKey: scannerKeys.trending(params),
    queryFn: () => scannerApi.getTrendingTokens(params),
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    retry: 2,
    refetchOnWindowFocus: false,
  });
};

export const useNewTokens = (params: Partial<GetScannerResultParams> = {}) => {
  return useQuery({
    queryKey: scannerKeys.new(params),
    queryFn: () => scannerApi.getNewTokens(params),
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    retry: 2,
    refetchOnWindowFocus: false,
  });
};

export const usePreloadScannerData = () => {
  const queryClient = useQueryClient();

  const preloadTrending = (params: Partial<GetScannerResultParams> = {}) => {
    queryClient.prefetchQuery({
      queryKey: scannerKeys.trending(params),
      queryFn: () => scannerApi.getTrendingTokens(params),
      staleTime: 1000 * 60 * 2,
      gcTime: 1000 * 60 * 10,
    });
  };

  const preloadNew = (params: Partial<GetScannerResultParams> = {}) => {
    queryClient.prefetchQuery({
      queryKey: scannerKeys.new(params),
      queryFn: () => scannerApi.getNewTokens(params),
      staleTime: 1000 * 60 * 2,
      gcTime: 1000 * 60 * 10,
    });
  };

  const preloadAll = (params: Partial<GetScannerResultParams> = {}) => {
    preloadTrending(params);
    preloadNew(params);
  };

  return {
    preloadTrending,
    preloadNew,
    preloadAll,
  };
};

export const useInfiniteTrendingTokens = (
  params: Partial<GetScannerResultParams> = {}
) => {
  return useInfiniteQuery({
    queryKey: scannerKeys.infiniteTrending(params),
    queryFn: ({ pageParam }: { pageParam: number }) =>
      scannerApi.getTrendingTokens({ ...params, page: pageParam }),
    getNextPageParam: (lastPage, allPages) => {
      // Если данных меньше чем ITEMS_PER_PAGE, значит это последняя страница
      if (lastPage.pairs.length < 50) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    retry: 2,
    refetchOnWindowFocus: false,
  });
};

export const useInfiniteNewTokens = (
  params: Partial<GetScannerResultParams> = {}
) => {
  return useInfiniteQuery({
    queryKey: scannerKeys.infiniteNew(params),
    queryFn: ({ pageParam }: { pageParam: number }) =>
      scannerApi.getNewTokens({ ...params, page: pageParam }),
    getNextPageParam: (lastPage, allPages) => {
      // Если данных меньше чем ITEMS_PER_PAGE, значит это последняя страница
      if (lastPage.pairs.length < 50) return undefined;
      return allPages.length + 1;
    },
    initialPageParam: 1,
    staleTime: 1000 * 60 * 2,
    gcTime: 1000 * 60 * 10,
    retry: 2,
    refetchOnWindowFocus: false,
  });
};

export const useAllTokensWithPagination = (
  params: Partial<GetScannerResultParams> = {}
) => {
  const trendingQuery = useInfiniteTrendingTokens(params);
  const newQuery = useInfiniteNewTokens(params);

  const isLoading = trendingQuery.isLoading || newQuery.isLoading;
  const isError = trendingQuery.isError || newQuery.isError;
  const error = trendingQuery.error || newQuery.error;

  // Объединяем все страницы в один массив
  const allTrendingTokens =
    trendingQuery.data?.pages.flatMap(page => page.pairs) || [];
  const allNewTokens = newQuery.data?.pages.flatMap(page => page.pairs) || [];

  const allTokens = [...allTrendingTokens, ...allNewTokens];

  return {
    trendingTokens: allTrendingTokens,
    newTokens: allNewTokens,
    allTokens,
    isLoading,
    isError,
    error,
    trendingQuery,
    newQuery,
    // Функции для загрузки следующей страницы
    fetchNextTrendingPage: trendingQuery.fetchNextPage,
    fetchNextNewPage: newQuery.fetchNextPage,
    // Статусы загрузки следующей страницы
    isFetchingNextTrendingPage: trendingQuery.isFetchingNextPage,
    isFetchingNextNewPage: newQuery.isFetchingNextPage,
    // Есть ли еще страницы
    hasNextTrendingPage: trendingQuery.hasNextPage,
    hasNextNewPage: newQuery.hasNextPage,
  };
};
