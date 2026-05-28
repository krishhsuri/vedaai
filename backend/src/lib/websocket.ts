import { WebSocketServer, WebSocket } from 'ws';
import { Server } from 'http';

let wss: WebSocketServer | null = null;

// Map of assignmentId → Set of connected clients watching it
const subscribers = new Map<string, Set<WebSocket>>();

export function initWebSocket(server: Server): WebSocketServer {
  wss = new WebSocketServer({ server });

  wss.on('connection', (ws: WebSocket) => {
    console.log('🔌 WS client connected');

    ws.on('message', (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());

        // Client subscribes to a specific job/assignment
        if (message.type === 'subscribe' && message.assignmentId) {
          const id = message.assignmentId as string;
          if (!subscribers.has(id)) {
            subscribers.set(id, new Set());
          }
          subscribers.get(id)!.add(ws);
          ws.send(JSON.stringify({ type: 'subscribed', assignmentId: id }));
        }
      } catch {
        // Ignore malformed messages
      }
    });

    ws.on('close', () => {
      // Clean up subscriptions for this client
      subscribers.forEach((clients, id) => {
        clients.delete(ws);
        if (clients.size === 0) subscribers.delete(id);
      });
    });

    ws.on('error', console.error);
  });

  console.log('✅ WebSocket server initialized');
  return wss;
}

export function broadcast(assignmentId: string, payload: object): void {
  const clients = subscribers.get(assignmentId);
  if (!clients) return;

  const message = JSON.stringify(payload);
  clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Broadcast to ALL connected clients (for list-page updates)
export function broadcastAll(payload: object): void {
  if (!wss) return;
  const message = JSON.stringify(payload);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}
