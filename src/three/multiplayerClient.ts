import {
  ClientToServerMessage,
  NetBallState,
  NetPlayerState,
  NetSportKind,
  NetVehicleState,
  ServerToClientMessage,
} from '../shared/multiplayerProtocol';

export interface MultiplayerCallbacks {
  onInit?: (msg: Extract<ServerToClientMessage, { type: 'init' }>) => void;
  onPlayerJoined?: (player: NetPlayerState, onlineCount: number) => void;
  onPlayerProfile?: (id: string, name: string, colorHex: number) => void;
  onPlayerState?: (player: NetPlayerState) => void;
  onPlayerLeft?: (id: string, onlineCount: number) => void;
  onVehicleUpdate?: (vehicle: NetVehicleState, hijackedBy?: string) => void;
  onVehicleDenied?: (vehicleIdx: number, reason: string) => void;
  onCropUpdate?: (cropIdx: number, readyAt: number, harvestedByName: string) => void;
  onSportBall?: (ball: NetBallState, actorId: string) => void;
  onOnlineCountChange?: (onlineCount: number) => void;
}

export class MultiplayerClient {
  private ws: WebSocket | null = null;
  private callbacks: MultiplayerCallbacks;
  private disposed = false;
  private reconnectDelayMs = 1000;
  private reconnectTimer: number | null = null;

  private selfId: string | null = null;
  private defaultName = 'ผู้เล่น';
  private defaultColor = 0x1d4ed8;
  private selfName = 'ผู้เล่น';
  private selfColor = 0x1d4ed8;
  private preferredProfile: { name: string; colorHex: number } | null = null;
  private onlineCount = 1;

  private lastPlayerSentAt = 0;
  private lastVehicleSentAt = 0;
  private lastSentWalkMode: boolean | null = null;
  private lastSentGoldenAura: boolean | null = null;
  private lastSentVehicleKey: string | null = null;

  constructor(callbacks: MultiplayerCallbacks) {
    this.callbacks = callbacks;
    this.connect();
  }

  public getSelfId(): string | null {
    return this.selfId;
  }

  public getSelfName(): string {
    return this.selfName;
  }

  public getSelfColor(): number {
    return this.selfColor;
  }

  public getOnlineCount(): number {
    return this.onlineCount;
  }

  public setProfile(profile: { name: string; colorHex: number } | null) {
    this.preferredProfile = profile;
    if (profile) {
      this.selfName = profile.name;
      this.selfColor = profile.colorHex;
      this.send({
        type: 'player:profile',
        name: profile.name,
        colorHex: profile.colorHex,
      });
    } else {
      this.selfName = this.defaultName;
      this.selfColor = this.defaultColor;
      if (this.selfId) {
        this.send({
          type: 'player:profile',
          name: this.defaultName,
          colorHex: this.defaultColor,
        });
      }
    }
  }

  private connect() {
    if (this.disposed || typeof window === 'undefined') return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const url = `${protocol}//${window.location.host}/ws`;

    try {
      const ws = new WebSocket(url);
      this.ws = ws;

      ws.addEventListener('open', () => {
        this.reconnectDelayMs = 1000;
      });

      ws.addEventListener('message', (event) => {
        let msg: ServerToClientMessage;
        try {
          msg = JSON.parse(String(event.data)) as ServerToClientMessage;
        } catch {
          return;
        }
        if (!msg || typeof msg !== 'object') return;

        switch (msg.type) {
          case 'init':
            this.selfId = msg.selfId;
            this.defaultName = msg.selfName;
            this.defaultColor = msg.selfColor;
            this.selfName = this.preferredProfile?.name ?? msg.selfName;
            this.selfColor = this.preferredProfile?.colorHex ?? msg.selfColor;
            this.onlineCount = msg.onlineCount;
            this.lastSentWalkMode = null;
            this.lastSentGoldenAura = null;
            this.lastSentVehicleKey = null;
            if (this.preferredProfile) {
              this.send({
                type: 'player:profile',
                name: this.preferredProfile.name,
                colorHex: this.preferredProfile.colorHex,
              });
            }
            this.callbacks.onOnlineCountChange?.(msg.onlineCount);
            this.callbacks.onInit?.(msg);
            break;
          case 'player:joined':
            this.onlineCount = msg.onlineCount;
            this.callbacks.onOnlineCountChange?.(msg.onlineCount);
            this.callbacks.onPlayerJoined?.(msg.player, msg.onlineCount);
            break;
          case 'player:profile':
            if (msg.id === this.selfId) {
              this.selfName = msg.name;
              this.selfColor = msg.colorHex;
            }
            this.callbacks.onPlayerProfile?.(msg.id, msg.name, msg.colorHex);
            break;
          case 'player:state':
            this.callbacks.onPlayerState?.(msg.player);
            break;
          case 'player:left':
            this.onlineCount = msg.onlineCount;
            this.callbacks.onOnlineCountChange?.(msg.onlineCount);
            this.callbacks.onPlayerLeft?.(msg.id, msg.onlineCount);
            break;
          case 'vehicle:update':
            this.callbacks.onVehicleUpdate?.(msg.vehicle, msg.hijackedBy);
            break;
          case 'vehicle:denied':
            this.callbacks.onVehicleDenied?.(msg.vehicleIdx, msg.reason);
            break;
          case 'crop:update':
            this.callbacks.onCropUpdate?.(msg.cropIdx, msg.readyAt, msg.harvestedByName);
            break;
          case 'sport:ball':
            this.callbacks.onSportBall?.(msg.ball, msg.actorId);
            break;
        }
      });

      ws.addEventListener('close', () => {
        if (this.ws === ws) {
          this.ws = null;
        }
        this.scheduleReconnect();
      });

      ws.addEventListener('error', () => {
        // Close listener handles reconnect
      });
    } catch {
      this.scheduleReconnect();
    }
  }

  private scheduleReconnect() {
    if (this.disposed || this.reconnectTimer !== null) return;
    const delay = this.reconnectDelayMs;
    this.reconnectDelayMs = Math.min(6000, Math.round(this.reconnectDelayMs * 1.5));
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, delay);
  }

  private send(msg: ClientToServerMessage) {
    if (this.disposed || !this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    this.ws.send(JSON.stringify(msg));
  }

  public sendPlayerUpdate(
    state: Omit<NetPlayerState, 'id' | 'name' | 'colorHex'>,
    force = false
  ) {
    const now = performance.now();
    const vehicleKey = `${state.vehicleIdx ?? 'n'}:${state.vehicleSeat ?? 'n'}`;
    const importantChanged =
      state.walkMode !== this.lastSentWalkMode ||
      state.goldenAura !== this.lastSentGoldenAura ||
      vehicleKey !== this.lastSentVehicleKey;

    if (!force && !importantChanged && now - this.lastPlayerSentAt < 50) {
      return;
    }

    this.lastPlayerSentAt = now;
    this.lastSentWalkMode = state.walkMode;
    this.lastSentGoldenAura = state.goldenAura;
    this.lastSentVehicleKey = vehicleKey;
    this.send({ type: 'player:update', state });
  }

  public sendVehicleEnter(payload: {
    vehicleIdx: number;
    preferredSeat?: 0 | 1;
    x: number;
    y: number;
    z: number;
    yaw: number;
    hijack?: boolean;
  }) {
    this.send({ type: 'vehicle:enter', ...payload });
  }

  public sendVehicleExit(vehicleIdx: number) {
    this.send({ type: 'vehicle:exit', vehicleIdx });
  }

  public sendVehicleState(
    payload: {
      vehicleIdx: number;
      x: number;
      y: number;
      z: number;
      yaw: number;
      steerTilt: number;
      speed: number;
    },
    force = false
  ) {
    const now = performance.now();
    if (!force && now - this.lastVehicleSentAt < 50) return;
    this.lastVehicleSentAt = now;
    this.send({ type: 'vehicle:state', ...payload });
  }

  public sendCropHarvest(cropIdx: number) {
    this.send({ type: 'crop:harvest', cropIdx });
  }

  public sendSportBall(payload: {
    sport: NetSportKind;
    idx: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    heldBy: string | null;
  }) {
    this.send({ type: 'sport:ball', ...payload });
  }

  public dispose() {
    this.disposed = true;
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
