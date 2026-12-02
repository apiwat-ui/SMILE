import { useEffect, useState } from 'react';

export interface VisitorStats {
  totalVisits: number | null;
  activeViewers: number | null;
  connected: boolean;
}

let pageVisitPromise: Promise<void> | null = null;

function getViewerTabId(): string {
  try {
    const existing = sessionStorage.getItem('nangrong_viewer_id');
    if (existing) return existing;
    const generated =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
    sessionStorage.setItem('nangrong_viewer_id', generated);
    return generated;
  } catch {
    return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }
}

export function useVisitorStats(): VisitorStats {
  const [stats, setStats] = useState<VisitorStats>({
    totalVisits: null,
    activeViewers: null,
    connected: false,
  });

  useEffect(() => {
    let cancelled = false;
    let socket: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let retryDelayMs = 1500;

    // Record exactly 1 page visit per page load (guards against StrictMode double-mount)
    if (!pageVisitPromise) {
      pageVisitPromise = fetch('/api/visitors/visit', { method: 'POST' })
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as { totalVisits?: number; activeViewers?: number };
          if (!cancelled && typeof data.totalVisits === 'number') {
            setStats((prev) => ({
              totalVisits: data.totalVisits ?? prev.totalVisits,
              activeViewers: data.activeViewers ?? prev.activeViewers,
              connected: prev.connected,
            }));
          }
        })
        .catch(() => {
          // WebSocket or retry fetch will sync latest counts
        });
    } else {
      fetch('/api/visitors')
        .then(async (res) => {
          if (!res.ok) return;
          const data = (await res.json()) as { totalVisits?: number; activeViewers?: number };
          if (!cancelled && typeof data.totalVisits === 'number') {
            setStats((prev) => ({
              totalVisits: data.totalVisits ?? prev.totalVisits,
              activeViewers: data.activeViewers ?? prev.activeViewers,
              connected: prev.connected,
            }));
          }
        })
        .catch(() => {});
    }

    const viewerId = getViewerTabId();

    const connectWs = () => {
      if (cancelled) return;
      const wsProtocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${wsProtocol}//${window.location.host}/ws/visitors?clientId=${encodeURIComponent(viewerId)}`;

      try {
        socket = new WebSocket(wsUrl);
      } catch {
        scheduleReconnect();
        return;
      }

      socket.onopen = () => {
        retryDelayMs = 1500;
        if (!cancelled) {
          setStats((prev) => ({ ...prev, connected: true }));
        }
      };

      socket.onmessage = (event) => {
        if (cancelled) return;
        try {
          const payload = JSON.parse(String(event.data)) as {
            type?: string;
            totalVisits?: number;
            activeViewers?: number;
          };
          if (payload.type === 'stats' && typeof payload.totalVisits === 'number') {
            setStats({
              totalVisits: payload.totalVisits,
              activeViewers: typeof payload.activeViewers === 'number' ? payload.activeViewers : 1,
              connected: true,
            });
          }
        } catch {
          // Ignore malformed message
        }
      };

      socket.onclose = () => {
        if (!cancelled) {
          setStats((prev) => ({ ...prev, connected: false }));
          scheduleReconnect();
        }
      };

      socket.onerror = () => {
        socket?.close();
      };
    };

    const scheduleReconnect = () => {
      if (cancelled) return;
      if (reconnectTimer !== null) window.clearTimeout(reconnectTimer);
      reconnectTimer = window.setTimeout(() => {
        retryDelayMs = Math.min(8000, Math.round(retryDelayMs * 1.5));
        connectWs();
      }, retryDelayMs);
    };

    connectWs();

    return () => {
      cancelled = true;
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
      }
      if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
        socket.close();
      }
    };
  }, []);

  return stats;
}
