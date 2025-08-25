import { useState, useEffect, useRef, useCallback } from 'react';

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 1000;
  private url: string;
  private onMessageCallback?: (data: unknown) => void;
  private onErrorCallback?: (error: Event) => void;
  private onCloseCallback?: () => void;
  private onOpenCallback?: () => void;

  constructor(url: string) {
    this.url = url;
  }

  connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          this.reconnectAttempts = 0;
          this.onOpenCallback?.();
          resolve();
        };

        this.ws.onmessage = event => {
          try {
            const data = JSON.parse(event.data);
            this.onMessageCallback?.(data);
          } catch {}
        };

        this.ws.onerror = _error => {
          this.onErrorCallback?.(_error);
          reject(_error);
        };

        this.ws.onclose = () => {
          this.onCloseCallback?.();
          this.attemptReconnect();
        };
      } catch (_error) {
        reject(_error);
      }
    });
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;

      setTimeout(() => {
        this.connect().catch(() => {});
      }, this.reconnectDelay * this.reconnectAttempts);
    } else {
    }
  }

  disconnect(): void {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  send(data: unknown): void {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(data));
    } else {
    }
  }

  onMessage(callback: (data: unknown) => void): void {
    this.onMessageCallback = callback;
  }

  onError(callback: (error: Event) => void): void {
    this.onErrorCallback = callback;
  }

  onClose(callback: () => void): void {
    this.onCloseCallback = callback;
  }

  onOpen(callback: () => void): void {
    this.onOpenCallback = callback;
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

// Создание WebSocket клиента для задач
export const createTasksWebSocket = () => {
  return new WebSocketClient('ws://localhost:3001/tasks');
};

// Хук для использования WebSocket в React компонентах
export const useWebSocket = (url: string) => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<unknown>(null);
  const wsRef = useRef<WebSocketClient | null>(null);

  useEffect(() => {
    wsRef.current = new WebSocketClient(url);

    wsRef.current.onOpen(() => setIsConnected(true));
    wsRef.current.onClose(() => setIsConnected(false));
    wsRef.current.onMessage(setLastMessage);

    wsRef.current.connect().catch(() => {});

    return () => {
      wsRef.current?.disconnect();
    };
  }, [url]);

  const sendMessage = useCallback((data: unknown) => {
    wsRef.current?.send(data);
  }, []);

  return {
    isConnected,
    lastMessage,
    sendMessage,
    ws: wsRef.current,
  };
};
