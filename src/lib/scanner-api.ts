import { GetScannerResultParams, ScannerApiResponse } from './types';

const API_BASE = '/api';

export class ScannerApiClient {
  static async getScanner(
    params: GetScannerResultParams
  ): Promise<ScannerApiResponse> {
    const searchParams = new URLSearchParams();

    if (params.page) searchParams.append('page', params.page.toString());
    if (params.chain) searchParams.append('chain', params.chain);
    if (params.rankBy) searchParams.append('rankBy', params.rankBy);
    if (params.isNotHP !== null && params.isNotHP !== undefined) {
      searchParams.append('isNotHP', params.isNotHP.toString());
    }
    if (params.maxAge) searchParams.append('maxAge', params.maxAge.toString());

    const url = `${API_BASE}/scanner?${searchParams.toString()}`;

    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();

      return data;
    } catch (error) {
      throw error;
    }
  }
}

export const scannerApi = {
  getTrendingTokens: (
    params: Partial<Omit<GetScannerResultParams, 'rankBy'>> = {}
  ) => ScannerApiClient.getScanner({ ...params, rankBy: 'volume' }),

  getNewTokens: (
    params: Partial<Omit<GetScannerResultParams, 'rankBy'>> = {}
  ) => ScannerApiClient.getScanner({ ...params, rankBy: 'age' }),
};
