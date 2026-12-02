import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.resolve(__dirname, '.data');
const VISITORS_FILE = path.join(DATA_DIR, 'visitors.json');

interface VisitorPersistData {
  totalVisits: number;
}

function loadTotalVisits(): number {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(VISITORS_FILE)) {
      const raw = fs.readFileSync(VISITORS_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as Partial<VisitorPersistData>;
      if (typeof parsed.totalVisits === 'number' && Number.isFinite(parsed.totalVisits) && parsed.totalVisits >= 0) {
        return Math.floor(parsed.totalVisits);
      }
    }
  } catch (err) {
    console.warn('Could not load visitor stats, starting at 0:', err);
  }
  return 0;
}

let totalVisits = loadTotalVisits();
let writeChain: Promise<void> = Promise.resolve();

function persistTotalVisits(nextCount: number) {
  const payload = JSON.stringify({ totalVisits: nextCount }, null, 2);
  writeChain = writeChain
    .then(async () => {
      await fs.promises.mkdir(DATA_DIR, { recursive: true });
      await fs.promises.writeFile(VISITORS_FILE, payload, 'utf-8');
    })
    .catch((err) => {
      console.error('Failed to persist visitor stats:', err);
    });
}

interface ClientMeta {
  clientId: string;
  isAlive: boolean;
}

const activeClients = new Map<WebSocket, ClientMeta>();

function getActiveViewerCount(): number {
  const uniqueIds = new Set<string>();
  for (const [ws, meta] of activeClients.entries()) {
    if (ws.readyState === WebSocket.OPEN) {
      uniqueIds.add(meta.clientId);
    }
  }
  return uniqueIds.size;
}

function broadcastStats(wss: WebSocketServer) {
  const message = JSON.stringify({
    type: 'stats',
    totalVisits,
    activeViewers: getActiveViewerCount(),
  });
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  const server = http.createServer(app);
  const wss = new WebSocketServer({ noServer: true });

  server.on('upgrade', (request, socket, head) => {
    try {
      const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      if (url.pathname === '/ws/visitors') {
        wss.handleUpgrade(request, socket, head, (ws) => {
          wss.emit('connection', ws, request);
        });
      }
    } catch {
      socket.destroy();
    }
  });

  wss.on('connection', (ws, request) => {
    let clientId = `anon-${Math.random().toString(36).slice(2, 10)}`;
    try {
      const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
      const qId = url.searchParams.get('clientId')?.trim();
      if (qId && qId.length <= 64) {
        clientId = qId;
      }
    } catch {
      // Keep generated clientId
    }

    activeClients.set(ws, { clientId, isAlive: true });
    broadcastStats(wss);

    ws.on('pong', () => {
      const meta = activeClients.get(ws);
      if (meta) meta.isAlive = true;
    });

    ws.on('close', () => {
      activeClients.delete(ws);
      broadcastStats(wss);
    });

    ws.on('error', () => {
      activeClients.delete(ws);
      broadcastStats(wss);
    });
  });

  const heartbeatInterval = setInterval(() => {
    let removedAny = false;
    for (const [ws, meta] of activeClients.entries()) {
      if (!meta.isAlive) {
        activeClients.delete(ws);
        ws.terminate();
        removedAny = true;
        continue;
      }
      meta.isAlive = false;
      if (ws.readyState === WebSocket.OPEN) {
        ws.ping();
      }
    }
    if (removedAny) {
      broadcastStats(wss);
    }
  }, 25000);

  wss.on('close', () => {
    clearInterval(heartbeatInterval);
  });

  // REST API for visitor statistics
  app.get('/api/visitors', (_req, res) => {
    res.json({
      totalVisits,
      activeViewers: Math.max(1, getActiveViewerCount()),
    });
  });

  app.post('/api/visitors/visit', (_req, res) => {
    totalVisits += 1;
    persistTotalVisits(totalVisits);
    broadcastStats(wss);
    res.json({
      totalVisits,
      activeViewers: Math.max(1, getActiveViewerCount()),
    });
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Nangrong School 3D Map server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
