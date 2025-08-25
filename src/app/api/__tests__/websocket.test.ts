import { NextRequest } from 'next/server';
import { GET } from '../websocket/route';

// Создаем правильные типы для WebSocket мока
interface MockWebSocketInstance {
  on: jest.Mock;
  send: jest.Mock;
  close: jest.Mock;
  readyState: number;
}

interface MockWebSocketConstructor {
  new (): MockWebSocketInstance;
  CONNECTING: number;
  OPEN: number;
  CLOSING: number;
  CLOSED: number;
}

// Mock WebSocket
const mockWebSocket: MockWebSocketInstance = {
  on: jest.fn(),
  send: jest.fn(),
  close: jest.fn(),
  readyState: 1, // WebSocket.OPEN
};

// Mock WebSocket constructor
const MockWebSocket = jest
  .fn()
  .mockImplementation(
    () => mockWebSocket
  ) as unknown as MockWebSocketConstructor;
MockWebSocket.CONNECTING = 0;
MockWebSocket.OPEN = 1;
MockWebSocket.CLOSING = 2;
MockWebSocket.CLOSED = 3;
global.WebSocket = MockWebSocket as unknown as typeof WebSocket;

// Mock crypto module с правильной типизацией
jest.mock('crypto', () => ({
  createHash: jest.fn(() => ({
    update: jest.fn().mockReturnThis(),
    digest: jest.fn(() => 'dGVzdC1hY2NlcHQtS2V5'),
  })),
}));

// Тип для заголовков запроса
interface MockHeaders {
  get: jest.Mock<string | null, [string]>;
}

describe('WebSocket API Route', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('GET /api/websocket', () => {
    it('returns WebSocket upgrade response', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request to have a WebSocket upgrade header
      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'websocket';
          if (name === 'connection') return 'upgrade';
          if (name === 'sec-websocket-key') return 'test-key';
          if (name === 'sec-websocket-version') return '13';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      expect(response.status).toBe(101);
      expect(response.headers.get('upgrade')).toBe('websocket');
      expect(response.headers.get('connection')).toBe('upgrade');
    });

    it('handles WebSocket connection upgrade', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request to have a WebSocket upgrade header
      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'websocket';
          if (name === 'connection') return 'upgrade';
          if (name === 'sec-websocket-key') return 'test-key';
          if (name === 'sec-websocket-version') return '13';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      expect(response.status).toBe(101);
      expect(response.headers.get('sec-websocket-accept')).toBeDefined();
    });

    it('returns 400 for non-WebSocket requests', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request without WebSocket upgrade headers
      const mockHeaders: MockHeaders = {
        get: jest.fn((_name: string) => null),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      expect(response.status).toBe(400);
    });

    it('handles missing upgrade header', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request with connection but no upgrade
      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'connection') return 'upgrade';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      expect(response.status).toBe(400);
    });

    it('handles missing connection header', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request with upgrade but no connection
      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'websocket';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      expect(response.status).toBe(400);
    });

    it('handles invalid upgrade value', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request with invalid upgrade value
      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'http';
          if (name === 'connection') return 'upgrade';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      expect(response.status).toBe(400);
    });

    it('handles missing WebSocket key', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request without WebSocket key
      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'websocket';
          if (name === 'connection') return 'upgrade';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      expect(response.status).toBe(400);
    });

    it('handles missing WebSocket version', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request without WebSocket version
      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'websocket';
          if (name === 'connection') return 'upgrade';
          if (name === 'sec-websocket-key') return 'test-key';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      expect(response.status).toBe(400);
    });

    it('generates correct WebSocket accept header', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request with a known WebSocket key
      const testKey = 'dGhlIHNhbXBsZSBub25jZQ=='; // Base64 encoded test key

      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'websocket';
          if (name === 'connection') return 'upgrade';
          if (name === 'sec-websocket-key') return testKey;
          if (name === 'sec-websocket-version') return '13';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      expect(response.status).toBe(101);
      expect(response.headers.get('sec-websocket-accept')).toBeDefined();

      // The accept header should be a valid Base64 string
      const acceptHeader = response.headers.get('sec-websocket-accept');
      expect(acceptHeader).toMatch(/^[A-Za-z0-9+/]+={0,2}$/);
    });

    it('handles multiple WebSocket upgrade attempts', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request to have a WebSocket upgrade header
      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'websocket';
          if (name === 'connection') return 'upgrade';
          if (name === 'sec-websocket-key') return 'test-key';
          if (name === 'sec-websocket-version') return '13';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      // Make multiple requests
      const response1 = await GET(request);
      const response2 = await GET(request);
      const response3 = await GET(request);

      expect(response1.status).toBe(101);
      expect(response2.status).toBe(101);
      expect(response3.status).toBe(101);
    });

    it('handles edge case header values', async () => {
      const edgeCases = [
        { upgrade: 'WEBSOCKET', connection: 'UPGRADE' }, // Uppercase
        { upgrade: 'WebSocket', connection: 'Upgrade' }, // Mixed case
        { upgrade: ' websocket ', connection: ' upgrade ' }, // With spaces
      ];

      for (const edgeCase of edgeCases) {
        const request = new NextRequest('http://localhost:3000/api/websocket');

        const mockHeaders: MockHeaders = {
          get: jest.fn((name: string) => {
            if (name === 'upgrade') return edgeCase.upgrade;
            if (name === 'connection') return edgeCase.connection;
            if (name === 'sec-websocket-key') return 'test-key';
            if (name === 'sec-websocket-version') return '13';
            return null;
          }),
        };

        Object.defineProperty(request, 'headers', {
          value: mockHeaders,
          configurable: true,
        });

        const response = await GET(request);

        // Should still work with case-insensitive matching
        expect(response.status).toBe(101);
      }
    });

    it('handles malformed WebSocket key', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request with malformed WebSocket key
      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'websocket';
          if (name === 'connection') return 'upgrade';
          if (name === 'sec-websocket-key') return 'invalid-key!@#';
          if (name === 'sec-websocket-version') return '13';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      // Should still accept the connection even with malformed key
      expect(response.status).toBe(101);
    });

    it('handles very long WebSocket key', async () => {
      const request = new NextRequest('http://localhost:3000/api/websocket');

      // Mock the request with very long WebSocket key
      const longKey = 'a'.repeat(1000);

      const mockHeaders: MockHeaders = {
        get: jest.fn((name: string) => {
          if (name === 'upgrade') return 'websocket';
          if (name === 'connection') return 'upgrade';
          if (name === 'sec-websocket-key') return longKey;
          if (name === 'sec-websocket-version') return '13';
          return null;
        }),
      };

      Object.defineProperty(request, 'headers', {
        value: mockHeaders,
        configurable: true,
      });

      const response = await GET(request);

      // Should still accept the connection
      expect(response.status).toBe(101);
    });
  });
});
