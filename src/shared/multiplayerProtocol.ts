export interface NetPlayerState {
  id: string;
  name: string;
  colorHex: number;
  walkMode: boolean;
  x: number;
  y: number;
  z: number;
  yaw: number;
  speedRatio: number;
  sprinting: boolean;
  grounded: boolean;
  verticalVel: number;
  airHeight: number;
  seated: boolean;
  ridingMoto: boolean;
  kickProgress: number;
  jumpKickProgress: number;
  somersaultProgress: number;
  holdingBall: boolean;
  goldenAura: boolean;
  vehicleIdx: number | null;
  vehicleSeat: 0 | 1 | null;
}

export interface NetVehicleState {
  idx: number;
  x: number;
  y: number;
  z: number;
  yaw: number;
  steerTilt: number;
  speed: number;
  hijacked: boolean;
  driverId: string | null;
  passengerId: string | null;
}

export type NetSportKind = 'football' | 'basketball' | 'volleyball';

export interface NetBallState {
  sport: NetSportKind;
  idx: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  heldBy: string | null;
  seq: number;
}

export type ClientToServerMessage =
  | {
      type: 'player:profile';
      name: string;
      colorHex: number;
    }
  | {
      type: 'player:update';
      state: Omit<NetPlayerState, 'id' | 'name' | 'colorHex'>;
    }
  | {
      type: 'vehicle:enter';
      vehicleIdx: number;
      preferredSeat?: 0 | 1;
      x: number;
      y: number;
      z: number;
      yaw: number;
      hijack?: boolean;
    }
  | {
      type: 'vehicle:exit';
      vehicleIdx: number;
    }
  | {
      type: 'vehicle:state';
      vehicleIdx: number;
      x: number;
      y: number;
      z: number;
      yaw: number;
      steerTilt: number;
      speed: number;
    }
  | {
      type: 'crop:harvest';
      cropIdx: number;
    }
  | {
      type: 'sport:ball';
      sport: NetSportKind;
      idx: number;
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      heldBy: string | null;
    };

export type ServerToClientMessage =
  | {
      type: 'init';
      selfId: string;
      selfName: string;
      selfColor: number;
      players: NetPlayerState[];
      vehicles: NetVehicleState[];
      cropsReadyAt: Record<number, number>;
      balls: NetBallState[];
      onlineCount: number;
    }
  | {
      type: 'player:joined';
      player: NetPlayerState;
      onlineCount: number;
    }
  | {
      type: 'player:profile';
      id: string;
      name: string;
      colorHex: number;
    }
  | {
      type: 'player:state';
      player: NetPlayerState;
    }
  | {
      type: 'player:left';
      id: string;
      onlineCount: number;
    }
  | {
      type: 'vehicle:update';
      vehicle: NetVehicleState;
      hijackedBy?: string;
    }
  | {
      type: 'vehicle:denied';
      vehicleIdx: number;
      reason: string;
    }
  | {
      type: 'crop:update';
      cropIdx: number;
      readyAt: number;
      harvestedByName: string;
    }
  | {
      type: 'sport:ball';
      ball: NetBallState;
      actorId: string;
    };

export const PLAYER_ACCENT_PALETTE: readonly number[] = [
  0x1d4ed8,
  0xe11d48,
  0x059669,
  0x7c3aed,
  0xd97706,
  0x0891b2,
  0xdb2777,
  0x4f46e5,
];

export const MULTIPLAYER_CROP_REGROW_MS = 300_000; // 5 minutes
