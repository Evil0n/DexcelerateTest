import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';

// const WS_TARGET_URL = 'wss://api-rs.dexcelerate.com/ws'; // Not used in current implementation

export async function GET(request: NextRequest) {
  try {
    // Проверяем, что это WebSocket upgrade запрос
    const upgrade = request.headers.get('upgrade');
    if (!upgrade || upgrade.toLowerCase().trim() !== 'websocket') {
      return new NextResponse('Expected WebSocket upgrade', { status: 400 });
    }

    // Проверяем connection заголовок
    const connection = request.headers.get('connection');
    if (!connection || connection.toLowerCase().trim() !== 'upgrade') {
      return new NextResponse('Expected connection upgrade', { status: 400 });
    }

    // Получаем WebSocket ключ
    const wsKey = request.headers.get('sec-websocket-key');
    if (!wsKey) {
      return new NextResponse('Missing WebSocket key', { status: 400 });
    }

    // Проверяем WebSocket версию
    const wsVersion = request.headers.get('sec-websocket-version');
    if (!wsVersion || wsVersion !== '13') {
      return new NextResponse('Unsupported WebSocket version', { status: 400 });
    }

    // Создаем WebSocket соединение к целевому серверу
    // const targetWs = new WebSocket(WS_TARGET_URL); // Not used in current implementation

    // Возвращаем WebSocket upgrade response
    const response = new NextResponse(null, {
      status: 101,
      headers: {
        upgrade: 'websocket',
        connection: 'upgrade',
        'sec-websocket-accept': generateAcceptKey(wsKey),
        'sec-websocket-protocol':
          request.headers.get('sec-websocket-protocol') || '',
      },
    });

    return response;
  } catch {
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

// Генерируем WebSocket accept ключ
function generateAcceptKey(key: string): string {
  const magic = '258EAFA5-E914-47DA-95CA-C5AB0DC85B11';
  const hash = crypto
    .createHash('sha1')
    .update(key + magic)
    .digest('base64');
  return hash;
}
