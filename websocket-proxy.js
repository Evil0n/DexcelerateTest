const WebSocket = require('ws');

const WS_TARGET_URL = 'wss://api-rs.dexcelerate.com/ws';
const PROXY_PORT = 3001;

// Создаем WebSocket сервер
const wss = new WebSocket.Server({ port: PROXY_PORT });

console.log(`WebSocket proxy server running on port ${PROXY_PORT}`);

wss.on('connection', (ws, req) => {
  console.log('Client connected to proxy');

  // Создаем соединение к целевому серверу
  const targetWs = new WebSocket(WS_TARGET_URL);

  // Обработка сообщений от клиента к целевому серверу
  ws.on('message', data => {
    if (targetWs.readyState === WebSocket.OPEN) {
      console.log('Forwarding message to target:', data.toString());
      targetWs.send(data);
    }
  });

  // Обработка сообщений от целевого сервера к клиенту
  targetWs.on('message', data => {
    if (ws.readyState === WebSocket.OPEN) {
      console.log('Forwarding message to client:', data.toString());
      ws.send(data);
    }
  });

  // Обработка ошибок
  ws.on('error', error => {
    console.error('Client WebSocket error:', error);
    targetWs.close();
  });

  targetWs.on('error', error => {
    console.error('Target WebSocket error:', error);
    ws.close();
  });

  // Обработка закрытия соединений
  ws.on('close', (code, reason) => {
    console.log('Client disconnected:', code, reason);
    targetWs.close();
  });

  targetWs.on('close', (code, reason) => {
    console.log('Target disconnected:', code, reason);
    ws.close();
  });

  // Обработка открытия соединения к целевому серверу
  targetWs.on('open', () => {
    console.log('Connected to target WebSocket server');
  });
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('Shutting down WebSocket proxy server...');
  wss.close(() => {
    console.log('WebSocket proxy server stopped');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  console.log('Shutting down WebSocket proxy server...');
  wss.close(() => {
    console.log('WebSocket proxy server stopped');
    process.exit(0);
  });
});
