import { useEffect, useRef, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export function useWebSocket(onAlert) {
  const clientRef = useRef(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS('http://localhost:8080/ws'),
      onConnect: () => {
        setConnected(true);
        client.subscribe('/topic/alerts', (msg) => {
          const alert = JSON.parse(msg.body);
          if (onAlert) onAlert(alert);
        });
        client.subscribe('/topic/high-risk', (msg) => {
          const alert = JSON.parse(msg.body);
          if (onAlert) onAlert(alert, true);
        });
      },
      onDisconnect: () => setConnected(false),
      reconnectDelay: 5000,
    });

    client.activate();
    clientRef.current = client;

    return () => client.deactivate();
  }, []);

  return { connected };
}