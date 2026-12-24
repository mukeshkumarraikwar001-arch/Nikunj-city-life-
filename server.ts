import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

type VehicleMode = 'foot' | 'car' | 'plane';

interface PlayerRecord {
  id: string;
  roomId: string;
  name: string;
  color: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  vehicle: VehicleMode;
  speed: number;
  airborne: boolean;
  hp: number;
  coins: number;
  updatedAt: number;
}

interface ClientSession {
  id: string;
  roomId: string;
  ws: WebSocket;
}

const PLAYER_COLORS = [
  '#e05a47',
  '#3898c9',
  '#4ca864',
  '#e3a435',
  '#9065c7',
  '#d95d8f',
  '#3cb0a4',
  '#ef7b45',
];

const rooms = new Map<string, Map<string, PlayerRecord>>();
const clients = new Map<WebSocket, ClientSession>();

function clampNum(val: unknown, min: number, max: number, fallback = 0): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? val : fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeRoomId(val: unknown): string {
  if (typeof val !== 'string') return 'city-main';
  const cleaned = val.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 24);
  return cleaned || 'city-main';
}

function sanitizeName(val: unknown, fallback: string): string {
  if (typeof val !== 'string') return fallback;
  const cleaned = val.trim().replace(/[<>]/g, '').slice(0, 16);
  return cleaned || fallback;
}

function sanitizeColor(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val)) return val;
  return fallback;
}

function sanitizeVehicle(val: unknown): VehicleMode {
  if (val === 'car' || val === 'plane') return val;
  return 'foot';
}

function getRoom(roomId: string): Map<string, PlayerRecord> {
  let room = rooms.get(roomId);
  if (!room) {
    room = new Map();
    rooms.set(roomId, room);
  }
  return room;
}

function broadcastToRoom(roomId: string, payload: unknown, excludeId?: string): void {
  const msg = JSON.stringify(payload);
  for (const session of clients.values()) {
    if (session.roomId !== roomId) continue;
    if (excludeId && session.id === excludeId) continue;
    if (session.ws.readyState === WebSocket.OPEN) {
      session.ws.send(msg);
    }
  }
}

function removeClient(ws: WebSocket): void {
  const session = clients.get(ws);
  if (!session) return;
  clients.delete(ws);

  const room = rooms.get(session.roomId);
  if (room) {
    room.delete(session.id);
    if (room.size === 0) {
      rooms.delete(session.roomId);
    }
  }

  broadcastToRoom(session.roomId, {
    type: 'player:left',
    id: session.id,
  });
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    let totalPlayers = 0;
    for (const r of rooms.values()) totalPlayers += r.size;
    res.json({ ok: true, rooms: rooms.size, players: totalPlayers });
  });

  app.get('/api/rooms', (_req, res) => {
    const list: Array<{ roomId: string; count: number }> = [];
    for (const [roomId, r] of rooms.entries()) {
      list.push({ roomId, count: r.size });
    }
    res.json({ rooms: list });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  wss.on('connection', (ws) => {
    let session: ClientSession | null = null;

    ws.on('message', (raw) => {
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(String(raw)) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = data.type;

      if (type === 'join') {
        if (session) {
          removeClient(ws);
        }
        const id = crypto.randomUUID().slice(0, 8);
        const roomId = sanitizeRoomId(data.roomId);
        const fallbackColor = PLAYER_COLORS[Math.floor(Math.random() * PLAYER_COLORS.length)];
        const color = sanitizeColor(data.color, fallbackColor);
        const name = sanitizeName(data.name, `Player-${id.slice(0, 4).toUpperCase()}`);

        const record: PlayerRecord = {
          id,
          roomId,
          name,
          color,
          x: clampNum(data.x, -120, 120, 0),
          y: clampNum(data.y, -2, 60, 0.1),
          z: clampNum(data.z, -120, 120, 12.2),
          yaw: clampNum(data.yaw, -Math.PI * 4, Math.PI * 4, Math.PI),
          vehicle: sanitizeVehicle(data.vehicle),
          speed: clampNum(data.speed, 0, 50, 0),
          airborne: Boolean(data.airborne),
          hp: clampNum(data.hp, 0, 100, 100),
          coins: clampNum(data.coins, 0, 1_000_000, 0),
          updatedAt: Date.now(),
        };

        const room = getRoom(roomId);
        const existingPlayers = Array.from(room.values());
        room.set(id, record);

        session = { id, roomId, ws };
        clients.set(ws, session);

        if (ws.readyState === WebSocket.OPEN) {
          ws.send(
            JSON.stringify({
              type: 'welcome',
              id,
              roomId,
              color,
              name,
              players: existingPlayers,
            })
          );
        }

        broadcastToRoom(
          roomId,
          {
            type: 'player:joined',
            player: record,
          },
          id
        );
        return;
      }

      if (!session) return;
      const room = rooms.get(session.roomId);
      const record = room?.get(session.id);
      if (!record) return;

      if (type === 'player:update') {
        record.x = clampNum(data.x, -130, 130, record.x);
        record.y = clampNum(data.y, -2, 65, record.y);
        record.z = clampNum(data.z, -130, 130, record.z);
        record.yaw = clampNum(data.yaw, -Math.PI * 4, Math.PI * 4, record.yaw);
        record.vehicle = sanitizeVehicle(data.vehicle);
        record.speed = clampNum(data.speed, 0, 55, record.speed);
        record.airborne = Boolean(data.airborne);
        record.hp = clampNum(data.hp, 0, 100, record.hp);
        record.coins = clampNum(data.coins, 0, 1_000_000, record.coins);
        record.updatedAt = Date.now();

        broadcastToRoom(
          session.roomId,
          {
            type: 'player:updated',
            player: record,
          },
          session.id
        );
      } else if (type === 'player:fire') {
        broadcastToRoom(
          session.roomId,
          {
            type: 'player:fired',
            id: session.id,
            x: clampNum(data.x, -130, 130, record.x),
            y: clampNum(data.y, -2, 65, record.y + 1.2),
            z: clampNum(data.z, -130, 130, record.z),
            dirX: clampNum(data.dirX, -1.5, 1.5, 0),
            dirZ: clampNum(data.dirZ, -1.5, 1.5, 1),
          },
          session.id
        );
      } else if (type === 'player:hit') {
        const targetId = typeof data.targetId === 'string' ? data.targetId : '';
        const damage = clampNum(data.damage, 1, 35, 12);
        if (!targetId || targetId === session.id) return;

        for (const other of clients.values()) {
          if (other.roomId === session.roomId && other.id === targetId) {
            if (other.ws.readyState === WebSocket.OPEN) {
              other.ws.send(
                JSON.stringify({
                  type: 'player:hit',
                  fromId: session.id,
                  damage,
                })
              );
            }
            break;
          }
        }
      }
    });

    ws.on('close', () => removeClient(ws));
    ws.on('error', () => removeClient(ws));
  });

  // Periodically prune stale players if any socket hung
  setInterval(() => {
    const now = Date.now();
    for (const [ws, session] of clients.entries()) {
      const rec = rooms.get(session.roomId)?.get(session.id);
      if (!rec || now - rec.updatedAt > 120_000) {
        if (ws.readyState === WebSocket.OPEN) {
          ws.ping();
        }
      }
    }
  }, 30_000);

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`City Life server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start City Life server:', err);
  process.exit(1);
});
