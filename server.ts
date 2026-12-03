import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocket, WebSocketServer } from 'ws';
import {
  ClientToServerMessage,
  MULTIPLAYER_CROP_REGROW_MS,
  NetBallState,
  NetPlayerState,
  NetSportKind,
  NetVehicleState,
  PLAYER_ACCENT_PALETTE,
  ServerToClientMessage,
} from './src/shared/multiplayerProtocol';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MAX_VEHICLES = 64;
const MAX_CROPS = 16;

function finiteOr(v: unknown, fallback: number, min = -2000, max = 2000): number {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.max(min, Math.min(max, v));
}

function intInRange(v: unknown, min: number, max: number): number | null {
  if (typeof v !== 'number' || !Number.isInteger(v) || v < min || v > max) return null;
  return v;
}

function boolOr(v: unknown, fallback = false): boolean {
  return typeof v === 'boolean' ? v : fallback;
}

function sanitizeProfileName(v: unknown, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  const cleaned = v.replace(/[\u0000-\u001F\u007F]/g, '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return fallback;
  return cleaned.slice(0, 32);
}

function sanitizeAccentColor(v: unknown, fallback: number): number {
  return typeof v === 'number' && Number.isInteger(v) && PLAYER_ACCENT_PALETTE.includes(v)
    ? v
    : fallback;
}

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  let nextPlayerSeq = 1;
  let ballEventSeq = 1;

  const sockets = new Map<string, WebSocket>();
  const players = new Map<string, NetPlayerState>();
  const vehicles = new Map<number, NetVehicleState>();
  const cropsReadyAt = new Map<number, number>();
  const balls = new Map<string, NetBallState>();

  const sendTo = (ws: WebSocket, msg: ServerToClientMessage) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  };

  const broadcast = (msg: ServerToClientMessage, excludeId?: string) => {
    const raw = JSON.stringify(msg);
    for (const [id, client] of sockets.entries()) {
      if (excludeId && id === excludeId) continue;
      if (client.readyState === WebSocket.OPEN) {
        client.send(raw);
      }
    }
  };

  const vacatePlayerFromVehicles = (playerId: string) => {
    for (const [vIdx, v] of vehicles.entries()) {
      let changed = false;
      if (v.driverId === playerId) {
        v.driverId = null;
        v.speed = 0;
        v.steerTilt = 0;
        changed = true;
      }
      if (v.passengerId === playerId) {
        v.passengerId = null;
        changed = true;
      }
      if (changed) {
        broadcast({ type: 'vehicle:update', vehicle: { ...v } });
      }
    }
  };

  const releaseBallsHeldBy = (playerId: string) => {
    for (const [key, b] of balls.entries()) {
      if (b.heldBy === playerId) {
        b.heldBy = null;
        b.seq = ballEventSeq++;
        balls.set(key, b);
        broadcast({ type: 'sport:ball', ball: { ...b }, actorId: playerId });
      }
    }
  };

  wss.on('connection', (ws) => {
    const seq = nextPlayerSeq++;
    const playerId = `p-${seq}-${Math.random().toString(36).slice(2, 6)}`;
    const colorHex = PLAYER_ACCENT_PALETTE[(seq - 1) % PLAYER_ACCENT_PALETTE.length];
    const jitterAngle = ((seq * 137.5) % 360) * (Math.PI / 180);
    const jitterR = seq === 1 ? 0 : 1.1;

    const initialPlayer: NetPlayerState = {
      id: playerId,
      name: `ผู้เล่น ${seq}`,
      colorHex,
      walkMode: false,
      x: -6 + Math.cos(jitterAngle) * jitterR,
      y: 0.16,
      z: 22 + Math.sin(jitterAngle) * jitterR,
      yaw: Math.PI,
      speedRatio: 0,
      sprinting: false,
      grounded: true,
      verticalVel: 0,
      airHeight: 0,
      seated: false,
      ridingMoto: false,
      kickProgress: 0,
      jumpKickProgress: 0,
      somersaultProgress: 0,
      holdingBall: false,
      goldenAura: false,
      vehicleIdx: null,
      vehicleSeat: null,
    };

    sockets.set(playerId, ws);
    players.set(playerId, initialPlayer);

    // Prune expired crop timestamps
    const now = Date.now();
    const activeCrops: Record<number, number> = {};
    for (const [cIdx, readyAt] of cropsReadyAt.entries()) {
      if (readyAt > now) {
        activeCrops[cIdx] = readyAt;
      } else {
        cropsReadyAt.delete(cIdx);
      }
    }

    sendTo(ws, {
      type: 'init',
      selfId: playerId,
      selfName: initialPlayer.name,
      selfColor: initialPlayer.colorHex,
      players: Array.from(players.values()).filter((p) => p.id !== playerId),
      vehicles: Array.from(vehicles.values()),
      cropsReadyAt: activeCrops,
      balls: Array.from(balls.values()),
      onlineCount: players.size,
    });

    broadcast(
      {
        type: 'player:joined',
        player: initialPlayer,
        onlineCount: players.size,
      },
      playerId
    );

    ws.on('message', (rawBuf) => {
      let msg: ClientToServerMessage;
      try {
        msg = JSON.parse(rawBuf.toString()) as ClientToServerMessage;
      } catch {
        return;
      }
      if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') return;

      const cur = players.get(playerId);
      if (!cur) return;

      if (msg.type === 'player:profile') {
        const nextName = sanitizeProfileName(msg.name, cur.name);
        const nextColor = sanitizeAccentColor(msg.colorHex, cur.colorHex);
        if (nextName !== cur.name || nextColor !== cur.colorHex) {
          cur.name = nextName;
          cur.colorHex = nextColor;
          players.set(playerId, cur);
          broadcast({
            type: 'player:profile',
            id: playerId,
            name: cur.name,
            colorHex: cur.colorHex,
          });
        }
        return;
      }

      if (msg.type === 'player:update' && msg.state && typeof msg.state === 'object') {
        const st = msg.state;
        const vIdx =
          st.vehicleIdx === null ? null : intInRange(st.vehicleIdx, 0, MAX_VEHICLES);
        const vSeat = st.vehicleSeat === 0 || st.vehicleSeat === 1 ? st.vehicleSeat : null;
        const updated: NetPlayerState = {
          ...cur,
          walkMode: boolOr(st.walkMode, cur.walkMode),
          x: finiteOr(st.x, cur.x),
          y: finiteOr(st.y, cur.y, -20, 120),
          z: finiteOr(st.z, cur.z),
          yaw: finiteOr(st.yaw, cur.yaw, -100, 100),
          speedRatio: finiteOr(st.speedRatio, 0, 0, 2),
          sprinting: boolOr(st.sprinting, false),
          grounded: boolOr(st.grounded, true),
          verticalVel: finiteOr(st.verticalVel, 0, -80, 80),
          airHeight: finiteOr(st.airHeight, 0, 0, 100),
          seated: boolOr(st.seated, false),
          ridingMoto: boolOr(st.ridingMoto, false),
          kickProgress: finiteOr(st.kickProgress, 0, 0, 1),
          jumpKickProgress: finiteOr(st.jumpKickProgress, 0, 0, 1),
          somersaultProgress: finiteOr(st.somersaultProgress, 0, 0, 1),
          holdingBall: boolOr(st.holdingBall, false),
          goldenAura: boolOr(st.goldenAura, false),
          vehicleIdx: vIdx,
          vehicleSeat: vIdx !== null ? vSeat : null,
        };
        players.set(playerId, updated);
        broadcast({ type: 'player:state', player: updated }, playerId);
        return;
      }

      if (msg.type === 'vehicle:enter') {
        const vehicleIdx = intInRange(msg.vehicleIdx, 0, MAX_VEHICLES);
        if (vehicleIdx === null) return;

        // Idempotent leave from any previous seat
        vacatePlayerFromVehicles(playerId);

        let v = vehicles.get(vehicleIdx);
        if (!v) {
          v = {
            idx: vehicleIdx,
            x: finiteOr(msg.x, 0),
            y: finiteOr(msg.y, 0.16, -20, 100),
            z: finiteOr(msg.z, 0),
            yaw: finiteOr(msg.yaw, 0, -100, 100),
            steerTilt: 0,
            speed: 0,
            hijacked: Boolean(msg.hijack),
            driverId: null,
            passengerId: null,
          };
        } else if (msg.hijack) {
          v.hijacked = true;
          if (!v.driverId && !v.passengerId) {
            v.x = finiteOr(msg.x, v.x);
            v.y = finiteOr(msg.y, v.y, -20, 100);
            v.z = finiteOr(msg.z, v.z);
            v.yaw = finiteOr(msg.yaw, v.yaw, -100, 100);
          }
        }

        let assignedSeat: 0 | 1 | null = null;
        if (msg.preferredSeat === 1 && !v.passengerId) {
          v.passengerId = playerId;
          assignedSeat = 1;
        } else if (!v.driverId) {
          v.driverId = playerId;
          assignedSeat = 0;
        } else if (!v.passengerId) {
          v.passengerId = playerId;
          assignedSeat = 1;
        }

        if (assignedSeat === null) {
          sendTo(ws, {
            type: 'vehicle:denied',
            vehicleIdx,
            reason: 'รถคันนี้มีผู้เล่นนั่งครบ 2 คนแล้ว',
          });
          return;
        }

        vehicles.set(vehicleIdx, v);
        cur.vehicleIdx = vehicleIdx;
        cur.vehicleSeat = assignedSeat;
        players.set(playerId, cur);

        broadcast({
          type: 'vehicle:update',
          vehicle: { ...v },
          hijackedBy: msg.hijack ? playerId : undefined,
        });
        return;
      }

      if (msg.type === 'vehicle:exit') {
        const vehicleIdx = intInRange(msg.vehicleIdx, 0, MAX_VEHICLES);
        if (vehicleIdx !== null) {
          const v = vehicles.get(vehicleIdx);
          if (v) {
            let changed = false;
            if (v.driverId === playerId) {
              v.driverId = null;
              v.speed = 0;
              v.steerTilt = 0;
              changed = true;
            }
            if (v.passengerId === playerId) {
              v.passengerId = null;
              changed = true;
            }
            if (changed) {
              broadcast({ type: 'vehicle:update', vehicle: { ...v } });
            }
          }
        }
        cur.vehicleIdx = null;
        cur.vehicleSeat = null;
        players.set(playerId, cur);
        return;
      }

      if (msg.type === 'vehicle:state') {
        const vehicleIdx = intInRange(msg.vehicleIdx, 0, MAX_VEHICLES);
        if (vehicleIdx === null) return;
        const v = vehicles.get(vehicleIdx);
        if (!v || v.driverId !== playerId) return;

        v.x = finiteOr(msg.x, v.x);
        v.y = finiteOr(msg.y, v.y, -20, 100);
        v.z = finiteOr(msg.z, v.z);
        v.yaw = finiteOr(msg.yaw, v.yaw, -100, 100);
        v.steerTilt = finiteOr(msg.steerTilt, 0, -2, 2);
        v.speed = finiteOr(msg.speed, 0, -60, 60);
        broadcast({ type: 'vehicle:update', vehicle: { ...v } }, playerId);
        return;
      }

      if (msg.type === 'crop:harvest') {
        const cropIdx = intInRange(msg.cropIdx, 0, MAX_CROPS);
        if (cropIdx === null) return;
        const existingReady = cropsReadyAt.get(cropIdx) ?? 0;
        const curNow = Date.now();
        if (existingReady > curNow) {
          sendTo(ws, {
            type: 'crop:update',
            cropIdx,
            readyAt: existingReady,
            harvestedByName: cur.name,
          });
          return;
        }
        const readyAt = curNow + MULTIPLAYER_CROP_REGROW_MS;
        cropsReadyAt.set(cropIdx, readyAt);
        broadcast({
          type: 'crop:update',
          cropIdx,
          readyAt,
          harvestedByName: cur.name,
        });
        return;
      }

      if (msg.type === 'sport:ball') {
        const sport: NetSportKind | null =
          msg.sport === 'football' || msg.sport === 'basketball' || msg.sport === 'volleyball'
            ? msg.sport
            : null;
        const idx = intInRange(msg.idx, 0, 16);
        if (!sport || idx === null) return;

        const key = `${sport}:${idx}`;
        const nextBall: NetBallState = {
          sport,
          idx,
          x: finiteOr(msg.x, 0),
          y: finiteOr(msg.y, 0.5, -20, 80),
          z: finiteOr(msg.z, 0),
          vx: finiteOr(msg.vx, 0, -80, 80),
          vy: finiteOr(msg.vy, 0, -80, 80),
          vz: finiteOr(msg.vz, 0, -80, 80),
          heldBy: typeof msg.heldBy === 'string' ? msg.heldBy : null,
          seq: ballEventSeq++,
        };
        balls.set(key, nextBall);
        broadcast({ type: 'sport:ball', ball: nextBall, actorId: playerId }, playerId);
      }
    });

    ws.on('close', () => {
      sockets.delete(playerId);
      players.delete(playerId);
      vacatePlayerFromVehicles(playerId);
      releaseBallsHeldBy(playerId);
      broadcast({
        type: 'player:left',
        id: playerId,
        onlineCount: players.size,
      });
    });

    ws.on('error', () => {
      // Close handler performs cleanup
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
