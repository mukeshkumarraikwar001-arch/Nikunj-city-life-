import type { ActiveVehicle } from './types';

export interface RemotePlayerState {
  id: string;
  name: string;
  color: string;
  x: number;
  y: number;
  z: number;
  yaw: number;
  vehicle: ActiveVehicle;
  speed: number;
  airborne: boolean;
  hp: number;
  coins: number;
}

export interface RemoteShotEvent {
  id: string;
  x: number;
  y: number;
  z: number;
  dirX: number;
  dirZ: number;
}

export interface MultiplayerCallbacks {
  onWelcome: (info: {
    id: string;
    roomId: string;
    name: string;
    color: string;
    players: RemotePlayerState[];
  }) => void;
  onPlayerJoined: (player: RemotePlayerState) => void;
  onPlayerUpdated: (player: RemotePlayerState) => void;
  onPlayerLeft: (id: string) => void;
  onPlayerFired: (shot: RemoteShotEvent) => void;
  onLocalHit: (fromId: string, damage: number) => void;
  onStatusChange: (connected: boolean, count: number, roomId: string) => void;
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private callbacks: MultiplayerCallbacks;
  private roomId: string;
  private name: string;
  private localId: string | null = null;
  private connected = false;
  private disposed = false;
  private reconnectTimer: number | null = null;
  private reconnectDelay = 1200;
  private remoteCount = 0;

  constructor(roomId: string, name: string, callbacks: MultiplayerCallbacks) {
    this.roomId = roomId;
    this.name = name;
    this.callbacks = callbacks;
  }

  public connect(initialState?: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    vehicle: ActiveVehicle;
    hp: number;
    coins: number;
  }): void {
    if (this.disposed) return;
    this.clearReconnect();

    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${protocol}//${window.location.host}/ws`;

    let ws: WebSocket;
    try {
      ws = new WebSocket(url);
    } catch {
      this.scheduleReconnect();
      return;
    }

    this.ws = ws;

    ws.addEventListener('open', () => {
      if (this.disposed || this.ws !== ws) return;
      this.connected = true;
      this.reconnectDelay = 1200;
      ws.send(
        JSON.stringify({
          type: 'join',
          roomId: this.roomId,
          name: this.name,
          x: initialState?.x ?? 0,
          y: initialState?.y ?? 0.1,
          z: initialState?.z ?? 12.2,
          yaw: initialState?.yaw ?? Math.PI,
          vehicle: initialState?.vehicle ?? 'foot',
          hp: initialState?.hp ?? 100,
          coins: initialState?.coins ?? 0,
        })
      );
      this.callbacks.onStatusChange(true, this.remoteCount + 1, this.roomId);
    });

    ws.addEventListener('message', (event) => {
      if (this.disposed) return;
      let data: Record<string, unknown>;
      try {
        data = JSON.parse(String(event.data)) as Record<string, unknown>;
      } catch {
        return;
      }

      switch (data.type) {
        case 'welcome': {
          const players = Array.isArray(data.players)
            ? (data.players as RemotePlayerState[])
            : [];
          this.localId = String(data.id ?? '');
          this.roomId = String(data.roomId ?? this.roomId);
          this.name = String(data.name ?? this.name);
          this.remoteCount = players.length;
          this.callbacks.onWelcome({
            id: this.localId,
            roomId: this.roomId,
            name: this.name,
            color: String(data.color ?? '#3898c9'),
            players,
          });
          this.callbacks.onStatusChange(true, this.remoteCount + 1, this.roomId);
          break;
        }
        case 'player:joined': {
          const p = data.player as RemotePlayerState | undefined;
          if (!p || p.id === this.localId) break;
          this.remoteCount += 1;
          this.callbacks.onPlayerJoined(p);
          this.callbacks.onStatusChange(true, this.remoteCount + 1, this.roomId);
          break;
        }
        case 'player:updated': {
          const p = data.player as RemotePlayerState | undefined;
          if (!p || p.id === this.localId) break;
          this.callbacks.onPlayerUpdated(p);
          break;
        }
        case 'player:left': {
          const id = String(data.id ?? '');
          if (!id) break;
          this.remoteCount = Math.max(0, this.remoteCount - 1);
          this.callbacks.onPlayerLeft(id);
          this.callbacks.onStatusChange(true, this.remoteCount + 1, this.roomId);
          break;
        }
        case 'player:fired': {
          const id = String(data.id ?? '');
          if (!id || id === this.localId) break;
          this.callbacks.onPlayerFired({
            id,
            x: Number(data.x) || 0,
            y: Number(data.y) || 1.2,
            z: Number(data.z) || 0,
            dirX: Number(data.dirX) || 0,
            dirZ: Number(data.dirZ) || 1,
          });
          break;
        }
        case 'player:hit': {
          this.callbacks.onLocalHit(String(data.fromId ?? ''), Number(data.damage) || 12);
          break;
        }
      }
    });

    ws.addEventListener('close', () => {
      if (this.ws !== ws) return;
      this.connected = false;
      this.remoteCount = 0;
      this.callbacks.onStatusChange(false, 1, this.roomId);
      if (!this.disposed) this.scheduleReconnect();
    });

    ws.addEventListener('error', () => {
      // close event will handle reconnect cleanly
    });
  }

  public joinRoom(roomId: string, name: string): void {
    this.roomId = roomId.trim() || 'city-main';
    this.name = name.trim() || this.name;
    this.connect();
  }

  public sendUpdate(state: {
    x: number;
    y: number;
    z: number;
    yaw: number;
    vehicle: ActiveVehicle;
    speed: number;
    airborne: boolean;
    hp: number;
    coins: number;
  }): void {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type: 'player:update', ...state }));
  }

  public sendFire(x: number, y: number, z: number, dirX: number, dirZ: number): void {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type: 'player:fire', x, y, z, dirX, dirZ }));
  }

  public sendHit(targetId: string, damage: number): void {
    if (!this.connected || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify({ type: 'player:hit', targetId, damage }));
  }

  public getRoomId(): string {
    return this.roomId;
  }

  public getPlayerName(): string {
    return this.name;
  }

  public isConnected(): boolean {
    return this.connected;
  }

  private scheduleReconnect(): void {
    this.clearReconnect();
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectDelay = Math.min(this.reconnectDelay * 1.5, 8000);
      this.connect();
    }, this.reconnectDelay);
  }

  private clearReconnect(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  public dispose(): void {
    this.disposed = true;
    this.clearReconnect();
    if (this.ws) {
      try {
        this.ws.close();
      } catch {
        // ignore
      }
      this.ws = null;
    }
  }
}
