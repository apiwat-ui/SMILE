import * as THREE from 'three';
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

export type WalkActionKind =
  | 'sit'
  | 'stand'
  | 'kick'
  | 'pickup'
  | 'shoot'
  | 'volley'
  | 'enter-car'
  | 'exit-car';

export interface WalkActionPrompt {
  kind: WalkActionKind;
  label: string;
}

export interface WalkFrameInput {
  playerPos: THREE.Vector3;
  playerYaw: number;
  rawForward: number;
  rawRight: number;
  sprint: boolean;
  jumpPressed: boolean;
  actionTrigger: number;
  setPlayerPos: (x: number, y: number, z: number) => void;
  setPlayerYaw: (yaw: number) => void;
  setPlayerVelY: (vy: number) => void;
}

export interface WalkInteractionOutput {
  drivingCar: boolean;
  seated: boolean;
  kickProgress: number;
  holdingBall: boolean;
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

export class WalkInteractionManager {
  private handles: AnimatedSceneHandles;
  private world: CampusCollisionWorld;

  private seatedSeat: SeatSpot | null = null;
  private activeCarIdx: number | null = null;
  private carYaw = Math.PI / 2;
  private carSpeed = 0;
  private carPos = new THREE.Vector3();

  private footballPhys: BallPhysicsState = {
    active: false,
    held: false,
    idleTimer: 0,
    cooldown: 0,
    pos: new THREE.Vector3(),
    vel: new THREE.Vector3(),
  };
  private footballGoalReset = 0;

  private bballPhys: BallPhysicsState[];
  private vballPhys: BallPhysicsState[];
  private heldBasketballIdx: number | null = null;

  private kickAnimTimer = 0;
  private bannerText: string | null = null;
  private bannerTimer = 0;
  private lastActionTrigger = 0;

  // Scratch vectors (zero per-frame allocations)
  private readonly _v1 = new THREE.Vector3();
  private readonly _v2 = new THREE.Vector3();
  private readonly _v3 = new THREE.Vector3();

  constructor(handles: AnimatedSceneHandles, world: CampusCollisionWorld) {
    this.handles = handles;
    this.world = world;
    this.bballPhys = handles.interactiveBasketballs.map(() => ({
      active: false,
      held: false,
      idleTimer: 0,
      cooldown: 0,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
    }));
    this.vballPhys = handles.interactiveVolleyballs.map(() => ({
      active: false,
      held: false,
      idleTimer: 0,
      cooldown: 0,
      pos: new THREE.Vector3(),
      vel: new THREE.Vector3(),
    }));
  }

  public setWorld(world: CampusCollisionWorld) {
    this.world = world;
  }

  public isDriving(): boolean {
    return this.activeCarIdx !== null;
  }

  public getCarTransform(outPos: THREE.Vector3): { yaw: number; speed: number } | null {
    if (this.activeCarIdx === null) return null;
    outPos.copy(this.carPos);
    return { yaw: this.carYaw, speed: this.carSpeed };
  }

  public reset() {
    this.seatedSeat = null;
    this.activeCarIdx = null;
    this.carSpeed = 0;
    this.heldBasketballIdx = null;
    this.kickAnimTimer = 0;
    this.bannerText = null;
    this.bannerTimer = 0;
    this.footballGoalReset = 0;

    for (const car of this.handles.driveableCars) {
      car.mesh.position.copy(car.homePos);
      car.mesh.rotation.y = car.homeYaw;
    }
    if (this.handles.interactiveFootball) {
      const fb = this.handles.interactiveFootball;
      fb.ball.manualControl = false;
      fb.ball.mesh.position.copy(fb.homeLocalPos);
      this.footballPhys.active = false;
      this.footballPhys.vel.set(0, 0, 0);
    }
    this.handles.interactiveBasketballs.forEach((meta, i) => {
      meta.ball.manualControl = false;
      meta.ball.mesh.position.copy(meta.homeLocalPos);
      this.bballPhys[i].active = false;
      this.bballPhys[i].held = false;
      this.bballPhys[i].vel.set(0, 0, 0);
    });
    this.handles.interactiveVolleyballs.forEach((meta, i) => {
      meta.ball.manualControl = false;
      meta.ball.mesh.position.copy(meta.homeLocalPos);
      this.vballPhys[i].active = false;
      this.vballPhys[i].vel.set(0, 0, 0);
    });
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

  public update(dt: number, input: WalkFrameInput): WalkInteractionOutput {
    if (this.bannerTimer > 0) {
      this.bannerTimer = Math.max(0, this.bannerTimer - dt);
      if (this.bannerTimer === 0) this.bannerText = null;
    }
    if (this.kickAnimTimer > 0) {
      this.kickAnimTimer = Math.max(0, this.kickAnimTimer - dt);
    }

    const actionPressed = input.actionTrigger !== this.lastActionTrigger;
    this.lastActionTrigger = input.actionTrigger;

    // 1. Update ball physics regardless of current state
    this.updateFootballPhysics(dt, input.playerPos, input.playerYaw);
    this.updateBasketballPhysics(dt, input.playerPos, input.playerYaw);
    this.updateVolleyballPhysics(dt, input.playerPos);

    // 2. Active car driving mode
    if (this.activeCarIdx !== null) {
      const car = this.handles.driveableCars[this.activeCarIdx];
      if (!car) {
        this.activeCarIdx = null;
      } else {
        const maxFwd = input.sprint ? 27.0 : 18.0;
        const maxRev = -8.5;

        if (input.jumpPressed) {
          // Handbrake
          const decel = 34.0 * dt;
          if (Math.abs(this.carSpeed) <= decel) this.carSpeed = 0;
          else this.carSpeed -= Math.sign(this.carSpeed) * decel;
        } else if (Math.abs(input.rawForward) > 0.08) {
          const accel = input.rawForward > 0 ? (input.sprint ? 24.0 : 17.0) : 14.0;
          this.carSpeed += input.rawForward * accel * dt;
          if (this.carSpeed > maxFwd) this.carSpeed = maxFwd;
          if (this.carSpeed < maxRev) this.carSpeed = maxRev;
        } else {
          // Coasting drag
          const drag = Math.exp(-2.8 * dt);
          this.carSpeed *= drag;
          if (Math.abs(this.carSpeed) < 0.08) this.carSpeed = 0;
        }

        // Steering scales smoothly with speed & reverses when backing up
        if (Math.abs(input.rawRight) > 0.08 && Math.abs(this.carSpeed) > 0.25) {
          const speedFactor = Math.min(1.0, Math.abs(this.carSpeed) / 6.0);
          const dirSign = this.carSpeed >= 0 ? 1 : -1;
          this.carYaw -= input.rawRight * 2.15 * speedFactor * dirSign * dt;
        }

        // Forward direction for createLowPolyCar (+X nose at rotY = 0 -> (cos(yaw), -sin(yaw)))
        const fwdX = Math.cos(this.carYaw);
        const fwdZ = -Math.sin(this.carYaw);
        const prevX = this.carPos.x;
        const prevZ = this.carPos.z;
        this.carPos.x += fwdX * this.carSpeed * dt;
        this.carPos.z += fwdZ * this.carSpeed * dt;
        this.carPos.y = 0.16;

        // Keep car outside buildings, walls & deep lake
        const unclampedX = this.carPos.x;
        const unclampedZ = this.carPos.z;
        resolvePlayerCollisions(this.carPos, prevX, prevZ, 1.35, this.world);
        if (Math.hypot(this.carPos.x - unclampedX, this.carPos.z - unclampedZ) > 0.04) {
          this.carSpeed *= 0.45;
        }

        car.mesh.position.copy(this.carPos);
        car.mesh.rotation.y = this.carYaw;

        // Sync player position to car cabin (explorer hidden externally during driving)
        input.setPlayerPos(this.carPos.x, this.carPos.y, this.carPos.z);
        input.setPlayerYaw(Math.atan2(fwdX, fwdZ));
        input.setPlayerVelY(0);

        if (actionPressed) {
          // Exit car safely on the driver's left side
          const leftX = Math.sin(this.carYaw);
          const leftZ = Math.cos(this.carYaw);
          this._v1.set(this.carPos.x + leftX * 2.05, 0.2, this.carPos.z + leftZ * 2.05);
          resolvePlayerCollisions(this._v1, this.carPos.x, this.carPos.z, 0.42, this.world);
          const floorY = getSupportHeightAt(this._v1.x, this._v1.z, 0.6, this.world);
          input.setPlayerPos(this._v1.x, floorY, this._v1.z);
          input.setPlayerVelY(0);
          this.activeCarIdx = null;
          this.carSpeed = 0;
          this.showBanner('ลงจากรถเรียบร้อย', 1.6);
        }

        return {
          drivingCar: this.activeCarIdx !== null,
          seated: false,
          kickProgress: 0,
          holdingBall: false,
          prompt: { kind: 'exit-car', label: 'ลงจากรถ (E)' },
          banner: this.bannerText,
        };
      }
    }

    // 3. Parked car solid push-out when walking near any car
    for (const car of this.handles.driveableCars) {
      const dx = input.playerPos.x - car.mesh.position.x;
      const dz = input.playerPos.z - car.mesh.position.z;
      const dSq = dx * dx + dz * dz;
      const minR = 1.55;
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

    // 4. Currently seated on a chair/bench/stand
    if (this.seatedSeat) {
      const s = this.seatedSeat;
      input.setPlayerPos(s.x, s.y, s.z);
      input.setPlayerYaw(s.yaw);
      input.setPlayerVelY(0);

      const wantsMove = Math.hypot(input.rawForward, input.rawRight) > 0.35;
      if (actionPressed || input.jumpPressed || wantsMove) {
        // Stand up slightly clear of seat back
        const stepFwd = 0.36;
        const exitX = s.x + Math.sin(s.yaw) * stepFwd;
        const exitZ = s.z + Math.cos(s.yaw) * stepFwd;
        const standY = getSupportHeightAt(exitX, exitZ, s.y + 0.5, this.world);
        input.setPlayerPos(exitX, Math.max(s.y + 0.05, standY), exitZ);
        if (input.jumpPressed) input.setPlayerVelY(4.5);
        this.seatedSeat = null;
        return {
          drivingCar: false,
          seated: false,
          kickProgress: 0,
          holdingBall: this.heldBasketballIdx !== null,
          prompt: null,
          banner: this.bannerText,
        };
      }

      return {
        drivingCar: false,
        seated: true,
        kickProgress: 0,
        holdingBall: this.heldBasketballIdx !== null,
        prompt: { kind: 'stand', label: 'ลุกขึ้น (E / เดิน / กระโดด)' },
        banner: this.bannerText,
      };
    }

    // 5. Find highest-priority nearby interaction
    const prompt = this.findNearestPrompt(input.playerPos);

    if (actionPressed && prompt) {
      this.executePrompt(prompt, input);
    }

    return {
      drivingCar: false,
      seated: this.seatedSeat !== null,
      kickProgress: this.kickAnimTimer / 0.36,
      holdingBall: this.heldBasketballIdx !== null,
      prompt: this.seatedSeat
        ? { kind: 'stand', label: 'ลุกขึ้น (E / เดิน / กระโดด)' }
        : this.findNearestPrompt(input.playerPos),
      banner: this.bannerText,
    };
  }

  private findNearestPrompt(playerPos: THREE.Vector3): WalkActionPrompt | null {
    // 1) Holding a basketball -> always allow shooting!
    if (this.heldBasketballIdx !== null) {
      return { kind: 'shoot', label: 'ชู้ตลูกบาส (E)' };
    }

    // 2) Nearby driveable car
    if (playerPos.y < 1.8) {
      let bestCarDist = 3.4;
      let foundCar = false;
      for (const car of this.handles.driveableCars) {
        const d = Math.hypot(
          playerPos.x - car.mesh.position.x,
          playerPos.z - car.mesh.position.z
        );
        if (d < bestCarDist) {
          bestCarDist = d;
          foundCar = true;
        }
      }
      if (foundCar) return { kind: 'enter-car', label: 'ขึ้นรถยนต์ (E)' };
    }

    // 3) Nearby football
    const fb = this.handles.interactiveFootball;
    if (fb) {
      this.getBallWorldPos(fb.ball.mesh, this._v1);
      const d = Math.hypot(playerPos.x - this._v1.x, playerPos.z - this._v1.z);
      if (d < 2.8 && Math.abs(playerPos.y - fb.floorY) < 1.4) {
        return { kind: 'kick', label: 'เตะลูกฟุตบอล (E)' };
      }
    }

    // 4) Nearby basketball
    for (const meta of this.handles.interactiveBasketballs) {
      this.getBallWorldPos(meta.ball.mesh, this._v1);
      const d = Math.hypot(playerPos.x - this._v1.x, playerPos.z - this._v1.z);
      if (d < 3.0 && Math.abs(playerPos.y - meta.floorY) < 1.6) {
        return { kind: 'pickup', label: 'ถือลูกบาสเกตบอล (E)' };
      }
    }

    // 5) Nearby volleyball
    for (const meta of this.handles.interactiveVolleyballs) {
      this.getBallWorldPos(meta.ball.mesh, this._v1);
      const d = Math.hypot(playerPos.x - this._v1.x, playerPos.z - this._v1.z);
      if (d < 3.0 && Math.abs(playerPos.y - meta.floorY) < 1.8) {
        return { kind: 'volley', label: 'ตบลูกวอลเลย์บอล (E)' };
      }
    }

    // 6) Nearby seat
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

  private executePrompt(prompt: WalkActionPrompt, input: WalkFrameInput) {
    if (prompt.kind === 'shoot' && this.heldBasketballIdx !== null) {
      this.shootHeldBasketball(this.heldBasketballIdx, input.playerPos, input.playerYaw);
      return;
    }

    if (prompt.kind === 'enter-car') {
      let bestIdx = -1;
      let bestD = 3.5;
      this.handles.driveableCars.forEach((car, idx) => {
        const d = Math.hypot(
          input.playerPos.x - car.mesh.position.x,
          input.playerPos.z - car.mesh.position.z
        );
        if (d < bestD) {
          bestD = d;
          bestIdx = idx;
        }
      });
      if (bestIdx >= 0) {
        const car = this.handles.driveableCars[bestIdx];
        this.activeCarIdx = bestIdx;
        this.carPos.copy(car.mesh.position);
        this.carYaw = car.mesh.rotation.y;
        this.carSpeed = 0;
        this.showBanner(`ขับ${car.label} (WASD/Shift/Space)`, 2.8);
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

      // Kick smoothly in player's facing direction with slight upward loft
      const fx = Math.sin(input.playerYaw);
      const fz = Math.cos(input.playerYaw);
      const power = input.sprint ? 21.5 : 16.5;
      this.footballPhys.vel.set(fx * power, input.sprint ? 7.4 : 5.6, fz * power);
      this.kickAnimTimer = 0.36;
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
        this.heldBasketballIdx = bestIdx;
        this.showBanner('ถือลูกบาสแล้ว! หันหน้าเข้าห่วงแล้วกด E เพื่อชู้ต', 2.4);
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
    this.heldBasketballIdx = null;

    const fx = Math.sin(playerYaw);
    const fz = Math.cos(playerYaw);
    phys.pos.set(playerPos.x + fx * 0.45, playerPos.y + 1.55, playerPos.z + fz * 0.45);

    // Choose the hoop the player is facing (if within 16m & dot > 0.25)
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
    this.setBallWorldPos(meta.ball.mesh, phys.pos);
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

    // Aim across the net toward the opposite half of the court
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
    this.showBanner('🏐 ตบลูกวอลเลย์บอลข้ามเน็ต!', 1.5);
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

    // Gentle auto-dribble when explorer runs directly into the football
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

    // Z sidelines bounce
    const minZ = fb.courtCenterZ - fb.halfD;
    const maxZ = fb.courtCenterZ + fb.halfD;
    if (pos.z < minZ) {
      pos.z = minZ;
      vel.z = Math.abs(vel.z) * 0.65;
    } else if (pos.z > maxZ) {
      pos.z = maxZ;
      vel.z = -Math.abs(vel.z) * 0.65;
    }

    // X goal lines & GOAL detection (goals sit at local x = ±28 around courtCenterX = -6)
    const goalLeftX = fb.courtCenterX - 28.0;
    const goalRightX = fb.courtCenterX + 28.0;
    const inGoalMouthZ = Math.abs(pos.z - fb.courtCenterZ) <= fb.goalHalfSpanZ && pos.y <= fb.floorY + 2.2;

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

  private updateBasketballPhysics(dt: number, playerPos: THREE.Vector3, playerYaw: number) {
    this.handles.interactiveBasketballs.forEach((meta, idx) => {
      const phys = this.bballPhys[idx];
      if (!phys.active) return;

      if (phys.cooldown > 0) phys.cooldown = Math.max(0, phys.cooldown - dt);

      if (phys.held) {
        const fx = Math.sin(playerYaw);
        const fz = Math.cos(playerYaw);
        phys.pos.set(playerPos.x + fx * 0.42, playerPos.y + 1.45, playerPos.z + fz * 0.42);
        this.setBallWorldPos(meta.ball.mesh, phys.pos);
        return;
      }

      const prevY = phys.pos.y;
      phys.vel.y -= GRAVITY_BASKET * dt;
      phys.pos.addScaledVector(phys.vel, dt);

      // Check hoop pass-through while descending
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

      // Deflect off volleyball net if below top tape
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
