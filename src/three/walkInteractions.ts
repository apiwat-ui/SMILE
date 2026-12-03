import * as THREE from 'three';
import {
  NetBallState,
  NetSportKind,
  NetVehicleState,
} from '../shared/multiplayerProtocol';
import {
  AnimatedSceneHandles,
  InteractiveBasketballMeta,
  InteractiveVolleyballMeta,
} from './builders';
import {
  CampusCollisionWorld,
  getSupportHeightAt,
  resolvePlayerCollisions,
  SeatSpot,
} from './campusCollision';
import { EjectedNpcHandle } from './playerCharacter';

export type WalkActionKind =
  | 'sit'
  | 'stand'
  | 'kick'
  | 'pickup'
  | 'shoot'
  | 'volley'
  | 'enter-car'
  | 'enter-moto'
  | 'enter-passenger'
  | 'vehicle-full'
  | 'hijack-vehicle'
  | 'exit-car'
  | 'harvest-crop'
  | 'regrow-wait'
  | 'eat-food';

export interface WalkActionPrompt {
  kind: WalkActionKind;
  label: string;
}

export interface WalkNetworkCallbacks {
  onVehicleEnter?: (payload: {
    vehicleIdx: number;
    preferredSeat?: 0 | 1;
    x: number;
    y: number;
    z: number;
    yaw: number;
    hijack?: boolean;
  }) => void;
  onVehicleExit?: (vehicleIdx: number) => void;
  onVehicleState?: (payload: {
    vehicleIdx: number;
    x: number;
    y: number;
    z: number;
    yaw: number;
    steerTilt: number;
    speed: number;
  }) => void;
  onCropHarvest?: (cropIdx: number) => void;
  onSportBall?: (payload: {
    sport: NetSportKind;
    idx: number;
    x: number;
    y: number;
    z: number;
    vx: number;
    vy: number;
    vz: number;
    heldBy: string | null;
  }) => void;
}

export interface WalkFrameInput {
  playerPos: THREE.Vector3;
  playerYaw: number;
  rawForward: number;
  rawRight: number;
  sprint: boolean;
  jumpPressed: boolean;
  actionTrigger: number;
  getRemotePlayerPose?: (id: string, outPos: THREE.Vector3) => number | null;
  setPlayerPos: (x: number, y: number, z: number) => void;
  setPlayerYaw: (yaw: number) => void;
  setPlayerVelY: (vy: number) => void;
}

export interface WalkInteractionOutput {
  drivingCar: boolean;
  vehicleIdx: number | null;
  vehicleSeat: 0 | 1 | null;
  drivingType: 'car' | 'motorcycle' | null;
  seated: boolean;
  kickProgress: number;
  jumpKickProgress: number;
  holdingBall: boolean;
  doubleJumpUnlocked: boolean;
  goldenAura: boolean;
  goldenAuraRemaining: number;
  prompt: WalkActionPrompt | null;
  banner: string | null;
}

interface BallPhysicsState {
  active: boolean;
  held: boolean;
  idleTimer: number;
  cooldown: number;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
}

const GRAVITY_FOOTBALL = 21.0;
const GRAVITY_BASKET = 18.5;
const GRAVITY_VOLLEY = 16.5;
const CROP_INITIAL_GROW_SEC = 1.0;
const CROP_REGROW_COOLDOWN_SEC = 300.0; // 5 minutes cooldown
const GOLDEN_AURA_DURATION_SEC = 180.0; // 3 minutes shimmering golden aura per meal/vegetable

function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  const mins = Math.floor(s / 60);
  const rem = s % 60;
  return `${mins}:${rem.toString().padStart(2, '0')}`;
}

/**
 * Computes exact world-space seat position and facing yaw for Seat 0 (Driver) or Seat 1 (Passenger/Pillion)
 * across every car and motorcycle on campus.
 */
export function computeVehicleSeatWorldPose(
  vehicleType: 'car' | 'motorcycle',
  vehPos: THREE.Vector3,
  vehYaw: number,
  seatIdx: 0 | 1,
  outPos: THREE.Vector3
): number {
  if (vehicleType === 'motorcycle') {
    const fwdX = Math.sin(vehYaw);
    const fwdZ = Math.cos(vehYaw);
    const zOff = seatIdx === 0 ? 0.04 : -0.44;
    const yOff = seatIdx === 0 ? 0.04 : 0.11;
    outPos.set(vehPos.x + fwdX * zOff, vehPos.y + yOff, vehPos.z + fwdZ * zOff);
    return vehYaw;
  }

  // Car (+X forward): right-hand driver at z = +0.36, left-hand passenger at z = -0.36
  const cosY = Math.cos(vehYaw);
  const sinY = Math.sin(vehYaw);
  const lx = -0.18;
  const ly = 0.28;
  const lz = seatIdx === 0 ? 0.36 : -0.36;
  outPos.set(
    vehPos.x + lx * cosY + lz * sinY,
    vehPos.y + ly,
    vehPos.z - lx * sinY + lz * cosY
  );
  return Math.atan2(cosY, -sinY);
}

export class WalkInteractionManager {
  private handles: AnimatedSceneHandles;
  private world: CampusCollisionWorld;
  private ejectedNpc: EjectedNpcHandle | null;
  private callbacks: WalkNetworkCallbacks | null = null;
  private selfId: string | null = null;

  private seatedSeat: SeatSpot | null = null;
  private activeCarIdx: number | null = null;
  private activeSeat: 0 | 1 | null = null;
  private carYaw = Math.PI / 2;
  private carSpeed = 0;
  private steerTilt = 0;
  private carPos = new THREE.Vector3();

  // Remote multiplayer vehicle occupancy & smooth remote interpolation targets
  private netVehicles = new Map<number, NetVehicleState>();

  // Flying jump-kick hijack state
  private hijackTargetIdx: number | null = null;
  private hijackTimer = 0;
  private hijackDuration = 0.42;
  private hijackStartPos = new THREE.Vector3();

  // Ejected NPC tumbling projectile state
  private npcFlyingTimer = 0;
  private npcPos = new THREE.Vector3();
  private npcVel = new THREE.Vector3();
  private npcSpinX = 0;
  private npcSpinZ = 0;

  // Crops + Edible Food + Golden Aura Power
  private cropTimers: number[];
  private cropInitialStage: boolean[];
  private doubleJumpUnlocked = false;
  private goldenAuraRemaining = 0;

  private footballPhys: BallPhysicsState = {
    active: false,
    held: false,
    idleTimer: 0,
    cooldown: 0,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
  };
  private footballGoalReset = 0;
  private footballStealCooldown = 0;

  private bballPhys: BallPhysicsState[];
  private bballHeldBy: (string | null)[];
  private bballStealCooldown: number[];
  private vballPhys: BallPhysicsState[];
  private vballStealCooldown: number[];
  private heldBasketballIdx: number | null = null;

  private kickAnimTimer = 0;
  private bannerText: string | null = null;
  private bannerTimer = 0;
  private lastActionTrigger = 0;

  // Scratch vectors (zero per-frame allocations)
  private readonly _v1 = new THREE.Vector3();
  private readonly _v2 = new THREE.Vector3();
  private readonly _v3 = new THREE.Vector3();
  private readonly _seatPos = new THREE.Vector3();

  constructor(
    handles: AnimatedSceneHandles,
    world: CampusCollisionWorld,
    ejectedNpc: EjectedNpcHandle | null = null
  ) {
    this.handles = handles;
    this.world = world;
    this.ejectedNpc = ejectedNpc;

    this.cropTimers = handles.cropPlots.map(() => CROP_INITIAL_GROW_SEC);
    this.cropInitialStage = handles.cropPlots.map(() => true);

    this.bballPhys = handles.interactiveBasketballs.map(() => ({
      active: false,
      held: false,
      idleTimer: 0,
      cooldown: 0,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
    }));
    this.bballHeldBy = handles.interactiveBasketballs.map(() => null);
    this.bballStealCooldown = handles.interactiveBasketballs.map(() => 0);

    this.vballPhys = handles.interactiveVolleyballs.map(() => ({
      active: false,
      held: false,
      idleTimer: 0,
      cooldown: 0,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
    }));
    this.vballStealCooldown = handles.interactiveVolleyballs.map(() => 0);
  }

  public setWorld(world: CampusCollisionWorld) {
    this.world = world;
  }

  public setNetworkCallbacks(callbacks: WalkNetworkCallbacks | null) {
    this.callbacks = callbacks;
  }

  public setSelfId(id: string | null) {
    this.selfId = id;
  }

  public isDriving(): boolean {
    return this.activeCarIdx !== null;
  }

  public isDriverSeat(): boolean {
    return this.activeCarIdx !== null && this.activeSeat === 0;
  }

  public getActiveVehicleInfo(): { idx: number | null; seat: 0 | 1 | null } {
    return { idx: this.activeCarIdx, seat: this.activeSeat };
  }

  public isHijacking(): boolean {
    return this.hijackTargetIdx !== null && this.hijackTimer > 0;
  }

  public isDoubleJumpUnlocked(): boolean {
    return this.doubleJumpUnlocked;
  }

  public isGoldenAuraActive(): boolean {
    return this.goldenAuraRemaining > 0;
  }

  public getCarTransform(
    outPos: THREE.Vector3
  ): { yaw: number; speed: number; vehicleType: 'car' | 'motorcycle'; steerTilt: number; seat: 0 | 1 } | null {
    if (this.activeCarIdx === null) return null;
    const car = this.handles.driveableCars[this.activeCarIdx];
    if (!car) return null;
    if (this.activeSeat === 1) {
      const nv = this.netVehicles.get(this.activeCarIdx);
      outPos.copy(car.mesh.position);
      return {
        yaw: car.mesh.rotation.y,
        speed: nv?.speed ?? 0,
        vehicleType: car.vehicleType,
        steerTilt: nv?.steerTilt ?? 0,
        seat: 1,
      };
    }
    outPos.copy(this.carPos);
    return {
      yaw: this.carYaw,
      speed: this.carSpeed,
      vehicleType: car.vehicleType,
      steerTilt: this.steerTilt,
      seat: 0,
    };
  }

  public applyRemoteCropsMap(cropsReadyAt: Record<number, number>) {
    const now = Date.now();
    for (const [k, readyAt] of Object.entries(cropsReadyAt)) {
      const idx = Number(k);
      if (!Number.isInteger(idx) || idx < 0 || idx >= this.cropTimers.length) continue;
      const remSec = Math.max(0, (readyAt - now) / 1000);
      this.cropTimers[idx] = remSec;
      this.cropInitialStage[idx] = false;
    }
    this.updateCropVisuals(0);
  }

  public applyRemoteCropUpdate(cropIdx: number, readyAt: number, harvestedByName?: string) {
    if (cropIdx < 0 || cropIdx >= this.cropTimers.length) return;
    const remSec = Math.max(0, (readyAt - Date.now()) / 1000);
    this.cropTimers[cropIdx] = remSec;
    this.cropInitialStage[cropIdx] = false;
    this.updateCropVisuals(0);
    if (harvestedByName) {
      this.showBanner(`🥬 ${harvestedByName} เก็บกินผักแปลงที่ ${cropIdx + 1} แล้ว!`, 2.2);
    }
  }

  private markVehicleNpcHijacked(idx: number) {
    const car = this.handles.driveableCars[idx];
    if (!car) return;
    car.isNpcControlled = false;
    if (car.npcDriverVisual) {
      car.npcDriverVisual.visible = false;
    }
    if (car.npcScript) {
      if (car.npcScript.kind === 'road-car' && this.handles.cars[car.npcScript.index]) {
        this.handles.cars[car.npcScript.index].hijacked = true;
      } else if (
        car.npcScript.kind === 'parking-car' &&
        this.handles.parkingCars[car.npcScript.index]
      ) {
        this.handles.parkingCars[car.npcScript.index].hijacked = true;
      } else if (
        car.npcScript.kind === 'moto-mover' &&
        this.handles.motorcycleMovers[car.npcScript.index]
      ) {
        this.handles.motorcycleMovers[car.npcScript.index].hijacked = true;
      }
    }
  }

  private launchEjectedNpcFromVehicle(idx: number, approachX?: number, approachZ?: number) {
    const car = this.handles.driveableCars[idx];
    if (!car || !this.ejectedNpc) return;
    const isMoto = car.vehicleType === 'motorcycle';
    const yaw = car.mesh.rotation.y;
    const fwdX = isMoto ? Math.sin(yaw) : Math.cos(yaw);
    const fwdZ = isMoto ? Math.cos(yaw) : -Math.sin(yaw);
    const sideX = -fwdZ;
    const sideZ = fwdX;
    let ejectSign = 1;
    if (approachX !== undefined && approachZ !== undefined) {
      const toPlayerDot =
        (approachX - car.mesh.position.x) * sideX +
        (approachZ - car.mesh.position.z) * sideZ;
      ejectSign = toPlayerDot >= 0 ? -1 : 1;
    }

    this.npcPos.set(
      car.mesh.position.x + sideX * ejectSign * 0.7,
      car.mesh.position.y + 0.95,
      car.mesh.position.z + sideZ * ejectSign * 0.7
    );
    this.npcVel.set(
      sideX * ejectSign * 9.8 + fwdX * 2.4,
      9.4,
      sideZ * ejectSign * 9.8 + fwdZ * 2.4
    );
    this.npcSpinX = 11.5 * ejectSign;
    this.npcSpinZ = 9.0;
    this.npcFlyingTimer = 3.8;
    this.ejectedNpc.group.position.copy(this.npcPos);
    this.ejectedNpc.group.rotation.set(0, yaw, 0);
    this.ejectedNpc.group.visible = true;
  }

  public applyRemoteVehicleState(v: NetVehicleState, hijackedBy?: string) {
    this.netVehicles.set(v.idx, v);
    const car = this.handles.driveableCars[v.idx];
    if (!car) return;

    if (v.hijacked && car.isNpcControlled) {
      this.markVehicleNpcHijacked(v.idx);
      if (hijackedBy && hijackedBy !== this.selfId) {
        this.launchEjectedNpcFromVehicle(v.idx);
      }
    }

    // Confirm or sync our own seat assignment from server truth
    if (this.selfId && this.activeCarIdx === v.idx) {
      if (v.driverId === this.selfId && this.activeSeat !== 0) {
        this.activeSeat = 0;
        this.carPos.copy(car.mesh.position);
        this.carYaw = car.mesh.rotation.y;
      } else if (v.passengerId === this.selfId && this.activeSeat !== 1) {
        this.activeSeat = 1;
      } else if (v.driverId !== this.selfId && v.passengerId !== this.selfId && !this.isHijacking()) {
        // Server vacated us
        this.activeCarIdx = null;
        this.activeSeat = null;
      }
    }

    // Notify local driver when a friend hops onto passenger seat!
    if (
      this.selfId &&
      this.activeCarIdx === v.idx &&
      this.activeSeat === 0 &&
      v.passengerId &&
      v.passengerId !== this.selfId
    ) {
      this.showBanner(
        car.vehicleType === 'motorcycle'
          ? '🏍️ เพื่อนขึ้นซ้อนท้ายแล้ว! ออกรถได้เลย (2/2)'
          : '🚗 เพื่อนขึ้นนั่งรถด้วยกันแล้ว! ขับไปด้วยกันเลย (2/2)',
        2.6
      );
    }

    // Update vehicle transform directly when local client is NOT driving Seat 0
    const localDrivingThis = this.activeCarIdx === v.idx && this.activeSeat === 0;
    if (!localDrivingThis && (!car.isNpcControlled || v.hijacked)) {
      // Snap immediately if far (> 8m) or just starting; otherwise step smoothly in updateRemoteVehicles
      const dSq =
        (car.mesh.position.x - v.x) ** 2 +
        (car.mesh.position.z - v.z) ** 2;
      if (dSq > 64) {
        car.mesh.position.set(v.x, v.y, v.z);
        car.mesh.rotation.y = v.yaw;
        car.mesh.rotation.z = car.vehicleType === 'motorcycle' ? v.steerTilt : 0;
      }
    }
  }

  public applyRemoteVehicleDenied(vehicleIdx: number, reason: string) {
    if (this.activeCarIdx === vehicleIdx) {
      this.activeCarIdx = null;
      this.activeSeat = null;
    }
    this.showBanner(reason, 2.4);
  }

  public applyRemoteBallState(ball: NetBallState, actorId: string) {
    if (actorId === this.selfId) return;

    if (ball.sport === 'football' && this.handles.interactiveFootball) {
      const fb = this.handles.interactiveFootball;
      fb.ball.manualControl = true;
      this.footballPhys.active = true;
      this.footballPhys.idleTimer = 0;
      this.footballPhys.pos.set(ball.x, ball.y, ball.z);
      this.footballPhys.vel.set(ball.vx, ball.vy, ball.vz);
      this.setBallWorldPos(fb.ball.mesh, this.footballPhys.pos);
      return;
    }

    if (ball.sport === 'basketball' && this.handles.interactiveBasketballs[ball.idx]) {
      const meta = this.handles.interactiveBasketballs[ball.idx];
      const phys = this.bballPhys[ball.idx];
      meta.ball.manualControl = true;
      phys.active = true;
      phys.idleTimer = 0;
      phys.held = Boolean(ball.heldBy);
      this.bballHeldBy[ball.idx] = ball.heldBy;
      phys.pos.set(ball.x, ball.y, ball.z);
      phys.vel.set(ball.vx, ball.vy, ball.vz);
      if (this.heldBasketballIdx === ball.idx && ball.heldBy !== this.selfId) {
        this.heldBasketballIdx = null;
      }
      this.setBallWorldPos(meta.ball.mesh, phys.pos);
      return;
    }

    if (ball.sport === 'volleyball' && this.handles.interactiveVolleyballs[ball.idx]) {
      const meta = this.handles.interactiveVolleyballs[ball.idx];
      const phys = this.vballPhys[ball.idx];
      meta.ball.manualControl = true;
      phys.active = true;
      phys.idleTimer = 0;
      phys.pos.set(ball.x, ball.y, ball.z);
      phys.vel.set(ball.vx, ball.vy, ball.vz);
      this.setBallWorldPos(meta.ball.mesh, phys.pos);
    }
  }

  public clearNetworkState() {
    this.netVehicles.clear();
  }

  public exitLocalOnlyForWalkExit() {
    if (this.activeCarIdx !== null) {
      const prevIdx = this.activeCarIdx;
      this.activeCarIdx = null;
      this.activeSeat = null;
      this.carSpeed = 0;
      this.steerTilt = 0;
      this.callbacks?.onVehicleExit?.(prevIdx);
    }
    this.seatedSeat = null;
    this.hijackTargetIdx = null;
    this.hijackTimer = 0;
    this.heldBasketballIdx = null;
    this.kickAnimTimer = 0;
    this.bannerText = null;
    this.bannerTimer = 0;
    // Keep world vehicles/crops intact for connected peers; only clear personal buffs/ride
    this.doubleJumpUnlocked = false;
    this.goldenAuraRemaining = 0;
  }

  public reset() {
    this.exitLocalOnlyForWalkExit();
    this.npcFlyingTimer = 0;
    if (this.ejectedNpc) {
      this.ejectedNpc.group.visible = false;
      this.ejectedNpc.group.rotation.set(0, 0, 0);
    }

    this.footballGoalReset = 0;
    this.footballStealCooldown = 0;

    // Only reset local non-networked world actors if no other vehicles are occupied
    if (this.netVehicles.size === 0) {
      for (let i = 0; i < this.cropTimers.length; i++) {
        this.cropTimers[i] = CROP_INITIAL_GROW_SEC;
        this.cropInitialStage[i] = true;
      }
      this.updateCropVisuals(0);

      for (const mc of this.handles.cars) mc.hijacked = false;
      for (const pc of this.handles.parkingCars) pc.hijacked = false;
      for (const mm of this.handles.motorcycleMovers) mm.hijacked = false;

      for (const car of this.handles.driveableCars) {
        car.mesh.position.copy(car.homePos);
        car.mesh.rotation.set(0, car.homeYaw, 0);
        if (car.npcScript) {
          car.isNpcControlled = true;
        }
        if (car.npcDriverVisual) {
          car.npcDriverVisual.visible = true;
        }
      }
    }
  }

  private showBanner(text: string, duration = 2.6) {
    this.bannerText = text;
    this.bannerTimer = duration;
  }

  private getBallWorldPos(mesh: THREE.Mesh, out: THREE.Vector3): THREE.Vector3 {
    out.copy(mesh.position);
    if (mesh.parent) {
      mesh.parent.localToWorld(out);
    }
    return out;
  }

  private setBallWorldPos(mesh: THREE.Mesh, worldPos: THREE.Vector3) {
    this._v3.copy(worldPos);
    if (mesh.parent) {
      mesh.parent.worldToLocal(this._v3);
    }
    mesh.position.copy(this._v3);
  }

  private updateCropVisuals(dt: number) {
    const plots = this.handles.cropPlots;
    for (let i = 0; i < plots.length; i++) {
      const plot = plots[i];
      if (this.cropTimers[i] > 0) {
        this.cropTimers[i] = Math.max(0, this.cropTimers[i] - dt);
        if (this.cropTimers[i] === 0) {
          this.cropInitialStage[i] = false;
        }
      }

      const rem = this.cropTimers[i];
      if (rem <= 0) {
        plot.matureGroup.visible = true;
        plot.stumpGroup.visible = false;
        plot.sproutGroup.visible = false;
      } else if (this.cropInitialStage[i]) {
        plot.matureGroup.visible = false;
        plot.stumpGroup.visible = false;
        plot.sproutGroup.visible = true;
        const s = 0.55 + (1 - rem / CROP_INITIAL_GROW_SEC) * 0.45;
        plot.sproutGroup.scale.set(1, s, 1);
      } else {
        plot.matureGroup.visible = false;
        plot.stumpGroup.visible = true;
        if (rem <= 25) {
          plot.sproutGroup.visible = true;
          const growth = 0.35 + (1 - rem / 25) * 0.65;
          plot.sproutGroup.scale.set(1, growth, 1);
        } else {
          plot.sproutGroup.visible = false;
        }
      }
    }
  }

  private updateRemoteVehicles(dt: number) {
    for (const [idx, nv] of this.netVehicles.entries()) {
      const localDrivingThis = this.activeCarIdx === idx && this.activeSeat === 0;
      if (localDrivingThis) continue;
      const car = this.handles.driveableCars[idx];
      if (!car) continue;
      if (car.isNpcControlled && !nv.hijacked) continue;

      const dampFactor = 1 - Math.exp(-14 * dt);
      car.mesh.position.x = THREE.MathUtils.lerp(car.mesh.position.x, nv.x, dampFactor);
      car.mesh.position.y = THREE.MathUtils.lerp(car.mesh.position.y, nv.y, dampFactor);
      car.mesh.position.z = THREE.MathUtils.lerp(car.mesh.position.z, nv.z, dampFactor);

      const yawDiff = Math.atan2(
        Math.sin(nv.yaw - car.mesh.rotation.y),
        Math.cos(nv.yaw - car.mesh.rotation.y)
      );
      car.mesh.rotation.y += yawDiff * dampFactor;
      if (car.vehicleType === 'motorcycle') {
        car.mesh.rotation.z = THREE.MathUtils.damp(car.mesh.rotation.z, nv.steerTilt, 12, dt);
      }
    }
  }

  private updateEjectedNpc(dt: number) {
    if (!this.ejectedNpc || this.npcFlyingTimer <= 0) {
      if (this.ejectedNpc && this.ejectedNpc.group.visible) {
        this.ejectedNpc.group.visible = false;
      }
      return;
    }

    this.npcFlyingTimer = Math.max(0, this.npcFlyingTimer - dt);
    this.npcVel.y -= 23.0 * dt;
    this.npcPos.addScaledVector(this.npcVel, dt);

    const floorY = getSupportHeightAt(this.npcPos.x, this.npcPos.z, this.npcPos.y + 0.5, this.world);
    if (this.npcPos.y <= floorY) {
      this.npcPos.y = floorY;
      if (this.npcVel.y < -1.8) {
        this.npcVel.y = -this.npcVel.y * 0.36;
      } else {
        this.npcVel.y = 0;
      }
      const friction = Math.exp(-4.5 * dt);
      this.npcVel.x *= friction;
      this.npcVel.z *= friction;
      this.npcSpinX *= 0.86;
      this.npcSpinZ *= 0.86;
    } else {
      this.ejectedNpc.group.rotation.x += this.npcSpinX * dt;
      this.ejectedNpc.group.rotation.z += this.npcSpinZ * dt;
    }

    this.ejectedNpc.group.position.copy(this.npcPos);
    const flail = Math.sin(this.npcFlyingTimer * 18);
    this.ejectedNpc.armL.rotation.x = -1.6 + flail * 0.9;
    this.ejectedNpc.armR.rotation.x = -1.6 - flail * 0.9;
    this.ejectedNpc.legL.rotation.x = flail * 0.7;
    this.ejectedNpc.legR.rotation.x = -flail * 0.7;

    if (this.npcFlyingTimer === 0) {
      this.ejectedNpc.group.visible = false;
    }
  }

  /**
   * Advances shared campus simulation (crops, remote vehicles, ejected NPC, sports balls)
   * even while the local user is in overview camera mode so multiplayer worlds stay synchronized.
   */
  public tickPassive(dt: number) {
    this.updateCropVisuals(dt);
    this.updateRemoteVehicles(dt);
    this.updateEjectedNpc(dt);
  }

  public update(dt: number, input: WalkFrameInput): WalkInteractionOutput {
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer === 0) this.bannerText = null;
    }
    if (this.kickAnimTimer > 0) {
      this.kickAnimTimer = Math.max(0, this.kickAnimTimer - dt);
    }
    if (this.goldenAuraRemaining > 0) {
      this.goldenAuraRemaining = Math.max(0, this.goldenAuraRemaining - dt);
    }

    const actionPressed = input.actionTrigger !== this.lastActionTrigger;
    this.lastActionTrigger = input.actionTrigger;

    // 1. Update crop growth timers, remote vehicles, ejected NPC & sports ball physics + AI
    this.updateCropVisuals(dt);
    this.updateRemoteVehicles(dt);
    this.updateEjectedNpc(dt);
    this.updateFootballPhysics(dt, input.playerPos, input.playerYaw);
    this.updateBasketballPhysics(dt, input.playerPos, input.playerYaw, input.getRemotePlayerPose);
    this.updateVolleyballPhysics(dt, input.playerPos);
    this.updateSportStealAI(dt);

    // 2. Flying jump-kick hijack transition
    if (this.hijackTargetIdx !== null && this.hijackTimer > 0) {
      const targetCar = this.handles.driveableCars[this.hijackTargetIdx];
      this.hijackTimer = Math.max(0, this.hijackTimer - dt);
      const u = 1 - this.hijackTimer / this.hijackDuration;

      if (targetCar) {
        const destX = targetCar.mesh.position.x;
        const destY = targetCar.mesh.position.y;
        const destZ = targetCar.mesh.position.z;
        const px = THREE.MathUtils.lerp(this.hijackStartPos.x, destX, u);
        const pz = THREE.MathUtils.lerp(this.hijackStartPos.z, destZ, u);
        const arcY = THREE.MathUtils.lerp(this.hijackStartPos.y, destY, u) + Math.sin(u * Math.PI) * 1.35;
        input.setPlayerPos(px, arcY, pz);
        input.setPlayerYaw(Math.atan2(destX - this.hijackStartPos.x, destZ - this.hijackStartPos.z));
        input.setPlayerVelY(0);
      }

      if (this.hijackTimer === 0 && targetCar) {
        const vIdx = this.hijackTargetIdx;
        this.activeCarIdx = vIdx;
        this.activeSeat = 0;
        this.hijackTargetIdx = null;
        this.carPos.copy(targetCar.mesh.position);
        this.carYaw = targetCar.mesh.rotation.y;
        this.carSpeed = 4.5;
        this.steerTilt = 0;
        this.callbacks?.onVehicleEnter?.({
          vehicleIdx: vIdx,
          preferredSeat: 0,
          x: this.carPos.x,
          y: this.carPos.y,
          z: this.carPos.z,
          yaw: this.carYaw,
          hijack: true,
        });
        this.showBanner(`🥋 กระโดดถีบแย่ง${targetCar.label}สำเร็จ! (WASD/Shift/E)`, 2.8);
      } else {
        return {
          drivingCar: false,
          vehicleIdx: null,
          vehicleSeat: null,
          drivingType: null,
          seated: false,
          kickProgress: 0,
          jumpKickProgress: u,
          holdingBall: false,
          doubleJumpUnlocked: this.doubleJumpUnlocked,
          goldenAura: this.goldenAuraRemaining > 0,
          goldenAuraRemaining: this.goldenAuraRemaining,
          prompt: null,
          banner: this.bannerText,
        };
      }
    }

    // 3A. Riding in Passenger Seat (Seat 1 — ขึ้นนั่งด้วยกัน / ซ้อนท้าย)
    if (this.activeCarIdx !== null && this.activeSeat === 1) {
      const car = this.handles.driveableCars[this.activeCarIdx];
      if (!car) {
        this.activeCarIdx = null;
        this.activeSeat = null;
      } else {
        const isMoto = car.vehicleType === 'motorcycle';
        const seatYaw = computeVehicleSeatWorldPose(
          car.vehicleType,
          car.mesh.position,
          car.mesh.rotation.y,
          1,
          this._seatPos
        );
        input.setPlayerPos(this._seatPos.x, this._seatPos.y, this._seatPos.z);
        input.setPlayerYaw(seatYaw);
        input.setPlayerVelY(0);

        if (actionPressed) {
          const prevIdx = this.activeCarIdx;
          const rightX = -Math.cos(seatYaw);
          const rightZ = Math.sin(seatYaw);
          const exitOffset = isMoto ? 1.15 : 2.05;
          this._v1.set(
            car.mesh.position.x + rightX * exitOffset,
            0.2,
            car.mesh.position.z + rightZ * exitOffset
          );
          resolvePlayerCollisions(this._v1, car.mesh.position.x, car.mesh.position.z, 0.42, this.world);
          const floorY = getSupportHeightAt(this._v1.x, this._v1.z, 0.6, this.world);
          input.setPlayerPos(this._v1.x, floorY, this._v1.z);
          input.setPlayerVelY(0);
          this.activeCarIdx = null;
          this.activeSeat = null;
          this.callbacks?.onVehicleExit?.(prevIdx);
          this.showBanner(isMoto ? 'ลงจากซ้อนท้ายมอเตอร์ไซค์แล้ว' : 'ลงจากรถแล้ว', 1.6);
        }

        return {
          drivingCar: this.activeCarIdx !== null,
          vehicleIdx: this.activeCarIdx,
          vehicleSeat: this.activeSeat,
          drivingType: this.activeCarIdx !== null ? car.vehicleType : null,
          seated: this.activeCarIdx !== null && !isMoto,
          kickProgress: 0,
          jumpKickProgress: 0,
          holdingBall: false,
          doubleJumpUnlocked: this.doubleJumpUnlocked,
          goldenAura: this.goldenAuraRemaining > 0,
          goldenAuraRemaining: this.goldenAuraRemaining,
          prompt: {
            kind: 'exit-car',
            label: isMoto ? 'ลงจากซ้อนท้าย (E)' : 'ลงจากรถ (E)',
          },
          banner: this.bannerText,
        };
      }
    }

    // 3B. Active Driving Mode (Seat 0 — Driver for Cars & Motorcycles)
    if (this.activeCarIdx !== null) {
      const car = this.handles.driveableCars[this.activeCarIdx];
      if (!car) {
        this.activeCarIdx = null;
        this.activeSeat = null;
      } else {
        const isMoto = car.vehicleType === 'motorcycle';
        const maxFwd = isMoto ? (input.sprint ? 31.0 : 21.0) : input.sprint ? 27.0 : 18.0;
        const maxRev = isMoto ? -6.5 : -8.5;

        if (input.jumpPressed) {
          const decel = (isMoto ? 38.0 : 34.0) * dt;
          if (Math.abs(this.carSpeed) <= decel) this.carSpeed = 0;
          else this.carSpeed -= Math.sign(this.carSpeed) * decel;
        } else if (Math.abs(input.rawForward) > 0.08) {
          const accel =
            input.rawForward > 0
              ? isMoto
                ? input.sprint
                  ? 28.0
                  : 20.0
                : input.sprint
                  ? 24.0
                  : 17.0
              : 14.0;
          this.carSpeed += input.rawForward * accel * dt;
          if (this.carSpeed > maxFwd) this.carSpeed = maxFwd;
          if (this.carSpeed < maxRev) this.carSpeed = maxRev;
        } else {
          const drag = Math.exp(-2.8 * dt);
          this.carSpeed *= drag;
          if (Math.abs(this.carSpeed) < 0.08) this.carSpeed = 0;
        }

        let targetTilt = 0;
        if (Math.abs(input.rawRight) > 0.08 && Math.abs(this.carSpeed) > 0.25) {
          const speedFactor = Math.min(1.0, Math.abs(this.carSpeed) / 6.0);
          const dirSign = this.carSpeed >= 0 ? 1 : -1;
          const steerRate = isMoto ? 2.55 : 2.15;
          this.carYaw -= input.rawRight * steerRate * speedFactor * dirSign * dt;
          if (isMoto) {
            targetTilt = -input.rawRight * 0.24 * speedFactor * dirSign;
          }
        }
        this.steerTilt = THREE.MathUtils.damp(this.steerTilt, targetTilt, 10, dt);

        const fwdX = isMoto ? Math.sin(this.carYaw) : Math.cos(this.carYaw);
        const fwdZ = isMoto ? Math.cos(this.carYaw) : -Math.sin(this.carYaw);

        const prevX = this.carPos.x;
        const prevZ = this.carPos.z;
        this.carPos.x += fwdX * this.carSpeed * dt;
        this.carPos.z += fwdZ * this.carSpeed * dt;
        this.carPos.y = 0.16;

        const unclampedX = this.carPos.x;
        const unclampedZ = this.carPos.z;
        const colRadius = isMoto ? 0.62 : 1.35;
        resolvePlayerCollisions(this.carPos, prevX, prevZ, colRadius, this.world);
        if (Math.hypot(this.carPos.x - unclampedX, this.carPos.z - unclampedZ) > 0.04) {
          this.carSpeed *= 0.45;
        }

        car.mesh.position.copy(this.carPos);
        car.mesh.rotation.y = this.carYaw;
        if (isMoto) {
          car.mesh.rotation.z = this.steerTilt;
        }

        this.callbacks?.onVehicleState?.({
          vehicleIdx: this.activeCarIdx,
          x: this.carPos.x,
          y: this.carPos.y,
          z: this.carPos.z,
          yaw: this.carYaw,
          steerTilt: this.steerTilt,
          speed: this.carSpeed,
        });

        const seatYaw = computeVehicleSeatWorldPose(
          car.vehicleType,
          this.carPos,
          this.carYaw,
          0,
          this._seatPos
        );
        input.setPlayerPos(this._seatPos.x, this._seatPos.y, this._seatPos.z);
        input.setPlayerYaw(seatYaw);
        input.setPlayerVelY(0);

        if (actionPressed) {
          const prevIdx = this.activeCarIdx;
          const leftX = Math.cos(seatYaw);
          const leftZ = -Math.sin(seatYaw);
          const exitOffset = isMoto ? 1.15 : 2.05;
          this._v1.set(this.carPos.x + leftX * exitOffset, 0.2, this.carPos.z + leftZ * exitOffset);
          resolvePlayerCollisions(this._v1, this.carPos.x, this.carPos.z, 0.42, this.world);
          const floorY = getSupportHeightAt(this._v1.x, this._v1.z, 0.6, this.world);
          input.setPlayerPos(this._v1.x, floorY, this._v1.z);
          input.setPlayerVelY(0);
          car.mesh.rotation.z = 0;
          this.activeCarIdx = null;
          this.activeSeat = null;
          this.carSpeed = 0;
          this.steerTilt = 0;
          this.callbacks?.onVehicleExit?.(prevIdx);
          this.showBanner(isMoto ? 'ลงจากรถจักรยานยนต์เรียบร้อย' : 'ลงจากรถเรียบร้อย', 1.6);
        }

        return {
          drivingCar: this.activeCarIdx !== null,
          vehicleIdx: this.activeCarIdx,
          vehicleSeat: this.activeSeat,
          drivingType: this.activeCarIdx !== null ? car.vehicleType : null,
          seated: this.activeCarIdx !== null && !isMoto,
          kickProgress: 0,
          jumpKickProgress: 0,
          holdingBall: false,
          doubleJumpUnlocked: this.doubleJumpUnlocked,
          goldenAura: this.goldenAuraRemaining > 0,
          goldenAuraRemaining: this.goldenAuraRemaining,
          prompt: {
            kind: 'exit-car',
            label: isMoto ? 'ลงจากรถจักรยานยนต์ (E)' : 'ลงจากรถ (E)',
          },
          banner: this.bannerText,
        };
      }
    }

    // 4. Solid push-out when walking near parked vehicles
    for (const car of this.handles.driveableCars) {
      if (car.isNpcControlled) continue;
      const dx = input.playerPos.x - car.mesh.position.x;
      const dz = input.playerPos.z - car.mesh.position.z;
      const dSq = dx * dx + dz * dz;
      const minR = car.vehicleType === 'motorcycle' ? 0.72 : 1.55;
      if (input.playerPos.y < 1.8 && dSq > 0.0001 && dSq < minR * minR) {
        const d = Math.sqrt(dSq);
        const push = (minR - d) / d;
        input.setPlayerPos(
          input.playerPos.x + dx * push,
          input.playerPos.y,
          input.playerPos.z + dz * push
        );
      }
    }

    // 5. Currently seated on a chair/bench/stand
    if (this.seatedSeat) {
      const s = this.seatedSeat;
      input.setPlayerPos(s.x, s.y, s.z);
      input.setPlayerYaw(s.yaw);
      input.setPlayerVelY(0);

      const wantsMove = Math.hypot(input.rawForward, input.rawRight) > 0.35;
      if (actionPressed || input.jumpPressed || wantsMove) {
        const stepFwd = 0.36;
        const exitX = s.x + Math.sin(s.yaw) * stepFwd;
        const exitZ = s.z + Math.cos(s.yaw) * stepFwd;
        const standY = getSupportHeightAt(exitX, exitZ, s.y + 0.5, this.world);
        input.setPlayerPos(exitX, Math.max(s.y + 0.05, standY), exitZ);
        if (input.jumpPressed) input.setPlayerVelY(4.5);
        this.seatedSeat = null;
        return {
          drivingCar: false,
          vehicleIdx: null,
          vehicleSeat: null,
          drivingType: null,
          seated: false,
          kickProgress: 0,
          jumpKickProgress: 0,
          holdingBall: this.heldBasketballIdx !== null,
          doubleJumpUnlocked: this.doubleJumpUnlocked,
          goldenAura: this.goldenAuraRemaining > 0,
          goldenAuraRemaining: this.goldenAuraRemaining,
          prompt: null,
          banner: this.bannerText,
        };
      }

      return {
        drivingCar: false,
        vehicleIdx: null,
        vehicleSeat: null,
        drivingType: null,
        seated: true,
        kickProgress: 0,
        jumpKickProgress: 0,
        holdingBall: this.heldBasketballIdx !== null,
        doubleJumpUnlocked: this.doubleJumpUnlocked,
        goldenAura: this.goldenAuraRemaining > 0,
        goldenAuraRemaining: this.goldenAuraRemaining,
        prompt: { kind: 'stand', label: 'ลุกขึ้น (E / เดิน / กระโดด)' },
        banner: this.bannerText,
      };
    }

    // 6. Find highest-priority nearby interaction & trigger on E
    const prompt = this.findNearestPrompt(input.playerPos);

    if (actionPressed && prompt) {
      this.executePrompt(prompt, input);
    }

    return {
      drivingCar: this.activeCarIdx !== null,
      vehicleIdx: this.activeCarIdx,
      vehicleSeat: this.activeSeat,
      drivingType:
        this.activeCarIdx !== null
          ? (this.handles.driveableCars[this.activeCarIdx]?.vehicleType ?? null)
          : null,
      seated: this.seatedSeat !== null || (this.activeCarIdx !== null && this.handles.driveableCars[this.activeCarIdx]?.vehicleType === 'car'),
      kickProgress: this.kickAnimTimer / 0.36,
      jumpKickProgress: 0,
      holdingBall: this.heldBasketballIdx !== null,
      doubleJumpUnlocked: this.doubleJumpUnlocked,
      goldenAura: this.goldenAuraRemaining > 0,
      goldenAuraRemaining: this.goldenAuraRemaining,
      prompt: this.seatedSeat
        ? { kind: 'stand', label: 'ลุกขึ้น (E / เดิน / กระโดด)' }
        : this.findNearestPrompt(input.playerPos),
      banner: this.bannerText,
    };
  }

  private findClosestVehicleIndex(playerPos: THREE.Vector3): { idx: number; dist: number } {
    let bestIdx = -1;
    let bestDist = Infinity;
    for (let i = 0; i < this.handles.driveableCars.length; i++) {
      const car = this.handles.driveableCars[i];
      const maxRange = car.isNpcControlled ? 4.8 : 3.6;
      const d = Math.hypot(playerPos.x - car.mesh.position.x, playerPos.z - car.mesh.position.z);
      if (d < maxRange && d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return { idx: bestIdx, dist: bestDist };
  }

  private findClosestCropIndex(playerPos: THREE.Vector3): number {
    let bestIdx = -1;
    let bestDist = 4.1;
    for (let i = 0; i < this.handles.cropPlots.length; i++) {
      const plot = this.handles.cropPlots[i];
      if (Math.abs(playerPos.y - plot.worldPos.y) > 1.8) continue;
      const d = Math.hypot(playerPos.x - plot.worldPos.x, playerPos.z - plot.worldPos.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private findClosestFoodIndex(playerPos: THREE.Vector3): number {
    let bestIdx = -1;
    let bestDist = 3.2;
    for (let i = 0; i < this.handles.edibleFoods.length; i++) {
      const food = this.handles.edibleFoods[i];
      if (Math.abs(playerPos.y - food.worldPos.y) > 1.8) continue;
      const d = Math.hypot(playerPos.x - food.worldPos.x, playerPos.z - food.worldPos.z);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  private findNearestPrompt(playerPos: THREE.Vector3): WalkActionPrompt | null {
    // 1) Holding a basketball -> always allow shooting
    if (this.heldBasketballIdx !== null) {
      return { kind: 'shoot', label: 'ชู้ตลูกบาส (E)' };
    }

    // 2) Nearby driveable, co-rideable (2-player), or hijackable vehicle
    if (playerPos.y < 2.2) {
      const { idx } = this.findClosestVehicleIndex(playerPos);
      if (idx >= 0) {
        const car = this.handles.driveableCars[idx];
        const nv = this.netVehicles.get(idx);
        const isMoto = car.vehicleType === 'motorcycle';

        if (car.isNpcControlled) {
          return {
            kind: 'hijack-vehicle',
            label: isMoto ? 'กระโดดถีบแย่งมอเตอร์ไซค์ (E)' : 'กระโดดถีบแย่งรถยนต์ (E)',
          };
        }

        if (nv?.driverId && nv.driverId !== this.selfId) {
          if (!nv.passengerId) {
            return {
              kind: 'enter-passenger',
              label: isMoto
                ? 'ขึ้นซ้อนท้ายมอเตอร์ไซค์ (2/2) (E)'
                : 'ขึ้นนั่งรถด้วยกัน (2/2) (E)',
            };
          }
          return {
            kind: 'vehicle-full',
            label: 'รถคันนี้มีผู้เล่นครบ 2 คนแล้ว',
          };
        }

        return isMoto
          ? { kind: 'enter-moto', label: 'ขี่รถจักรยานยนต์ (E)' }
          : { kind: 'enter-car', label: 'ขึ้นรถยนต์ (E)' };
      }
    }

    // 3) Harvestable & edible vegetable crop plot in agriculture garden
    const cropIdx = this.findClosestCropIndex(playerPos);
    if (cropIdx >= 0) {
      const rem = this.cropTimers[cropIdx];
      if (rem <= 0) {
        return { kind: 'harvest-crop', label: 'เก็บและกินผักเกษตร (E)' };
      }
      return {
        kind: 'regrow-wait',
        label: `🌱 ผักกำลังโต รออีก ${formatCountdown(rem)}`,
      };
    }

    // 4) Nearby edible campus food/drink/snack (Canteen, Cafe, Vending, Shops)
    const foodIdx = this.findClosestFoodIndex(playerPos);
    if (foodIdx >= 0) {
      const food = this.handles.edibleFoods[foodIdx];
      return { kind: 'eat-food', label: `กิน${food.label} (E)` };
    }

    // 5) Nearby football
    const fb = this.handles.interactiveFootball;
    if (fb) {
      this.getBallWorldPos(fb.ball.mesh, this._v1);
      const d = Math.hypot(playerPos.x - this._v1.x, playerPos.z - this._v1.z);
      if (d < 2.8 && Math.abs(playerPos.y - fb.floorY) < 1.4) {
        return { kind: 'kick', label: 'เตะลูกฟุตบอล (E)' };
      }
    }

    // 6) Nearby basketball
    for (const meta of this.handles.interactiveBasketballs) {
      this.getBallWorldPos(meta.ball.mesh, this._v1);
      const d = Math.hypot(playerPos.x - this._v1.x, playerPos.z - this._v1.z);
      if (d < 3.0 && Math.abs(playerPos.y - meta.floorY) < 1.6) {
        return { kind: 'pickup', label: 'ถือลูกบาสเกตบอล (E)' };
      }
    }

    // 7) Nearby volleyball
    for (const meta of this.handles.interactiveVolleyballs) {
      this.getBallWorldPos(meta.ball.mesh, this._v1);
      const d = Math.hypot(playerPos.x - this._v1.x, playerPos.z - this._v1.z);
      if (d < 3.0 && Math.abs(playerPos.y - meta.floorY) < 1.8) {
        return { kind: 'volley', label: 'ตบลูกวอลเลย์บอล (E)' };
      }
    }

    // 8) Nearby seat
    const seat = this.findNearestSeat(playerPos);
    if (seat) {
      return { kind: 'sit', label: `นั่ง${seat.label} (E)` };
    }

    return null;
  }

  private findNearestSeat(playerPos: THREE.Vector3): SeatSpot | null {
    let bestSeat: SeatSpot | null = null;
    let bestScore = 1.9;
    for (const seat of this.handles.walkable.seats) {
      const dy = Math.abs(playerPos.y - seat.y);
      if (dy > 1.05) continue;
      const dist = Math.hypot(playerPos.x - seat.x, playerPos.z - seat.z);
      if (dist < bestScore) {
        bestScore = dist;
        bestSeat = seat;
      }
    }
    return bestSeat;
  }

  private startHijackVehicle(idx: number, input: WalkFrameInput) {
    const car = this.handles.driveableCars[idx];
    if (!car) return;

    this.markVehicleNpcHijacked(idx);
    this.launchEjectedNpcFromVehicle(idx, input.playerPos.x, input.playerPos.z);

    this.hijackTargetIdx = idx;
    this.hijackTimer = this.hijackDuration;
    this.hijackStartPos.copy(input.playerPos);
    this.showBanner('🥋 กระโดดถีบแย่งรถ!', 1.2);
  }

  private executePrompt(prompt: WalkActionPrompt, input: WalkFrameInput) {
    if (prompt.kind === 'shoot' && this.heldBasketballIdx !== null) {
      this.shootHeldBasketball(this.heldBasketballIdx, input.playerPos, input.playerYaw);
      return;
    }

    if (prompt.kind === 'hijack-vehicle') {
      const { idx } = this.findClosestVehicleIndex(input.playerPos);
      if (idx >= 0 && this.handles.driveableCars[idx]?.isNpcControlled) {
        this.startHijackVehicle(idx, input);
      }
      return;
    }

    if (prompt.kind === 'enter-passenger') {
      const { idx } = this.findClosestVehicleIndex(input.playerPos);
      if (idx >= 0) {
        const car = this.handles.driveableCars[idx];
        const nv = this.netVehicles.get(idx);
        if (nv && nv.passengerId && nv.passengerId !== this.selfId) {
          this.showBanner('รถคันนี้มีผู้เล่นครบ 2 คนแล้ว', 2.0);
          return;
        }
        this.activeCarIdx = idx;
        this.activeSeat = 1;
        this.callbacks?.onVehicleEnter?.({
          vehicleIdx: idx,
          preferredSeat: 1,
          x: car.mesh.position.x,
          y: car.mesh.position.y,
          z: car.mesh.position.z,
          yaw: car.mesh.rotation.y,
        });
        this.showBanner(
          car.vehicleType === 'motorcycle'
            ? `🏍️ ขึ้นซ้อนท้าย${car.label}กับเพื่อนแล้ว! (2/2)`
            : `🚗 ขึ้นนั่ง${car.label}กับเพื่อนแล้ว! (2/2)`,
          2.8
        );
      }
      return;
    }

    if (prompt.kind === 'enter-car' || prompt.kind === 'enter-moto') {
      const { idx } = this.findClosestVehicleIndex(input.playerPos);
      if (idx >= 0) {
        const car = this.handles.driveableCars[idx];
        this.activeCarIdx = idx;
        this.activeSeat = 0;
        this.carPos.copy(car.mesh.position);
        this.carYaw = car.mesh.rotation.y;
        this.carSpeed = 0;
        this.steerTilt = 0;
        this.callbacks?.onVehicleEnter?.({
          vehicleIdx: idx,
          preferredSeat: 0,
          x: this.carPos.x,
          y: this.carPos.y,
          z: this.carPos.z,
          yaw: this.carYaw,
        });
        this.showBanner(
          car.vehicleType === 'motorcycle'
            ? `ขี่${car.label} (เพื่อนซ้อนท้ายได้อีก 1 คน!)`
            : `ขับ${car.label} (เพื่อนขึ้นนั่งด้วยกันได้อีก 1 คน!)`,
          3.0
        );
      }
      return;
    }

    if (prompt.kind === 'harvest-crop') {
      const cropIdx = this.findClosestCropIndex(input.playerPos);
      if (cropIdx >= 0 && this.cropTimers[cropIdx] <= 0) {
        this.cropTimers[cropIdx] = CROP_REGROW_COOLDOWN_SEC;
        this.cropInitialStage[cropIdx] = false;
        this.doubleJumpUnlocked = true;
        this.goldenAuraRemaining = GOLDEN_AURA_DURATION_SEC;
        this.updateCropVisuals(0);
        this.callbacks?.onCropHarvest?.(cropIdx);
        this.showBanner(
          '🥬✨ กินผักเกษตรแล้ว! ตัวเปลี่ยนสี + ออร่าสีทองกะพริบทั่วตัว & กระโดด 2 ชั้นหมุนตัว!',
          4.5
        );
      }
      return;
    }

    if (prompt.kind === 'regrow-wait') {
      const cropIdx = this.findClosestCropIndex(input.playerPos);
      if (cropIdx >= 0) {
        this.showBanner(
          `🌱 เหลือเพียงรากผัก รออีก ${formatCountdown(this.cropTimers[cropIdx])} จึงเก็บได้อีกครั้ง`,
          2.2
        );
      }
      return;
    }

    if (prompt.kind === 'eat-food') {
      const foodIdx = this.findClosestFoodIndex(input.playerPos);
      if (foodIdx >= 0) {
        const food = this.handles.edibleFoods[foodIdx];
        this.doubleJumpUnlocked = true;
        this.goldenAuraRemaining = GOLDEN_AURA_DURATION_SEC;
        this.showBanner(
          `✨ กิน${food.label}แล้ว! ตัวเปลี่ยนสี + ออร่าสีทองกะพริบทั่วทั้งตัว!`,
          3.8
        );
      }
      return;
    }

    if (prompt.kind === 'kick' && this.handles.interactiveFootball) {
      const fb = this.handles.interactiveFootball;
      this.getBallWorldPos(fb.ball.mesh, this._v1);
      fb.ball.manualControl = true;
      this.footballPhys.active = true;
      this.footballPhys.idleTimer = 0;
      this.footballPhys.pos.copy(this._v1);

      const fx = Math.sin(input.playerYaw);
      const fz = Math.cos(input.playerYaw);
      const power = input.sprint ? 21.5 : 16.5;
      this.footballPhys.vel.set(fx * power, input.sprint ? 7.4 : 5.6, fz * power);
      this.kickAnimTimer = 0.36;
      this.footballStealCooldown = 0.85;
      this.callbacks?.onSportBall?.({
        sport: 'football',
        idx: 0,
        x: this.footballPhys.pos.x,
        y: this.footballPhys.pos.y,
        z: this.footballPhys.pos.z,
        vx: this.footballPhys.vel.x,
        vy: this.footballPhys.vel.y,
        vz: this.footballPhys.vel.z,
        heldBy: null,
      });
      return;
    }

    if (prompt.kind === 'pickup') {
      let bestIdx = -1;
      let bestD = 3.1;
      this.handles.interactiveBasketballs.forEach((meta, idx) => {
        this.getBallWorldPos(meta.ball.mesh, this._v1);
        const d = Math.hypot(input.playerPos.x - this._v1.x, input.playerPos.z - this._v1.z);
        if (d < bestD) {
          bestD = d;
          bestIdx = idx;
        }
      });
      if (bestIdx >= 0) {
        const meta = this.handles.interactiveBasketballs[bestIdx];
        meta.ball.manualControl = true;
        this.bballPhys[bestIdx].held = true;
        this.bballPhys[bestIdx].active = true;
        this.bballPhys[bestIdx].idleTimer = 0;
        this.bballHeldBy[bestIdx] = this.selfId;
        this.bballStealCooldown[bestIdx] = 1.0;
        this.heldBasketballIdx = bestIdx;
        this.callbacks?.onSportBall?.({
          sport: 'basketball',
          idx: bestIdx,
          x: this.bballPhys[bestIdx].pos.x,
          y: this.bballPhys[bestIdx].pos.y,
          z: this.bballPhys[bestIdx].pos.z,
          vx: 0,
          vy: 0,
          vz: 0,
          heldBy: this.selfId,
        });
        this.showBanner('ถือลูกบาสแล้ว! ระวังคู่แข่งวิ่งมาแย่ง — กด E เพื่อชู้ต', 2.6);
      }
      return;
    }

    if (prompt.kind === 'volley') {
      let bestIdx = -1;
      let bestD = 3.1;
      this.handles.interactiveVolleyballs.forEach((meta, idx) => {
        this.getBallWorldPos(meta.ball.mesh, this._v1);
        const d = Math.hypot(input.playerPos.x - this._v1.x, input.playerPos.z - this._v1.z);
        if (d < bestD) {
          bestD = d;
          bestIdx = idx;
        }
      });
      if (bestIdx >= 0) {
        this.spikeVolleyball(bestIdx, input.playerPos, input.playerYaw);
      }
      return;
    }

    if (prompt.kind === 'sit') {
      const seat = this.findNearestSeat(input.playerPos);
      if (seat) {
        this.seatedSeat = seat;
        input.setPlayerPos(seat.x, seat.y, seat.z);
        input.setPlayerYaw(seat.yaw);
        input.setPlayerVelY(0);
      }
    }
  }

  private shootHeldBasketball(idx: number, playerPos: THREE.Vector3, playerYaw: number) {
    const meta: InteractiveBasketballMeta = this.handles.interactiveBasketballs[idx];
    const phys = this.bballPhys[idx];
    phys.held = false;
    phys.active = true;
    phys.idleTimer = 0;
    this.bballHeldBy[idx] = null;
    this.heldBasketballIdx = null;

    const fx = Math.sin(playerYaw);
    const fz = Math.cos(playerYaw);
    phys.pos.set(playerPos.x + fx * 0.45, playerPos.y + 1.55, playerPos.z + fz * 0.45);

    let targetHoop: [number, number, number] | null = null;
    let bestScore = -1;
    for (const hoop of meta.hoopsWorld) {
      const dx = hoop[0] - phys.pos.x;
      const dz = hoop[2] - phys.pos.z;
      const horizD = Math.hypot(dx, dz);
      if (horizD > 16.5 || horizD < 0.8) continue;
      const dot = (dx * fx + dz * fz) / horizD;
      if (dot > 0.2 && dot > bestScore) {
        bestScore = dot;
        targetHoop = hoop;
      }
    }

    if (targetHoop) {
      const dx = targetHoop[0] - phys.pos.x;
      const dy = targetHoop[1] + 0.15 - phys.pos.y;
      const dz = targetHoop[2] - phys.pos.z;
      const horizD = Math.hypot(dx, dz);
      const flightT = THREE.MathUtils.clamp(0.55 + horizD * 0.045, 0.65, 1.15);
      phys.vel.set(
        dx / flightT,
        (dy + 0.5 * GRAVITY_BASKET * flightT * flightT) / flightT,
        dz / flightT
      );
      this.showBanner('🏀 ชู้ตบาสเกตบอล!', 1.4);
    } else {
      phys.vel.set(fx * 9.5, 8.2, fz * 9.5);
    }
    this.bballStealCooldown[idx] = 0.75;
    this.setBallWorldPos(meta.ball.mesh, phys.pos);
    this.callbacks?.onSportBall?.({
      sport: 'basketball',
      idx,
      x: phys.pos.x,
      y: phys.pos.y,
      z: phys.pos.z,
      vx: phys.vel.x,
      vy: phys.vel.y,
      vz: phys.vel.z,
      heldBy: null,
    });
  }

  private spikeVolleyball(idx: number, playerPos: THREE.Vector3, playerYaw: number) {
    const meta: InteractiveVolleyballMeta = this.handles.interactiveVolleyballs[idx];
    const phys = this.vballPhys[idx];
    meta.ball.manualControl = true;
    phys.active = true;
    phys.idleTimer = 0;

    this.getBallWorldPos(meta.ball.mesh, this._v1);
    phys.pos.copy(this._v1);
    if (phys.pos.y < meta.floorY + 0.7) phys.pos.y = meta.floorY + 1.15;

    const centerX = (meta.courtMinX + meta.courtMaxX) * 0.5;
    const centerZ = (meta.courtMinZ + meta.courtMaxZ) * 0.5;
    let targetX = centerX;
    let targetZ = centerZ;
    if (meta.netAxis === 'z') {
      const onNegSide = playerPos.z < meta.netCoord;
      targetZ = onNegSide ? meta.netCoord + 3.4 : meta.netCoord - 3.4;
      targetX = THREE.MathUtils.clamp(
        phys.pos.x + Math.sin(playerYaw) * 2.5,
        meta.courtMinX + 1.2,
        meta.courtMaxX - 1.2
      );
    } else {
      const onNegSide = playerPos.x < meta.netCoord;
      targetX = onNegSide ? meta.netCoord + 3.4 : meta.netCoord - 3.4;
      targetZ = THREE.MathUtils.clamp(
        phys.pos.z + Math.cos(playerYaw) * 2.5,
        meta.courtMinZ + 1.2,
        meta.courtMaxZ - 1.2
      );
    }

    const dx = targetX - phys.pos.x;
    const dy = meta.floorY + 0.35 - phys.pos.y;
    const dz = targetZ - phys.pos.z;
    const flightT = 0.85;
    phys.vel.set(
      dx / flightT,
      (dy + 0.5 * GRAVITY_VOLLEY * flightT * flightT) / flightT,
      dz / flightT
    );
    this.vballStealCooldown[idx] = 0.65;
    this.callbacks?.onSportBall?.({
      sport: 'volleyball',
      idx,
      x: phys.pos.x,
      y: phys.pos.y,
      z: phys.pos.z,
      vx: phys.vel.x,
      vy: phys.vel.y,
      vz: phys.vel.z,
      heldBy: null,
    });
    this.showBanner('🏐 ตบลูกวอลเลย์บอลข้ามเน็ต!', 1.5);
  }

  private updateSportStealAI(dt: number) {
    if (this.footballStealCooldown > 0) {
      this.footballStealCooldown = Math.max(0, this.footballStealCooldown - dt);
    }
    for (let i = 0; i < this.bballStealCooldown.length; i++) {
      if (this.bballStealCooldown[i] > 0) {
        this.bballStealCooldown[i] = Math.max(0, this.bballStealCooldown[i] - dt);
      }
    }
    for (let i = 0; i < this.vballStealCooldown.length; i++) {
      if (this.vballStealCooldown[i] > 0) {
        this.vballStealCooldown[i] = Math.max(0, this.vballStealCooldown[i] - dt);
      }
    }

    const fb = this.handles.interactiveFootball;
    const fbControlled = fb && fb.ball.manualControl && this.footballPhys.active;

    for (let i = 0; i < this.handles.sportPlayers.length; i++) {
      const p = this.handles.sportPlayers[i];
      if (!p.sport || !p.faceTarget) continue;

      this._v2.copy(p.mesh.position);
      if (p.mesh.parent) p.mesh.parent.localToWorld(this._v2);

      // Football interception
      if (
        p.sport === 'football' &&
        fbControlled &&
        fb &&
        p.faceTarget === fb.ball.mesh &&
        this.footballStealCooldown <= 0
      ) {
        const dist = Math.hypot(
          this._v2.x - this.footballPhys.pos.x,
          this._v2.z - this.footballPhys.pos.z
        );
        if (dist < 1.25 && this.footballPhys.pos.y < fb.floorY + 1.5) {
          const kickDirX = p.homePos.x < 0 ? 1 : -1;
          const kickDirZ = Math.sin(p.phase * 3.1) * 0.45;
          const norm = Math.hypot(kickDirX, kickDirZ) || 1;
          this.footballPhys.vel.set(
            (kickDirX / norm) * 14.5,
            4.6,
            (kickDirZ / norm) * 14.5
          );
          this.footballPhys.idleTimer = 0;
          this.footballPhys.cooldown = 0.55;
          this.footballStealCooldown = 1.6;
          this.callbacks?.onSportBall?.({
            sport: 'football',
            idx: 0,
            x: this.footballPhys.pos.x,
            y: this.footballPhys.pos.y,
            z: this.footballPhys.pos.z,
            vx: this.footballPhys.vel.x,
            vy: this.footballPhys.vel.y,
            vz: this.footballPhys.vel.z,
            heldBy: null,
          });
          this.showBanner('⚽ คู่แข่งวิ่งเข้ามาแย่งลูกบอลไปแล้ว!', 1.9);
          continue;
        }
      }

      // Basketball interception / steal from hands
      if (p.sport === 'basketball') {
        for (let bIdx = 0; bIdx < this.handles.interactiveBasketballs.length; bIdx++) {
          const meta = this.handles.interactiveBasketballs[bIdx];
          const phys = this.bballPhys[bIdx];
          if (
            !meta.ball.manualControl ||
            !phys.active ||
            p.faceTarget !== meta.ball.mesh ||
            this.bballStealCooldown[bIdx] > 0
          ) {
            continue;
          }
          const dist = Math.hypot(this._v2.x - phys.pos.x, this._v2.z - phys.pos.z);
          const stealR = phys.held ? 1.38 : 1.15;
          if (dist < stealR && phys.pos.y < meta.floorY + 2.0) {
            const wasHeld = phys.held;
            if (phys.held) {
              phys.held = false;
              this.bballHeldBy[bIdx] = null;
              if (this.heldBasketballIdx === bIdx) {
                this.heldBasketballIdx = null;
              }
            }
            const hoop =
              meta.hoopsWorld[
                Math.hypot(this._v2.x - meta.hoopsWorld[0][0], this._v2.z - meta.hoopsWorld[0][2]) >
                Math.hypot(this._v2.x - meta.hoopsWorld[1][0], this._v2.z - meta.hoopsWorld[1][2])
                  ? 0
                  : 1
              ];
            const dx = hoop[0] - phys.pos.x;
            const dz = hoop[2] - phys.pos.z;
            const len = Math.hypot(dx, dz) || 1;
            phys.vel.set((dx / len) * 9.5, 5.4, (dz / len) * 9.5);
            phys.idleTimer = 0;
            this.bballStealCooldown[bIdx] = 1.8;
            this.callbacks?.onSportBall?.({
              sport: 'basketball',
              idx: bIdx,
              x: phys.pos.x,
              y: phys.pos.y,
              z: phys.pos.z,
              vx: phys.vel.x,
              vy: phys.vel.y,
              vz: phys.vel.z,
              heldBy: null,
            });
            this.showBanner(
              wasHeld ? '🏀 คู่แข่งแย่งลูกบาสจากมือไปแล้ว!' : '🏀 คู่แข่งตัดลูกบาสได้!',
              2.0
            );
            break;
          }
        }
      }

      // Volleyball receive / dig back over net
      if (p.sport === 'volleyball') {
        for (let vIdx = 0; vIdx < this.handles.interactiveVolleyballs.length; vIdx++) {
          const meta = this.handles.interactiveVolleyballs[vIdx];
          const phys = this.vballPhys[vIdx];
          if (
            !meta.ball.manualControl ||
            !phys.active ||
            p.faceTarget !== meta.ball.mesh ||
            this.vballStealCooldown[vIdx] > 0
          ) {
            continue;
          }
          const dist = Math.hypot(this._v2.x - phys.pos.x, this._v2.z - phys.pos.z);
          if (dist < 1.45 && phys.pos.y < meta.floorY + 2.3) {
            const centerX = (meta.courtMinX + meta.courtMaxX) * 0.5;
            const centerZ = (meta.courtMinZ + meta.courtMaxZ) * 0.5;
            let targetX = centerX;
            let targetZ = centerZ;
            if (meta.netAxis === 'z') {
              const npcOnNeg = this._v2.z < meta.netCoord;
              targetZ = npcOnNeg ? meta.netCoord + 3.2 : meta.netCoord - 3.2;
              targetX = THREE.MathUtils.clamp(
                centerX + Math.sin(p.phase * 2.1) * 2.4,
                meta.courtMinX + 1.0,
                meta.courtMaxX - 1.0
              );
            } else {
              const npcOnNeg = this._v2.x < meta.netCoord;
              targetX = npcOnNeg ? meta.netCoord + 3.2 : meta.netCoord - 3.2;
              targetZ = THREE.MathUtils.clamp(
                centerZ + Math.cos(p.phase * 2.1) * 2.4,
                meta.courtMinZ + 1.0,
                meta.courtMaxZ - 1.0
              );
            }
            const dx = targetX - phys.pos.x;
            const dy = meta.floorY + 0.45 - phys.pos.y;
            const dz = targetZ - phys.pos.z;
            const flightT = 0.85;
            phys.vel.set(
              dx / flightT,
              (dy + 0.5 * GRAVITY_VOLLEY * flightT * flightT) / flightT,
              dz / flightT
            );
            phys.idleTimer = 0;
            this.vballStealCooldown[vIdx] = 1.5;
            this.callbacks?.onSportBall?.({
              sport: 'volleyball',
              idx: vIdx,
              x: phys.pos.x,
              y: phys.pos.y,
              z: phys.pos.z,
              vx: phys.vel.x,
              vy: phys.vel.y,
              vz: phys.vel.z,
              heldBy: null,
            });
            this.showBanner('🏐 ฝ่ายตรงข้ามรับลูกและตีโต้กลับมา!', 1.8);
            break;
          }
        }
      }
    }
  }

  private updateFootballPhysics(dt: number, playerPos: THREE.Vector3, playerYaw: number) {
    const fb = this.handles.interactiveFootball;
    if (!fb) return;

    if (this.footballGoalReset > 0) {
      this.footballGoalReset -= dt;
      if (this.footballGoalReset <= 0) {
        this.footballPhys.pos.set(fb.courtCenterX, fb.floorY + 0.42, fb.courtCenterZ);
        this.footballPhys.vel.set(0, 0, 0);
        this.setBallWorldPos(fb.ball.mesh, this.footballPhys.pos);
      }
    }

    if (this.footballPhys.cooldown > 0) {
      this.footballPhys.cooldown = Math.max(0, this.footballPhys.cooldown - dt);
    }

    this.getBallWorldPos(fb.ball.mesh, this._v1);
    const playerDist = Math.hypot(playerPos.x - this._v1.x, playerPos.z - this._v1.z);

    if (
      this.activeCarIdx === null &&
      !this.seatedSeat &&
      this.footballPhys.cooldown <= 0 &&
      playerDist < 0.88 &&
      Math.abs(playerPos.y - fb.floorY) < 1.2
    ) {
      fb.ball.manualControl = true;
      if (!this.footballPhys.active) {
        this.footballPhys.pos.copy(this._v1);
        this.footballPhys.active = true;
      }
      this.footballPhys.idleTimer = 0;
      const fx = Math.sin(playerYaw);
      const fz = Math.cos(playerYaw);
      this.footballPhys.vel.set(fx * 6.5, Math.max(this.footballPhys.vel.y, 1.4), fz * 6.5);
      this.footballPhys.cooldown = 0.22;
      this.footballStealCooldown = Math.max(this.footballStealCooldown, 0.55);
      this.callbacks?.onSportBall?.({
        sport: 'football',
        idx: 0,
        x: this.footballPhys.pos.x,
        y: this.footballPhys.pos.y,
        z: this.footballPhys.pos.z,
        vx: this.footballPhys.vel.x,
        vy: this.footballPhys.vel.y,
        vz: this.footballPhys.vel.z,
        heldBy: null,
      });
    }

    if (!this.footballPhys.active) return;

    const pos = this.footballPhys.pos;
    const vel = this.footballPhys.vel;
    vel.y -= GRAVITY_FOOTBALL * dt;
    pos.addScaledVector(vel, dt);

    const restY = fb.floorY + 0.42;
    if (pos.y <= restY) {
      pos.y = restY;
      if (vel.y < -1.4) {
        vel.y = -vel.y * 0.56;
      } else {
        vel.y = 0;
      }
      const turfDrag = Math.exp(-2.4 * dt);
      vel.x *= turfDrag;
      vel.z *= turfDrag;
    } else {
      const airDrag = Math.exp(-0.25 * dt);
      vel.x *= airDrag;
      vel.z *= airDrag;
    }

    const minZ = fb.courtCenterZ - fb.halfD;
    const maxZ = fb.courtCenterZ + fb.halfD;
    if (pos.z < minZ) {
      pos.z = minZ;
      vel.z = Math.abs(vel.z) * 0.65;
    } else if (pos.z > maxZ) {
      pos.z = maxZ;
      vel.z = -Math.abs(vel.z) * 0.65;
    }

    const goalLeftX = fb.courtCenterX - 28.0;
    const goalRightX = fb.courtCenterX + 28.0;
    const inGoalMouthZ =
      Math.abs(pos.z - fb.courtCenterZ) <= fb.goalHalfSpanZ && pos.y <= fb.floorY + 2.2;

    if (inGoalMouthZ && (pos.x <= goalLeftX || pos.x >= goalRightX)) {
      if (this.footballGoalReset <= 0) {
        this.showBanner('⚽ GOAL! ยิงประตูสำเร็จ!', 2.8);
        this.footballGoalReset = 2.0;
      }
      if (pos.x < goalLeftX - 1.0) {
        pos.x = goalLeftX - 1.0;
        vel.x = Math.abs(vel.x) * 0.2;
      } else if (pos.x > goalRightX + 1.0) {
        pos.x = goalRightX + 1.0;
        vel.x = -Math.abs(vel.x) * 0.2;
      }
    } else {
      const minX = fb.courtCenterX - fb.halfW;
      const maxX = fb.courtCenterX + fb.halfW;
      if (pos.x < minX) {
        pos.x = minX;
        vel.x = Math.abs(vel.x) * 0.65;
      } else if (pos.x > maxX) {
        pos.x = maxX;
        vel.x = -Math.abs(vel.x) * 0.65;
      }
    }

    fb.ball.mesh.rotation.x += vel.z * dt * 1.4;
    fb.ball.mesh.rotation.z -= vel.x * dt * 1.4;
    this.setBallWorldPos(fb.ball.mesh, pos);

    if (vel.lengthSq() < 0.08 && pos.y <= restY + 0.05) {
      this.footballPhys.idleTimer += dt;
    } else {
      this.footballPhys.idleTimer = 0;
    }

    if (this.footballPhys.idleTimer > 18 || playerDist > 42) {
      this.footballPhys.active = false;
      fb.ball.manualControl = false;
    }
  }

  private updateBasketballPhysics(
    dt: number,
    playerPos: THREE.Vector3,
    playerYaw: number,
    getRemotePlayerPose?: (id: string, outPos: THREE.Vector3) => number | null
  ) {
    this.handles.interactiveBasketballs.forEach((meta, idx) => {
      const phys = this.bballPhys[idx];
      if (!phys.active) return;

      if (phys.cooldown > 0) phys.cooldown = Math.max(0, phys.cooldown - dt);

      if (phys.held) {
        const holderId = this.bballHeldBy[idx];
        if (holderId && holderId !== this.selfId && getRemotePlayerPose) {
          const rYaw = getRemotePlayerPose(holderId, this._v1);
          if (rYaw !== null) {
            phys.pos.set(
              this._v1.x + Math.sin(rYaw) * 0.42,
              this._v1.y + 1.45,
              this._v1.z + Math.cos(rYaw) * 0.42
            );
            this.setBallWorldPos(meta.ball.mesh, phys.pos);
          }
          return;
        }
        const fx = Math.sin(playerYaw);
        const fz = Math.cos(playerYaw);
        phys.pos.set(playerPos.x + fx * 0.42, playerPos.y + 1.45, playerPos.z + fz * 0.42);
        this.setBallWorldPos(meta.ball.mesh, phys.pos);
        return;
      }

      const prevY = phys.pos.y;
      phys.vel.y -= GRAVITY_BASKET * dt;
      phys.pos.addScaledVector(phys.vel, dt);

      if (phys.vel.y < 0 && phys.cooldown <= 0) {
        for (const hoop of meta.hoopsWorld) {
          const horizD = Math.hypot(phys.pos.x - hoop[0], phys.pos.z - hoop[2]);
          if (horizD < 0.48 && prevY >= hoop[1] - 0.2 && phys.pos.y <= hoop[1] + 0.25) {
            this.showBanner('🏀 ลงห่วง! สุดยอด!', 2.6);
            phys.cooldown = 1.6;
            phys.vel.x *= 0.3;
            phys.vel.z *= 0.3;
            break;
          }
        }
      }

      const restY = meta.floorY + 0.28;
      if (phys.pos.y <= restY) {
        phys.pos.y = restY;
        if (phys.vel.y < -1.3) {
          phys.vel.y = -phys.vel.y * 0.74;
        } else {
          phys.vel.y = 0;
        }
        const drag = Math.exp(-1.9 * dt);
        phys.vel.x *= drag;
        phys.vel.z *= drag;
      }

      if (phys.pos.x < meta.courtMinX) {
        phys.pos.x = meta.courtMinX;
        phys.vel.x = Math.abs(phys.vel.x) * 0.7;
      } else if (phys.pos.x > meta.courtMaxX) {
        phys.pos.x = meta.courtMaxX;
        phys.vel.x = -Math.abs(phys.vel.x) * 0.7;
      }
      if (phys.pos.z < meta.courtMinZ) {
        phys.pos.z = meta.courtMinZ;
        phys.vel.z = Math.abs(phys.vel.z) * 0.7;
      } else if (phys.pos.z > meta.courtMaxZ) {
        phys.pos.z = meta.courtMaxZ;
        phys.vel.z = -Math.abs(phys.vel.z) * 0.7;
      }

      meta.ball.mesh.rotation.x += phys.vel.z * dt * 1.6;
      meta.ball.mesh.rotation.z -= phys.vel.x * dt * 1.6;
      this.setBallWorldPos(meta.ball.mesh, phys.pos);

      const playerDist = Math.hypot(playerPos.x - phys.pos.x, playerPos.z - phys.pos.z);
      if (phys.vel.lengthSq() < 0.08 && phys.pos.y <= restY + 0.05) {
        phys.idleTimer += dt;
      } else {
        phys.idleTimer = 0;
      }
      if (phys.idleTimer > 16 || playerDist > 30) {
        phys.active = false;
        meta.ball.manualControl = false;
      }
    });
  }

  private updateVolleyballPhysics(dt: number, playerPos: THREE.Vector3) {
    this.handles.interactiveVolleyballs.forEach((meta, idx) => {
      const phys = this.vballPhys[idx];
      if (!phys.active) return;

      phys.vel.y -= GRAVITY_VOLLEY * dt;
      phys.pos.addScaledVector(phys.vel, dt);

      if (phys.pos.y < meta.floorY + 1.88) {
        if (meta.netAxis === 'z' && Math.abs(phys.pos.z - meta.netCoord) < 0.25) {
          phys.vel.z = -phys.vel.z * 0.55;
          phys.pos.z = meta.netCoord + Math.sign(phys.vel.z || 1) * 0.26;
        } else if (meta.netAxis === 'x' && Math.abs(phys.pos.x - meta.netCoord) < 0.25) {
          phys.vel.x = -phys.vel.x * 0.55;
          phys.pos.x = meta.netCoord + Math.sign(phys.vel.x || 1) * 0.26;
        }
      }

      const restY = meta.floorY + 0.26;
      if (phys.pos.y <= restY) {
        phys.pos.y = restY;
        if (phys.vel.y < -1.2) {
          phys.vel.y = -phys.vel.y * 0.72;
        } else {
          phys.vel.y = 0;
        }
        const drag = Math.exp(-2.2 * dt);
        phys.vel.x *= drag;
        phys.vel.z *= drag;
      }

      if (phys.pos.x < meta.courtMinX) {
        phys.pos.x = meta.courtMinX;
        phys.vel.x = Math.abs(phys.vel.x) * 0.7;
      } else if (phys.pos.x > meta.courtMaxX) {
        phys.pos.x = meta.courtMaxX;
        phys.vel.x = -Math.abs(phys.vel.x) * 0.7;
      }
      if (phys.pos.z < meta.courtMinZ) {
        phys.pos.z = meta.courtMinZ;
        phys.vel.z = Math.abs(phys.vel.z) * 0.7;
      } else if (phys.pos.z > meta.courtMaxZ) {
        phys.pos.z = meta.courtMaxZ;
        phys.vel.z = -Math.abs(phys.vel.z) * 0.7;
      }

      meta.ball.mesh.rotation.x += phys.vel.z * dt * 1.5;
      meta.ball.mesh.rotation.z -= phys.vel.x * dt * 1.5;
      this.setBallWorldPos(meta.ball.mesh, phys.pos);

      const playerDist = Math.hypot(playerPos.x - phys.pos.x, playerPos.z - phys.pos.z);
      if (phys.vel.lengthSq() < 0.08 && phys.pos.y <= restY + 0.05) {
        phys.idleTimer += dt;
      } else {
        phys.idleTimer = 0;
      }
      if (phys.idleTimer > 14 || playerDist > 26) {
        phys.active = false;
        meta.ball.manualControl = false;
      }
    });
  }
}
