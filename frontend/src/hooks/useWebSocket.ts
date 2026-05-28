'use client';

import { useEffect, useRef, useCallback } from 'react';
import { WSMessage } from '@/types';
import { useAssignmentStore } from '@/store/assignmentStore';

const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:4000';

export function useWebSocket(assignmentId: string | null) {
  const ws = useRef<WebSocket | null>(null);
  const { setGenerationStatus } = useAssignmentStore();
  const reconnectTimer = useRef<NodeJS.Timeout | null>(null);
  const isActive = useRef(true);

  const connect = useCallback(() => {
    if (!assignmentId || !isActive.current) return;

    try {
      const socket = new WebSocket(WS_URL);
      ws.current = socket;

      socket.onopen = () => {
        console.log('🔌 WS connected');
        // Subscribe to updates for this assignment
        socket.send(JSON.stringify({ type: 'subscribe', assignmentId }));
      };

      socket.onmessage = (event) => {
        try {
          const message: WSMessage = JSON.parse(event.data);

          switch (message.type) {
            case 'job:processing':
              setGenerationStatus('processing', message.message, message.progress ?? 10);
              break;
            case 'job:progress':
              setGenerationStatus('processing', message.message, message.progress ?? 50);
              break;
            case 'job:complete':
              setGenerationStatus('done', message.message, 100);
              break;
            case 'job:error':
              setGenerationStatus('error', message.message, 0);
              break;
          }
        } catch {
          // Ignore malformed messages
        }
      };

      socket.onerror = (err) => {
        console.warn('WS error:', err);
      };

      socket.onclose = () => {
        if (isActive.current && assignmentId) {
          // Reconnect after 2s
          reconnectTimer.current = setTimeout(() => connect(), 2000);
        }
      };
    } catch (err) {
      console.warn('Failed to create WebSocket:', err);
    }
  }, [assignmentId, setGenerationStatus]);

  useEffect(() => {
    isActive.current = true;
    connect();

    return () => {
      isActive.current = false;
      if (reconnectTimer.current) clearTimeout(reconnectTimer.current);
      if (ws.current) {
        ws.current.close();
        ws.current = null;
      }
    };
  }, [connect]);
}
