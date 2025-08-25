import {
  OutgoingWebSocketMessage,
  IncomingWebSocketMessage,
  ScannerResult,
} from './types';

export class ScannerWebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;
  private reconnectDelay = 1000;
  private maxReconnectDelay = 30000;
  private url: string;
  private messageHandlers: Map<string, (data?: unknown) => void> = new Map();
  private isConnected = false;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private heartbeatInterval: NodeJS.Timeout | null = null;
  private isReconnecting = false;

  constructor() {
    this.url = 'ws://localhost:3001';
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      if (this.isReconnecting) {
        reject(new Error('Already attempting to reconnect'));
        return;
      }

      try {
        this.ws = new WebSocket(this.url);

        const connectionTimeout = setTimeout(() => {
          if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
            this.ws.close();
            reject(new Error('WebSocket connection timeout'));
          }
        }, 10000);

        this.ws.onopen = () => {
          clearTimeout(connectionTimeout);
          this.isConnected = true;
          this.isReconnecting = false;
          this.reconnectAttempts = 0;
          this.startHeartbeat();
          this.messageHandlers.get('open')?.();
          resolve();
        };

        this.ws.onmessage = event => {
          if (event.data instanceof Blob) {
            event.data
              .text()
              .then(text => {
                try {
                  const message: IncomingWebSocketMessage = JSON.parse(text);
                  this.handleMessage(message);
                } catch {}
              })
              .catch(() => {});
          } else {
            try {
              const message: IncomingWebSocketMessage = JSON.parse(event.data);
              this.handleMessage(message);
            } catch {}
          }
        };

        this.ws.onerror = _error => {
          clearTimeout(connectionTimeout);
          this.messageHandlers.get('error')?.(_error);

          if (this.ws?.readyState === WebSocket.CLOSED) {
            reject(_error);
          }
        };

        this.ws.onclose = event => {
          clearTimeout(connectionTimeout);
          this.isConnected = false;
          this.stopHeartbeat();
          this.messageHandlers.get('close')?.();

          if (event.code !== 1000 && !this.isReconnecting) {
            this.attemptReconnect();
          } else {
          }
        };
      } catch (_error) {
        this.isReconnecting = false;
        reject(_error);
      }
    });
  }

  private handleMessage(message: IncomingWebSocketMessage) {
    try {
      switch (message.event) {
        case 'scanner-pairs':
          this.messageHandlers.get('scanner-pairs')?.(message.data);
          break;
        case 'tick':
          this.messageHandlers.get('tick')?.(message.data);
          break;
        case 'pair-stats':
          this.messageHandlers.get('pair-stats')?.(message.data);
          break;
        default:
          break;
      }
    } catch {
      // Handle error silently for now
    }
  }

  private attemptReconnect(): void {
    if (
      this.isReconnecting ||
      this.reconnectAttempts >= this.maxReconnectAttempts
    ) {
      if (this.reconnectAttempts >= this.maxReconnectAttempts) {
        this.isReconnecting = false;
      }
      return;
    }

    this.isReconnecting = true;
    this.reconnectAttempts++;

    const delay = Math.min(
      this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1),
      this.maxReconnectDelay
    );

    this.reconnectTimeout = setTimeout(() => {
      this.isReconnecting = false;

      this.connect()
        .then(() => {
          // Connection successful
        })
        .catch(() => {
          // Handle connection error
          if (this.reconnectAttempts < this.maxReconnectAttempts) {
            setTimeout(() => this.attemptReconnect(), 5000);
          } else {
            this.isReconnecting = false;
          }
        });
    }, delay);
  }

  private startHeartbeat(): void {
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(
            JSON.stringify({ event: 'ping', data: { timestamp: Date.now() } })
          );
        } catch {
          // Handle heartbeat error silently
        }
      }
    }, 30000);
  }

  private stopHeartbeat(): void {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
  }

  disconnect(): void {
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    this.stopHeartbeat();
    this.isReconnecting = false;

    if (this.ws) {
      this.ws.close(1000, 'User initiated disconnect');
      this.ws = null;
    }

    this.isConnected = false;
  }

  send(message: OutgoingWebSocketMessage): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        const messageStr = JSON.stringify(message);
        this.ws.send(messageStr);
      } catch {
        // Handle send error silently
      }
    } else {
      // WebSocket not ready
    }
  }

  subscribeScannerFilter(
    rankBy: 'volume' | 'age',
    chain: string,
    isNotHP: boolean
  ): void {
    const message = {
      event: 'scanner-filter' as const,
      data: {
        rankBy,
        chain,
        isNotHP,
      },
    };

    this.send(message as OutgoingWebSocketMessage);
  }

  unsubscribeScannerFilter(
    rankBy: 'volume' | 'age',
    chain: string,
    isNotHP: boolean
  ): void {
    const message = {
      event: 'unsubscribe-scanner-filter' as const,
      data: {
        rankBy,
        chain,
        isNotHP,
      },
    };

    this.send(message as OutgoingWebSocketMessage);
  }

  subscribePairStats(pair: string, token: string, chain: string): void {
    const message: OutgoingWebSocketMessage = {
      event: 'subscribe-pair-stats',
      data: {
        pair,
        token,
        chain,
      },
    };

    this.send(message);
  }

  onScannerPairs(callback: (data: ScannerResult[]) => void): void {
    this.messageHandlers.set(
      'scanner-pairs',
      callback as (data?: unknown) => void
    );
  }

  onTick(callback: (data: unknown) => void): void {
    this.messageHandlers.set('tick', callback);
  }

  onPairStats(callback: (data: unknown) => void): void {
    this.messageHandlers.set('pair-stats', callback);
  }

  onOpen(callback: () => void): void {
    this.messageHandlers.set('open', callback as (data?: unknown) => void);
  }

  onError(callback: (error: Event) => void): void {
    this.messageHandlers.set('error', callback as (data?: unknown) => void);
  }

  onClose(callback: () => void): void {
    this.messageHandlers.set('close', callback as (data?: unknown) => void);
  }

  isConnectedStatus(): boolean {
    return this.isConnected && this.ws?.readyState === WebSocket.OPEN;
  }

  getConnectionState(): string {
    if (!this.ws) return 'DISCONNECTED';

    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return 'CONNECTING';
      case WebSocket.OPEN:
        return 'OPEN';
      case WebSocket.CLOSING:
        return 'CLOSING';
      case WebSocket.CLOSED:
        return 'CLOSED';
      default:
        return 'UNKNOWN';
    }
  }

  forceReconnect(): void {
    this.isReconnecting = false;
    this.reconnectAttempts = 0;

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    this.disconnect();

    setTimeout(() => {
      this.connect().catch(() => {
        this.isReconnecting = false;
      });
    }, 1000);
  }

  getCurrentUrl(): string {
    return this.url;
  }

  resetReconnectionState(): void {
    this.isReconnecting = false;
    this.reconnectAttempts = 0;

    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
  }
}
