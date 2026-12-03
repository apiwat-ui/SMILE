import * as THREE from 'three';
import {
  buildBridgestoneInterior,
  buildBuilding1Interior,
  buildBuilding2Interior,
  buildBuilding3Interior,
  buildBuilding4Interior,
  buildBuilding5Interior,
  buildBuilding6Interior,
  buildCafeGunEngInterior,
  buildSchoolBankInterior,
  IndoorActorHandle,
} from './buildingInteriors';
import {
  BoxColliderXZ,
  FloorSurfaceXZ,
  RampSurfaceXZ,
  SeatSpot,
  WalkableGeometryRegistry,
} from './campusCollision';
import { CampusMaterials } from './materials';

export interface AnimatedSportPlayer {
  mesh: THREE.Group;
  homePos: THREE.Vector3;
  moveAmpX: number;
  moveAmpZ: number;
  speed: number;
  phase: number;
  jumpAmp: number;
  jumpSpeed: number;
  pose: 'run' | 'volley' | 'basket' | 'gk';
  faceTarget?: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  legL: THREE.Object3D;
  legR: THREE.Object3D;
  sport?: 'football' | 'basketball' | 'volleyball';
  activePos?: THREE.Vector3;
  bounds?: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export interface AnimatedSportBall {
  mesh: THREE.Mesh;
  mode: 'rally' | 'volley';
  sport: 'football' | 'basketball' | 'volleyball';
  waypoints: [number, number, number][];
  arcHeight: number;
  speed: number;
  progress: number;
  manualControl?: boolean;
}

export interface DriveableCarHandle {
  mesh: THREE.Group;
  homePos: THREE.Vector3;
  homeYaw: number;
  label: string;
  vehicleType: 'car' | 'motorcycle';
  isNpcControlled?: boolean;
  npcDriverVisual?: THREE.Object3D | null;
  npcScript?:
    | { kind: 'road-car'; index: number }
    | { kind: 'parking-car'; index: number }
    | { kind: 'moto-mover'; index: number };
}

export interface CropPlotHandle {
  id: string;
  label: string;
  worldPos: THREE.Vector3;
  matureGroup: THREE.Group;
  stumpGroup: THREE.Group;
  sproutGroup: THREE.Group;
}

export interface EdibleFoodHandle {
  id: string;
  label: string;
  worldPos: THREE.Vector3;
}

export interface InteractiveFootballMeta {
  ball: AnimatedSportBall;
  courtCenterX: number;
  courtCenterZ: number;
  halfW: number;
  halfD: number;
  goalHalfSpanZ: number;
  floorY: number;
  homeLocalPos: THREE.Vector3;
}

export interface InteractiveBasketballMeta {
  ball: AnimatedSportBall;
  courtMinX: number;
  courtMaxX: number;
  courtMinZ: number;
  courtMaxZ: number;
  floorY: number;
  hoopsWorld: [number, number, number][];
  homeLocalPos: THREE.Vector3;
}

export interface InteractiveVolleyballMeta {
  ball: AnimatedSportBall;
  courtMinX: number;
  courtMaxX: number;
  courtMinZ: number;
  courtMaxZ: number;
  floorY: number;
  netCoord: number;
  netAxis: 'x' | 'z';
  homeLocalPos: THREE.Vector3;
}

export interface AnimatedSceneHandles {
  flags: THREE.Mesh[];
  craneArm: THREE.Object3D | null;
  clouds: { mesh: THREE.Group; speed: number; baseX: number }[];
  cars: {
    mesh: THREE.Group;
    axis: 'x' | 'z';
    min: number;
    max: number;
    speed: number;
    dir: 1 | -1;
    hijacked?: boolean;
  }[];
  students: { mesh: THREE.Group; basePos: THREE.Vector3; phase: number }[];
  waterfallDrops: { mesh: THREE.Mesh; speed: number; minY: number; maxY: number }[];
  waterfallSplashes: { mesh: THREE.Mesh; phase: number }[];
  trackMovers: {
    mesh: THREE.Group;
    curve: THREE.CatmullRomCurve3;
    t: number;
    speed: number;
    baseY: number;
    bounceAmp: number;
  }[];
  sportPlayers: AnimatedSportPlayer[];
  sportBalls: AnimatedSportBall[];
  fans: THREE.Object3D[];
  parkingCars: {
    mesh: THREE.Group;
    curve: THREE.CatmullRomCurve3;
    cycleSec: number;
    phase: number;
    hijacked?: boolean;
  }[];
  motorcycleMovers: {
    mesh: THREE.Group;
    curve: THREE.CatmullRomCurve3;
    cycleSec: number;
    phase: number;
    hijacked?: boolean;
    riderGroup?: THREE.Group;
  }[];
  marchingPlayers: {
    group: THREE.Group;
    torso: THREE.Object3D;
    armL: THREE.Object3D;
    armR: THREE.Object3D;
    phase: number;
    instrument: 'trumpet' | 'cymbal' | 'horn' | 'snare' | 'bass' | 'tuba';
  }[];
  workers: {
    group: THREE.Group;
    armL: THREE.Object3D;
    armR: THREE.Object3D;
    torso: THREE.Object3D;
    phase: number;
    mode: 'hammer' | 'carry' | 'signal';
  }[];
  cheerSpecs: {
    group: THREE.Group;
    torso: THREE.Object3D;
    armL: THREE.Object3D;
    armR: THREE.Object3D;
    legL: THREE.Object3D;
    legR: THREE.Object3D;
    basePos: THREE.Vector3;
    phase: number;
    mode: 'sit-cheer' | 'dance-cheer';
  }[];
  thaiMusicians: {
    group: THREE.Group;
    torso: THREE.Object3D;
    armL: THREE.Object3D;
    armR: THREE.Object3D;
    phase: number;
    instrument: 'ranad' | 'khong' | 'drum' | 'flute';
  }[];
  indoorActors: IndoorActorHandle[];
  peopleGroups: THREE.Object3D[];
  nightLights: {
    light: THREE.PointLight;
    baseColor: number;
    nightIntensity: number;
    eveningIntensity: number;
    category: 'road' | 'dome' | 'garage' | 'building' | 'stadium' | 'construction' | 'other';
  }[];
  nightGlowMeshes: THREE.Object3D[];
  lampUnits: {
    bulb: THREE.Mesh;
    halo: THREE.Object3D;
    litMat: THREE.Material;
    isConstruction?: boolean;
  }[];
  clickableGroups: THREE.Group[];
  walkable: WalkableGeometryRegistry;
  driveableCars: DriveableCarHandle[];
  cropPlots: CropPlotHandle[];
  edibleFoods: EdibleFoodHandle[];
  interactiveFootball: InteractiveFootballMeta | null;
  interactiveBasketballs: InteractiveBasketballMeta[];
  interactiveVolleyballs: InteractiveVolleyballMeta[];
}

function enableShadows(obj: THREE.Object3D, cast = true, receive = true) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh && !child.userData.noShadow) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

function tagClickable(group: THREE.Group, locationId: string, handles: AnimatedSceneHandles) {
  group.userData.locationId = locationId;
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.locationId = locationId;
    }
  });
  handles.clickableGroups.push(group);
}

// Helper: Low-poly pitched gable roof
function createGableRoof(
  width: number,
  height: number,
  depth: number,
  material: THREE.Material
): THREE.Mesh {
  const hw = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(0, height);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: false,
  });
  geo.translate(0, 0, -depth / 2);
  const mesh = new THREE.Mesh(geo, material);
  return mesh;
}

// Helper: Hipped roof (4-sided pyramid frustum ridge)
function createHippedRoof(
  width: number,
  height: number,
  depth: number,
  material: THREE.Material
): THREE.Mesh {
  const hw = width / 2;
  const hd = depth / 2;
  const ridgeHalf = Math.max(0.5, hw - hd * 0.7);
  const positions = new Float32Array([
    // Front face
    -hw, 0, hd,  hw, 0, hd,  ridgeHalf, height, 0,
    -hw, 0, hd,  ridgeHalf, height, 0,  -ridgeHalf, height, 0,
    // Back face
    hw, 0, -hd,  -hw, 0, -hd,  -ridgeHalf, height, 0,
    hw, 0, -hd,  -ridgeHalf, height, 0,  ridgeHalf, height, 0,
    // Left hip
    -hw, 0, -hd,  -hw, 0, hd,  -ridgeHalf, height, 0,
    // Right hip
    hw, 0, hd,  hw, 0, -hd,  ridgeHalf, height, 0,
    // Bottom cap
    -hw, 0, -hd,  hw, 0, -hd,  hw, 0, hd,
    -hw, 0, -hd,  hw, 0, hd,  -hw, 0, hd,
  ]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, material);
}

// Helper: Curved Barrel Dome Roof
function createBarrelRoof(
  spanWidth: number,
  archHeight: number,
  length: number,
  material: THREE.Material
): THREE.Mesh {
  const hw = spanWidth / 2;
  const segs = 12;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const angle = Math.PI * (1 - t);
    const x = Math.cos(angle) * hw;
    const y = Math.sin(angle) * archHeight;
    shape.lineTo(x, y);
  }
  shape.lineTo(hw, -0.35);
  for (let i = segs; i >= 0; i--) {
    const t = i / segs;
    const angle = Math.PI * (1 - t);
    const x = Math.cos(angle) * (hw - 0.35);
    const y = Math.sin(angle) * (archHeight - 0.35);
    shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false });
  geo.translate(0, 0, -length / 2);
  return new THREE.Mesh(geo, material);
}

// Helper: Cute 3D Thai Flagpole
function createFlagpole(
  height: number,
  mats: CampusMaterials,
  handles: AnimatedSceneHandles,
  scaleFlag = 1
): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, 0.7, 8), mats.wallWhite);
  base.position.y = 0.35;
  g.add(base);

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, height, 8), mats.steelSilver);
  pole.position.y = height / 2 + 0.5;
  g.add(pole);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), mats.goldTrim);
  finial.position.y = height + 0.6;
  g.add(finial);

  const flagGeo = new THREE.PlaneGeometry(3.2 * scaleFlag, 2.0 * scaleFlag, 6, 2);
  flagGeo.translate(1.6 * scaleFlag, 0, 0);
  const flag = new THREE.Mesh(flagGeo, mats.thaiFlagMat);
  flag.position.set(0.1, height - 0.7 * scaleFlag, 0);
  g.add(flag);
  handles.flags.push(flag);

  return g;
}

// Helper: Cute Low-Poly Heart
function createHeartMesh(material: THREE.Material, scale = 1): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(0, 0.35);
  s.bezierCurveTo(0.05, 0.85, 0.85, 0.9, 0.9, 0.3);
  s.bezierCurveTo(0.95, -0.2, 0.3, -0.55, 0, -0.9);
  s.bezierCurveTo(-0.3, -0.55, -0.95, -0.2, -0.9, 0.3);
  s.bezierCurveTo(-0.85, 0.9, -0.05, 0.85, 0, 0.35);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.45,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 2,
  });
  geo.center();
  const mesh = new THREE.Mesh(geo, material);
  mesh.scale.setScalar(scale);
  return mesh;
}

// Cardinal-rotation coordinate transforms so rotated buildings/stands register exact walkable bounds
function transformXZ(lx: number, lz: number, wx: number, wz: number, rotY: number): [number, number] {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return [wx + lx * c + lz * s, wz - lx * s + lz * c];
}

function registerBoxFloor(
  reg: WalkableGeometryRegistry,
  cx: number,
  cz: number,
  sx: number,
  sz: number,
  y: number,
  wx = 0,
  wz = 0,
  rotY = 0
): FloorSurfaceXZ {
  const hw = sx * 0.5;
  const hd = sz * 0.5;
  const [x1, z1] = transformXZ(cx - hw, cz - hd, wx, wz, rotY);
  const [x2, z2] = transformXZ(cx + hw, cz + hd, wx, wz, rotY);
  const f: FloorSurfaceXZ = {
    minX: Math.min(x1, x2),
    maxX: Math.max(x1, x2),
    minZ: Math.min(z1, z2),
    maxZ: Math.max(z1, z2),
    y,
  };
  reg.floors.push(f);
  return f;
}

function registerBoxWall(
  reg: WalkableGeometryRegistry,
  cx: number,
  cz: number,
  sx: number,
  sz: number,
  minY: number,
  maxY: number,
  wx = 0,
  wz = 0,
  rotY = 0
): BoxColliderXZ {
  const hw = sx * 0.5;
  const hd = sz * 0.5;
  const [x1, z1] = transformXZ(cx - hw, cz - hd, wx, wz, rotY);
  const [x2, z2] = transformXZ(cx + hw, cz + hd, wx, wz, rotY);
  const w: BoxColliderXZ = {
    minX: Math.min(x1, x2),
    maxX: Math.max(x1, x2),
    minZ: Math.min(z1, z2),
    maxZ: Math.max(z1, z2),
    minY,
    maxY,
  };
  reg.walls.push(w);
  return w;
}

function registerRamp(
  reg: WalkableGeometryRegistry,
  cx: number,
  cz: number,
  sx: number,
  sz: number,
  localAxis: 'x' | 'z',
  yAtLocalMin: number,
  yAtLocalMax: number,
  wx = 0,
  wz = 0,
  rotY = 0
): RampSurfaceXZ {
  const hw = sx * 0.5;
  const hd = sz * 0.5;
  const [p1x, p1z] = transformXZ(cx - hw, cz - hd, wx, wz, rotY);
  const [p2x, p2z] = transformXZ(cx + hw, cz + hd, wx, wz, rotY);
  const [pMinX, pMinZ] = transformXZ(
    localAxis === 'x' ? cx - hw : cx,
    localAxis === 'z' ? cz - hd : cz,
    wx,
    wz,
    rotY
  );
  const [pMaxX, pMaxZ] = transformXZ(
    localAxis === 'x' ? cx + hw : cx,
    localAxis === 'z' ? cz + hd : cz,
    wx,
    wz,
    rotY
  );
  const minX = Math.min(p1x, p2x);
  const maxX = Math.max(p1x, p2x);
  const minZ = Math.min(p1z, p2z);
  const maxZ = Math.max(p1z, p2z);
  const dx = Math.abs(pMaxX - pMinX);
  const dz = Math.abs(pMaxZ - pMinZ);
  const worldAxis: 'x' | 'z' = dx >= dz ? 'x' : 'z';
  const flipped = worldAxis === 'x' ? pMinX > pMaxX : pMinZ > pMaxZ;
  const r: RampSurfaceXZ = {
    minX,
    maxX,
    minZ,
    maxZ,
    axis: worldAxis,
    yAtMin: flipped ? yAtLocalMax : yAtLocalMin,
    yAtMax: flipped ? yAtLocalMin : yAtLocalMax,
  };
  reg.ramps.push(r);
  return r;
}

function registerSeat(
  reg: WalkableGeometryRegistry,
  id: string,
  label: string,
  lx: number,
  ly: number,
  lz: number,
  localYaw: number,
  wx = 0,
  wz = 0,
  rotY = 0
): SeatSpot {
  const [x, z] = transformXZ(lx, lz, wx, wz, rotY);
  const s: SeatSpot = {
    id,
    label,
    x,
    y: ly,
    z,
    yaw: localYaw + rotY,
  };
  reg.seats.push(s);
  return s;
}

// Helper: Multi-story Thai school building (with walkable balcony corridor, doorways, & internal unobstructed switchback staircases)
function createSchoolBuilding(opts: {
  width: number;
  depth: number;
  floors: number;
  floorHeight: number;
  wallMat: THREE.Material;
  trimMat: THREE.Material;
  roofMat: THREE.Material;
  roofType: 'gable' | 'hipped' | 'flat';
  mats: CampusMaterials;
  stairTowers?: boolean;
  emblemFront?: boolean;
  showcase?: boolean;
  rightEndSplit?: boolean;
  worldPos?: [number, number];
  walkable?: WalkableGeometryRegistry;
  stairSlots?: { x: number; halfW?: number }[];
  doorXsByFloor?: number[][];
  partitionXsByFloor?: number[][];
  rightShaftPassage?: boolean;
  openPartitionGaps?: { floor: number; x: number; minZ: number; maxZ: number }[];
}): THREE.Group {
  const g = new THREE.Group();
  const { width, depth, floors, floorHeight, wallMat, trimMat, roofMat, roofType, mats } = opts;
  const totalH = floors * floorHeight;
  const wx = opts.worldPos ? opts.worldPos[0] : 0;
  const wz = opts.worldPos ? opts.worldPos[1] : 0;
  const walkable = opts.walkable;
  const balcD = 1.25; // Walkable front balcony corridor depth (+Z)
  const slots = [...(opts.stairSlots ?? [])].sort((a, b) => a.x - b.x);
  const landingCutZ = depth / 2 - 1.85; // Stairwell shaft hole runs from rear wall up to front landingCutZ

  // Plinth foundation (extended cleanly beneath front balcony)
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(width + 0.8, 0.5, depth + balcD * 2), mats.wallConcrete);
  plinth.position.set(0, 0.25, balcD * 0.4);
  g.add(plinth);

  if (opts.showcase) {
    // Hollow clear-glass architectural shell with open classroom doorways & walkable balcony corridor
    const frameDummy = new THREE.Object3D();
    const frameMatrices: THREE.Matrix4[] = [];
    const sashMatrices: THREE.Matrix4[] = [];
    const pushBox = (
      list: THREE.Matrix4[],
      x: number,
      y: number,
      z: number,
      sx: number,
      sy: number,
      sz: number
    ) => {
      frameDummy.position.set(x, y, z);
      frameDummy.rotation.set(0, 0, 0);
      frameDummy.scale.set(sx, sy, sz);
      frameDummy.updateMatrix();
      list.push(frameDummy.matrix.clone());
    };

    for (let f = 0; f < floors; f++) {
      const fy = 0.5 + f * floorHeight;
      const floorTopY = fy + 0.24;
      const dadoH = 0.66;
      const lintelH = 0.38;
      const winH = Math.max(1.2, floorHeight - dadoH - lintelH);
      const winCenterY = fy + dadoH + winH / 2;
      const transomY = fy + dadoH + winH * 0.72;

      // Floor slab inside main rooms (split cleanly around internal stairwell openings on f > 0!)
      const slabLeft = -width / 2 + 0.1;
      const slabRight = opts.rightEndSplit ? width / 2 - 7.8 : width / 2 - 0.1;
      const slabDepthFull = depth - 0.12;
      const frontStripD = depth / 2 - landingCutZ;
      const frontStripZ = landingCutZ + frontStripD * 0.5;

      if (f === 0 || slots.length === 0) {
        const slabW = slabRight - slabLeft;
        const slabX = (slabLeft + slabRight) * 0.5;
        const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(slabW, 0.24, slabDepthFull), mats.wallConcrete);
        floorSlab.position.set(slabX, fy + 0.12, 0);
        g.add(floorSlab);
        if (walkable) {
          if (opts.rightShaftPassage) {
            registerBoxFloor(walkable, -3.05, 0, 17.9, depth - 0.2, floorTopY, wx, wz);
            registerBoxFloor(walkable, 8.95, 4.9, 6.2, 3.2, floorTopY, wx, wz);
          } else {
            registerBoxFloor(walkable, slabX, 0, slabW - 0.05, depth - 0.2, floorTopY, wx, wz);
          }
        }
      } else {
        let curSlabX = slabLeft;
        for (const slot of slots) {
          const hw = slot.halfW ?? 1.32;
          const sL = Math.max(curSlabX, slot.x - hw);
          const sR = Math.min(slabRight, slot.x + hw);
          if (sL - curSlabX > 0.15) {
            const bw = sL - curSlabX;
            const bcx = (curSlabX + sL) * 0.5;
            const baySlab = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.24, slabDepthFull), mats.wallConcrete);
            baySlab.position.set(bcx, fy + 0.12, 0);
            g.add(baySlab);
            if (walkable) {
              registerBoxFloor(walkable, bcx, 0, bw, depth - 0.2, floorTopY, wx, wz);
            }
          }
          // Over the stairwell slot: only build the front stairwell lobby landing strip (leave shaft z < landingCutZ open!)
          if (sR - sL > 0.2) {
            const sw = sR - sL;
            const scx = (sL + sR) * 0.5;
            const stripSlab = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.06, 0.24, frontStripD), mats.wallConcrete);
            stripSlab.position.set(scx, fy + 0.12, frontStripZ);
            g.add(stripSlab);
            if (walkable) {
              registerBoxFloor(walkable, scx, frontStripZ, sw + 0.08, frontStripD + 0.08, floorTopY, wx, wz);
            }
          }
          curSlabX = Math.max(curSlabX, sR);
        }
        if (slabRight - curSlabX > 0.15) {
          const bw = slabRight - curSlabX;
          const bcx = (curSlabX + slabRight) * 0.5;
          const baySlab = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.24, slabDepthFull), mats.wallConcrete);
          baySlab.position.set(bcx, fy + 0.12, 0);
          g.add(baySlab);
          if (walkable) {
            if (opts.rightShaftPassage && bcx > 8) {
              registerBoxFloor(walkable, 10.6, 4.4, 2.8, 3.0, floorTopY, wx, wz);
            } else {
              registerBoxFloor(walkable, bcx, 0, bw, depth - 0.2, floorTopY, wx, wz);
            }
          }
        }
      }

      // Exterior walkable front balcony slab on every floor (z = depth/2 - 0.05 .. depth/2 + balcD)
      const frontBalcMesh = new THREE.Mesh(
        new THREE.BoxGeometry(width + 0.3, 0.24, balcD + 0.12),
        mats.wallConcrete
      );
      frontBalcMesh.position.set(0, fy + 0.12, depth / 2 + balcD / 2 - 0.04);
      g.add(frontBalcMesh);

      if (walkable) {
        // Walkable front exterior balcony corridor
        registerBoxFloor(walkable, 0, depth / 2 + balcD * 0.5, width + 0.2, balcD + 0.1, floorTopY, wx, wz);

        // Rear solid wall collider
        registerBoxWall(walkable, 0, -depth / 2 + 0.06, width - 0.1, 0.28, fy, fy + floorHeight, wx, wz);

        // Classroom internal partition colliders (leaving 1.45m front doorway aisle clear + optional mid-landing gaps)
        const partXs = opts.partitionXsByFloor?.[f] ?? [];
        const pMinZ = -depth / 2 + 0.22;
        const pMaxZ = depth / 2 - 1.55;
        for (const px of partXs) {
          const gap = opts.openPartitionGaps?.find((gp) => gp.floor === f && Math.abs(gp.x - px) < 0.1);
          if (gap) {
            if (gap.minZ - pMinZ > 0.2) {
              const len1 = gap.minZ - pMinZ;
              registerBoxWall(walkable, px, (pMinZ + gap.minZ) * 0.5, 0.22, len1, floorTopY, fy + floorHeight - 0.2, wx, wz);
            }
            if (pMaxZ - gap.maxZ > 0.2) {
              const len2 = pMaxZ - gap.maxZ;
              registerBoxWall(walkable, px, (gap.maxZ + pMaxZ) * 0.5, 0.22, len2, floorTopY, fy + floorHeight - 0.2, wx, wz);
            }
          } else {
            registerBoxWall(
              walkable,
              px,
              (pMinZ + pMaxZ) * 0.5,
              0.22,
              Math.max(1.8, pMaxZ - pMinZ),
              floorTopY,
              fy + floorHeight - 0.2,
              wx,
              wz
            );
          }
        }
      }

      // Interior LED lamp strip
      const intLamp = new THREE.Mesh(new THREE.BoxGeometry(width * 0.72, 0.08, 0.22), mats.schoolBuildingLightMat);
      intLamp.position.set(0, fy + floorHeight - 0.28, 0);
      intLamp.userData.noShadow = true;
      g.add(intLamp);

      // Rear full dado + glass wall
      const rearZ = -depth / 2 + 0.06;
      const dadoR = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, dadoH, 0.18), wallMat);
      dadoR.position.set(0, fy + dadoH / 2, rearZ);
      const lintelR = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, lintelH, 0.18), wallMat);
      lintelR.position.set(0, fy + floorHeight - lintelH / 2, rearZ);
      const glassR = new THREE.Mesh(new THREE.BoxGeometry(width - 0.24, winH, 0.08), mats.buildingShowcaseGlass);
      glassR.position.set(0, winCenterY, rearZ);
      glassR.renderOrder = 2;
      glassR.userData.noShadow = true;
      g.add(dadoR, lintelR, glassR);

      pushBox(frameMatrices, 0, fy + dadoH + 0.04, rearZ, width - 0.2, 0.09, 0.22);
      pushBox(frameMatrices, 0, fy + dadoH + winH - 0.04, rearZ, width - 0.2, 0.09, 0.22);
      pushBox(frameMatrices, 0, transomY, rearZ, width - 0.24, 0.06, 0.14);

      const numPanes = Math.max(8, Math.round(width / 1.7));
      for (let p = 0; p <= numPanes; p++) {
        const px = -(width - 0.4) / 2 + ((width - 0.4) / numPanes) * p;
        if (p % 3 === 0) {
          pushBox(frameMatrices, px, winCenterY, rearZ, 0.26, winH, 0.2);
        } else {
          pushBox(sashMatrices, px, winCenterY, rearZ, 0.08, winH, 0.14);
        }
      }

      // Front facade wall WITH carved classroom doorways AND wide open internal stairwell archways
      const frontZ = depth / 2 - 0.06;
      const lintelF = new THREE.Mesh(new THREE.BoxGeometry(width - 0.2, lintelH, 0.18), wallMat);
      lintelF.position.set(0, fy + floorHeight - lintelH / 2, frontZ);
      g.add(lintelF);
      pushBox(frameMatrices, 0, fy + dadoH + winH - 0.04, frontZ, width - 0.2, 0.09, 0.22);

      const doors = [...(opts.doorXsByFloor?.[f] ?? [])];
      const doorHalfW = 0.68; // 1.36m wide classroom doorway
      const doorTopY = fy + dadoH + winH;
      const openings: { x: number; halfW: number; isStair: boolean }[] = [
        ...doors.map((dx) => ({ x: dx, halfW: doorHalfW, isStair: false })),
        ...slots.map((sl) => ({ x: sl.x, halfW: (sl.halfW ?? 1.32) - 0.04, isStair: true })),
      ].sort((a, b) => a.x - b.x);

      const segs: [number, number][] = [];
      let curX = -width / 2 + 0.12;
      const maxWallX = opts.rightShaftPassage ? 5.85 : width / 2 - 0.12;
      for (const op of openings) {
        if (op.x - op.halfW >= maxWallX) continue;
        const dLeft = Math.max(curX, op.x - op.halfW);
        const dRight = Math.min(maxWallX, op.x + op.halfW);
        if (dLeft - curX > 0.22) {
          segs.push([curX, dLeft]);
        }
        curX = Math.max(curX, dRight);

        // Cream archway/doorframe jamb posts (no door leaf blocking stair archways!)
        pushBox(frameMatrices, op.x - op.halfW + 0.05, (fy + 0.24 + doorTopY) / 2, frontZ, 0.1, doorTopY - (fy + 0.24), 0.22);
        pushBox(frameMatrices, op.x + op.halfW - 0.05, (fy + 0.24 + doorTopY) / 2, frontZ, 0.1, doorTopY - (fy + 0.24), 0.22);
        if (!op.isStair) {
          const doorLeaf = new THREE.Mesh(new THREE.BoxGeometry(0.95, doorTopY - (fy + 0.28), 0.07), mats.wallWoodDark);
          doorLeaf.position.set(op.x - op.halfW + 0.12, (fy + 0.26 + doorTopY) / 2, frontZ - 0.42);
          doorLeaf.rotation.y = 1.25;
          g.add(doorLeaf);
        }
      }
      if (maxWallX - curX > 0.22) {
        segs.push([curX, maxWallX]);
      }

      for (const [sx0, sx1] of segs) {
        const sw = sx1 - sx0;
        const scx = (sx0 + sx1) * 0.5;
        const dadoSeg = new THREE.Mesh(new THREE.BoxGeometry(sw, dadoH, 0.18), wallMat);
        dadoSeg.position.set(scx, fy + dadoH / 2, frontZ);
        const glassSeg = new THREE.Mesh(new THREE.BoxGeometry(sw, winH, 0.08), mats.buildingShowcaseGlass);
        glassSeg.position.set(scx, winCenterY, frontZ);
        glassSeg.renderOrder = 2;
        glassSeg.userData.noShadow = true;
        g.add(dadoSeg, glassSeg);
        pushBox(frameMatrices, scx, fy + dadoH + 0.04, frontZ, sw, 0.09, 0.22);
        pushBox(frameMatrices, scx, transomY, frontZ, sw, 0.06, 0.14);

        if (walkable) {
          registerBoxWall(walkable, scx, frontZ, sw, 0.24, fy, fy + floorHeight - 0.2, wx, wz);
        }
      }

      // Front facade piers/mullions excluding inside doorway & stairwell openings
      for (let p = 0; p <= numPanes; p++) {
        const px = -(width - 0.4) / 2 + ((width - 0.4) / numPanes) * p;
        if (opts.rightShaftPassage && px > 5.7) continue;
        if (openings.some((op) => Math.abs(px - op.x) < op.halfW + 0.12)) continue;
        if (p % 3 === 0) {
          pushBox(frameMatrices, px, winCenterY, frontZ, 0.26, winH, 0.2);
        } else {
          pushBox(sashMatrices, px, winCenterY, frontZ, 0.08, winH, 0.14);
        }
      }
    }

    // Left & right solid brick end walls (cleanly enclosed since stairs are now INSIDE the building!)
    for (const sideX of [-width / 2 + 0.12, width / 2 - 0.12]) {
      const solidEndWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, totalH, depth), wallMat);
      solidEndWall.position.set(sideX, 0.5 + totalH / 2, 0);
      g.add(solidEndWall);
      if (walkable) {
        registerBoxWall(walkable, sideX, 0, 0.3, depth, 0.5, 0.5 + totalH, wx, wz);
      }
    }

    const unitBox = new THREE.BoxGeometry(1, 1, 1);
    if (frameMatrices.length > 0) {
      const frameInst = new THREE.InstancedMesh(unitBox, mats.wallWhite, frameMatrices.length);
      frameMatrices.forEach((m, i) => frameInst.setMatrixAt(i, m));
      frameInst.instanceMatrix.needsUpdate = true;
      frameInst.computeBoundingSphere();
      frameInst.castShadow = false;
      frameInst.receiveShadow = false;
      frameInst.userData.noShadow = true;
      g.add(frameInst);
    }
    if (sashMatrices.length > 0) {
      const sashInst = new THREE.InstancedMesh(unitBox, mats.wallMatteBlack, sashMatrices.length);
      sashMatrices.forEach((m, i) => sashInst.setMatrixAt(i, m));
      sashInst.instanceMatrix.needsUpdate = true;
      sashInst.computeBoundingSphere();
      sashInst.castShadow = false;
      sashInst.receiveShadow = false;
      sashInst.userData.noShadow = true;
      g.add(sashInst);
    }
  } else {
    // Standard solid body
    const body = new THREE.Mesh(new THREE.BoxGeometry(width, totalH, depth), wallMat);
    body.position.y = 0.5 + totalH / 2;
    g.add(body);
  }

  // Floor balcony ledges & front guard railings pushed cleanly to z = depth/2 + balcD - 0.08
  const frontRailZ = depth / 2 + balcD - 0.08;
  const f0OpenGaps: [number, number][] = ([
    [-2.4, 2.4] as [number, number],
    ...slots.map((sl) => [sl.x - 1.15, sl.x + 1.15] as [number, number]),
  ]).sort((a, b) => a[0] - b[0]);

  for (let f = 0; f < floors; f++) {
    const fy = 0.5 + f * floorHeight;
    const ledge = new THREE.Mesh(
      new THREE.BoxGeometry(width + 0.5, 0.26, depth + balcD * 2 + 0.1),
      trimMat
    );
    ledge.position.set(0, fy + floorHeight - 0.15, balcD * 0.45);
    g.add(ledge);

    if (!opts.showcase) {
      const winW = width * 0.88;
      const winGeo = new THREE.BoxGeometry(winW, floorHeight * 0.44, 0.18);
      const winF = new THREE.Mesh(winGeo, mats.windowGlass);
      winF.position.set(0, fy + floorHeight * 0.56, depth / 2 + 0.04);
      const winB = new THREE.Mesh(winGeo, mats.windowGlass);
      winB.position.set(0, fy + floorHeight * 0.56, -depth / 2 - 0.04);
      g.add(winF, winB);
    }

    // Split front balcony railing on Floor 1 to leave central entry & internal stair entries open
    if (f === 0) {
      let rx = -width * 0.5 - 0.1;
      const rEnd = width * 0.5 + 0.1;
      for (const [g0, g1] of f0OpenGaps) {
        if (g0 - rx > 0.35) {
          const rw = g0 - rx;
          const rcx = (rx + g0) * 0.5;
          const railSeg = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.14, 0.12), mats.wallWhite);
          railSeg.position.set(rcx, fy + 0.85, frontRailZ);
          g.add(railSeg);
          if (walkable) {
            registerBoxWall(walkable, rcx, frontRailZ, rw, 0.18, fy + 0.25, fy + 1.4, wx, wz);
          }
        }
        rx = Math.max(rx, g1);
      }
      if (rEnd - rx > 0.35) {
        const rw = rEnd - rx;
        const rcx = (rx + rEnd) * 0.5;
        const railSeg = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.14, 0.12), mats.wallWhite);
        railSeg.position.set(rcx, fy + 0.85, frontRailZ);
        g.add(railSeg);
        if (walkable) {
          registerBoxWall(walkable, rcx, frontRailZ, rw, 0.18, fy + 0.25, fy + 1.4, wx, wz);
        }
      }
    } else {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.3, 0.14, 0.12), mats.wallWhite);
      rail.position.set(0, fy + 0.85, frontRailZ);
      g.add(rail);
      if (walkable) {
        registerBoxWall(walkable, 0, frontRailZ, width + 0.2, 0.18, fy + 0.25, fy + 1.4, wx, wz);
      }
    }

    // Per-floor corridor ceiling LED tube lights
    const numLamps = Math.max(2, Math.floor(width / 5.5));
    for (let l = 0; l < numLamps; l++) {
      const lx = -width * 0.38 + (numLamps > 1 ? ((width * 0.76) / (numLamps - 1)) * l : 0);
      const tubeF = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.09, 0.18), mats.schoolBuildingLightMat);
      tubeF.position.set(lx, fy + floorHeight - 0.31, depth / 2 + 0.65);
      tubeF.userData.noShadow = true;
      g.add(tubeF);

      const tubeB = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.09, 0.18), mats.schoolBuildingLightMat);
      tubeB.position.set(lx, fy + floorHeight - 0.31, -depth / 2 - 0.16);
      tubeB.userData.noShadow = true;
      g.add(tubeB);
    }
  }

  // Ground -> Floor 1 Central Front Entry Stairs (4.6m wide) + matching entry steps in front of internal stairwells
  for (let s = 0; s < 3; s++) {
    const sy = 0.22 + s * 0.19;
    const sz = depth / 2 + balcD + 0.95 - s * 0.4;
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.2, 0.44), mats.plazaTile);
    step.position.set(0, sy, sz);
    g.add(step);
  }
  if (walkable) {
    registerRamp(walkable, 0, depth / 2 + balcD + 0.6, 4.6, 1.3, 'z', 0.74, 0.16, wx, wz);
  }
  for (const sl of slots) {
    const stepW = (sl.halfW ?? 1.32) * 1.65;
    for (let s = 0; s < 3; s++) {
      const sy = 0.22 + s * 0.19;
      const sz = depth / 2 + balcD + 0.95 - s * 0.4;
      const sStep = new THREE.Mesh(new THREE.BoxGeometry(stepW, 0.2, 0.44), mats.plazaTile);
      sStep.position.set(sl.x, sy, sz);
      g.add(sStep);
    }
    if (walkable) {
      registerRamp(walkable, sl.x, depth / 2 + balcD + 0.6, stepW, 1.3, 'z', 0.74, 0.16, wx, wz);
    }
  }

  // Front columns along outer balcony edge (keep central & stairwell stair entries clear)
  const numCols = Math.max(4, Math.floor(width / 5));
  for (let i = 0; i <= numCols; i++) {
    const cx = -width / 2 + (width / numCols) * i;
    if (Math.abs(cx) < 2.2) continue;
    if (slots.some((sl) => Math.abs(cx - sl.x) < 1.15)) continue;
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.42, totalH, 0.42), trimMat);
    col.position.set(cx, 0.5 + totalH / 2, frontRailZ - 0.05);
    g.add(col);
  }

  // Open Pass-Through Stair/Emblem Portico Towers (keeps balcony walk corridor 100% open!)
  if (opts.stairTowers) {
    const offsets = [-width * 0.28, width * 0.28];
    for (const ox of offsets) {
      for (const pxOff of [-1.45, 1.45]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.55, totalH + 1.0, 0.65), mats.wallConcrete);
        pier.position.set(ox + pxOff, 0.5 + (totalH + 1.0) / 2, frontRailZ + 0.65);
        g.add(pier);
      }
      const crown = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.95, 0.72), mats.wallConcrete);
      crown.position.set(ox, 0.5 + totalH + 0.5, frontRailZ + 0.65);
      g.add(crown);

      for (let f = 0; f < floors; f++) {
        const stairLight = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.14), mats.schoolBuildingLightMat);
        stairLight.position.set(ox, 0.5 + f * floorHeight + floorHeight - 0.45, frontRailZ + 0.92);
        stairLight.userData.noShadow = true;
        g.add(stairLight);
      }

      if (opts.emblemFront) {
        const emblem = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.18, 12), mats.goldTrim);
        emblem.rotation.x = Math.PI / 2;
        emblem.position.set(ox, 0.5 + totalH * 0.72, frontRailZ + 1.02);
        g.add(emblem);
      }
    }
  }

  // Internal Unobstructed Twin-Flight Switchback Staircases inside dedicated building bays
  const buildInternalStaircase = (slot: { x: number; halfW?: number }) => {
    const hw = slot.halfW ?? 1.32;
    const laneW = Math.min(1.22, hw * 0.86);
    const laneOff = hw * 0.48;
    const leftLaneX = slot.x - laneOff;
    const rightLaneX = slot.x + laneOff;
    const flightZMax = landingCutZ;
    const rearLandingCenterZ = -depth / 2 + 0.94;
    const rearLandingD = 1.44;
    const flightZMin = rearLandingCenterZ + rearLandingD * 0.5;
    const flightLen = flightZMax - flightZMin;
    const flightMidZ = (flightZMin + flightZMax) * 0.5;

    for (let f = 0; f < floors - 1; f++) {
      const fy = 0.5 + f * floorHeight + 0.24;
      const nextY = 0.5 + (f + 1) * floorHeight + 0.24;
      const midY = (fy + nextY) * 0.5;

      // Flight A (Left lane): climbs from front landing (+Z) toward rear mid-landing (-Z)
      const stepsA = 7;
      for (let s = 0; s < stepsA; s++) {
        const t = (s + 0.5) / stepsA;
        const sy = fy + t * (midY - fy);
        const sz = flightZMax - t * flightLen;
        const tread = new THREE.Mesh(new THREE.BoxGeometry(laneW - 0.04, 0.16, flightLen / stepsA + 0.08), trimMat);
        tread.position.set(leftLaneX, sy - 0.08, sz);
        g.add(tread);
      }
      if (walkable) {
        registerRamp(walkable, leftLaneX, flightMidZ, laneW, flightLen, 'z', midY, fy, wx, wz);
      }

      // Rear Mid-Landing spanning full stairwell width (free of partitions so turnaround is smooth)
      const rDeck = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.94, 0.2, rearLandingD), mats.wallConcrete);
      rDeck.position.set(slot.x, midY - 0.1, rearLandingCenterZ);
      g.add(rDeck);
      if (walkable) {
        registerBoxFloor(walkable, slot.x, rearLandingCenterZ, hw * 1.94, rearLandingD, midY, wx, wz);
      }

      // Flight B (Right lane): climbs from rear mid-landing (-Z) back to next floor front landing (+Z)
      const stepsB = 7;
      for (let s = 0; s < stepsB; s++) {
        const t = (s + 0.5) / stepsB;
        const sy = midY + t * (nextY - midY);
        const sz = flightZMin + t * flightLen;
        const tread = new THREE.Mesh(new THREE.BoxGeometry(laneW - 0.04, 0.16, flightLen / stepsB + 0.08), trimMat);
        tread.position.set(rightLaneX, sy - 0.08, sz);
        g.add(tread);
      }
      if (walkable) {
        registerRamp(walkable, rightLaneX, flightMidZ, laneW, flightLen, 'z', midY, nextY, wx, wz);
      }

      // Center dividing handrail & upper shaft safety guard along stairwell opening
      const slopeAng = Math.atan2(nextY - midY, flightLen);
      const slopeLen = Math.hypot(flightLen, nextY - midY);
      const midRail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.09, slopeLen * 0.92), mats.steelBlue);
      midRail.position.set(slot.x, (midY + nextY) * 0.5 + 0.65, flightMidZ);
      midRail.rotation.x = -slopeAng;
      g.add(midRail);

      const stairLight = new THREE.Mesh(new THREE.BoxGeometry(hw * 1.2, 0.08, 0.24), mats.schoolBuildingLightMat);
      stairLight.position.set(slot.x, fy + floorHeight - 0.3, flightMidZ);
      stairLight.userData.noShadow = true;
      g.add(stairLight);
    }
  };

  for (const sl of slots) {
    buildInternalStaircase(sl);
  }

  // Roof
  const roofY = 0.5 + totalH;
  if (roofType === 'gable') {
    const roof = createGableRoof(depth + 2.8, 3.2, width + 2.0, roofMat);
    roof.rotation.y = Math.PI / 2;
    roof.position.set(0, roofY, balcD * 0.35);
    g.add(roof);
  } else if (roofType === 'hipped') {
    const roof = createHippedRoof(width + 2.2, 3.6, depth + 2.8, roofMat);
    roof.position.set(0, roofY, balcD * 0.35);
    g.add(roof);
  } else {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(width + 0.6, 0.8, depth + balcD + 0.6), trimMat);
    parapet.position.set(0, roofY + 0.4, balcD * 0.35);
    g.add(parapet);
  }

  return g;
}

// Helper: Cute low-poly tree (3-part composite)
function createTreeGroup(mats: CampusMaterials, scale = 1, variant = 0): THREE.Group {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.38, 2.2, 6), mats.trunkWood);
  trunk.position.y = 1.1;
  g.add(trunk);

  const leafMat = variant % 2 === 0 ? mats.foliageLight : mats.foliageDark;
  const crown1 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.75, 0), leafMat);
  crown1.position.y = 3.1;
  g.add(crown1);

  const crown2 = new THREE.Mesh(new THREE.IcosahedronGeometry(1.25, 0), mats.foliageLight);
  crown2.position.set(0.65, 3.85, 0.35);
  g.add(crown2);

  g.scale.setScalar(scale);
  return g;
}

// Helper: Red-roofed octagonal garden Sala (ศาลา 8 จุด)
function createGardenSala(mats: CampusMaterials): THREE.Group {
  const g = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.5, 0.4, 8), mats.pavement);
  floor.position.y = 0.2;
  g.add(floor);

  const bench = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.42, 8), mats.wallWoodDark);
  bench.position.y = 0.6;
  g.add(bench);

  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.8, 8), mats.wallWoodDark);
  table.position.y = 0.8;
  g.add(table);

  for (let i = 0; i < 4; i++) {
    const a = (Math.PI / 4) + (Math.PI / 2) * i;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.5, 6), mats.wallWoodDark);
    post.position.set(Math.cos(a) * 1.9, 1.65, Math.sin(a) * 1.9);
    g.add(post);
  }

  const roof1 = new THREE.Mesh(new THREE.ConeGeometry(2.8, 1.35, 8), mats.roofRedSala);
  roof1.position.y = 3.55;
  g.add(roof1);

  const roof2 = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.85, 8), mats.roofRedSala);
  roof2.position.y = 4.35;
  g.add(roof2);

  // Warm hanging lantern inside Sala ceiling
  const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), mats.cafeGlowMat);
  lantern.position.y = 2.65;
  lantern.userData.noShadow = true;
  g.add(lantern);

  return g;
}

// Helper: Cute low-poly 2-seat car (+X is front bumper, +Y up) with clear cabin windows for 2 visible riders
function createLowPolyCar(colorHex: number, mats: CampusMaterials): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.25, flatShading: true });

  // Lower body shell (hood, trunk & side doors, leaving cabin well clear at y=0.58..0.94 so 2 riders fit cleanly)
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.72, 1.75), bodyMat);
  hood.position.set(1.18, 0.58, 0);
  const trunk = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.72, 1.75), bodyMat);
  trunk.position.set(-1.35, 0.58, 0);
  const floorPan = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.26, 1.72), mats.wallMatteBlack);
  floorPan.position.set(-0.22, 0.35, 0);
  const doorL = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.48, 0.14), bodyMat);
  doorL.position.set(-0.18, 0.7, -0.8);
  const doorR = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.48, 0.14), bodyMat);
  doorR.position.set(-0.18, 0.7, 0.8);
  g.add(hood, trunk, floorPan, doorL, doorR);

  // Two side-by-side interior seats (+Z right-hand driver, -Z left-hand passenger) & steering wheel
  for (const sz of [-0.36, 0.36]) {
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.52), mats.roofDarkGrey);
    cushion.position.set(-0.22, 0.56, sz);
    const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.5), mats.roofDarkGrey);
    backrest.position.set(-0.46, 0.84, sz);
    g.add(cushion, backrest);
  }
  const dash = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.32, 1.46), mats.wallMatteBlack);
  dash.position.set(0.56, 0.82, 0);
  const steerWheel = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.03, 6, 12), mats.wallMatteBlack);
  steerWheel.rotation.y = Math.PI / 2;
  steerWheel.rotation.x = 0.35;
  steerWheel.position.set(0.38, 1.02, 0.36);
  g.add(dash, steerWheel);

  // Roof + 4 sleek corner pillars + clear windshield & side glass
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.11, 1.56), mats.wallWhite);
  roof.position.set(-0.18, 1.88, 0);
  g.add(roof);
  for (const [px, pz] of [
    [0.68, -0.72],
    [0.68, 0.72],
    [-1.04, -0.72],
    [-1.04, 0.72],
  ] as [number, number][]) {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.94, 0.12), mats.wallWhite);
    pillar.position.set(px, 1.4, pz);
    g.add(pillar);
  }

  const windshield = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.86, 1.36), mats.clearGalleryGlass);
  windshield.position.set(0.68, 1.4, 0);
  windshield.userData.noShadow = true;
  const rearGlass = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.82, 1.34), mats.clearGalleryGlass);
  rearGlass.position.set(-1.04, 1.4, 0);
  rearGlass.userData.noShadow = true;
  for (const gz of [-0.73, 0.73]) {
    const sideGlass = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.82, 0.06), mats.clearGalleryGlass);
    sideGlass.position.set(-0.18, 1.4, gz);
    sideGlass.userData.noShadow = true;
    g.add(sideGlass);
  }
  g.add(windshield, rearGlass);

  // Front headlights (+X) & rear taillights (-X)
  for (const lz of [-0.58, 0.58]) {
    const headL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.22, 0.32), mats.lampGlowMat);
    headL.position.set(1.71, 0.72, lz);
    headL.userData.noShadow = true;
    const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.3), mats.heartRed);
    tailL.position.set(-1.71, 0.74, lz);
    tailL.userData.noShadow = true;
    g.add(headL, tailL);
  }

  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.28, 8);
  wheelGeo.rotateX(Math.PI / 2);
  const wheelMat = mats.wallMatteBlack;
  for (const [wx, wz] of [[-1.0, 0.85], [1.0, 0.85], [-1.0, -0.85], [1.0, -0.85]]) {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.position.set(wx, 0.35, wz);
    g.add(w);
  }
  return g;
}

// Helper: Cute low-poly student figure
function createCuteStudent(shirtColor: number, mats: CampusMaterials): THREE.Group {
  const g = new THREE.Group();
  const legMat = mats.wallMatteBlack;
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.7, flatShading: true });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7cbb2, roughness: 0.75, flatShading: true });

  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.6, 0.28), legMat);
  legs.position.y = 0.3;
  g.add(legs);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.58, 0.32), shirtMat);
  torso.position.y = 0.88;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), skinMat);
  head.position.y = 1.42;
  g.add(head);

  const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(0.27, 0), mats.wallMatteBlack);
  hair.position.set(0, 1.5, -0.04);
  g.add(hair);

  return g;
}

// Helper: Low-poly CCTV camera
function createCctvCamera(mats: CampusMaterials): THREE.Group {
  const g = new THREE.Group();
  const mount = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.35), mats.steelSilver);
  mount.position.set(0, 0.1, -0.15);
  g.add(mount);

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.58), mats.wallWhite);
  body.rotation.x = 0.28;
  body.position.set(0, 0, 0.12);
  g.add(body);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.06, 0.64), mats.roofDarkGrey);
  visor.rotation.x = 0.28;
  visor.position.set(0, 0.13, 0.14);
  g.add(visor);

  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.14, 8), mats.wallMatteBlack);
  lens.rotation.x = Math.PI / 2 + 0.28;
  lens.position.set(0, -0.08, 0.42);
  g.add(lens);

  return g;
}

// Helper: Low-poly flat-screen TV monitor on stand/mount
function createTvMonitor(mats: CampusMaterials, withStand = true): THREE.Group {
  const g = new THREE.Group();
  if (withStand) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.6), mats.wallMatteBlack);
    base.position.y = 0.06;
    g.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.35, 6), mats.steelSilver);
    pole.position.y = 0.72;
    g.add(pole);
  }
  const screenY = withStand ? 1.45 : 0;
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.08, 0.12), mats.wallMatteBlack);
  bezel.position.y = screenY;
  g.add(bezel);

  const screenF = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.9, 0.14), mats.tvScreenMat);
  screenF.position.y = screenY;
  g.add(screenF);

  return g;
}

// Helper: Low-poly object / baggage scanner machine (เครื่องสแกนวัตถุ)
function createObjectScanner(mats: CampusMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.75, 1.05), mats.steelBlue);
  base.position.y = 0.375;
  g.add(base);

  const belt = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 0.85), mats.wallMatteBlack);
  belt.position.y = 0.78;
  g.add(belt);

  const tunnel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 0.95), mats.wallCream);
  tunnel.position.y = 1.25;
  g.add(tunnel);

  const archGlow = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.18, 0.98), mats.roofLightBlueAwning);
  archGlow.position.y = 1.55;
  g.add(archGlow);

  return g;
}

// Helper: Cute low-poly flowerbed cluster
function createFlowerBed(w: number, d: number, mats: CampusMaterials): THREE.Group {
  const g = new THREE.Group();
  const planter = new THREE.Mesh(new THREE.BoxGeometry(w, 0.38, d), mats.wallCream);
  planter.position.y = 0.19;
  g.add(planter);

  const soil = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.4, d - 0.3), mats.soilBrown);
  soil.position.y = 0.21;
  g.add(soil);

  const cols = Math.max(2, Math.floor(w / 1.1));
  const flowerMats = [mats.flowerRed, mats.flowerYellow, mats.flowerPink];
  for (let i = 0; i < cols; i++) {
    const fx = -w / 2 + 0.55 + (i * (w - 1.1)) / Math.max(1, cols - 1);
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mats.foliageLight);
    bush.position.set(fx, 0.52, 0);
    g.add(bush);
    const blossom = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.24, 0),
      flowerMats[i % flowerMats.length]
    );
    blossom.position.set(fx + ((i % 2) - 0.5) * 0.15, 0.82, 0.08);
    g.add(blossom);
  }
  return g;
}

// Helper: Cute low-poly runner / walker figure (+Z forward)
function createRunnerFigure(shirtColor: number, mats: CampusMaterials): THREE.Group {
  const g = new THREE.Group();
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65, flatShading: true });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7cbb2, roughness: 0.75, flatShading: true });

  // Striding legs
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.22), mats.wallMatteBlack);
  legL.position.set(-0.12, 0.29, 0.14);
  legL.rotation.x = -0.38;
  g.add(legL);

  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.22), mats.wallMatteBlack);
  legR.position.set(0.12, 0.29, -0.14);
  legR.rotation.x = 0.38;
  g.add(legR);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.56, 0.28), shirtMat);
  torso.position.set(0, 0.86, 0.04);
  torso.rotation.x = 0.12;
  g.add(torso);

  // Bent running arms
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.16), skinMat);
  armL.position.set(-0.3, 0.88, -0.05);
  armL.rotation.x = 0.5;
  g.add(armL);

  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.16), skinMat);
  armR.position.set(0.3, 0.88, 0.12);
  armR.rotation.x = -0.5;
  g.add(armR);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 0), skinMat);
  head.position.set(0, 1.38, 0.08);
  g.add(head);

  const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), mats.wallMatteBlack);
  hair.position.set(0, 1.46, 0.04);
  g.add(hair);

  return g;
}

// Helper: Cute low-poly cyclist + bicycle (+Z forward)
function createCyclistFigure(bikeColor: number, shirtColor: number, mats: CampusMaterials): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: bikeColor, roughness: 0.4, metalness: 0.3, flatShading: true });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.65, flatShading: true });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf7cbb2, roughness: 0.75, flatShading: true });

  // Front & rear wheels aligned along Z
  const wheelGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.1, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wz of [-0.62, 0.62]) {
    const wheel = new THREE.Mesh(wheelGeo, mats.wallMatteBlack);
    wheel.position.set(0, 0.36, wz);
    g.add(wheel);
  }

  // Bicycle frame & handlebars
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.24, 1.25), frameMat);
  frame.position.set(0, 0.56, 0);
  g.add(frame);

  const fork = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.65, 0.1), frameMat);
  fork.position.set(0, 0.68, 0.54);
  fork.rotation.x = -0.2;
  g.add(fork);

  const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.08), mats.steelSilver);
  handlebar.position.set(0, 1.0, 0.46);
  g.add(handlebar);

  // Rider seated & leaning forward
  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.45, 0.26), mats.wallMatteBlack);
  legs.position.set(0, 0.72, -0.15);
  g.add(legs);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.52, 0.28), shirtMat);
  torso.position.set(0, 1.12, -0.02);
  torso.rotation.x = 0.38;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), skinMat);
  head.position.set(0, 1.52, 0.14);
  g.add(head);

  const helmet = new THREE.Mesh(new THREE.IcosahedronGeometry(0.27, 0), frameMat);
  helmet.position.set(0, 1.59, 0.14);
  g.add(helmet);

  return g;
}

// Helper: Articulated low-poly athlete figure (+Z forward, bottom-center pivot y=0)
function createAthleteFigure(
  jerseyColor: number,
  shortsColor: number,
  mats: CampusMaterials,
  scale = 1.05
) {
  const g = new THREE.Group();
  const jerseyMat = mats.getColorMat(jerseyColor);
  const shortsMat = mats.getColorMat(shortsColor);
  const skinMat = mats.getColorMat(0xf7cbb2);

  // Articulated legs pivoted at hips (y=0.62)
  const legL = new THREE.Group();
  legL.position.set(-0.13, 0.62, 0);
  const legLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.2), skinMat);
  legLMesh.position.y = -0.32;
  const shoeL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.28), mats.wallWhite);
  shoeL.position.set(0, -0.55, 0.04);
  legL.add(legLMesh, shoeL);
  g.add(legL);

  const legR = new THREE.Group();
  legR.position.set(0.13, 0.62, 0);
  const legRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, 0.2), skinMat);
  legRMesh.position.y = -0.32;
  const shoeR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.28), mats.wallWhite);
  shoeR.position.set(0, -0.55, 0.04);
  legR.add(legRMesh, shoeR);
  g.add(legR);

  const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.28), shortsMat);
  shorts.position.set(0, 0.66, 0);
  g.add(shorts);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.52, 0.28), jerseyMat);
  torso.position.set(0, 1.0, 0);
  g.add(torso);

  // Articulated arms pivoted at shoulders (y=1.18)
  const armL = new THREE.Group();
  armL.position.set(-0.32, 1.18, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.16), skinMat);
  armLMesh.position.y = -0.2;
  armL.add(armLMesh);
  g.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.32, 1.18, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.16), skinMat);
  armRMesh.position.y = -0.2;
  armR.add(armRMesh);
  g.add(armR);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.25, 0), skinMat);
  head.position.set(0, 1.48, 0);
  g.add(head);

  const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), mats.wallMatteBlack);
  hair.position.set(0, 1.56, -0.04);
  g.add(hair);

  g.scale.setScalar(scale);
  return { group: g, armL, armR, legL, legR };
}

// Helper: Cute low-poly round cafe table + 4 round stools
function createRoundTableSet(mats: CampusMaterials): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.48, 0.08, 10), mats.wallMatteBlack);
  base.position.y = 0.04;
  g.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.72, 8), mats.steelSilver);
  post.position.y = 0.4;
  g.add(post);

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.1, 14), mats.wallWoodDark);
  top.position.y = 0.78;
  g.add(top);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const sx = Math.cos(a) * 1.12;
    const sz = Math.sin(a) * 1.12;
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.42, 6), mats.steelSilver);
    leg.position.set(sx, 0.21, sz);
    g.add(leg);
    const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 10), mats.wallCream);
    seat.position.set(sx, 0.44, sz);
    g.add(seat);
  }
  return g;
}

// Helper: Low-poly parked motorcycle without rider (+Z forward, bottom-center pivot y=0)
function createParkedMotorcycle(
  bikeColor: number,
  mats: CampusMaterials
): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = mats.getColorMat(bikeColor);

  const wheelGeo = new THREE.CylinderGeometry(0.3, 0.3, 0.14, 10);
  wheelGeo.rotateZ(Math.PI / 2);
  for (const wz of [-0.55, 0.55]) {
    const w = new THREE.Mesh(wheelGeo, mats.wallMatteBlack);
    w.position.set(0, 0.3, wz);
    g.add(w);
  }

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 1.15), bodyMat);
  chassis.position.set(0, 0.52, -0.04);
  g.add(chassis);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.72), mats.wallMatteBlack);
  seat.position.set(0, 0.74, -0.22);
  g.add(seat);

  const shield = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.58, 0.22), bodyMat);
  shield.position.set(0, 0.76, 0.44);
  shield.rotation.x = -0.22;
  g.add(shield);

  const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.1), mats.goldTrim);
  headlight.position.set(0, 0.94, 0.55);
  g.add(headlight);

  const handlebar = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.08, 0.08), mats.steelSilver);
  handlebar.position.set(0, 1.05, 0.36);
  g.add(handlebar);

  return g;
}

// Helper: Low-poly motorcycle + rider (+Z forward, bottom-center pivot y=0)
function createMotorcycleWithRider(
  bikeColor: number,
  helmetColor: number,
  mats: CampusMaterials
): THREE.Group {
  const g = createParkedMotorcycle(bikeColor, mats);
  const helmetMat = mats.getColorMat(helmetColor);
  const shirtMat = mats.getColorMat(0xf8fafc);

  const riderGroup = new THREE.Group();
  const legs = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.44, 0.28), mats.wallMatteBlack);
  legs.position.set(0, 0.72, -0.06);
  riderGroup.add(legs);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.52, 0.28), shirtMat);
  torso.position.set(0, 1.14, -0.1);
  torso.rotation.x = 0.22;
  riderGroup.add(torso);

  const helmet = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 0), helmetMat);
  helmet.position.set(0, 1.56, -0.02);
  riderGroup.add(helmet);

  g.add(riderGroup);
  g.userData.riderGroup = riderGroup;

  return g;
}

// Helper: Low-poly construction worker with hard hat & high-vis safety vest
function createConstructionWorker(
  helmetColor: number,
  vestColor: number,
  mats: CampusMaterials,
  toolType: 'hammer' | 'trowel' | 'none' = 'hammer'
) {
  const g = new THREE.Group();
  const skinMat = mats.getColorMat(0xf4c7a5);
  const pantsMat = mats.getColorMat(0x1e3a8a);
  const vestMat = mats.getColorMat(vestColor);
  const helmetMat = mats.getColorMat(helmetColor);

  for (const lx of [-0.12, 0.12]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.58, 0.2), pantsMat);
    leg.position.set(lx, 0.34, 0);
    g.add(leg);
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.28), mats.wallMatteBlack);
    boot.position.set(lx, 0.07, 0.03);
    g.add(boot);
  }

  const torso = new THREE.Group();
  torso.position.set(0, 0.64, 0);

  const vest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.54, 0.28), vestMat);
  vest.position.set(0, 0.28, 0);
  torso.add(vest);

  // Reflective hi-vis stripe across vest
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.1, 0.3), mats.goldTrim);
  stripe.position.set(0, 0.24, 0);
  torso.add(stripe);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.23, 0), skinMat);
  head.position.set(0, 0.74, 0);
  torso.add(head);

  // Hard hat dome + brim
  const hatDome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), helmetMat);
  hatDome.position.set(0, 0.84, 0);
  torso.add(hatDome);
  const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 8), helmetMat);
  hatBrim.position.set(0, 0.83, 0.03);
  torso.add(hatBrim);

  const armL = new THREE.Group();
  armL.position.set(-0.31, 0.48, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.15), skinMat);
  armLMesh.position.y = -0.18;
  armL.add(armLMesh);
  torso.add(armL);

  const armR = new THREE.Group();
  armR.position.set(0.31, 0.48, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.44, 0.15), skinMat);
  armRMesh.position.y = -0.18;
  armR.add(armRMesh);

  if (toolType === 'hammer') {
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 5), mats.wallWoodDark);
    handle.rotation.x = Math.PI / 2;
    handle.position.set(0, -0.36, 0.18);
    const mallet = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.1), mats.steelSilver);
    mallet.position.set(0, -0.36, 0.36);
    armR.add(handle, mallet);
  } else if (toolType === 'trowel') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.04, 0.24), mats.steelSilver);
    blade.position.set(0, -0.36, 0.16);
    armR.add(blade);
  }

  torso.add(armR);
  g.add(torso);
  g.scale.setScalar(1.06);

  return { group: g, armL, armR, torso };
}

// Helper: Low-poly Sports Day spectator (seated cheering OR standing dancing with pom-poms)
function createCheeringSpectator(
  shirtColor: number,
  pomColor: number | null,
  mats: CampusMaterials,
  mode: 'sit-cheer' | 'dance-cheer',
  scale = 0.94
) {
  const g = new THREE.Group();
  const skinMat = mats.getColorMat(0xf7cbb2);
  const shirtMat = mats.getColorMat(shirtColor);
  const shortsMat = mats.getColorMat(0x1e293b);
  const pomMat = pomColor !== null ? mats.getColorMat(pomColor) : null;

  const legL = new THREE.Group();
  const legR = new THREE.Group();

  if (mode === 'sit-cheer') {
    for (const [leg, lx] of [[legL, -0.12], [legR, 0.12]] as [THREE.Group, number][]) {
      leg.position.set(lx, 0.06, 0.04);
      const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.15, 0.34), shortsMat);
      thigh.position.set(0, 0, 0.15);
      const calf = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.32, 0.15), skinMat);
      calf.position.set(0, -0.17, 0.28);
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.11, 0.22), mats.wallWhite);
      shoe.position.set(0, -0.32, 0.32);
      shoe.userData.noShadow = true;
      leg.add(thigh, calf, shoe);
      g.add(leg);
    }
  } else {
    for (const [leg, lx] of [[legL, -0.12], [legR, 0.12]] as [THREE.Group, number][]) {
      leg.position.set(lx, 0.56, 0);
      const legMesh = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.50, 0.18), skinMat);
      legMesh.position.y = -0.27;
      const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.24), mats.wallWhite);
      shoe.position.set(0, -0.50, 0.04);
      shoe.userData.noShadow = true;
      leg.add(legMesh, shoe);
      g.add(leg);
    }
  }

  const torso = new THREE.Group();
  torso.position.set(0, mode === 'sit-cheer' ? 0.06 : 0.58, 0);

  const shorts = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.18, 0.26), shortsMat);
  shorts.position.set(0, 0.06, 0);
  torso.add(shorts);

  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.26), shirtMat);
  shirt.position.set(0, 0.34, 0);
  torso.add(shirt);

  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), skinMat);
  head.position.set(0, 0.74, 0);
  torso.add(head);

  const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(0.23, 0), mats.wallMatteBlack);
  hair.position.set(0, 0.81, -0.03);
  torso.add(hair);

  const armL = new THREE.Group();
  armL.position.set(-0.29, 0.50, 0);
  const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.40, 0.14), skinMat);
  armLMesh.position.y = -0.18;
  armL.add(armLMesh);

  const armR = new THREE.Group();
  armR.position.set(0.29, 0.50, 0);
  const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.40, 0.14), skinMat);
  armRMesh.position.y = -0.18;
  armR.add(armRMesh);

  if (pomMat) {
    const pomL = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), pomMat);
    pomL.position.set(0, -0.40, 0);
    pomL.userData.noShadow = true;
    armL.add(pomL);

    const pomR = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), pomMat);
    pomR.position.set(0, -0.40, 0);
    pomR.userData.noShadow = true;
    armR.add(pomR);
  }

  torso.add(armL, armR);
  g.add(torso);
  g.scale.setScalar(scale);

  return { group: g, torso, armL, armR, legL, legR };
}

export function buildNangrongCampus(
  scene: THREE.Scene,
  mats: CampusMaterials
): AnimatedSceneHandles {
  const handles: AnimatedSceneHandles = {
    flags: [],
    craneArm: null,
    clouds: [],
    cars: [],
    students: [],
    waterfallDrops: [],
    waterfallSplashes: [],
    trackMovers: [],
    sportPlayers: [],
    sportBalls: [],
    fans: [],
    parkingCars: [],
    motorcycleMovers: [],
    marchingPlayers: [],
    workers: [],
    cheerSpecs: [],
    thaiMusicians: [],
    indoorActors: [],
    peopleGroups: [],
    nightLights: [],
    nightGlowMeshes: [],
    lampUnits: [],
    clickableGroups: [],
    walkable: { floors: [], ramps: [], walls: [], seats: [] },
    driveableCars: [],
    cropPlots: [],
    edibleFoods: [],
    interactiveFootball: null,
    interactiveBasketballs: [],
    interactiveVolleyballs: [],
  };
  const W = handles.walkable;

  const addHalo = (
    parent: THREE.Object3D,
    x: number,
    y: number,
    z: number,
    radius: number,
    mat: THREE.Material,
    registerInGlowList = true,
    category: 'dome' | 'garage' | 'other' = 'other'
  ) => {
    const halo = new THREE.Mesh(new THREE.SphereGeometry(radius, 8, 6), mat);
    halo.position.set(x, y, z);
    halo.visible = false;
    halo.castShadow = false;
    halo.receiveShadow = false;
    halo.userData.noShadow = true;
    halo.userData.category = category;
    parent.add(halo);
    if (registerInGlowList) {
      handles.nightGlowMeshes.push(halo);
    }
    return halo;
  };

  const addCampusPointLight = (
    x: number,
    y: number,
    z: number,
    color: number,
    nightIntensity: number,
    distance: number,
    decay = 1.25,
    eveningIntensity = nightIntensity * 0.25,
    category: 'road' | 'dome' | 'garage' | 'building' | 'stadium' | 'construction' | 'other' = 'other'
  ) => {
    const light = new THREE.PointLight(color, 0, distance, decay);
    light.position.set(x, y, z);
    light.castShadow = false;
    light.visible = false;
    scene.add(light);
    handles.nightLights.push({ light, baseColor: color, nightIntensity, eveningIntensity, category });
    return light;
  };

  const createStreetLamp = (variant: 'street' | 'park' = 'street') => {
    const lamp = new THREE.Group();
    const h = variant === 'park' ? 4.4 : 4.6;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.35, 6), mats.wallMatteBlack);
    base.position.y = 0.175;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, h, 6), mats.wallMatteBlack);
    pole.position.y = h / 2;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.28, 8), mats.wallMatteBlack);
    cap.position.y = h + 0.18;
    const litMat = variant === 'street' ? mats.streetLampMat : mats.parkLampMat;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.27, 8, 6), litMat);
    bulb.position.y = h - 0.04;
    bulb.userData.noShadow = true;
    lamp.add(base, pole, cap, bulb);
    const halo = addHalo(lamp, 0, h - 0.04, 0, 0.85, mats.haloWarmMat, false);
    handles.lampUnits.push({ bulb, halo, litMat });
    return lamp;
  };

  // =========================================================
  // 1. TERRAIN, OUTER COUNTRYSIDE, POND & ROAD NETWORK
  // =========================================================
  const terrainGroup = new THREE.Group();

  // Wide surrounding countryside so there's zero void edge
  const outerGround = new THREE.Mesh(new THREE.PlaneGeometry(520, 520), mats.grassOuter);
  outerGround.rotation.x = -Math.PI / 2;
  outerGround.position.y = -0.08;
  outerGround.receiveShadow = true;
  terrainGroup.add(outerGround);

  // Main campus base (left edge hugs West wall at x=-71)
  const campusBase = new THREE.Mesh(new THREE.BoxGeometry(179, 0.14, 183), mats.grassCampus);
  campusBase.position.set(17.5, 0.01, -11.5);
  campusBase.receiveShadow = true;
  terrainGroup.add(campusBase);

  // Concrete campus courtyard paving (Central & Building zones)
  const centralConcrete = new THREE.Mesh(new THREE.BoxGeometry(156, 0.08, 127), mats.pavement);
  centralConcrete.position.set(14, 0.08, -34.5);
  centralConcrete.receiveShadow = true;
  terrainGroup.add(centralConcrete);

  // Scenic rear pond (บ่อน้ำหลังโรงเรียน from photo 8 — shifted south behind rear perimeter road)
  const pond = new THREE.Mesh(new THREE.BoxGeometry(170, 0.08, 40), mats.water);
  pond.position.set(22, -0.01, -135);
  pond.receiveShadow = true;
  terrainGroup.add(pond);

  // Roads
  const addRoad = (x: number, z: number, w: number, d: number, withCurb = false) => {
    const road = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), mats.road);
    road.position.set(x, 0.11, z);
    road.receiveShadow = true;
    terrainGroup.add(road);
    if (withCurb) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.14, 0.35), mats.curbRedWhite);
      curb.position.set(x, 0.12, z - d / 2 - 0.15);
      terrainGroup.add(curb);
    }
  };

  // Main Northern Road (ถนนใหญ่หน้าโรงเรียน — ขยายออกนอกโรงเรียนได้สะดวก)
  addRoad(8, 82, 460, 10, true);
  // Dashed center line on main northern road
  for (let x = -210; x <= 220; x += 9) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.02, 0.35), mats.goldTrim);
    dash.position.set(x, 0.17, 82);
    terrainGroup.add(dash);
  }

  // Outer West Road along the left side of the school brick wall (ถนนด้านซ้ายของกำแพง — เชื่อมออกนอกพื้นที่)
  addRoad(-78.5, -13.0, 9.0, 440.0);
  for (let z = -220; z <= 200; z += 9) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.02, 4.5), mats.goldTrim);
    dash.position.set(-78.5, 0.17, z);
    terrainGroup.add(dash);
  }

  // Outer Rear Road along the back of the school (ถนนด้านหลังของโรงเรียน — ขยายกว้างออกด้านข้างได้)
  addRoad(14.5, -108.5, 440.0, 9.0);
  for (let x = -195; x <= 220; x += 9) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.02, 0.32), mats.goldTrim);
    dash.position.set(x, 0.17, -108.5);
    terrainGroup.add(dash);
  }

  // Left entrance road running North->South past Blue Walkway, Heart Check-in, Garage & Teacher Housing
  addRoad(-60, 0.5, 7.5, 157);
  // Central promenade road in front of Dome 2, Building 1, Auditorium (extends cleanly to x=56.4 to join Right Auditorium Road)
  addRoad(-3.8, 22, 120.4, 7.5);
  // Alley between Building 1-4 and Library/Canteen/Building 6 (also serves as Left Road of Auditorium)
  addRoad(14, -37, 5.5, 118);
  // Right Road of Auditorium & Table Tennis Arena (separating from Dome 1 at x>=56.8)
  addRoad(54.2, 8.2, 4.4, 28.0);
  // Rear Road behind Auditorium & Table Tennis Arena (connecting Left x=14 road to Right x=54.2 road)
  addRoad(34.1, -3.8, 44.6, 4.0);
  // Alley between Building 2-4 and Building 5/Guidance/Infirmary (starts behind Building 1 at z=-4.0; left of Building 1 becomes a small walkway)
  addRoad(-22, -50.0, 5.5, 92.0);
  // Small pedestrian walkway replacing the road along the left side of Building 1 (ทางเดินเล็กฝั่งซ้ายของอาคาร 1)
  {
    const walkway = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.09, 22.8), mats.plazaTile);
    walkway.position.set(-25.1, 0.12, 7.1);
    walkway.receiveShadow = true;
    terrainGroup.add(walkway);
    for (const bx of [-26.22, -23.98]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 22.8), mats.wallPeachBrick);
      curb.position.set(bx, 0.13, 7.1);
      terrainGroup.add(curb);
    }
  }

  // Dashed center lane markings on all internal campus roads (ใส่เส้นปะให้กับถนนทุกเส้นในโรงเรียน)
  const addRoadDashes = (
    axis: 'x' | 'z',
    fixedCoord: number,
    start: number,
    end: number,
    skipZones: [number, number][] = []
  ) => {
    for (let pos = start; pos <= end; pos += 4.6) {
      if (skipZones.some(([sMin, sMax]) => pos >= sMin && pos <= sMax)) continue;
      const dash = new THREE.Mesh(
        new THREE.BoxGeometry(axis === 'x' ? 2.3 : 0.24, 0.02, axis === 'x' ? 0.24 : 2.3),
        mats.wallWhite
      );
      dash.position.set(axis === 'x' ? pos : fixedCoord, 0.17, axis === 'x' ? fixedCoord : pos);
      terrainGroup.add(dash);
    }
  };
  addRoadDashes('z', -60, -72.0, 70.0, [[18.0, 26.0]]);
  addRoadDashes('x', 22, -53.5, 54.5, [[10.5, 17.5]]);
  addRoadDashes('z', 14, -93.5, 16.5);
  addRoadDashes('z', 54.2, -1.5, 18.0);
  addRoadDashes('x', -3.8, 17.5, 51.0);
  addRoadDashes('z', -22, -93.5, -6.5);

  // Blacktop Asphalt Roads (ถนนดำตามจุดต่างๆ ให้มองเห็นได้ชัดเจน)
  const addBlackCampusRoad = (x: number, z: number, w: number, d: number) => {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.1, d), mats.road);
    slab.position.set(x, 0.115, z);
    slab.receiveShadow = true;
    terrainGroup.add(slab);

    // Crisp light edge curbs so dark road stands out clearly
    for (const cz of [-d / 2 + 0.12, d / 2 - 0.12]) {
      const border = new THREE.Mesh(new THREE.BoxGeometry(w, 0.12, 0.24), mats.wallWhite);
      border.position.set(x, 0.125, z + cz);
      terrainGroup.add(border);
    }

    // Center dashed white lane markings
    for (let lx = -w / 2 + 2.2; lx <= w / 2 - 2.2; lx += 4.2) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.02, 0.2), mats.wallWhite);
      dash.position.set(x + lx, 0.17, z);
      terrainGroup.add(dash);
    }
  };

  // หน้าอาคาร 6 เป็นถนนดำ
  addBlackCampusRoad(35.5, -35.5, 37.5, 4.8);
  // หน้าอาคาร 7 เป็นถนนดำ
  addBlackCampusRoad(35.5, -67.8, 37.5, 4.6);
  // หลังอาคาร 1 เป็นถนนดำ (ขยับชิดอาคาร 1 เพื่อเปิดพื้นที่สวนน้ำหน้าอาคาร 2 ฝั่งซ้าย)
  addBlackCampusRoad(-4.0, -5.3, 36.0, 2.5);
  // หลังอาคาร 2 เป็นถนนดำ
  addBlackCampusRoad(-4.0, -20.2, 30.5, 3.4);
  // หน้าอาคาร 3 เป็นถนนดำ (ขยับถอยตามอาคาร 3 แนวเดียวกับห้องแนะแนว)
  addBlackCampusRoad(-4.0, -46.5, 30.5, 3.6);
  // หน้าอาคาร 4 (แนวเดียวกับบ้านพักครูจีน เชื่อมต่อกันต่อเนื่อง) เป็นถนนดำ
  addBlackCampusRoad(-9.0, -76.2, 40.5, 4.6);
  // หน้าห้องสภา ธนาคารโรงเรียน ศูนย์บริสโตน เป็นถนนดำ
  addBlackCampusRoad(-40.5, -32.5, 31.5, 4.6);
  // หน้าห้องพยาบาล ห้องแนะแนว เป็นถนนดำ
  addBlackCampusRoad(-40.5, -47.5, 31.5, 4.6);
  // ถนนซอยหน้าร้านค้า บ้านพักครูจีน และบ้านพักครู
  addBlackCampusRoad(-43.5, -76.2, 38.0, 3.6);

  // Crosswalk at Main Gate
  for (let i = -2; i <= 2; i++) {
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.03, 3.6), mats.wallWhite);
    stripe.position.set(-60 + i * 1.3, 0.17, 74);
    terrainGroup.add(stripe);
  }

  // Light-brick school perimeter wall (กำแพงโรงเรียนสีอิฐอ่อน) around campus
  const addBrickWall = (x: number, z: number, w: number, d: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, 1.85, d), mats.wallPeachBrick);
    wall.position.set(x, 0.92, z);
    enableShadows(wall);
    terrainGroup.add(wall);

    // Coping cap along top
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.15, 0.22, d + 0.18), mats.wallCream);
    cap.position.set(x, 1.92, z);
    terrainGroup.add(cap);

    // Decorative wall pillars every ~10 units
    const isHorizontal = w > d;
    const span = isHorizontal ? w : d;
    const count = Math.max(2, Math.floor(span / 10));
    for (let i = 0; i <= count; i++) {
      const t = -span / 2 + (span / count) * i;
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.25, 0.65), mats.wallPeachBrick);
      pillar.position.set(isHorizontal ? x + t : x, 1.12, isHorizontal ? z : z + t);
      enableShadows(pillar);
      terrainGroup.add(pillar);
    }
  };

  // North front light-brick wall:
  // - Far-left wall hugs the left-side trees at x=-71 up to Main Gate left pillar (-66.5)
  // - No wall in front of the School Sign (-52.0 to -36.0); wall starts AFTER the School Sign (-35.0 to Gate 2)
  addBrickWall(-68.75, 75.5, 4.5, 0.55);
  addBrickWall(9.4, 75.5, 88.8, 0.55);
  addBrickWall(92.1, 75.5, 23.8, 0.55);
  // West (Left hugging trees at x=-71), East (Right at x=104), and South (Rear) light-brick perimeter walls
  addBrickWall(-71, -13.5, 0.55, 178);
  addBrickWall(104, -13.5, 0.55, 178);
  addBrickWall(16.5, -102.5, 175, 0.55);

  scene.add(terrainGroup);

  // =========================================================
  // 2. ด้านหน้า (ทิศเหนือ): Sign, Gate, Scan Point, Buddha Sala, Blue Walkway
  // =========================================================

  // 2.1 ป้ายชื่อโรงเรียนนางรอง (ไม่มีกำแพงด้านหน้า + ใส่โลโก้โรงเรียนนางรองด้านบนป้าย)
  {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(14, 0.8, 3.2), mats.pavement);
    base.position.y = 0.4;
    g.add(base);

    const backing = new THREE.Mesh(new THREE.BoxGeometry(11.6, 3.8, 0.7), mats.wallCream);
    backing.position.y = 2.7;
    g.add(backing);

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.9, 0.82), mats.schoolSignMat);
    signBoard.position.y = 2.75;
    g.add(signBoard);

    const arch = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 0.82, 12, 1, false, 0, Math.PI), mats.goldTrim);
    arch.rotation.z = Math.PI / 2;
    arch.rotation.y = Math.PI / 2;
    arch.position.y = 4.2;
    g.add(arch);

    // Nangrong School crest logo mounted prominently at the top of the sign
    const logoPedestal = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.65, 0.45), mats.goldTrim);
    logoPedestal.position.set(0, 4.75, 0.12);
    g.add(logoPedestal);

    const logoBadge = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 3.5), mats.schoolLogoBadgeMat);
    logoBadge.position.set(0, 6.15, 0.46);
    g.add(logoBadge);

    // Royal golden portrait monument beside sign
    const portraitBase = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.2, 1.8), mats.goldTrim);
    portraitBase.position.set(-7.6, 0.6, 0.5);
    g.add(portraitBase);
    const portraitFrame = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.6, 0.45), mats.goldTrim);
    portraitFrame.position.set(-7.6, 3.0, 0.5);
    g.add(portraitFrame);
    const portraitInner = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.8, 0.5), mats.wallLightBlue);
    portraitInner.position.set(-7.6, 3.0, 0.5);
    g.add(portraitInner);

    // Mini flags row behind sign
    for (let i = -2; i <= 2; i++) {
      const miniPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.2, 6), mats.steelSilver);
      miniPole.position.set(i * 2.1, 2.6, -1.0);
      g.add(miniPole);
      const flagColors = [0xef4444, 0x3b82f6, 0xfacc15, 0x10b981, 0xa51931];
      const f = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 0.55, 0.08),
        new THREE.MeshStandardMaterial({ color: flagColors[i + 2], flatShading: true })
      );
      f.position.set(i * 2.1 + 0.45, 4.8, -1.0);
      g.add(f);
    }

    // Spotlight fixtures & uplights illuminating the School Sign, crest logo, and Royal portrait
    for (const sx of [-3.4, 0, 3.4]) {
      const uplight = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.16, 0.24), mats.lampGlowMat);
      uplight.position.set(sx, 0.88, 1.15);
      uplight.userData.noShadow = true;
      g.add(uplight);
      addHalo(g, sx, 0.96, 1.15, 0.65, mats.haloWarmMat);
    }
    for (const tx of [-2.8, 2.8]) {
      const topSpot = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.14, 0.22), mats.lampGlowMat);
      topSpot.position.set(tx, 4.68, 0.45);
      topSpot.userData.noShadow = true;
      g.add(topSpot);
      addHalo(g, tx, 4.65, 0.55, 0.55, mats.haloWarmMat);
    }
    const portraitLight = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.14, 0.22), mats.lampGlowMat);
    portraitLight.position.set(-7.6, 1.28, 1.12);
    portraitLight.userData.noShadow = true;
    g.add(portraitLight);
    addHalo(g, -7.6, 1.32, 1.15, 0.6, mats.haloWarmMat);

    g.position.set(-43, 0, 72);
    enableShadows(g);
    tagClickable(g, 'school-sign', handles);
    scene.add(g);
  }

  // 2.2 ประตูทางเข้าหลัก & ป้อมยาม
  {
    const g = new THREE.Group();
    // Gate pillars & open wrought-iron gates
    for (const px of [-4.5, 4.5]) {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.8, 0.95), mats.wallCream);
      pillar.position.set(px, 1.9, 2.5);
      g.add(pillar);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 6), mats.goldTrim);
      cap.position.set(px, 4.0, 2.5);
      g.add(cap);
    }
    const gateLeafL = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.2, 0.2), mats.goldTrim);
    gateLeafL.position.set(-4.3, 1.2, 0.8);
    gateLeafL.rotation.y = Math.PI / 2;
    g.add(gateLeafL);

    // Guardhouse (ป้อมยาม)
    const guardBody = new THREE.Mesh(new THREE.BoxGeometry(4.2, 3.0, 4.2), mats.wallWhite);
    guardBody.position.set(7.2, 1.5, 0.5);
    g.add(guardBody);
    const guardWin = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.3, 4.35), mats.windowGlass);
    guardWin.position.set(7.2, 1.9, 0.5);
    g.add(guardWin);
    const guardRoof = new THREE.Mesh(new THREE.ConeGeometry(3.8, 1.9, 4), mats.roofLightBlueAwning);
    guardRoof.rotation.y = Math.PI / 4;
    guardRoof.position.set(7.2, 3.95, 0.5);
    g.add(guardRoof);

    g.position.set(-62, 0, 71);
    enableShadows(g);
    tagClickable(g, 'main-gate', handles);
    scene.add(g);
  }

  // 2.3 จุดสแกนใบหน้า & สแกนวัตถุ
  {
    const g = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.22, 9.5), mats.plazaTile);
    pad.position.y = 0.11;
    g.add(pad);

    for (const [cx, cz] of [[-2.6, -3.8], [2.6, -3.8], [-2.6, 3.8], [2.6, 3.8]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.4, 8), mats.wallWhite);
      col.position.set(cx, 1.7, cz);
      g.add(col);
    }
    const roof = createGableRoof(7.4, 2.1, 10.5, mats.roofDarkGrey);
    roof.position.y = 3.4;
    g.add(roof);

    // Cute glowing face scanner kiosks
    for (const kx of [-1.45, 1.45]) {
      const kiosk = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.9, 0.5), mats.steelBlue);
      kiosk.position.set(kx, 1.05, 1.3);
      g.add(kiosk);
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.56), mats.roofLightBlueAwning);
      screen.position.set(kx, 1.55, 1.3);
      g.add(screen);
    }

    // Object scanner machine (จุดสแกนวัตถุ)
    const objScanner = createObjectScanner(mats);
    objScanner.position.set(0, 0.22, -1.6);
    g.add(objScanner);

    // 2 CCTV cameras under roof eaves (กล้องวงจรปิด 2 ตัว)
    for (const [cx, rotY] of [[-2.35, -0.25], [2.35, 0.25]] as [number, number][]) {
      const cam = createCctvCamera(mats);
      cam.position.set(cx, 3.15, 3.6);
      cam.rotation.y = rotY;
      g.add(cam);
    }

    // 1 TV monitor overhead facing entrance (ทีวี 1 ตัว)
    const tv = createTvMonitor(mats, false);
    tv.position.set(0, 2.78, 0.45);
    const tvPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.75, 6), mats.steelSilver);
    tvPole.position.set(0, 3.25, 0.45);
    g.add(tvPole);
    g.add(tv);

    // Overhead shelter lights
    for (const sz of [-2.0, 2.0]) {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.1, 0.25), mats.buildingLightMat);
      tube.position.set(0, 3.35, sz);
      tube.userData.noShadow = true;
      g.add(tube);
      addHalo(g, 0, 3.3, sz, 0.65, mats.haloCoolMat);
    }

    g.position.set(-55, 0, 62);
    enableShadows(g);
    tagClickable(g, 'scan-point', handles);
    scene.add(g);
  }

  // 2.4 ศาลาพระพุทธรูปปางนั่งสมาธิ
  {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.9, 6.4), mats.wallWhite);
    plinth.position.y = 0.45;
    g.add(plinth);
    const step = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.4, 7.2), mats.pavement);
    step.position.y = 0.2;
    g.add(step);

    for (const [cx, cz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 3.4, 8), mats.wallWhite);
      col.position.set(cx, 2.5, cz);
      g.add(col);
    }

    // Seated Golden Buddha
    const altar = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 0.7, 8), mats.goldTrim);
    altar.position.y = 1.25;
    g.add(altar);
    const lap = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.45, 8), mats.goldTrim);
    lap.position.y = 1.8;
    g.add(lap);
    const torso = new THREE.Mesh(new THREE.ConeGeometry(0.72, 1.35, 8), mats.goldTrim);
    torso.position.y = 2.55;
    g.add(torso);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 8, 6), mats.goldTrim);
    head.position.y = 3.35;
    g.add(head);
    const ushnisha = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 6), mats.goldTrim);
    ushnisha.position.y = 3.82;
    g.add(ushnisha);

    // Tiered red/gold Thai roof
    const r1 = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.8, 4), mats.roofRedSala);
    r1.rotation.y = Math.PI / 4;
    r1.position.y = 5.0;
    g.add(r1);
    const r2 = new THREE.Mesh(new THREE.ConeGeometry(2.6, 1.5, 4), mats.roofRedSala);
    r2.rotation.y = Math.PI / 4;
    r2.position.y = 6.1;
    g.add(r2);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.3, 1.3, 6), mats.goldTrim);
    spire.position.y = 7.3;
    g.add(spire);

    // Warm shrine ceiling lantern illuminating the Buddha statue
    const salaLamp = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), mats.cafeGlowMat);
    salaLamp.position.set(0, 4.15, 1.2);
    salaLamp.userData.noShadow = true;
    g.add(salaLamp);
    addHalo(g, 0, 4.15, 1.2, 0.7, mats.haloWarmMat);

    g.position.set(-54, 0, 52);
    enableShadows(g);
    tagClickable(g, 'buddha-sala', handles);
    scene.add(g);
  }

  // 2.5 ทางเดินซุ้มบังแดดสีน้ำเงินอ่อน (long walkway canopy to Dome 2 + ไฟทางเดินใต้ซุ้ม)
  {
    const g = new THREE.Group();
    const len = 24;
    const walkwayFloor = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, len), mats.plazaTile);
    walkwayFloor.position.y = 0.07;
    g.add(walkwayFloor);

    const canopy = createBarrelRoof(3.6, 1.25, len, mats.roofLightBlueAwning);
    canopy.position.y = 2.75;
    g.add(canopy);

    for (let z = -len / 2 + 1.5; z <= len / 2 - 1.5; z += 4.2) {
      for (const px of [-1.5, 1.5]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.75, 6), mats.steelSilver);
        post.position.set(px, 1.38, z);
        g.add(post);
      }
    }

    // Bright LED light tubes running down the underside of the blue walkway canopy
    for (let z = -9.5; z <= 9.5; z += 3.8) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 2.2), mats.buildingLightMat);
      strip.position.set(0, 3.55, z);
      strip.userData.noShadow = true;
      g.add(strip);
      addHalo(g, 0, 3.45, z, 0.72, mats.haloCoolMat);
    }

    g.position.set(-55, 0, 38);
    enableShadows(g);
    tagClickable(g, 'blue-walkway', handles);
    scene.add(g);
  }

  // =========================================================
  // 3. โซนกลาง: Football Field, Flagpole Plaza, Buildings 1-4, Cafe Gun-Eng + 8 Salas, Temp Building
  // =========================================================

  // 3.1 สนามฟุตบอล
  {
    const g = new THREE.Group();
    const pitch = new THREE.Mesh(new THREE.BoxGeometry(66, 0.14, 38), mats.footballPitchMat);
    pitch.position.y = 0.07;
    pitch.receiveShadow = true;
    g.add(pitch);

    // 2 main goalposts (removed 2 side practice goals)
    const addGoal = (gx: number, gz: number, rotY = 0) => {
      const goal = new THREE.Group();
      const postL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 6), mats.wallWhite);
      postL.position.set(0, 1.1, -2.6);
      const postR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.2, 6), mats.wallWhite);
      postR.position.set(0, 1.1, 2.6);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 5.4, 6), mats.wallWhite);
      bar.rotation.x = Math.PI / 2;
      bar.position.set(0, 2.2, 0);
      const net = new THREE.Mesh(
        new THREE.BoxGeometry(1.3, 2.1, 5.1),
        new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 })
      );
      net.position.set(-0.65, 1.05, 0);
      goal.add(postL, postR, bar, net);
      goal.position.set(gx, 0.14, gz);
      goal.rotation.y = rotY;
      g.add(goal);
    };
    addGoal(-28, 0, 0);
    addGoal(28, 0, Math.PI);

    // Active Football Match (แข่งขันฟุตบอล 6 vs 6 + กรรมการ + ลูกฟุตบอล)
    const football = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), mats.soccerBallMat);
    football.position.set(0, 0.56, 0);
    football.castShadow = true;
    g.add(football);

    const fbEntry: AnimatedSportBall = {
      mesh: football,
      mode: 'rally',
      sport: 'football',
      waypoints: [
        [-22, 0.56, 2],
        [-14, 0.56, -8],
        [-3, 0.56, -4],
        [9, 0.56, 7],
        [20, 0.56, 3],
        [25.5, 1.25, -1.2],
        [23, 0.56, -5],
        [12, 0.56, -10],
        [2, 0.56, 3],
        [-11, 0.56, 9],
        [-20, 0.56, 4],
        [-25.5, 1.2, 1.0],
      ],
      arcHeight: 0.9,
      speed: 1.55,
      progress: 0,
    };
    handles.sportBalls.push(fbEntry);
    handles.interactiveFootball = {
      ball: fbEntry,
      courtCenterX: -6,
      courtCenterZ: 48,
      halfW: 32,
      halfD: 18,
      goalHalfSpanZ: 2.6,
      floorY: 0.14,
      homeLocalPos: new THREE.Vector3(0, 0.56, 0),
    };

    const addFootballPlayer = (
      x: number,
      z: number,
      jersey: number,
      shorts: number,
      ampX: number,
      ampZ: number,
      speed: number,
      phase: number,
      pose: 'run' | 'gk' = 'run',
      chaseBall = true
    ) => {
      const fig = createAthleteFigure(jersey, shorts, mats, 1.15);
      fig.group.position.set(x, 0.14, z);
      enableShadows(fig.group);
      g.add(fig.group);
      handles.sportPlayers.push({
        mesh: fig.group,
        homePos: new THREE.Vector3(x, 0.14, z),
        moveAmpX: ampX,
        moveAmpZ: ampZ,
        speed,
        phase,
        jumpAmp: 0,
        jumpSpeed: 0,
        pose,
        faceTarget: football,
        armL: fig.armL,
        armR: fig.armR,
        legL: fig.legL,
        legR: fig.legR,
        sport: chaseBall ? 'football' : undefined,
        activePos: new THREE.Vector3(x, 0.14, z),
        bounds: { minX: -26.5, maxX: 26.5, minZ: -15.5, maxZ: 15.5 },
      });
    };

    // Team Red (left side attacking +X)
    addFootballPlayer(-26.2, 0, 0xfacc15, 0x1e293b, 0.3, 2.3, 2.1, 0.0, 'gk');
    addFootballPlayer(-17.5, -7, 0xdc2626, 0xffffff, 2.2, 2.0, 1.3, 0.6);
    addFootballPlayer(-16.5, 7, 0xdc2626, 0xffffff, 2.2, 2.0, 1.2, 1.9);
    addFootballPlayer(-5.5, -6, 0xdc2626, 0xffffff, 4.8, 3.2, 1.6, 1.1);
    addFootballPlayer(-3.5, 7, 0xdc2626, 0xffffff, 4.8, 3.2, 1.5, 2.5);
    addFootballPlayer(13.5, 1, 0xdc2626, 0xffffff, 5.5, 3.8, 1.8, 0.3);

    // Team Blue (right side attacking -X)
    addFootballPlayer(26.2, 0, 0x10b981, 0x1e293b, 0.3, 2.3, 2.0, 1.5, 'gk');
    addFootballPlayer(17.5, -6, 0x2563eb, 0x1e293b, 2.2, 2.0, 1.3, 2.2);
    addFootballPlayer(16.5, 7, 0x2563eb, 0x1e293b, 2.2, 2.0, 1.2, 0.8);
    addFootballPlayer(5.5, 6, 0x2563eb, 0x1e293b, 4.8, 3.2, 1.55, 2.9);
    addFootballPlayer(4.0, -8, 0x2563eb, 0x1e293b, 4.8, 3.2, 1.45, 1.4);
    addFootballPlayer(-13.5, -1, 0x2563eb, 0x1e293b, 5.5, 3.8, 1.75, 2.1);

    // Match Referee
    addFootballPlayer(0, 11.5, 0x18181b, 0x18181b, 6.5, 1.8, 1.25, 0.4, 'run', false);

    // 4 Corner Stadium Floodlight Towers around the Football Pitch (เสาไฟสปอร์ตไลท์สนามบอล 4 มุม)
    for (const [tx, tz] of [[-34.5, -20.5], [34.5, -20.5], [-34.5, 20.5], [34.5, 20.5]] as [number, number][]) {
      const tower = new THREE.Group();
      const footing = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.55, 0.6, 8), mats.wallConcrete);
      footing.position.y = 0.3;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 13.8, 8), mats.steelSilver);
      mast.position.y = 7.2;
      tower.add(footing, mast);

      const head = new THREE.Group();
      head.position.set(0, 14.0, 0);
      head.rotation.y = Math.atan2(-tx, -tz);
      const crossbar = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.22, 0.22), mats.wallMatteBlack);
      const bankBack = new THREE.Mesh(new THREE.BoxGeometry(2.9, 1.15, 0.28), mats.wallMatteBlack);
      bankBack.position.set(0, 0.35, 0.14);
      bankBack.rotation.x = 0.42;
      const bankGlow = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 0.12), mats.stadiumFloodMat);
      bankGlow.position.set(0, 0.28, 0.32);
      bankGlow.rotation.x = 0.42;
      bankGlow.userData.noShadow = true;
      head.add(crossbar, bankBack, bankGlow);
      addHalo(head, 0, 0.25, 0.45, 1.45, mats.haloCoolMat);
      tower.add(head);

      tower.position.set(tx, 0, tz);
      enableShadows(tower);
      g.add(tower);
    }

    // Goalpost net colliders + floodlight tower bases
    registerBoxWall(W, -28.65, 0, 1.3, 5.1, 0, 2.4, -6, 48);
    registerBoxWall(W, 28.65, 0, 1.3, 5.1, 0, 2.4, -6, 48);
    for (const [tx, tz] of [[-34.5, -20.5], [34.5, -20.5], [-34.5, 20.5], [34.5, 20.5]] as [number, number][]) {
      registerBoxWall(W, tx, tz, 1.1, 1.1, 0, 4.0, -6, 48);
    }

    g.position.set(-6, 0, 48);
    tagClickable(g, 'football-field', handles);
    scene.add(g);
  }

  // 3.1.5 สแตนเชียร์กีฬาสีข้างสนามฟุตบอลฝั่งกำแพง (ที่นั่ง 5 ชั้น มีทั้งหมด 6 อัน พร้อมคนนั่งเชียร์และเต้นเชียร์)
  {
    const standsGroup = new THREE.Group();
    const standConfigs: { x: number; teamCol: number; accentCol: number; pomCol: number }[] = [
      { x: -30.5, teamCol: 0xdc2626, accentCol: 0xfecaca, pomCol: 0xfef08a }, // สีแดง
      { x: -20.7, teamCol: 0xeab308, accentCol: 0xfef9c3, pomCol: 0xffffff }, // สีเหลือง
      { x: -10.9, teamCol: 0x2563eb, accentCol: 0xbfdbfe, pomCol: 0xfef08a }, // สีน้ำเงิน
      { x: -1.1, teamCol: 0x16a34a, accentCol: 0xbbf7d0, pomCol: 0xffffff },  // สีเขียว
      { x: 8.7, teamCol: 0x7c3aed, accentCol: 0xddd6fe, pomCol: 0xfef08a },   // สีม่วง
      { x: 18.5, teamCol: 0xdb2777, accentCol: 0xfbcfe8, pomCol: 0xffffff },  // สีชมพู
    ];

    const standW = 8.2;
    const standD = 5.4;

    standConfigs.forEach((cfg, sIdx) => {
      const stand = new THREE.Group();
      const teamMat = mats.getColorMat(cfg.teamCol);
      const accentMat = mats.getColorMat(cfg.accentCol);

      // Ground concrete plinth pad
      const pad = new THREE.Mesh(new THREE.BoxGeometry(standW + 0.4, 0.14, standD + 0.2), mats.pavement);
      pad.position.set(0, 0.07, 0);
      stand.add(pad);

      // Front cheerleader dance podium facing the pitch (+Z local before 180° stand rotation)
      const podium = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.24, 1.25), mats.plazaTile);
      podium.position.set(0, 0.12, 2.9);
      stand.add(podium);
      const podiumTrim = new THREE.Mesh(new THREE.BoxGeometry(5.26, 0.1, 1.3), teamMat);
      podiumTrim.position.set(0, 0.19, 2.9);
      stand.add(podiumTrim);

      // Steel truss support legs under tiers 1..4
      for (const lx of [-3.75, 0, 3.75]) {
        for (const [lz, lh] of [[0.9, 0.9], [-0.05, 1.45], [-1.0, 1.95], [-1.95, 2.48]] as [number, number][]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, lh, 0.14), mats.steelSilver);
          post.position.set(lx, lh / 2 + 0.12, lz);
          stand.add(post);
        }
      }

      // 5 distinct tiered seating rows (ที่นั่ง 5 ชั้น: tier 0 front lowest -> tier 4 back highest)
      for (let tier = 0; tier < 5; tier++) {
        const tierZ = 1.85 - tier * 0.92;
        const tierY = 0.45 + tier * 0.52;

        // Riser/step tread
        const deck = new THREE.Mesh(new THREE.BoxGeometry(standW, 0.22, 0.94), mats.wallConcrete);
        deck.position.set(0, tierY - 0.14, tierZ);
        stand.add(deck);

        // Team-colored bench seat
        const seat = new THREE.Mesh(new THREE.BoxGeometry(standW - 0.14, 0.16, 0.56), teamMat);
        seat.position.set(0, tierY + 0.05, tierZ - 0.08);
        stand.add(seat);

        // Crisp accent trim stripe along each tier front edge so all 5 layers read clearly
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(standW - 0.12, 0.07, 0.08), accentMat);
        stripe.position.set(0, tierY + 0.08, tierZ + 0.21);
        stand.add(stripe);

        // 2 Seated cheering spectators per tier (10 seated per stand)
        const seatXs = tier % 2 === 0 ? [-2.65, 2.35] : [-1.45, 1.65];
        seatXs.forEach((sx, pIdx) => {
          const shirtCol = (tier + pIdx) % 2 === 0 ? cfg.teamCol : cfg.accentCol;
          const pom = (tier + pIdx + sIdx) % 2 === 0 ? cfg.pomCol : cfg.teamCol;
          const spec = createCheeringSpectator(shirtCol, pom, mats, 'sit-cheer', 0.92);
          spec.group.position.set(sx, tierY + 0.13, tierZ - 0.05);
          stand.add(spec.group);
          handles.cheerSpecs.push({
            group: spec.group,
            torso: spec.torso,
            armL: spec.armL,
            armR: spec.armR,
            legL: spec.legL,
            legR: spec.legR,
            basePos: spec.group.position.clone(),
            phase: sIdx * 1.1 + tier * 0.65 + pIdx * 1.4,
            mode: 'sit-cheer',
          });
        });
      }

      // 2 Dancing cheering students standing on tiers 1 & 3
      for (const [dx, dTier, dPhase] of [[-0.1, 1, 0.4], [0.2, 3, 1.9]] as [number, number, number][]) {
        const tierZ = 1.85 - dTier * 0.92;
        const tierY = 0.45 + dTier * 0.52;
        const dancer = createCheeringSpectator(cfg.teamCol, cfg.pomCol, mats, 'dance-cheer', 0.94);
        dancer.group.position.set(dx, tierY - 0.03, tierZ + 0.2);
        stand.add(dancer.group);
        handles.cheerSpecs.push({
          group: dancer.group,
          torso: dancer.torso,
          armL: dancer.armL,
          armR: dancer.armR,
          legL: dancer.legL,
          legR: dancer.legR,
          basePos: dancer.group.position.clone(),
          phase: sIdx * 0.9 + dPhase,
          mode: 'dance-cheer',
        });
      }

      // 2 Energetic cheerleaders dancing on the front cheer podium
      for (const [cx, rotY, cPhase] of [[-1.35, 0.25, 0.0], [1.35, -0.25, 1.55]] as [number, number, number][]) {
        const leader = createCheeringSpectator(cfg.teamCol, cfg.pomCol, mats, 'dance-cheer', 1.0);
        leader.group.position.set(cx, 0.24, 2.9);
        leader.group.rotation.y = rotY;
        stand.add(leader.group);
        handles.cheerSpecs.push({
          group: leader.group,
          torso: leader.torso,
          armL: leader.armL,
          armR: leader.armR,
          legL: leader.legL,
          legR: leader.legR,
          basePos: leader.group.position.clone(),
          phase: sIdx * 1.3 + cPhase,
          mode: 'dance-cheer',
        });
      }

      // Side safety guardrails stepping up along both edges
      for (const rx of [-standW / 2 + 0.08, standW / 2 - 0.08]) {
        for (let t = 0; t < 5; t++) {
          const rz = 1.85 - t * 0.92;
          const ry = 0.45 + t * 0.52;
          const rPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.78, 6), mats.steelSilver);
          rPost.position.set(rx, ry + 0.36, rz);
          stand.add(rPost);
        }
        const sideRail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 4.35), mats.steelSilver);
        sideRail.position.set(rx, 2.15, 0.0);
        sideRail.rotation.x = -0.51;
        stand.add(sideRail);
      }

      // Rear guardrail & Sports Day Team Arch Backdrop behind Tier 4
      const rearRail = new THREE.Mesh(new THREE.BoxGeometry(standW, 0.1, 0.08), mats.steelSilver);
      rearRail.position.set(0, 3.35, -2.35);
      stand.add(rearRail);

      for (const px of [-3.75, 3.75]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 4.7, 0.24), teamMat);
        col.position.set(px, 2.45, -2.42);
        stand.add(col);
      }
      const headerBeam = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.45, 0.28), teamMat);
      headerBeam.position.set(0, 4.82, -2.42);
      stand.add(headerBeam);

      // Sports Day Banner plaque & colorful team crest shield at top
      const bannerBoard = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.05, 0.22), mats.sportsDayBannerMat);
      bannerBoard.position.set(0, 4.55, -2.26);
      stand.add(bannerBoard);

      // Decorative triangular pennant flags hanging across header
      for (let f = -3; f <= 3; f++) {
        const pennant = new THREE.Mesh(
          new THREE.ConeGeometry(0.22, 0.42, 3),
          f % 2 === 0 ? accentMat : teamMat
        );
        pennant.rotation.x = Math.PI;
        pennant.position.set(f * 1.02, 3.82, -2.28);
        stand.add(pennant);
      }

      // Nighttime LED light strip illuminating the cheering stand
      const standLed = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.09, 0.14), mats.buildingLightMat);
      standLed.position.set(0, 3.98, -2.18);
      standLed.userData.noShadow = true;
      stand.add(standLed);
      addHalo(stand, 0, 3.92, -2.1, 0.72, mats.haloWarmMat);

      // Position along the North wall side facing South onto the football pitch
      stand.rotation.y = Math.PI;
      stand.position.set(cfg.x, 0, 72.1);
      enableShadows(stand);
      standsGroup.add(stand);

      // Register walkable cheering stand podium, continuous 5-tier ramp, backdrop wall & open seat spots
      registerBoxFloor(W, 0, 2.9, 5.5, 1.45, 0.25, cfg.x, 72.1, Math.PI);
      registerRamp(W, 0, 3.78, 5.4, 0.72, 'z', 0.25, 0.14, cfg.x, 72.1, Math.PI);
      registerRamp(W, 0, 0.01, standW, 4.66, 'z', 2.58, 0.25, cfg.x, 72.1, Math.PI);
      registerBoxWall(W, 0, -2.42, standW, 0.4, 0.2, 4.8, cfg.x, 72.1, Math.PI);
      registerSeat(W, `stand-${sIdx}-t0`, 'ที่นั่งสแตนด์เชียร์ (แถว 1)', 0.45, 0.34, 1.77, 0, cfg.x, 72.1, Math.PI);
      registerSeat(W, `stand-${sIdx}-t2`, 'ที่นั่งสแตนด์เชียร์ (แถว 3)', -2.95, 1.38, -0.07, 0, cfg.x, 72.1, Math.PI);
    });

    tagClickable(standsGroup, 'cheering-stands', handles);
    scene.add(standsGroup);
  }

  // 3.2 เสาธงชาติ & ลานอนุสาวรีย์หน้าอาคาร 1
  {
    const g = new THREE.Group();
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(24, 0.25, 12), mats.plazaTile);
    plaza.position.y = 0.125;
    g.add(plaza);

    // Grass lawns beside plaza
    for (const lx of [-8.2, 8.2]) {
      const lawn = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.28, 8.4), mats.grassCampus);
      lawn.position.set(lx, 0.14, 0);
      g.add(lawn);
    }

    // Royal monument shrine in front of flagpole
    const shrineBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 3.2), mats.wallWhite);
    shrineBase.position.set(0, 0.65, 2.8);
    g.add(shrineBase);
    const shrineTop = new THREE.Mesh(new THREE.ConeGeometry(1.9, 1.8, 4), mats.goldTrim);
    shrineTop.rotation.y = Math.PI / 4;
    shrineTop.position.set(0, 2.1, 2.8);
    g.add(shrineTop);

    // Tall central flagpole
    const pole = createFlagpole(15, mats, handles, 1.2);
    pole.position.set(0, 0.25, -1.8);
    g.add(pole);

    g.position.set(-6, 0, 13);
    enableShadows(g);
    tagClickable(g, 'flagpole', handles);
    scene.add(g);
  }

  // 3.2.5 ซุ้มที่นั่งทรงโค้งสีครีมประดับลายไทย (ฝั่งซ้ายและขวา หน้าอาคาร 1 ซุ้มละ 6 ที่นั่ง)
  {
    const createCreamThaiArchGazebo = () => {
      const gz = new THREE.Group();
      const gw = 4.0;
      const gd = 5.6;

      // Cream raised tile plinth + golden border rim
      const base = new THREE.Mesh(new THREE.BoxGeometry(gw, 0.24, gd), mats.plazaTile);
      base.position.y = 0.12;
      const baseRim = new THREE.Mesh(new THREE.BoxGeometry(gw + 0.16, 0.08, gd + 0.16), mats.wallCream);
      baseRim.position.y = 0.24;
      gz.add(base, baseRim);

      // 6 Cream columns (3 left, 3 right) with Thai gold lotus pedestals & capitals
      for (const px of [-1.72, 1.72]) {
        for (const pz of [-2.4, 0, 2.4]) {
          const plinthCol = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.36), mats.goldTrim);
          plinthCol.position.set(px, 0.38, pz);
          const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.45, 0.24), mats.wallCream);
          col.position.set(px, 1.7, pz);
          const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.22, 6), mats.goldTrim);
          cap.position.set(px, 2.98, pz);
          gz.add(plinthCol, col, cap);
        }
      }

      // Upper Thai-patterned frieze beams along left & right eaves
      for (const px of [-1.72, 1.72]) {
        const sideFrieze = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, gd - 0.3), mats.thaiPatternMat);
        sideFrieze.position.set(px, 2.86, 0);
        gz.add(sideFrieze);
      }

      // Light-brick curved barrel arch roof + gold Thai ridge finial & Kanok arch fascia
      const archRoof = createBarrelRoof(gw + 0.25, 1.5, gd + 0.35, mats.wallPeachBrick);
      archRoof.position.y = 3.05;
      gz.add(archRoof);

      const ridgeTrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, gd + 0.45), mats.goldTrim);
      ridgeTrim.position.set(0, 4.6, 0);
      gz.add(ridgeTrim);

      // Front & rear cream Thai-patterned curved arch tympanum plaques + gold Thai spire finials
      for (const fz of [-gd / 2 - 0.08, gd / 2 + 0.08]) {
        const plaque = new THREE.Mesh(new THREE.CylinderGeometry(1.75, 1.75, 0.14, 16, 1, false, -Math.PI / 2, Math.PI), mats.thaiPatternMat);
        plaque.rotation.x = Math.PI / 2;
        plaque.rotation.z = Math.PI / 2;
        plaque.scale.set(1.0, 1.0, 0.62);
        plaque.position.set(0, 3.05, fz);
        gz.add(plaque);

        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 6), mats.goldTrim);
        finial.position.set(0, 4.86, fz);
        gz.add(finial);
      }

      // Long central table + 2 long cream/gold benches (โต๊ะยาวนั่งพักหน้าอาคาร 1)
      const longTableTop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 4.3), mats.wallCream);
      longTableTop.position.set(0, 0.86, 0);
      const longTableTrim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 4.35), mats.goldTrim);
      longTableTrim.position.set(0, 0.8, 0);
      gz.add(longTableTop, longTableTrim);
      for (const tz of [-1.55, 1.55]) {
        const tLeg = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.56, 0.18), mats.goldTrim);
        tLeg.position.set(0, 0.52, tz);
        gz.add(tLeg);
      }

      for (const bx of [-1.06, 1.06]) {
        const benchTop = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 4.3), mats.wallCream);
        benchTop.position.set(bx, 0.58, 0);
        const benchBack = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.34, 4.25), mats.wallCream);
        benchBack.position.set(bx + (bx < 0 ? -0.2 : 0.2), 0.78, 0);
        gz.add(benchTop, benchBack);
        for (const bz of [-1.65, 0, 1.65]) {
          const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.32, 0.18), mats.goldTrim);
          bLeg.position.set(bx, 0.38, bz);
          gz.add(bLeg);
        }
      }

      // Warm hanging Thai lantern inside curved ceiling
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.cafeGlowMat);
      bulb.position.set(0, 3.95, 0);
      bulb.userData.noShadow = true;
      gz.add(bulb);
      addHalo(gz, 0, 3.95, 0, 0.72, mats.haloWarmMat);

      return gz;
    };

    for (const gx of [-20.6, 8.6]) {
      const gazebo = createCreamThaiArchGazebo();
      gazebo.position.set(gx, 0, 11.4);
      enableShadows(gazebo);
      tagClickable(gazebo, 'building-1', handles);
      scene.add(gazebo);

      registerBoxFloor(W, 0, 0, 4.0, 5.6, 0.28, gx, 11.4);
      registerBoxWall(W, 0, 0, 1.0, 4.3, 0.28, 1.3, gx, 11.4);
      for (const [bx, yaw] of [[-1.06, Math.PI / 2], [1.06, -Math.PI / 2]] as [number, number][]) {
        for (const bz of [-1.1, 1.1]) {
          registerSeat(W, `gazebo-${gx}-${bx}-${bz}`, 'ที่นั่งซุ้มหน้าอาคาร 1', bx, 0.40, bz, yaw, gx, 11.4);
        }
      }
    }
  }

  // 3.3 อาคารเรียน 1 (3 ชั้น หลังคากระเบื้อง — บันไดทางขึ้นภายในอาคารซ้าย-ขวาครบทั้ง 3 ชั้น + เดินเข้าห้องได้)
  {
    const b1Doors = [-11.2, -5.6, 0, 5.6, 11.2];
    const b1Parts = [-14.0, -8.4, -2.8, 2.8, 8.4, 14.0];
    const b1 = createSchoolBuilding({
      width: 34,
      depth: 9,
      floors: 3,
      floorHeight: 3.1,
      wallMat: mats.wallCream,
      trimMat: mats.wallPeachBrick,
      roofMat: mats.roofOrangeTile,
      roofType: 'gable',
      mats,
      stairTowers: true,
      emblemFront: true,
      showcase: true,
      worldPos: [-6, 1],
      walkable: W,
      stairSlots: [{ x: -15.5, halfW: 1.35 }, { x: 15.5, halfW: 1.35 }],
      doorXsByFloor: [b1Doors, b1Doors, b1Doors],
      partitionXsByFloor: [b1Parts, b1Parts, b1Parts],
    });
    buildBuilding1Interior(b1, mats, handles);
    b1.position.set(-6, 0, 1);
    enableShadows(b1);
    tagClickable(b1, 'building-1', handles);
    scene.add(b1);
  }

  // 3.4 อาคารเรียน 2 (อาคารไม้ 2 ชั้น — บันไดทางขึ้นภายในอาคารซ้าย-ขวา + ห้องนาฏศิลป์ + ห้องศิลปะ + ห้องดนตรีไทย 1)
  {
    const b2Doors = [-11.45, -6.35, -1.25, 3.85];
    const b2Parts = [-14.0, -8.9, -3.8, 1.3, 6.4, 9.2];
    const b2 = createSchoolBuilding({
      width: 34,
      depth: 8.5,
      floors: 2,
      floorHeight: 3.2,
      wallMat: mats.wallWoodDark,
      trimMat: mats.wallCream,
      roofMat: mats.roofDarkGrey,
      roofType: 'gable',
      mats,
      showcase: true,
      rightEndSplit: true,
      worldPos: [-6, -14],
      walkable: W,
      stairSlots: [{ x: -15.5, halfW: 1.35 }, { x: 7.8, halfW: 1.32 }],
      doorXsByFloor: [[...b2Doors, 13.1], [...b2Doors, 9.8]],
      partitionXsByFloor: [b2Parts, b2Parts],
      openPartitionGaps: [{ floor: 0, x: 9.2, minZ: -4.2, maxZ: -2.2 }],
    });
    buildBuilding2Interior(b2, mats, handles);

    // Walkable connectors for Building 2 right-wing Art (y=0.24), Dance (y=2.45), & Thai Music 1 (y=4.80)
    registerBoxFloor(W, 13.1, 0, 7.2, 8.2, 0.24, -6, -14);
    registerRamp(W, 13.1, 4.15, 2.0, 0.9, 'z', 0.24, 0.74, -6, -14);
    // Dance room deck + internal doorway bridge directly from Right Internal Staircase mid-landing (y=2.34)
    registerBoxFloor(W, 13.1, 0, 7.5, 8.3, 2.45, -6, -14);
    const danceBridge = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 1.45), mats.wallWoodDark);
    danceBridge.position.set(9.2, 2.38, -3.3);
    b2.add(danceBridge);
    registerRamp(W, 9.2, -3.3, 1.0, 1.45, 'x', 2.34, 2.45, -6, -14);
    // Thai Music 1 deck (y=4.80) + 3 wooden steps rising from Floor 2 corridor (y=3.94)
    registerBoxFloor(W, 13.1, 0, 7.5, 8.3, 4.80, -6, -14);
    for (let s = 0; s < 3; s++) {
      const mStep = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 1.4), mats.wallWoodDark);
      mStep.position.set(8.85 + s * 0.42, 4.05 + s * 0.28, 3.4);
      b2.add(mStep);
    }
    registerRamp(W, 9.25, 3.4, 1.35, 1.45, 'x', 3.94, 4.80, -6, -14);

    b2.position.set(-6, 0, -14);
    enableShadows(b2);
    tagClickable(b2, 'building-2', handles);
    scene.add(b2);
  }

  // 3.4.5 สวนน้ำขนาดเล็กหน้าอาคาร 2 (ฝั่งซ้ายแต่ไม่ซ้ายมาก: นางเงือก คนเป่าปี่ ยักษ์ 1 ตัวในน้ำ และน้ำตกไหล)
  {
    const wg = new THREE.Group();

    // Natural stone pond basin & shimmering water
    const stoneRim = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.55, 0.34, 14), mats.rockGrey);
    stoneRim.scale.set(1.22, 1.0, 0.56);
    stoneRim.position.set(0, 0.17, 0);
    const pondWater = new THREE.Mesh(new THREE.CylinderGeometry(2.08, 2.08, 0.36, 14), mats.waterfallStream);
    pondWater.scale.set(1.2, 1.0, 0.53);
    pondWater.position.set(0, 0.19, 0);
    wg.add(stoneRim, pondWater);

    // Decorative rock outcrop cliff on left side with continuously flowing waterfall
    for (const [rx, ry, rz, rs] of [
      [-1.75, 0.52, -0.35, 0.72],
      [-1.15, 0.68, -0.58, 0.64],
      [-1.55, 1.15, -0.52, 0.54],
      [-0.45, 0.36, -0.68, 0.42],
      [1.7, 0.38, -0.35, 0.46],
    ] as [number, number, number, number][]) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), mats.rockGrey);
      rock.position.set(rx, ry, rz);
      rock.rotation.set(rx * 0.5, rz * 0.9, ry * 0.3);
      wg.add(rock);
    }

    // Flowing water sheet + animated falling water drops & splashes
    const wfTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 0.55), mats.waterfallStream);
    wfTop.position.set(-1.38, 1.05, -0.35);
    wfTop.rotation.x = 0.28;
    const wfFall = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.95, 0.16), mats.waterfallStream);
    wfFall.position.set(-1.38, 0.65, -0.08);
    wfFall.rotation.x = -0.18;
    wg.add(wfTop, wfFall);

    for (let d = 0; d < 6; d++) {
      const drop = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.24, 0.12),
        d % 2 === 0 ? mats.waterfallFoam : mats.waterfallStream
      );
      drop.position.set(-1.55 + (d % 3) * 0.17, 0.35 + ((d * 0.25) % 0.65), -0.02 + (d % 2) * 0.06);
      wg.add(drop);
      handles.waterfallDrops.push({
        mesh: drop,
        speed: 1.6 + (d % 3) * 0.4,
        minY: 0.26,
        maxY: 1.08,
      });
    }
    for (let s = 0; s < 4; s++) {
      const splash = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), mats.waterfallFoam);
      splash.position.set(-1.55 + s * 0.14, 0.34, 0.14 + (s % 2) * 0.1);
      wg.add(splash);
      handles.waterfallSplashes.push({ mesh: splash, phase: s * 1.1 });
    }

    // Shrubs & floating lotus blossoms around pond edge
    for (const [bx, bz] of [[-2.35, 0.45], [2.25, 0.48], [-2.1, -0.75]]) {
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.36, 0), mats.foliageLight);
      bush.position.set(bx, 0.32, bz);
      wg.add(bush);
    }
    for (const [lx, lz] of [[-0.4, 0.45], [0.25, -0.25], [1.45, 0.52]]) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.04, 8), mats.foliageDark);
      pad.position.set(lx, 0.38, lz);
      const lotus = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.16, 6), mats.flowerPink);
      lotus.position.set(lx, 0.47, lz);
      wg.add(pad, lotus);
    }

    // 1) นางเงือก (Mermaid sitting on rock beside the water)
    {
      const mermaid = new THREE.Group();
      const skin = mats.getColorMat(0xf5cfa0);
      const tailMat = mats.getColorMat(0x14b8a6);
      const hairMat = mats.wallMatteBlack;

      // Curving fish tail & forked fin resting into water
      const tailBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.56, 8), tailMat);
      tailBody.rotation.z = 0.75;
      tailBody.position.set(0.18, 0.18, 0.08);
      const tailTip = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.42, 6), tailMat);
      tailTip.rotation.z = -1.25;
      tailTip.position.set(0.52, 0.08, 0.12);
      const finL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.16), mats.getColorMat(0x38bdf8));
      finL.position.set(0.72, 0.06, 0.04);
      finL.rotation.y = 0.35;
      const finR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.16), mats.getColorMat(0x38bdf8));
      finR.position.set(0.72, 0.06, 0.2);
      finR.rotation.y = -0.35;

      // Seated torso, arms & long flowing hair
      const mTorso = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.42, 8), skin);
      mTorso.position.set(0, 0.46, 0);
      const shellTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.2), mats.getColorMat(0xf472b6));
      shellTop.position.set(0, 0.52, 0.04);
      const mHead = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), skin);
      mHead.position.set(0, 0.78, 0);
      const mHair = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.48, 0.18), hairMat);
      mHair.position.set(0, 0.66, -0.09);
      const armL = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.09), skin);
      armL.position.set(-0.18, 0.46, 0.06);
      armL.rotation.z = 0.28;
      const armR = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.09), skin);
      armR.position.set(0.18, 0.46, 0.06);
      armR.rotation.z = -0.28;
      mermaid.add(tailBody, tailTip, finL, finR, mTorso, shellTop, mHead, mHair, armL, armR);
      mermaid.position.set(-0.48, 0.52, -0.58);
      mermaid.rotation.y = 0.32;
      wg.add(mermaid);
    }

    // 2) คนกำลังเป่าปี่ (Piper sitting/standing on rock ledge playing Thai Pi flute, animated!)
    {
      const piper = new THREE.Group();
      const skin = mats.getColorMat(0xf5cfa0);
      const robeMat = mats.wallWhite;
      const sashMat = mats.goldTrim;

      const legs = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.22), mats.getColorMat(0xb45309));
      legs.position.y = 0.21;
      const torso = new THREE.Group();
      torso.position.y = 0.42;
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.22), robeMat);
      body.position.y = 0.23;
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.1, 0.24), sashMat);
      sash.position.y = 0.3;
      sash.rotation.z = 0.35;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 8, 8), skin);
      head.position.y = 0.58;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.24, 6), sashMat);
      crown.position.y = 0.78;
      torso.add(body, sash, head, crown);

      const armL = new THREE.Group();
      armL.position.set(-0.2, 0.38, 0.04);
      const armLM = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.1), skin);
      armLM.position.y = -0.14;
      armL.add(armLM);
      armL.rotation.set(-1.18, 0, 0.28);

      const armR = new THREE.Group();
      armR.position.set(0.2, 0.38, 0.04);
      const armRM = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.36, 0.1), skin);
      armRM.position.y = -0.14;
      armR.add(armRM);
      armR.rotation.set(-1.25, 0, -0.24);

      // Thai Pi flute extending forward from mouth
      const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.048, 0.62, 8), sashMat);
      flute.rotation.x = Math.PI / 2 - 0.15;
      flute.position.set(0, 0.48, 0.38);
      torso.add(armL, armR, flute);

      piper.add(legs, torso);
      piper.position.set(-1.18, 0.92, -0.58);
      piper.rotation.y = 0.45;
      wg.add(piper);

      handles.thaiMusicians.push({
        group: piper,
        torso,
        armL,
        armR,
        phase: 0.4,
        instrument: 'flute',
      });
    }

    // 3) ยักษ์ 1 ตัวอยู่ในน้ำ (Large Thai Yaksha Giant standing inside the pond water)
    {
      const giant = new THREE.Group();
      const gSkin = mats.getColorMat(0x15803d); // Deep emerald Yaksha skin
      const armor = mats.roofMaroon;
      const gold = mats.goldTrim;

      // Submerged lower legs in water + animated water ripple ring around waist/knees
      const gLegL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), gSkin);
      gLegL.position.set(-0.18, 0.22, 0);
      const gLegR = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.24), gSkin);
      gLegR.position.set(0.18, 0.22, 0);
      const loincloth = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.36, 0.42), armor);
      loincloth.position.y = 0.52;
      const gBelt = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.1, 0.44), gold);
      gBelt.position.y = 0.68;

      const gTorso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.44), gSkin);
      gTorso.position.y = 1.04;
      const chestCross = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.14, 0.46), gold);
      chestCross.position.y = 1.12;
      chestCross.rotation.z = 0.28;

      const gHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.4, 0.4), gSkin);
      gHead.position.y = 1.58;
      // Glowing Yaksha eyes & white fangs/tusks
      for (const ex of [-0.1, 0.1]) {
        const eye = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 0.04), mats.wallWhite);
        eye.position.set(ex, 1.62, 0.21);
        const tusk = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 4), mats.wallWhite);
        tusk.position.set(ex * 1.15, 1.48, 0.22);
        giant.add(eye, tusk);
      }
      // Tall Thai Yaksha crown (ชฎายักษ์)
      const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.16, 8), gold);
      crownBase.position.y = 1.84;
      const crownSpire = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.46, 6), gold);
      crownSpire.position.y = 2.12;

      // Broad muscular arms reaching out from water
      const gArmL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 0.2), gSkin);
      gArmL.position.set(-0.5, 1.14, 0.14);
      gArmL.rotation.set(-0.65, 0, 0.25);
      const gArmR = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 0.2), gSkin);
      gArmR.position.set(0.5, 1.14, 0.14);
      gArmR.rotation.set(-0.85, 0, -0.25);

      giant.add(gLegL, gLegR, loincloth, gBelt, gTorso, chestCross, gHead, crownBase, crownSpire, gArmL, gArmR);
      giant.position.set(0.95, 0.12, 0.08);
      giant.rotation.y = -0.75;
      wg.add(giant);

      // Animated splash ripple around the giant standing in the water
      const gRipple = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.06, 10), mats.waterfallFoam);
      gRipple.position.set(0.95, 0.39, 0.08);
      wg.add(gRipple);
      handles.waterfallSplashes.push({ mesh: gRipple, phase: 2.2 });
    }

    // Shift water garden slightly forward so it clears Building 2's walkable front balcony (-8.50) cleanly
    wg.position.set(-13.8, 0, -6.95);
    wg.scale.z = 0.85;
    enableShadows(wg);
    tagClickable(wg, 'building-2', handles);
    scene.add(wg);
    registerBoxWall(W, -13.8, -6.95, 5.4, 2.4, 0, 2.5);
  }

  // 3.5 ลานคาเฟ่กั๋นเอ๋ง & น้ำตกจำลอง & ศาลาที่นั่ง 8 จุด & ต้นไม้ร่มรื่น
  {
    const g = new THREE.Group();
    // Courtyard paving (strictly bounded between alleys x=-19.25..+11.25 and roads z=-44.7..-21.9)
    const courtyard = new THREE.Mesh(new THREE.BoxGeometry(30.0, 0.14, 20.8), mats.plazaTile);
    courtyard.position.set(-10.0, 0.07, -0.6);
    g.add(courtyard);

    // คาเฟ่กั๋นเอ๋ง (กรุกระจกใสเห็นภายใน: โต๊ะนั่ง เคาน์เตอร์กาแฟ แอร์ ทีวี)
    const cafeDeck = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.36, 11.2), mats.wallWoodDark);
    cafeDeck.position.set(-1.0, 0.18, 0.4);
    g.add(cafeDeck);

    // Main matte-black corner columns + back dado wall so interior coffee bar, tables, AC & TV are clearly visible
    for (const [cx, cz] of [[-5.7, -4.1], [-1.0, -4.1], [3.7, -4.1], [-5.7, 0.9], [3.7, 0.9], [-1.0, 5.6], [3.7, 5.6]]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.6, 0.24), mats.wallMatteBlack);
      col.position.set(cx, 2.15, cz);
      g.add(col);
    }
    const cafeBackDado = new THREE.Mesh(new THREE.BoxGeometry(9.6, 1.1, 0.22), mats.wallMatteBlack);
    cafeBackDado.position.set(-1.0, 0.9, -4.1);
    const cafeBackUpper = new THREE.Mesh(new THREE.BoxGeometry(9.6, 2.4, 0.18), mats.wallMatteBlack);
    cafeBackUpper.position.set(-1.0, 2.65, -4.1);
    g.add(cafeBackDado, cafeBackUpper);

    const cafeMainRoof = createGableRoof(6.4, 2.2, 10.8, mats.roofMatteBlack);
    cafeMainRoof.rotation.y = Math.PI / 2;
    cafeMainRoof.position.set(-1.0, 3.95, -1.6);
    g.add(cafeMainRoof);

    const cafeWingRoof = createGableRoof(5.8, 2.0, 6.6, mats.roofMatteBlack);
    cafeWingRoof.position.set(1.4, 3.75, 2.8);
    g.add(cafeWingRoof);

    // Extensive clear panoramic glass walls around Cafe Gun-Eng revealing interior counter, tables, AC & TV
    const addCafeGlass = (gx: number, gy: number, gz: number, gw: number, gh: number, gd: number) => {
      const glass = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gd), mats.clearGalleryGlass);
      glass.position.set(gx, gy, gz);
      glass.renderOrder = 2;
      glass.userData.noShadow = true;
      g.add(glass);

      const alongX = gw > gd;
      const span = alongX ? gw : gd;
      const count = Math.max(2, Math.floor(span / 1.4));
      for (let m = 0; m <= count; m++) {
        const offset = -span / 2 + (span / count) * m;
        const bar = new THREE.Mesh(
          new THREE.BoxGeometry(alongX ? 0.08 : gw + 0.04, gh + 0.06, alongX ? gd + 0.04 : 0.08),
          mats.wallMatteBlack
        );
        bar.position.set(alongX ? gx + offset : gx, gy, alongX ? gz : gz + offset);
        g.add(bar);
      }
    };

    // Main wing glass: front facing tent/courtyard split around 1.5m entrance doorway (x=-4.15..-2.65)
    addCafeGlass(-5.0, 2.05, 1.04, 1.7, 2.75, 0.12);
    addCafeGlass(-1.8, 2.05, 1.04, 1.7, 2.75, 0.12);
    const doorTransom = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.65, 0.12), mats.clearGalleryGlass);
    doorTransom.position.set(-3.4, 3.1, 1.04);
    doorTransom.renderOrder = 2;
    doorTransom.userData.noShadow = true;
    const openCafeDoor = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.2, 0.08), mats.clearGalleryGlass);
    openCafeDoor.position.set(-4.1, 1.5, 0.52);
    openCafeDoor.rotation.y = Math.PI / 2 - 0.18;
    openCafeDoor.renderOrder = 2;
    openCafeDoor.userData.noShadow = true;
    g.add(doorTransom, openCafeDoor);

    // Wide wooden entry steps descending cleanly under the white tent to courtyard (y: 0.42 -> 0.14)
    for (let s = 0; s < 2; s++) {
      const cStep = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.14, 0.55), mats.wallWoodDark);
      cStep.position.set(-3.4, 0.35 - s * 0.14, 1.32 + s * 0.55);
      g.add(cStep);
    }

    addCafeGlass(-5.84, 2.05, -1.6, 0.12, 2.75, 4.6);
    addCafeGlass(3.84, 2.05, -1.6, 0.12, 2.75, 4.6);

    // Front-right L-wing glass: left facing tent/patio, front & right walls
    addCafeGlass(-1.04, 1.98, 3.3, 0.12, 2.75, 4.5);
    addCafeGlass(1.4, 1.98, 5.74, 4.3, 2.75, 0.12);
    addCafeGlass(3.84, 1.98, 2.9, 0.12, 2.75, 4.8);

    // Interior Cafe Gun-Eng details: seating tables, coffee bar counter, AC units, TVs
    buildCafeGunEngInterior(g, mats, handles);
    handles.edibleFoods.push({
      id: 'food-cafe-counter',
      label: 'เบเกอรี่และเครื่องดื่ม คาเฟ่กั๋นเอ๋ง',
      worldPos: new THREE.Vector3(6 - 2.4, 0.42, -32 - 1.6),
    });

    // Register Cafe courtyard & indoor walkable floors, glass walls, counter, tables & 8 indoor seats
    registerBoxFloor(W, -10.0, -0.6, 30.0, 20.8, 0.14, 6, -32);
    registerBoxFloor(W, -1.0, -1.6, 9.6, 5.1, 0.42, 6, -32);
    registerBoxFloor(W, 1.4, 2.8, 4.8, 5.6, 0.42, 6, -32);
    registerRamp(W, -3.4, 1.6, 1.85, 1.25, 'z', 0.42, 0.14, 6, -32);
    // Cafe glass walls + back wall
    registerBoxWall(W, -1.0, -4.1, 9.6, 0.3, 0.4, 3.8, 6, -32);
    registerBoxWall(W, -5.0, 1.04, 1.7, 0.22, 0.4, 3.4, 6, -32);
    registerBoxWall(W, -1.8, 1.04, 1.7, 0.22, 0.4, 3.4, 6, -32);
    registerBoxWall(W, -5.84, -1.6, 0.22, 4.9, 0.4, 3.4, 6, -32);
    registerBoxWall(W, 3.84, 0.65, 0.22, 9.8, 0.4, 3.4, 6, -32);
    registerBoxWall(W, -1.04, 3.3, 0.22, 4.6, 0.4, 3.4, 6, -32);
    registerBoxWall(W, 1.4, 5.74, 4.6, 0.22, 0.4, 3.4, 6, -32);
    // Coffee bar counter + indoor cafe table boxes & 8 indoor chairs
    registerBoxWall(W, -2.4, -2.6, 4.35, 1.05, 0.4, 1.8, 6, -32);
    for (const [tx, tz] of [[0.8, -1.6], [2.6, -1.6], [1.4, 1.6], [1.4, 3.8]] as [number, number][]) {
      registerBoxWall(W, tx, tz, 0.9, 0.8, 0.4, 1.4, 6, -32);
      registerSeat(W, `cafe-in-${tx}-${tz}-l`, 'ที่นั่งในคาเฟ่กั๋นเอ๋ง', tx - 0.72, 0.71, tz, Math.PI / 2, 6, -32);
      registerSeat(W, `cafe-in-${tx}-${tz}-r`, 'ที่นั่งในคาเฟ่กั๋นเอ๋ง', tx + 0.72, 0.71, tz, -Math.PI / 2, 6, -32);
    }

    // Cute white outdoor tent awning in front of Cafe Gun-Eng (from photo)
    const tentTop = new THREE.Mesh(new THREE.ConeGeometry(2.3, 1.1, 4), mats.wallWhite);
    tentTop.rotation.y = Math.PI / 4;
    tentTop.position.set(-3.8, 2.9, 3.4);
    g.add(tentTop);
    for (const [tx, tz] of [[-5.0, 2.2], [-2.6, 2.2], [-5.0, 4.6], [-2.6, 4.6]]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.3, 6), mats.steelSilver);
      pole.position.set(tx, 1.25, tz);
      g.add(pole);
    }

    // Warm Edison pendant lights inside Cafe Gun-Eng glass wings, under tent, and on sign
    for (const [bx, by, bz] of [
      [-3.4, 3.3, -1.6], [-1.0, 3.3, -1.6], [1.4, 3.3, -1.6],
      [1.4, 3.15, 2.8], [1.4, 3.15, 4.5], [-3.8, 2.35, 3.4],
    ] as [number, number, number][]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), mats.cafeGlowMat);
      bulb.position.set(bx, by, bz);
      bulb.userData.noShadow = true;
      g.add(bulb);
      addHalo(g, bx, by, bz, 0.72, mats.haloWarmMat);
    }

    // Tiered Rock Waterfall & Pond right beside Cafe Gun-Eng + Circular "GANAENG Café" Sign atop waterfall (ตามภาพอ้างอิง)
    const waterfallGroup = new THREE.Group();
    waterfallGroup.position.set(-8.4, 0.14, -2.0);

    // Water pond pool at base
    const poolRim = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 3.1, 0.45, 10), mats.rockGrey);
    poolRim.position.y = 0.22;
    waterfallGroup.add(poolRim);
    const poolWater = new THREE.Mesh(new THREE.CylinderGeometry(2.35, 2.35, 0.48, 10), mats.waterfallStream);
    poolWater.position.y = 0.24;
    waterfallGroup.add(poolWater);

    // Stacked rocky cliff formation
    const rockSpecs: [number, number, number, number][] = [
      [-0.6, 1.0, -0.9, 1.45],
      [0.7, 1.1, -0.8, 1.3],
      [0.0, 2.2, -1.0, 1.25],
      [-0.8, 2.0, -0.4, 0.95],
      [0.9, 1.9, -0.3, 0.9],
      [0.0, 3.1, -1.1, 0.95],
      [-1.5, 0.65, 0.5, 0.75],
      [1.5, 0.7, 0.6, 0.8],
    ];
    for (const [rx, ry, rz, rs] of rockSpecs) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), mats.rockGrey);
      rock.position.set(rx, ry, rz);
      rock.rotation.set(rx * 0.6, rz * 0.8, ry * 0.4);
      waterfallGroup.add(rock);
    }

    // Circular "GANAENG Café" cream & dark-ring sign mounted on a pole directly on TOP of the waterfall rocks
    const signPole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.4, 8), mats.wallMatteBlack);
    signPole.position.set(0, 3.8, -0.85);
    waterfallGroup.add(signPole);

    const signRim = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.52, 0.18, 24), mats.wallMatteBlack);
    signRim.rotation.x = Math.PI / 2;
    signRim.position.set(0, 5.15, -0.85);
    waterfallGroup.add(signRim);

    const signFaceF = new THREE.Mesh(new THREE.CircleGeometry(1.48, 24), mats.ganaengRoundSignMat);
    signFaceF.position.set(0, 5.15, -0.75);
    const signFaceB = new THREE.Mesh(new THREE.CircleGeometry(1.48, 24), mats.ganaengRoundSignMat);
    signFaceB.rotation.y = Math.PI;
    signFaceB.position.set(0, 5.15, -0.95);
    waterfallGroup.add(signFaceF, signFaceB);

    const signHaloBulb = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.12, 0.24), mats.cafeGlowMat);
    signHaloBulb.position.set(0, 3.55, -0.6);
    signHaloBulb.userData.noShadow = true;
    waterfallGroup.add(signHaloBulb);
    addHalo(waterfallGroup, 0, 5.15, -0.5, 1.25, mats.haloWarmMat);

    // Cute white duck statues on the waterfall rock ledge & pond front (like the photo)
    for (const [dx, dy, dz, sc, rotY] of [
      [1.35, 1.15, 0.35, 0.95, -0.45],
      [1.75, 0.55, 2.05, 1.1, -0.7],
    ] as [number, number, number, number, number][]) {
      const duck = new THREE.Group();
      const dBody = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), mats.wallWhite);
      dBody.scale.set(1.0, 0.85, 1.35);
      dBody.position.set(0, 0.18, 0);
      const dNeck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.38, 6), mats.wallWhite);
      dNeck.position.set(0, 0.42, 0.16);
      const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mats.wallWhite);
      dHead.position.set(0, 0.62, 0.2);
      const dBeak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.15, 5), mats.safetyOrange);
      dBeak.rotation.x = Math.PI / 2;
      dBeak.position.set(0, 0.6, 0.33);
      duck.add(dBody, dNeck, dHead, dBeak);
      duck.scale.setScalar(sc);
      duck.position.set(dx, dy, dz);
      duck.rotation.y = rotY;
      waterfallGroup.add(duck);
    }

    // Pink flowers & leafy shrubs beside waterfall pond (like the photo)
    for (const [fx, fz] of [[-2.3, 1.3], [2.2, 1.4]]) {
      const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.65, 0), mats.foliageLight);
      bush.position.set(fx, 0.45, fz);
      const bloom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.32, 0), mats.flowerPink);
      bloom.position.set(fx, 0.9, fz + 0.15);
      waterfallGroup.add(bush, bloom);
    }

    // Main translucent cascading water sheet
    const cascadeTop = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.24, 1.0), mats.waterfallStream);
    cascadeTop.position.set(0, 2.85, -0.45);
    cascadeTop.rotation.x = 0.25;
    waterfallGroup.add(cascadeTop);

    const cascadeFall = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.55, 0.25), mats.waterfallStream);
    cascadeFall.position.set(0, 1.55, 0.12);
    cascadeFall.rotation.x = -0.14;
    waterfallGroup.add(cascadeFall);

    // Animated falling water droplets & rising splash foam
    for (let d = 0; d < 12; d++) {
      const drop = new THREE.Mesh(
        new THREE.BoxGeometry(0.24 + (d % 3) * 0.06, 0.42, 0.22),
        d % 2 === 0 ? mats.waterfallFoam : mats.waterfallStream
      );
      const colX = -0.48 + (d % 4) * 0.32;
      const startY = 0.55 + ((d * 0.57) % 2.2);
      drop.position.set(colX, startY, 0.26 + (d % 2) * 0.1);
      waterfallGroup.add(drop);
      handles.waterfallDrops.push({
        mesh: drop,
        speed: 2.2 + (d % 3) * 0.55,
        minY: 0.42,
        maxY: 2.78,
      });
    }

    for (let s = 0; s < 5; s++) {
      const splash = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 0), mats.waterfallFoam);
      splash.position.set(-0.6 + s * 0.3, 0.52, 0.45 + (s % 2) * 0.22);
      waterfallGroup.add(splash);
      handles.waterfallSplashes.push({ mesh: splash, phase: s * 1.2 });
    }

    g.add(waterfallGroup);

    // 8 Red-roofed seating Salas around the courtyard (ทั้งหมดอยู่ในลาน ไม่ทับถนนใดๆ)
    const salaCoords: [number, number][] = [
      [-22.5, -7.5], [-22.5, 0.0], [-22.5, 7.0], [-16.0, 7.2],
      [-9.5, 7.4], [-16.2, -7.5], [-4.2, -7.8], [2.2, -7.8],
    ];
    for (const [sx, sz] of salaCoords) {
      const sala = createGardenSala(mats);
      sala.position.set(sx, 0.14, sz);
      sala.scale.setScalar(0.82);
      g.add(sala);
      registerBoxWall(W, sx, sz, 1.2, 1.2, 0.3, 1.5, 6, -32);
      registerSeat(W, `sala-${sx}-${sz}-s`, 'ที่นั่งศาลานั่งเล่น', sx, 0.56, sz + 1.15, Math.PI, 6, -32);
      registerSeat(W, `sala-${sx}-${sz}-n`, 'ที่นั่งศาลานั่งเล่น', sx, 0.56, sz - 1.15, 0, 6, -32);
    }

    // White picnic table sets in center-left garden of cafe courtyard
    for (const [tx, tz] of [[-18.5, -2.5], [-14.0, -2.2], [-18.0, 2.2], [-13.5, 2.6], [-15.8, 0.2]]) {
      const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.75, 1.1), mats.wallWhite);
      tbl.position.set(tx, 0.5, tz);
      g.add(tbl);
      registerBoxWall(W, tx, tz, 1.6, 1.1, 0.14, 1.2, 6, -32);
      registerSeat(W, `picnic-${tx}-${tz}`, 'ที่นั่งโต๊ะสวนกั๋นเอ๋ง', tx, 0.44, tz + 0.92, Math.PI, 6, -32);
    }

    // Golden standing Buddha statue in front of Building 3 (south of Building 3 front road)
    const buddhaBase = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 2.6), mats.plazaTile);
    buddhaBase.position.set(-10, 0.3, -9.2);
    g.add(buddhaBase);
    const statue = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.65, 3.1, 8), mats.goldTrim);
    statue.position.set(-10, 2.0, -9.2);
    g.add(statue);
    const sHead = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), mats.goldTrim);
    sHead.position.set(-10, 3.75, -9.2);
    g.add(sHead);
    registerBoxWall(W, -10, -9.2, 3.2, 2.6, 0.14, 4.0, 6, -32);

    g.position.set(6, 0, -32);
    enableShadows(g);
    tagClickable(g, 'cafe-courtyard', handles);
    scene.add(g);
  }

  // 3.6 อาคาร 3 (สังคมศึกษา 3 ชั้น สีฟ้าอ่อน — บันไดทางขึ้นภายในอาคารซ้าย-ขวาครบ 3 ชั้น + เดินเข้าห้องได้)
  {
    const b3F0Doors = [-9.25, -1.75, 5.75, 11.25];
    const b3F0Parts = [-13.0, -5.5, 2.0, 9.5, 13.0];
    const b3UpperDoors = [-10.4, -5.2, 0, 5.2, 10.4];
    const b3UpperParts = [-13.0, -7.8, -2.6, 2.6, 7.8, 13.0];
    const b3 = createSchoolBuilding({
      width: 32,
      depth: 8.5,
      floors: 3,
      floorHeight: 3.1,
      wallMat: mats.wallLightBlue,
      trimMat: mats.wallConcrete,
      roofMat: mats.roofDarkGrey,
      roofType: 'gable',
      mats,
      stairTowers: true,
      showcase: true,
      worldPos: [-4, -55],
      walkable: W,
      stairSlots: [{ x: -14.5, halfW: 1.35 }, { x: 14.5, halfW: 1.35 }],
      doorXsByFloor: [b3F0Doors, b3UpperDoors, b3UpperDoors],
      partitionXsByFloor: [b3F0Parts, b3UpperParts, b3UpperParts],
    });
    buildBuilding3Interior(b3, mats, handles);
    b3.position.set(-4, 0, -55);
    enableShadows(b3);
    tagClickable(b3, 'building-3', handles);
    scene.add(b3);
  }

  // 3.7 อาคาร 4 (ตึกคอมพิวเตอร์ 3 ชั้น สีฟ้าอ่อน — บันไดทางขึ้นภายในอาคารซ้าย-ขวาครบ 3 ชั้น + เดินเข้าห้องได้)
  {
    const b4F0Doors = [-15, -9, -3, 3, 9, 15];
    const b4F0Parts = [-18, -12, -6, 0, 6, 12, 18];
    const b4F1Doors = [-15.75, -11.25, -6.75, -2.25, 2.25, 6.75, 11.25, 15.75];
    const b4F1Parts = [-18, -13.5, -9, -4.5, 0, 4.5, 9, 13.5, 18];
    const b4F2Doors = [-14.4, -7.2, 0, 7.2, 14.4];
    const b4F2Parts = [-18, -10.8, -3.6, 3.6, 10.8, 18];
    const b4 = createSchoolBuilding({
      width: 42,
      depth: 8.5,
      floors: 3,
      floorHeight: 3.1,
      wallMat: mats.wallLightBlue,
      trimMat: mats.wallWhite,
      roofMat: mats.roofDarkGrey,
      roofType: 'gable',
      mats,
      showcase: true,
      worldPos: [-9, -84.5],
      walkable: W,
      stairSlots: [{ x: -19.5, halfW: 1.35 }, { x: 19.5, halfW: 1.35 }],
      doorXsByFloor: [b4F0Doors, b4F1Doors, b4F2Doors],
      partitionXsByFloor: [b4F0Parts, b4F1Parts, b4F2Parts],
    });
    buildBuilding4Interior(b4, mats, handles);
    b4.position.set(-9, 0, -84.5);
    enableShadows(b4);
    tagClickable(b4, 'building-4', handles);
    scene.add(b4);
  }

  // 3.7.5 คาเฟ่ซันดิว & ลานยาวโต๊ะกลม + ต้นไม้ (หน้าอาคาร 4)
  {
    // คาเฟ่ซันดิว เล็ก 1 คาเฟ่ (ฝั่งซ้ายหน้าอาคาร 4)
    const cafe = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.3, 6.2), mats.plazaTile);
    plinth.position.y = 0.15;
    cafe.add(plinth);

    const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.95, 5.0), mats.wallWoodDark);
    lowerWall.position.y = 0.78;
    cafe.add(lowerWall);

    const glassUpper = new THREE.Mesh(new THREE.BoxGeometry(6.9, 1.9, 4.7), mats.windowGlass);
    glassUpper.position.y = 2.15;
    cafe.add(glassUpper);

    // Corner columns & cream roof fascia
    for (const [cx, cz] of [[-3.45, -2.35], [3.45, -2.35], [-3.45, 2.35], [3.45, 2.35]]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.9, 0.32), mats.wallCream);
      col.position.set(cx, 1.75, cz);
      cafe.add(col);
    }

    const roof = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.35, 5.8), mats.roofTeal);
    roof.position.y = 3.25;
    roof.rotation.x = 0.06;
    cafe.add(roof);

    // Front awning & "คาเฟ่ซันดิว" sign
    const awning = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.16, 1.4), mats.roofOrangeTile);
    awning.position.set(0, 2.55, 3.0);
    awning.rotation.x = 0.18;
    cafe.add(awning);

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(5.2, 1.2, 0.22), mats.sundewCafeSignMat);
    signBoard.position.set(0, 3.85, 2.65);
    cafe.add(signBoard);

    // Warm Edison cafe bulbs inside Sundew Cafe glass & sign bar
    for (const bx of [-2.0, 0, 2.0]) {
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), mats.cafeGlowMat);
      bulb.position.set(bx, 2.7, 0.4);
      bulb.userData.noShadow = true;
      cafe.add(bulb);
      addHalo(cafe, bx, 2.7, 0.4, 0.65, mats.haloWarmMat);
    }
    const sundewStrip = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.1, 0.22), mats.cafeGlowMat);
    sundewStrip.position.set(0, 2.42, 3.0);
    sundewStrip.userData.noShadow = true;
    cafe.add(sundewStrip);

    cafe.position.set(-13.8, 0, -68.5);
    enableShadows(cafe);
    tagClickable(cafe, 'sundew-cafe', handles);
    scene.add(cafe);

    // ด้านขวาคาเฟ่ซันดิว: ลานยาว + โต๊ะกลมหลายตัว + ต้นไม้ + เสาไฟคาเฟ่
    const plaza = new THREE.Group();
    const plazaDeck = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.24, 8.8), mats.plazaTile);
    plazaDeck.position.y = 0.12;
    plazaDeck.receiveShadow = true;
    plaza.add(plazaDeck);

    // Warm brick border curbs along long plaza
    for (const bz of [-4.25, 4.25]) {
      const curb = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.3, 0.28), mats.wallPeachBrick);
      curb.position.set(0, 0.15, bz);
      plaza.add(curb);
    }

    // 6 Round Table Seating Sets along the long plaza
    const tableSpots: [number, number][] = [
      [-6.8, -1.7],
      [-6.8, 1.8],
      [-2.3, 1.6],
      [1.8, -1.7],
      [5.5, 1.7],
      [8.2, -1.6],
    ];
    registerBoxFloor(W, 0, 0, 19.6, 8.8, 0.24, 1.2, -68.5);
    for (const [tx, tz] of tableSpots) {
      const tableSet = createRoundTableSet(mats);
      tableSet.position.set(tx, 0.24, tz);
      plaza.add(tableSet);
      registerBoxWall(W, tx, tz, 1.65, 1.65, 0.24, 1.4, 1.2, -68.5);
      registerSeat(W, `sundew-${tx}-${tz}-n`, 'ที่นั่งลานคาเฟ่ซันดิว', tx, 0.48, tz - 1.12, 0, 1.2, -68.5);
      registerSeat(W, `sundew-${tx}-${tz}-s`, 'ที่นั่งลานคาเฟ่ซันดิว', tx, 0.48, tz + 1.12, Math.PI, 1.2, -68.5);
    }

    // Warm garden lamp posts along Sundew Cafe plaza (cleanly spaced clear of trees)
    for (const [lx, lz] of [[-7.6, -3.5], [-1.0, 3.5], [1.6, -3.5], [8.8, 0.2]] as [number, number][]) {
      const pLamp = createStreetLamp('park');
      pLamp.position.set(lx, 0.24, lz);
      pLamp.scale.setScalar(0.75);
      plaza.add(pLamp);
    }

    // Shade trees along the long plaza
    const plazaTrees: [number, number, number][] = [
      [-8.3, 3.3, 0.88],
      [-2.8, -3.2, 0.95],
      [2.6, 3.3, 0.9],
      [8.4, 3.2, 0.92],
      [5.0, -3.3, 0.85],
    ];
    plazaTrees.forEach(([tx, tz, sc], idx) => {
      const tree = createTreeGroup(mats, sc, idx);
      tree.position.set(tx, 0.24, tz);
      plaza.add(tree);
    });

    plaza.position.set(1.2, 0, -68.5);
    enableShadows(plaza);
    tagClickable(plaza, 'sundew-plaza', handles);
    scene.add(plaza);
  }

  // 3.8 อาคารชั่วคราว 1 ชั้น (8 ห้อง)
  {
    const g = new THREE.Group();
    const w = 32;
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 3.4, 6.2), mats.wallCream);
    body.position.y = 1.7;
    g.add(body);
    // 8 classroom bays + corridor eave lights
    for (let i = 0; i < 8; i++) {
      const bx = -w / 2 + 2 + i * 4;
      const win = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.3, 6.35), mats.windowGlass);
      win.position.set(bx, 1.9, 0);
      g.add(win);

      const tubeF = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.09, 0.18), mats.buildingLightMat);
      tubeF.position.set(bx, 3.2, 3.22);
      tubeF.userData.noShadow = true;
      g.add(tubeF);
    }
    const roof = createGableRoof(7.6, 1.6, w + 1.4, mats.roofTeal);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 3.4;
    g.add(roof);

    g.position.set(-4, 0, -95.0);
    enableShadows(g);
    tagClickable(g, 'temp-building', handles);
    scene.add(g);
  }

  // =========================================================
  // 4. โซนซ้าย: Heart Check-in, Dome 2, Building 5 (7F), Council, Bank, Bridgestone, Infirmary, Guidance
  // =========================================================

  // 4.1 จุดเช็คอินรูปหัวใจสีแดง + NANGRONG
  {
    const g = new THREE.Group();
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(13, 0.26, 7.5), mats.plazaTile);
    plaza.position.y = 0.13;
    g.add(plaza);

    // Giant cute red heart sculpture
    const heart = createHeartMesh(mats.heartRed, 1.85);
    heart.position.set(3.2, 2.35, 0.5);
    g.add(heart);

    // "NANGRONG" white 3D letter blocks
    const letters = 'NANGRONG';
    for (let i = 0; i < letters.length; i++) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(0.65, 1.45, 0.45), mats.wallWhite);
      block.position.set(-4.6 + i * 0.85, 1.0, 0.8);
      g.add(block);
      const topDot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.25, 0.5), mats.heartRed);
      topDot.position.set(-4.6 + i * 0.85, 1.8, 0.8);
      g.add(topDot);
    }

    // Two wooden benches
    registerBoxFloor(W, 0, 0, 13, 7.5, 0.26, -47, 26);
    for (const bx of [-2.4, 0.8]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.8), mats.wallWoodDark);
      bench.position.set(bx, 0.5, -1.8);
      g.add(bench);
      registerBoxWall(W, bx, -1.8, 2.2, 0.8, 0.26, 1.0, -47, 26);
      registerSeat(W, `heart-bench-${bx}`, 'ม้านั่งจุดเช็คอินหัวใจ', bx, 0.51, -1.8, 0, -47, 26);
    }

    g.position.set(-47, 0, 26);
    enableShadows(g);
    tagClickable(g, 'checkin-heart', handles);
    scene.add(g);
  }

  // 4.2 โดม 2 & สนามบาสเกตบอล + ที่นั่งดูข้างสนาม (ย้ายที่นั่งมาฝั่งตรงข้ามด้านหน้า)
  {
    const g = new THREE.Group();
    const spanW = 18;
    const len = 25;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(spanW + 1, 0.2, len + 1), mats.pavement);
    floor.position.y = 0.1;
    g.add(floor);

    // Basketball court surface shifted away from front bleachers
    const courtBox = new THREE.Mesh(new THREE.BoxGeometry(20, 0.06, 12.5), mats.basketballCourtMat);
    courtBox.rotation.y = Math.PI / 2;
    courtBox.position.set(1.0, 0.22, 0);
    g.add(courtBox);

    // 2 Basketball hoops with orange rims
    for (const hz of [-9.2, 9.2]) {
      const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.5, 6), mats.steelBlue);
      stanchion.position.set(1.0, 1.8, hz);
      g.add(stanchion);
      const board = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.1, 0.15), mats.wallWhite);
      board.position.set(1.0, 3.2, hz + (hz < 0 ? 0.5 : -0.5));
      g.add(board);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 10), mats.safetyOrange);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(1.0, 2.88, hz + (hz < 0 ? 0.88 : -0.88));
      g.add(rim);
    }

    // Active Basketball Match inside Dome 2 (3 vs 3 + orange basketball)
    const dome2Ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), mats.basketballMat);
    dome2Ball.position.set(1.0, 0.53, 0);
    g.add(dome2Ball);

    const dome2BallEntry: AnimatedSportBall = {
      mesh: dome2Ball,
      mode: 'rally',
      sport: 'basketball',
      waypoints: [
        [-1.2, 0.53, -5.5],
        [2.8, 0.53, -2.0],
        [3.2, 0.53, 3.2],
        [0.6, 0.53, 5.4],
        [1.0, 3.05, 8.32],
        [1.2, 0.53, 6.2],
        [-2.0, 0.53, 1.5],
        [-1.5, 0.53, -4.2],
        [1.8, 0.53, -5.6],
        [1.0, 3.05, -8.32],
      ],
      arcHeight: 1.35,
      speed: 1.45,
      progress: 0.2,
    };
    handles.sportBalls.push(dome2BallEntry);
    const [d2H1x, d2H1z] = transformXZ(1.0, -8.32, -40, 5, Math.PI / 2);
    const [d2H2x, d2H2z] = transformXZ(1.0, 8.32, -40, 5, Math.PI / 2);
    const [d2MinX, d2MinZ] = transformXZ(-5.25, -10, -40, 5, Math.PI / 2);
    const [d2MaxX, d2MaxZ] = transformXZ(7.25, 10, -40, 5, Math.PI / 2);
    handles.interactiveBasketballs.push({
      ball: dome2BallEntry,
      courtMinX: Math.min(d2MinX, d2MaxX),
      courtMaxX: Math.max(d2MinX, d2MaxX),
      courtMinZ: Math.min(d2MinZ, d2MaxZ),
      courtMaxZ: Math.max(d2MinZ, d2MaxZ),
      floorY: 0.25,
      hoopsWorld: [
        [d2H1x, 2.88, d2H1z],
        [d2H2x, 2.88, d2H2z],
      ],
      homeLocalPos: new THREE.Vector3(1.0, 0.53, 0),
    });

    const dome2Players: [number, number, number, number, number][] = [
      [-1.4, -4.2, 0xf97316, 0x18181b, 0.0],
      [3.1, -1.5, 0xf97316, 0x18181b, 1.1],
      [0.8, 4.8, 0xf97316, 0x18181b, 2.3],
      [-0.8, -1.8, 0x1d4ed8, 0xffffff, 0.7],
      [2.6, 2.8, 0x1d4ed8, 0xffffff, 1.9],
      [-1.8, 5.2, 0x1d4ed8, 0xffffff, 3.1],
    ];
    dome2Players.forEach(([px, pz, jCol, sCol, ph], idx) => {
      const fig = createAthleteFigure(jCol, sCol, mats, 1.05);
      fig.group.position.set(px, 0.25, pz);
      g.add(fig.group);
      handles.sportPlayers.push({
        mesh: fig.group,
        homePos: new THREE.Vector3(px, 0.25, pz),
        moveAmpX: 1.35,
        moveAmpZ: 2.0,
        speed: 1.5 + (idx % 3) * 0.25,
        phase: ph,
        jumpAmp: idx % 2 === 0 ? 0.36 : 0.18,
        jumpSpeed: 1.7,
        pose: 'basket',
        faceTarget: dome2Ball,
        armL: fig.armL,
        armR: fig.armR,
        legL: fig.legL,
        legR: fig.legR,
        sport: 'basketball',
        activePos: new THREE.Vector3(px, 0.25, pz),
        bounds: { minX: -4.2, maxX: 6.2, minZ: -8.6, maxZ: 8.6 },
      });
    });

    // Blue tiered bleachers moved to opposite side (-X local -> +Z front road side)
    registerBoxFloor(W, 0, 0, spanW + 1, len + 1, 0.20, -40, 5, Math.PI / 2);
    for (let tier = 0; tier < 3; tier++) {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.45, 18), mats.steelBlue);
      seat.position.set(-6.0 - tier * 1.1, 0.45 + tier * 0.55, 0);
      g.add(seat);
    }
    registerRamp(W, -7.1, 0, 3.3, 18, 'x', 1.78, 0.58, -40, 5, Math.PI / 2);
    registerSeat(W, 'dome2-seat-0', 'อัฒจันทร์โดม 2', -6.0, 0.44, 0, Math.PI / 2, -40, 5, Math.PI / 2);
    registerSeat(W, 'dome2-seat-1', 'อัฒจันทร์โดม 2', -7.1, 0.99, 4.2, Math.PI / 2, -40, 5, Math.PI / 2);

    // Spectators cheering from Dome 2 bleachers
    for (const [sz, tier, col] of [
      [-5.5, 0, 0xfef08a],
      [-1.5, 1, 0xffffff],
      [2.5, 1, 0x93c5fd],
      [5.8, 2, 0xfda4af],
      [-3.5, 2, 0xffffff],
    ] as [number, number, number][]) {
      const spec = createAthleteFigure(col, 0x1e293b, mats, 0.92);
      spec.group.position.set(-6.0 - tier * 1.1, 0.65 + tier * 0.55, sz);
      spec.group.rotation.y = Math.PI / 2;
      g.add(spec.group);
      handles.students.push({
        mesh: spec.group,
        basePos: spec.group.position.clone(),
        phase: sz,
      });
    }

    // Steel columns
    for (let z = -len / 2 + 1.5; z <= len / 2 - 1.5; z += 5.5) {
      for (const px of [-spanW / 2 + 0.4, spanW / 2 - 0.4]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 7.2, 0.45), mats.steelBlue);
        col.position.set(px, 3.6, z);
        g.add(col);
      }
    }

    // Curved blue barrel roof
    const domeRoof = createBarrelRoof(spanW + 1.4, 4.8, len + 1.2, mats.roofBlueMetal);
    domeRoof.position.y = 7.2;
    g.add(domeRoof);

    // High-bay stadium floodlight panels inside Dome 2 roof
    for (const lz of [-7.5, -2.5, 2.5, 7.5]) {
      const housing = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.2, 1.2), mats.wallMatteBlack);
      housing.position.set(1.0, 10.65, lz);
      g.add(housing);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.14, 0.95), mats.domeLightMat);
      panel.position.set(1.0, 10.52, lz);
      panel.userData.noShadow = true;
      g.add(panel);
      addHalo(g, 1.0, 10.4, lz, 1.15, mats.haloCoolMat, true, 'dome');
    }

    // Side banner "โรงเรียนรางวัลพระราชทาน..." facing front road (+Z after rotation)
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.3, len), mats.dome2FasciaMat);
    fascia.position.set(-spanW / 2 - 0.35, 7.0, 0);
    g.add(fascia);

    // Front directory sign board
    const dirSign = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.8, 0.25), mats.dome2FasciaMat);
    dirSign.position.set(-spanW / 2 + 1.5, 1.9, len / 2 + 1.4);
    g.add(dirSign);

    g.rotation.y = Math.PI / 2;
    g.position.set(-40, 0, 5);
    enableShadows(g);
    tagClickable(g, 'dome-2', handles);
    scene.add(g);
  }

  // 4.2.1 สวนขนาดเล็ก + ป้ายน้ำตกสีเทาเข้ม โลโก้โรงเรียนนางรอง (ฝั่งซ้ายหน้าอาคาร 5)
  {
    const g = new THREE.Group();

    // Small landscaped garden lawn base & stone path
    const lawn = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 8.8), mats.grassCampus);
    lawn.position.y = 0.08;
    g.add(lawn);

    const stoneBorder = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.28, 3.2), mats.rockGrey);
    stoneBorder.position.set(0, 0.18, 0.6);
    g.add(stoneBorder);

    // Water basin pool at base of waterfall sign
    const pool = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.34, 2.3), mats.waterfallStream);
    pool.position.set(0, 0.22, 0.7);
    g.add(pool);

    // Dark-grey waterfall wall backing with Nangrong School logo in the center
    const wallFrame = new THREE.Mesh(new THREE.BoxGeometry(6.6, 4.5, 1.15), mats.roofDarkGrey);
    wallFrame.position.set(0, 2.4, -1.1);
    g.add(wallFrame);

    const topLedge = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.35, 1.45), mats.wallConcrete);
    topLedge.position.set(0, 4.78, -1.1);
    g.add(topLedge);

    const logoPanel = new THREE.Mesh(new THREE.BoxGeometry(6.1, 4.0, 0.18), mats.bldg5WaterfallMat);
    logoPanel.position.set(0, 2.4, -0.48);
    g.add(logoPanel);

    // Cascading water streams on left & right flanks of the logo wall
    for (const wx of [-2.55, 2.55]) {
      const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.85, 4.05, 0.14), mats.waterfallStream);
      sheet.position.set(wx, 2.35, -0.32);
      g.add(sheet);

      for (let d = 0; d < 5; d++) {
        const drop = new THREE.Mesh(
          new THREE.BoxGeometry(0.22, 0.42, 0.18),
          d % 2 === 0 ? mats.waterfallFoam : mats.waterfallStream
        );
        drop.position.set(wx + ((d % 2) - 0.5) * 0.24, 0.65 + d * 0.7, -0.2);
        g.add(drop);
        handles.waterfallDrops.push({
          mesh: drop,
          speed: 2.3 + (d % 3) * 0.45,
          minY: 0.42,
          maxY: 4.25,
        });
      }

      const splash = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 0), mats.waterfallFoam);
      splash.position.set(wx, 0.48, -0.05);
      g.add(splash);
      handles.waterfallSplashes.push({ mesh: splash, phase: wx });
    }

    // Center overflow water lip & splashes
    for (let sx = -1.4; sx <= 1.4; sx += 0.7) {
      const cSplash = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), mats.waterfallFoam);
      cSplash.position.set(sx, 0.44, 0.02);
      g.add(cSplash);
      handles.waterfallSplashes.push({ mesh: cSplash, phase: sx * 1.4 });
    }

    // Cute garden bushes & rocks flanking the small garden
    for (const [bx, bz, s] of [
      [-3.9, 2.6, 0.7], [-4.1, -1.8, 0.8], [3.9, 2.6, 0.72], [4.1, -1.8, 0.78], [-2.1, 3.0, 0.55], [2.1, 3.0, 0.55],
    ] as [number, number, number][]) {
      const bush = new THREE.Mesh(
        new THREE.IcosahedronGeometry(s, 0),
        bx < 0 ? mats.foliageLight : mats.foliageDark
      );
      bush.position.set(bx, 0.55 * s + 0.14, bz);
      g.add(bush);
    }

    // Garden wooden bench
    const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.48, 0.8), mats.wallWoodDark);
    bench.position.set(0, 0.42, 3.1);
    g.add(bench);

    // Accent lights illuminating waterfall logo plaque & pond
    for (const lx of [-2.0, 2.0]) {
      const uplight = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.22), mats.lampGlowMat);
      uplight.position.set(lx, 4.6, -0.35);
      uplight.userData.noShadow = true;
      g.add(uplight);
      addHalo(g, lx, 4.58, -0.25, 0.55, mats.haloWarmMat);
    }

    g.position.set(-50.2, 0, -9.6);
    enableShadows(g);
    tagClickable(g, 'bldg5-waterfall-garden', handles);
    scene.add(g);
  }

  // 4.2.1.5 ห้องประชุมสมาคมผู้ปกครองนักเรียน (อยู่ข้างซ้ายของตึกประชาสัมพันธ์ หน้าอาคาร 5)
  {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.35, 7.2), mats.plazaTile);
    plinth.position.y = 0.175;
    g.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(8.2, 3.6, 5.8), mats.wallPeachBrick);
    body.position.y = 2.15;
    g.add(body);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.28, 6.2), mats.wallCream);
    trim.position.y = 4.05;
    g.add(trim);

    // Wide translucent front meeting room glass + visible conference table inside
    const glass = new THREE.Mesh(new THREE.BoxGeometry(6.4, 2.0, 0.18), mats.clearGalleryGlass);
    glass.position.set(0, 2.15, 2.92);
    g.add(glass);

    const confTable = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.72, 1.5), mats.wallWoodDark);
    confTable.position.set(0, 0.72, 1.7);
    g.add(confTable);

    // Front veranda awning & columns
    const awning = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 1.65), mats.roofTeal);
    awning.position.set(0, 3.2, 3.65);
    g.add(awning);
    for (const px of [-3.1, 3.1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.0, 6), mats.wallCream);
      col.position.set(px, 1.68, 4.2);
      g.add(col);
    }

    const strip = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.1, 0.22), mats.buildingLightMat);
    strip.position.set(0, 3.05, 3.95);
    strip.userData.noShadow = true;
    g.add(strip);

    const hallSign = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.1, 0.2), mats.parentAssocSignMat);
    hallSign.position.set(0, 4.35, 3.2);
    g.add(hallSign);

    const roof = createHippedRoof(9.2, 1.9, 6.8, mats.roofTeal);
    roof.position.y = 4.18;
    g.add(roof);

    g.position.set(-40.1, 0, -9.8);
    enableShadows(g);
    tagClickable(g, 'parent-assoc-hall', handles);
    scene.add(g);
  }

  // 4.2.2 ตึกประชาสัมพันธ์ (ขยับมาด้านหน้าอีกหน่อย)
  {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.35, 7.4), mats.plazaTile);
    plinth.position.y = 0.175;
    g.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.5, 6.0), mats.wallCream);
    body.position.y = 2.1;
    g.add(body);

    const glass = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.9, 6.15), mats.windowGlass);
    glass.position.y = 2.1;
    g.add(glass);

    // Welcoming front awning & sign board
    const awning = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.22, 1.8), mats.roofLightBlueAwning);
    awning.position.set(0, 3.15, 3.75);
    g.add(awning);
    for (const px of [-3.1, 3.1]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 3.0, 6), mats.wallWhite);
      col.position.set(px, 1.65, 4.3);
      g.add(col);
    }

    const prStrip = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.1, 0.22), mats.buildingLightMat);
    prStrip.position.set(0, 3.0, 4.05);
    prStrip.userData.noShadow = true;
    g.add(prStrip);

    const prSign = new THREE.Mesh(new THREE.BoxGeometry(4.6, 1.05, 0.2), mats.prSignMat);
    prSign.position.set(0, 4.1, 3.15);
    g.add(prSign);

    const roof = createHippedRoof(9.8, 1.85, 7.2, mats.roofBlueMetal);
    roof.position.y = 3.85;
    g.add(roof);

    g.position.set(-29.8, 0, -9.8);
    enableShadows(g);
    tagClickable(g, 'pr-building', handles);
    scene.add(g);
  }

  // 4.3 อาคาร 5 (7 ชั้น สีอิฐเข้ม — บันไดทางขึ้นภายในฝั่งขวาครบชั้น 1,2,3,4,5,6,7 + เดินเข้าห้องได้)
  {
    const g = new THREE.Group();
    const b5ConfDoors = [-7.5, 1.5];
    const b5F2Doors = [-7.15, 1.35];
    const b5UpperDoors = [-9.7, -6.3, -2.9, 0.5, 3.9];
    const b5UpperParts = [-8.0, -4.6, -1.2, 2.2];
    const b5 = createSchoolBuilding({
      width: 24,
      depth: 10.5,
      floors: 7,
      floorHeight: 3.1,
      wallMat: mats.wallDarkBrick,
      trimMat: mats.wallCream,
      roofMat: mats.roofMaroon,
      roofType: 'flat',
      mats,
      stairTowers: false,
      showcase: true,
      worldPos: [-40, -20.5],
      walkable: W,
      stairSlots: [{ x: 7.55, halfW: 1.58 }],
      rightShaftPassage: true,
      doorXsByFloor: [
        b5ConfDoors,
        b5F2Doors,
        b5UpperDoors,
        b5UpperDoors,
        b5UpperDoors,
        b5UpperDoors,
        b5UpperDoors,
      ],
      partitionXsByFloor: [[], [-2.9], b5UpperParts, b5UpperParts, b5UpperParts, b5UpperParts, b5UpperParts],
    });
    buildBuilding5Interior(b5, mats, handles);
    g.add(b5);

    // Sleek elevator shaft at far-right bay (x=9.4..11.7), leaving x=5.97..9.13 open for the 7-floor internal staircase!
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(2.3, 24.5, 8.2), mats.wallCream);
    shaft.position.set(10.55, 12.25, -1.0);
    g.add(shaft);
    registerBoxWall(W, 10.55, -1.0, 2.3, 8.2, 0.5, 24.5, -40, -20.5);

    for (const px of [9.5, 11.6]) {
      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.38, 22.8, 0.38), mats.wallCream);
      pier.position.set(px, 11.9, 5.55);
      g.add(pier);
    }

    // Elevator lobby glass panels & floor lights on all 7 floors
    for (let f = 0; f < 7; f++) {
      const fy = 0.5 + f * 3.1 + 1.6;
      const lobbyFront = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.15, 0.16), mats.schoolBuildingWindowMat);
      lobbyFront.position.set(10.55, fy, 3.15);
      g.add(lobbyFront);
      const lobbyLamp = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.16), mats.schoolBuildingLightMat);
      lobbyLamp.position.set(10.55, fy + 1.25, 4.65);
      lobbyLamp.userData.noShadow = true;
      g.add(lobbyLamp);
    }

    // Top school name plaque "โรงเรียนนางรอง" (สีน้ำเงิน)
    const topSign = new THREE.Mesh(new THREE.BoxGeometry(10, 2.2, 0.3), mats.bldg5SignMat);
    topSign.position.set(-2, 20.5, 5.45);
    g.add(topSign);
    const topSignLight = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.12, 0.28), mats.schoolBuildingLightMat);
    topSignLight.position.set(-2, 21.75, 5.55);
    topSignLight.userData.noShadow = true;
    g.add(topSignLight);

    // 6th-floor right-side "โรงเรียนนางรอง" blue sign mounted on outer lobby spandrel beam above Floor 6 walkway
    const right6FrontSign = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 0.22), mats.bldg5SignMat);
    right6FrontSign.position.set(8.5, 18.9, 6.48);
    g.add(right6FrontSign);

    const right6SideSign = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.7, 0.22), mats.bldg5SignMat);
    right6SideSign.rotation.y = Math.PI / 2;
    right6SideSign.position.set(11.16, 17.55, -1.0);
    g.add(right6SideSign);

    // Central gold emblem
    const emblem = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.25, 12), mats.goldTrim);
    emblem.rotation.x = Math.PI / 2;
    emblem.position.set(-1.5, 14.2, 5.45);
    g.add(emblem);

    g.position.set(-40, 0, -20.5);
    enableShadows(g);
    tagClickable(g, 'building-5', handles);
    scene.add(g);
  }

  // 4.4 ห้องสภา, ธนาคารโรงเรียน (ป้ายชมพู+เคาน์เตอร์ฝากถอน), ศูนย์บริสโตน (วิทย์+ทดลอง+อนาโตมี่)
  const buildOneStoryUnit = (
    id: string,
    x: number,
    z: number,
    w: number,
    d: number,
    wallMat: THREE.Material,
    roofMat: THREE.Material,
    showcase = false
  ) => {
    const g = new THREE.Group();
    if (showcase) {
      const floorSlab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, d), mats.plazaTile);
      floorSlab.position.y = 0.11;
      const backWall = new THREE.Mesh(new THREE.BoxGeometry(w, 3.2, 0.22), wallMat);
      backWall.position.set(0, 1.6, -d / 2 + 0.11);
      const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.2, d), wallMat);
      sideL.position.set(-w / 2 + 0.11, 1.6, 0);
      const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3.2, d), wallMat);
      sideR.position.set(w / 2 - 0.11, 1.6, 0);
      const frontDado = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.62, 0.18), wallMat);
      frontDado.position.set(0, 0.42, d / 2 - 0.08);
      const frontGlass = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 2.35, 0.08), mats.clearGalleryGlass);
      frontGlass.position.set(0, 1.9, d / 2 - 0.08);
      frontGlass.renderOrder = 2;
      frontGlass.userData.noShadow = true;
      const intLight = new THREE.Mesh(new THREE.BoxGeometry(w * 0.65, 0.09, 0.22), mats.buildingLightMat);
      intLight.position.set(0, 3.05, 0);
      intLight.userData.noShadow = true;
      g.add(floorSlab, backWall, sideL, sideR, frontDado, frontGlass, intLight);
    } else {
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, 3.2, d), wallMat);
      body.position.y = 1.6;
      g.add(body);
      const win = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 1.2, d + 0.16), mats.windowGlass);
      win.position.y = 1.85;
      g.add(win);
    }

    // Front & back corridor eave LED tubes
    const tubeF = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.09, 0.18), mats.buildingLightMat);
    tubeF.position.set(0, 3.02, d / 2 + 0.14);
    tubeF.userData.noShadow = true;
    g.add(tubeF);
    const tubeB = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.09, 0.18), mats.buildingLightMat);
    tubeB.position.set(0, 3.02, -d / 2 - 0.14);
    tubeB.userData.noShadow = true;
    g.add(tubeB);

    const roof = createGableRoof(d + 1.4, 1.5, w + 1.2, roofMat);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 3.2;
    g.add(roof);

    g.position.set(x, 0, z);
    enableShadows(g);
    tagClickable(g, id, handles);
    scene.add(g);
    return g;
  };

  buildOneStoryUnit('council-room', -48.5, -40, 7.5, 6.2, mats.wallCream, mats.roofMaroon);

  // 4.4.5 ตู้กดน้ำดื่ม น้ำโค้ก และขนม 3 ตู้ (ด้านซ้ายของห้องสภา หันหน้าออกสู่ถนน)
  {
    const vmGroup = new THREE.Group();
    const vmPad = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.14, 5.3), mats.plazaTile);
    vmPad.position.set(0, 0.07, 0);
    vmGroup.add(vmPad);

    const vmCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.14, 5.4), mats.roofLightBlueAwning);
    vmCanopy.position.set(-0.08, 2.38, 0);
    vmGroup.add(vmCanopy);

    const specs: { z: number; bodyMat: THREE.Material; frontMat: THREE.Material }[] = [
      { z: -1.6, bodyMat: mats.steelBlue, frontMat: mats.vendingWaterMat },
      { z: 0.0, bodyMat: mats.heartRed, frontMat: mats.vendingColaMat },
      { z: 1.6, bodyMat: mats.wallMatteBlack, frontMat: mats.vendingSnackMat },
    ];
    for (const sp of specs) {
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.98, 1.15), sp.bodyMat);
      cabinet.position.set(0.06, 1.13, sp.z);
      const front = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.78, 1.02), sp.frontMat);
      front.position.set(-0.42, 1.15, sp.z);
      front.userData.noShadow = true;
      const tray = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 0.85), mats.wallMatteBlack);
      tray.position.set(-0.44, 0.42, sp.z);
      vmGroup.add(cabinet, front, tray);
    }

    vmGroup.position.set(-53.25, 0, -40);
    enableShadows(vmGroup);
    tagClickable(vmGroup, 'council-room', handles);
    scene.add(vmGroup);

    handles.edibleFoods.push(
      { id: 'food-vm-water', label: 'น้ำดื่มเย็นๆ (ตู้กด)', worldPos: new THREE.Vector3(-54.0, 0.16, -41.6) },
      { id: 'food-vm-cola', label: 'น้ำโค้กเย็นชื่นใจ (ตู้กด)', worldPos: new THREE.Vector3(-54.0, 0.16, -40.0) },
      { id: 'food-vm-snack', label: 'ขนมกรุบกรอบ (ตู้กด)', worldPos: new THREE.Vector3(-54.0, 0.16, -38.4) }
    );
  }
  {
    const bank = buildOneStoryUnit('school-bank', -39, -40, 7.5, 6.2, mats.wallWhite, mats.pinkBankMat, true);
    const bankSign = new THREE.Mesh(new THREE.BoxGeometry(6.6, 1.35, 0.22), mats.schoolBankSignMat);
    bankSign.position.set(0, 3.75, 3.25);
    bank.add(bankSign);
    buildSchoolBankInterior(bank, mats, handles);
  }
  {
    const bs = buildOneStoryUnit('bridgestone', -29.5, -40, 7.5, 6.2, mats.wallWhite, mats.roofLightBlueAwning, true);
    buildBridgestoneInterior(bs, mats);
  }

  // 4.5 ห้องพยาบาล & ห้องแนะแนว (ข้างกันติดถนนคอนกรีต)
  {
    const inf = buildOneStoryUnit('infirmary', -43, -55, 9.5, 7.0, mats.wallWhite, mats.roofSilverMetal);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.0, 0.25), mats.infirmaryCrossMat);
    cross.position.set(0, 2.3, 3.62);
    inf.add(cross);
  }
  {
    const guid = buildOneStoryUnit('guidance', -30.5, -55, 9.5, 7.0, mats.wallCream, mats.roofTeal);
    // Light-blue covered walkway along Guidance facing Building 3 (photo 7) + ceiling LED tubes
    const canopy = createBarrelRoof(2.2, 0.75, 11.5, mats.roofLightBlueAwning);
    canopy.position.set(5.4, 2.4, 0);
    guid.add(canopy);
    for (const cz of [-3.6, 0, 3.6]) {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 1.8), mats.buildingLightMat);
      tube.position.set(5.4, 2.72, cz);
      tube.userData.noShadow = true;
      guid.add(tube);
    }
  }

  // 4.6 โรงจอดรถยนต์ชิดกำแพงฝั่งซ้าย (ขยายความยาวเพิ่มขึ้น 6 ช่องจอด พร้อมรถจอดและรถกำลังเข้าจอด)
  {
    const g = new THREE.Group();
    const garageW = 6.2;
    const garageLen = 28.2;

    // Paved asphalt/concrete parking apron flush against the West brick wall
    const apron = new THREE.Mesh(new THREE.BoxGeometry(garageW + 0.5, 0.14, garageLen + 1.0), mats.pavement);
    apron.position.set(0, 0.07, 0);
    apron.receiveShadow = true;
    g.add(apron);

    // Asphalt entrance approach & sloped ramp connecting West Road (x=-60) up into the garage apron
    const approachApron = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.14, garageLen + 0.8), mats.road);
    approachApron.position.set(garageW / 2 + 0.9, 0.07, 0);
    approachApron.receiveShadow = true;
    g.add(approachApron);

    const entryRamp = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.08, garageLen + 0.4), mats.wallConcrete);
    entryRamp.position.set(garageW / 2 + 0.25, 0.11, 0);
    entryRamp.rotation.z = 0.09;
    entryRamp.receiveShadow = true;
    g.add(entryRamp);

    // Yellow-black ramp edge markings + entry arrow chevrons along the driveway threshold
    for (let rz = -12.6; rz <= 12.6; rz += 1.4) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.02, 0.72),
        Math.round(rz * 10) % 28 === 0 ? mats.goldTrim : mats.wallMatteBlack
      );
      strip.position.set(garageW / 2 + 0.35, 0.155, rz);
      g.add(strip);
    }

    // Complete U-shaped parking bay lines (เส้นจอดรถ 6 ช่องจอด)
    for (let bz = -12.6; bz <= 12.6; bz += 4.2) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.02, 0.16), mats.wallWhite);
      line.position.set(0.35, 0.15, bz);
      g.add(line);
    }
    const backLine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 25.36), mats.wallWhite);
    backLine.position.set(-2.0, 0.15, 0);
    const frontDashLine = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.02, 25.36), mats.goldTrim);
    frontDashLine.position.set(2.7, 0.15, 0);
    g.add(backLine, frontDashLine);

    for (let i = 0; i < 6; i++) {
      const bayZ = -10.5 + i * 4.2;
      const stop = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.1, 1.8), mats.wallMatteBlack);
      stop.position.set(-1.55, 0.19, bayZ);
      const stopAccent = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.9), mats.goldTrim);
      stopAccent.position.set(-1.55, 0.19, bayZ);
      const arrowStem = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.02, 0.18), mats.wallWhite);
      arrowStem.position.set(3.65, 0.15, bayZ);
      const arrowHead = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.02, 0.45), mats.wallWhite);
      arrowHead.position.set(3.15, 0.15, bayZ);
      g.add(stop, stopAccent, arrowStem, arrowHead);
    }

    // Steel columns along wall side & road side supporting sloped metal carport roof
    for (let pz = -garageLen / 2 + 1.2; pz <= garageLen / 2 - 1.2; pz += 5.1) {
      const colWall = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.65, 6), mats.steelSilver);
      colWall.position.set(-garageW / 2 + 0.35, 1.325, pz);
      g.add(colWall);

      const colRoad = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 3.05, 6), mats.steelSilver);
      colRoad.position.set(garageW / 2 - 0.35, 1.525, pz);
      g.add(colRoad);
    }

    // Sloped carport metal roof & blue front fascia trim
    const roof = new THREE.Mesh(new THREE.BoxGeometry(garageW + 0.8, 0.18, garageLen + 1.2), mats.roofSilverMetal);
    roof.position.set(0, 2.95, 0);
    roof.rotation.z = 0.08;
    g.add(roof);

    const fascia = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.34, garageLen + 1.25), mats.steelBlue);
    fascia.position.set(garageW / 2 + 0.32, 3.12, 0);
    g.add(fascia);

    // Ceiling LED strip lights inside West-wall car garage
    for (const lz of [-11.5, -6.9, -2.3, 2.3, 6.9, 11.5]) {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 2.2), mats.garageLightMat);
      tube.position.set(0.3, 2.78, lz);
      tube.userData.noShadow = true;
      g.add(tube);
      addHalo(g, 0.3, 2.72, lz, 0.68, mats.haloCoolMat, true, 'garage');
    }

    // 5 Cars neatly parked inside bays along the wall (center bay -2.1 left open for moving car) — all driveable!
    const parkedCars: [number, number, number, string][] = [
      [-10.5, 0xf8fafc, Math.PI, 'รถเก๋งสีขาว (โรงจอดรถยนต์)'],
      [-6.3, 0x3b82f6, Math.PI, 'รถเก๋งสีน้ำเงิน (โรงจอดรถยนต์)'],
      [2.1, 0x10b981, 0, 'รถเก๋งสีเขียว (โรงจอดรถยนต์)'],
      [6.3, 0x1e293b, 0, 'รถเก๋งสีดำ (โรงจอดรถยนต์)'],
      [10.5, 0xef4444, Math.PI, 'รถเก๋งสีแดง (โรงจอดรถยนต์)'],
    ];
    for (const [cz, col, rotY, label] of parkedCars) {
      const car = createLowPolyCar(col, mats);
      const wx = -67.1;
      const wy = 0.14;
      const wz = -44.4 + cz;
      car.position.set(wx, wy, wz);
      car.rotation.y = rotY;
      enableShadows(car);
      scene.add(car);
      handles.driveableCars.push({
        mesh: car,
        homePos: new THREE.Vector3(wx, wy, wz),
        homeYaw: rotY,
        label,
        vehicleType: 'car',
      });
    }

    g.position.set(-67.2, 0, -44.4);
    enableShadows(g);
    tagClickable(g, 'left-car-garage', handles);
    scene.add(g);

    // 4.6.5 สวนหย่อมยาวติดกำแพงฝั่งซ้ายตั้งแต่หน้าโรงเรียนยาวไปจนถึงโรงรถ (ต้นไม้เล็ก & ดอกไม้)
    {
      const wg = new THREE.Group();
      const stripLen = 100.0; // z = -28.0 .. +72.0 (stops cleanly right before garage apron at z = -29.8)
      const stripW = 4.6;

      // Rich green garden turf & clean light-brick planter curbs
      const gardenTurf = new THREE.Mesh(new THREE.BoxGeometry(stripW, 0.12, stripLen), mats.grassCampus);
      gardenTurf.position.set(0, 0.06, 0);
      gardenTurf.receiveShadow = true;
      wg.add(gardenTurf);

      for (const cx of [-stripW / 2 - 0.1, stripW / 2 + 0.1]) {
        const curb = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, stripLen + 0.36), mats.wallPeachBrick);
        curb.position.set(cx, 0.1, 0);
        wg.add(curb);
      }
      for (const cz of [-stripLen / 2 - 0.1, stripLen / 2 + 0.1]) {
        const endCurb = new THREE.Mesh(new THREE.BoxGeometry(stripW + 0.42, 0.2, 0.22), mats.wallPeachBrick);
        endCurb.position.set(0, 0.1, cz);
        wg.add(endCurb);
      }

      // World Z -> local Z helper (wg center is z = +22.0)
      const existingBigTreeWorldZs = [55, 35, 15, -5, -24.5];
      const nearBigTree = (wz: number) => existingBigTreeWorldZs.some((tz) => Math.abs(wz - tz) < 3.4);

      // Continuous flowerbeds & small ornamental shrubs/trees running up to the car garage
      for (let wz = -26.5; wz <= 70.0; wz += 5.2) {
        const lz = wz - 22.0;

        // Colorful flowerbed patch along the roadside edge of the long garden
        const fb = createFlowerBed(1.55, 3.4, mats);
        fb.position.set(1.1, 0.12, lz);
        wg.add(fb);

        // Decorative stepping stone & alternating small flowering shrubs
        const bushCol = Math.round(wz) % 3 === 0 ? mats.flowerPink : Math.round(wz) % 2 === 0 ? mats.flowerYellow : mats.flowerRed;
        const smallShrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 0), mats.foliageLight);
        smallShrub.position.set(-1.35, 0.46, lz + 1.4);
        const blossom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 0), bushCol);
        blossom.position.set(-1.35, 0.78, lz + 1.4);
        wg.add(smallShrub, blossom);

        // Small ornamental trees (scale 0.44..0.56) spaced neatly between the existing big shade trees
        if (!nearBigTree(wz)) {
          const smallTree = createTreeGroup(mats, 0.46 + (Math.abs(Math.round(wz)) % 3) * 0.05, Math.abs(Math.round(wz)));
          smallTree.position.set(-0.95, 0.12, lz - 0.8);
          wg.add(smallTree);
        }
      }

      // Cozy garden benches & small low bollard accents nestled along the long garden walk
      for (const bz of [-14, 18, 48]) {
        const bench = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 1.85), mats.wallWoodDark);
        bench.position.set(1.55, 0.32, bz);
        wg.add(bench);
        registerBoxWall(W, 1.55, bz, 0.7, 1.85, 0, 0.7, -67.8, 22.0, 0);
        registerSeat(W, `west-garden-bench-${bz}`, 'ม้านั่งสวนข้างโรงเรียน', 1.55, 0.53 - 0.24, bz, Math.PI / 2, -67.8, 22.0, 0);
      }

      wg.position.set(-67.8, 0, 22.0);
      enableShadows(wg);
      scene.add(wg);
    }

    // 1 Animated Car driving up the left road and smoothly pulling into the center garage bay (-67.1, -46.5)
    const parkCar = createLowPolyCar(0xf59e0b, mats);
    parkCar.position.set(-60.2, 0.16, -28);
    enableShadows(parkCar);
    scene.add(parkCar);

    const parkCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-60.2, 0.16, -26.0),
      new THREE.Vector3(-60.2, 0.16, -38.5),
      new THREE.Vector3(-61.4, 0.16, -44.8),
      new THREE.Vector3(-64.2, 0.16, -46.5),
      new THREE.Vector3(-67.1, 0.16, -46.5),
    ]);
    handles.parkingCars.push({
      mesh: parkCar,
      curve: parkCurve,
      cycleSec: 11,
      phase: 0,
      hijacked: false,
    });
    handles.driveableCars.push({
      mesh: parkCar,
      homePos: new THREE.Vector3(-60.2, 0.16, -28),
      homeYaw: Math.PI / 2,
      label: 'รถเก๋งสีส้ม (โรงจอดรถยนต์)',
      vehicleType: 'car',
      isNpcControlled: true,
      npcDriverVisual: null,
      npcScript: { kind: 'parking-car', index: 0 },
    });
  }

  // 4.7 ร้านค้า (ด้านหลังห้องพยาบาลและห้องแนะแนว)
  {
    const g = new THREE.Group();
    const w = 19.6;
    const d = 5.6;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.32, d + 2.2), mats.plazaTile);
    plinth.position.set(0, 0.16, 0.35);
    g.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(w, 3.3, d), mats.wallCream);
    body.position.y = 1.97;
    g.add(body);

    // 4 shop stalls with counter windows & alternating colorful awnings facing front (+Z)
    for (let i = 0; i < 4; i++) {
      const sx = -w / 2 + 2.55 + i * 4.85;
      const win = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.35, 0.2), mats.windowGlass);
      win.position.set(sx, 2.15, d / 2 + 0.04);
      g.add(win);

      const counter = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.95, 0.65), mats.wallWoodDark);
      counter.position.set(sx, 0.8, d / 2 + 0.3);
      g.add(counter);

      const awning = new THREE.Mesh(
        new THREE.BoxGeometry(4.4, 0.16, 1.75),
        i % 2 === 0 ? mats.roofOrangeTile : mats.roofLightBlueAwning
      );
      awning.position.set(sx, 2.95, d / 2 + 0.82);
      awning.rotation.x = 0.18;
      g.add(awning);
    }

    // Outdoor wooden tables/benches in front of the shops
    for (const tx of [-5.8, 0, 5.8]) {
      const table = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.52, 0.9), mats.wallWoodDark);
      table.position.set(tx, 0.58, d / 2 + 1.45);
      g.add(table);
    }

    const roof = createGableRoof(d + 1.8, 1.8, w + 1.4, mats.roofOrangeTile);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 3.62;
    g.add(roof);

    // Prominent "ร้านค้า" sign board
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.45, 0.22), mats.shopsSignMat);
    signBoard.position.set(0, 4.15, d / 2 + 0.35);
    g.add(signBoard);

    // Rotate PI so the shopfronts, tables & sign face -Z directly toward บ้านพักครูจีน
    g.rotation.y = Math.PI;
    g.position.set(-37, 0, -68.5);
    enableShadows(g);
    tagClickable(g, 'school-shops', handles);
    scene.add(g);

    handles.edibleFoods.push(
      { id: 'food-shop-1', label: 'ลูกชิ้นทอด ร้านค้าโรงเรียน', worldPos: new THREE.Vector3(-31.2, 0.32, -72.0) },
      { id: 'food-shop-2', label: 'ขนมและน้ำปั่น ร้านค้าโรงเรียน', worldPos: new THREE.Vector3(-42.8, 0.32, -72.0) }
    );
  }

  // 4.8 บ้านพักครูจีน (1 หลัง ถัดจากร้านค้า — รูปแบบเหมือนบ้านพักครูปกติ)
  {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.34, 9.2), mats.plazaTile);
    plinth.position.set(0, 0.17, 0.25);
    g.add(plinth);

    const unitBody = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.3, 6.4), mats.wallPeachBrick);
    unitBody.position.set(0, 1.99, -0.2);
    g.add(unitBody);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(9.85, 0.25, 6.65), mats.wallCream);
    trim.position.set(0, 3.65, -0.2);
    g.add(trim);

    const win = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.35, 6.56), mats.windowGlass);
    win.position.set(0.8, 2.15, -0.2);
    g.add(win);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.15, 0.18), mats.wallWoodDark);
    door.position.set(-2.8, 1.42, 3.05);
    g.add(door);

    const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.18, 1.6), mats.roofLightBlueAwning);
    porchAwning.position.set(0, 2.85, 3.75);
    porchAwning.rotation.x = 0.15;
    g.add(porchAwning);

    for (const cx of [-3.8, 3.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.55, 6), mats.wallWhite);
      col.position.set(cx, 1.55, 4.35);
      g.add(col);
    }

    const roof = createHippedRoof(10.6, 2.1, 7.6, mats.roofOrangeTile);
    roof.position.set(0, 3.78, -0.2);
    g.add(roof);

    const garden = createFlowerBed(4.2, 1.0, mats);
    garden.position.set(1.2, 0.34, 4.15);
    g.add(garden);

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(5.8, 1.35, 0.22), mats.chineseHouseSignMat);
    signBoard.position.set(0, 4.15, 3.45);
    g.add(signBoard);

    g.position.set(-37, 0, -84.5);
    enableShadows(g);
    tagClickable(g, 'chinese-teacher-house', handles);
    scene.add(g);
  }

  // 4.9 บ้านพักครู หลังที่ 1 (1 หลัง ข้างซ้ายมือของบ้านพักครูจีน)
  {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.34, 9.2), mats.plazaTile);
    plinth.position.set(0, 0.17, 0.25);
    g.add(plinth);

    const unitBody = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.3, 6.4), mats.wallPeachBrick);
    unitBody.position.set(0, 1.99, -0.2);
    g.add(unitBody);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(9.85, 0.25, 6.65), mats.wallCream);
    trim.position.set(0, 3.65, -0.2);
    g.add(trim);

    const win = new THREE.Mesh(new THREE.BoxGeometry(5.6, 1.35, 6.56), mats.windowGlass);
    win.position.set(0.8, 2.15, -0.2);
    g.add(win);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.15, 0.18), mats.wallWoodDark);
    door.position.set(-2.8, 1.42, 3.05);
    g.add(door);

    const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.18, 1.6), mats.roofLightBlueAwning);
    porchAwning.position.set(0, 2.85, 3.75);
    porchAwning.rotation.x = 0.15;
    g.add(porchAwning);

    for (const cx of [-3.8, 3.8]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.55, 6), mats.wallWhite);
      col.position.set(cx, 1.55, 4.35);
      g.add(col);
    }

    const roof = createHippedRoof(10.6, 2.1, 7.6, mats.roofTeal);
    roof.position.set(0, 3.78, -0.2);
    g.add(roof);

    const garden = createFlowerBed(4.2, 1.0, mats);
    garden.position.set(1.2, 0.34, 4.15);
    g.add(garden);

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(5.4, 1.35, 0.22), mats.teacherHouseSignMat);
    signBoard.position.set(0, 4.15, 3.45);
    g.add(signBoard);

    g.position.set(-58.5, 0, -84.5);
    enableShadows(g);
    tagClickable(g, 'teacher-housing', handles);
    scene.add(g);
  }

  // 4.10 บ้านพักครู 1 หลัง (อยู่ติดกับโรงรถข้างกำแพงฝั่งซ้าย)
  {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(9.8, 0.32, 5.8), mats.plazaTile);
    plinth.position.set(0, 0.16, 0.1);
    g.add(plinth);

    const unitBody = new THREE.Mesh(new THREE.BoxGeometry(8.6, 3.25, 4.4), mats.wallPeachBrick);
    unitBody.position.set(0, 1.94, -0.3);
    g.add(unitBody);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(8.85, 0.24, 4.65), mats.wallCream);
    trim.position.set(0, 3.58, -0.3);
    g.add(trim);

    const win = new THREE.Mesh(new THREE.BoxGeometry(5.0, 1.3, 4.56), mats.windowGlass);
    win.position.set(0.6, 2.08, -0.3);
    g.add(win);

    const door = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.1, 0.18), mats.wallWoodDark);
    door.position.set(-2.6, 1.38, 1.95);
    g.add(door);

    const porchAwning = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.16, 1.35), mats.roofLightBlueAwning);
    porchAwning.position.set(0, 2.8, 2.55);
    porchAwning.rotation.x = 0.15;
    g.add(porchAwning);

    for (const cx of [-3.4, 3.4]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 2.5, 6), mats.wallWhite);
      col.position.set(cx, 1.52, 3.05);
      g.add(col);
    }

    const roof = createHippedRoof(9.5, 1.9, 5.5, mats.roofTeal);
    roof.position.set(0, 3.7, -0.3);
    g.add(roof);

    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.1, 0.2), mats.teacherHouseSignMat);
    signBoard.position.set(0, 3.95, 2.25);
    g.add(signBoard);

    g.rotation.y = Math.PI / 2;
    g.position.set(-67.1, 0, -66.5);
    enableShadows(g);
    tagClickable(g, 'teacher-housing-garage', handles);
    scene.add(g);
  }

  // =========================================================
  // 5. โซนขวา: หอประชุมการเวก (หันซ้าย), ห้องสมุด, โรงอาหาร, ตึกอุตสาหกรรม, เกษตร, อาคาร 6, คหกรรม, ห้องน้ำ, อาคาร 7, ก่อสร้าง 5 ชั้น
  // =========================================================

  // 5.1 หอประชุมการเวก (ขยับเข้าหาอาคาร 1 + ด้านหลังเป็นอาคารสนามเทเบิลเทนนิส 5 สนาม)
  {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(19, 0.5, 22), mats.plazaTile);
    plinth.position.y = 0.25;
    g.add(plinth);

    // Open-interior Auditorium hall (light-brick outer walls, glossy see-through black side glass, closed roof, level floor seating, giant LED movie screen)
    const hallFloor = new THREE.Mesh(new THREE.BoxGeometry(17.4, 0.16, 15.4), mats.wallWoodDark);
    hallFloor.position.set(0, 0.56, -2.5);
    g.add(hallFloor);

    // Open entryway foyer floor bridging steps (z=10.95) into auditorium hall (z=4.75)
    const foyerFloor = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.16, 6.2), mats.wallWoodDark);
    foyerFloor.position.set(0, 0.56, 7.85);
    g.add(foyerFloor);

    // Central red cinema carpet aisle leading from foyer doorway toward the stage
    const hallCarpet = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.04, 15.9), mats.roofMaroon);
    hallCarpet.position.set(0, 0.65, 2.45);
    g.add(hallCarpet);

    // Solid light-brick back wall adjoining the Table Tennis Arena (local z = -10.12 -> world x = 38.62)
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(17.5, 6.5, 0.28), mats.wallPeachBrick);
    backWall.position.set(0, 3.75, -10.12);
    g.add(backWall);

    const backGableWall = createGableRoof(17.5, 4.2, 0.28, mats.wallPeachBrick);
    backGableWall.position.set(0, 7.0, -10.12);
    g.add(backGableWall);

    // Light-brick front partition walls flanking the wide open foyer doorway (x = -2.0..+2.0 open)
    for (const fx of [-6.05, 6.05]) {
      const fWall = new THREE.Mesh(new THREE.BoxGeometry(5.4, 6.5, 0.28), mats.wallPeachBrick);
      fWall.position.set(fx, 3.75, 5.12);
      g.add(fWall);
    }
    const frontHeader = new THREE.Mesh(new THREE.BoxGeometry(6.7, 1.8, 0.28), mats.wallPeachBrick);
    frontHeader.position.set(0, 6.1, 5.12);
    g.add(frontHeader);

    // Light-brick corner structural pillars
    for (const cx of [-8.55, 8.55]) {
      for (const cz of [-9.95, 5.0]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.45, 6.5, 0.45), mats.wallPeachBrick);
        col.position.set(cx, 3.75, cz);
        g.add(col);
      }
    }

    // Light-brick dado walls + glossy black see-through panoramic glass along both sides (local x = ±8.66)
    for (const sideX of [-8.66, 8.66]) {
      const dado = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 15.0), mats.wallPeachBrick);
      dado.position.set(sideX, 0.98, -2.5);
      const longGlass = new THREE.Mesh(new THREE.BoxGeometry(0.12, 5.45, 14.4), mats.blackGlossyGlass);
      longGlass.position.set(sideX, 4.18, -2.5);
      longGlass.userData.noShadow = true;
      g.add(dado, longGlass);
      for (let mz = -8.2; mz <= 3.2; mz += 2.85) {
        const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.22, 5.5, 0.22), mats.wallPeachBrick);
        mullion.position.set(sideX, 4.18, mz);
        g.add(mullion);
      }
    }

    // Giant LED Cinema Screen mounted cleanly on the back wall adjoining the Table Tennis Arena
    const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(15.0, 0.42, 3.0), mats.wallWoodDark);
    stageDeck.position.set(0, 0.82, -8.35);
    // Low front stage step connecting hall floor (0.64) to stageDeck (1.03)
    const stageStep = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.2, 0.65), mats.wallWoodDark);
    stageStep.position.set(0, 0.74, -6.55);
    const ledBezel = new THREE.Mesh(new THREE.BoxGeometry(13.8, 5.25, 0.22), mats.roofMatteBlack);
    ledBezel.position.set(0, 4.18, -9.76);
    const ledGoldFrame = new THREE.Mesh(new THREE.BoxGeometry(14.0, 5.42, 0.14), mats.goldTrim);
    ledGoldFrame.position.set(0, 4.18, -9.84);
    const ledMovieScreen = new THREE.Mesh(new THREE.BoxGeometry(13.2, 4.8, 0.08), mats.movieScreenMat);
    ledMovieScreen.position.set(0, 4.18, -9.6);
    ledMovieScreen.userData.noShadow = true;
    g.add(stageDeck, stageStep, ledGoldFrame, ledBezel, ledMovieScreen);

    // Stage speaker towers flanking the giant LED screen
    for (const sx of [-7.55, 7.55]) {
      const speaker = new THREE.Mesh(new THREE.BoxGeometry(0.8, 3.3, 0.62), mats.roofMatteBlack);
      speaker.position.set(sx, 2.95, -9.4);
      const spkTrim = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.14, 0.66), mats.steelBlue);
      spkTrim.position.set(sx, 4.55, -9.4);
      g.add(speaker, spkTrim);
    }

    const cinemaScreenGlow = new THREE.PointLight(0x7dd3fc, 15, 24, 1.25);
    cinemaScreenGlow.position.set(0, 4.2, -5.6);
    cinemaScreenGlow.castShadow = false;
    g.add(cinemaScreenGlow);

    const hallCeilingGlow = new THREE.PointLight(0xfffbeb, 10, 22, 1.3);
    hallCeilingGlow.position.set(0, 5.8, -1.0);
    hallCeilingGlow.castShadow = false;
    g.add(hallCeilingGlow);

    // Flat same-level red cinema seating rows & seated students across the whole hall
    const audSpectators = new THREE.Group();
    const seatRowsZ = [-4.6, -2.4, -0.2, 2.0];
    seatRowsZ.forEach((rz, rIdx) => {
      for (const side of [-1, 1]) {
        const blockX = side * 4.35;
        const seatBench = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, 0.75), mats.roofMaroon);
        seatBench.position.set(blockX, 0.64 + 0.18, rz - 0.15);
        const seatBack = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.62, 0.18), mats.roofMaroon);
        seatBack.position.set(blockX, 0.64 + 0.52, rz + 0.26);
        g.add(seatBench, seatBack);

        // Collider for each bench row & backrest so explorer walks cleanly down the aisle and row gaps
        registerBoxWall(W, blockX, rz + 0.02, 5.2, 0.9, 0.5, 1.65, 28.5, 7.8, -Math.PI / 2);

        // Register aisle-side empty seat in every row + unoccupied row gaps
        registerSeat(
          W,
          `aud-aisle-${rIdx}-${side}`,
          'ที่นั่งหอประชุมการเวก',
          blockX - side * 2.15,
          0.99 - 0.24,
          rz - 0.18,
          Math.PI,
          28.5,
          7.8,
          -Math.PI / 2
        );

        for (const sxOff of [-1.7, 0.0, 1.65]) {
          if ((rIdx + (sxOff > 0 ? 1 : 0)) % 4 === 3) {
            registerSeat(
              W,
              `aud-row-${rIdx}-${side}-${sxOff}`,
              'ที่นั่งหอประชุมการเวก',
              blockX + sxOff,
              0.99 - 0.24,
              rz - 0.18,
              Math.PI,
              28.5,
              7.8,
              -Math.PI / 2
            );
            continue;
          }
          const stud = new THREE.Group();
          const torso = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.48, 0.26), mats.wallWhite);
          torso.position.y = 0.24;
          const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.28, 0.28), mats.getColorMat(0xf5cfa0));
          head.position.y = 0.62;
          const hair = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.14, 0.3), mats.wallMatteBlack);
          hair.position.set(0, 0.74, 0.02);
          stud.add(torso, head, hair);
          stud.position.set(blockX + sxOff, 0.64 + 0.32, rz - 0.1);
          audSpectators.add(stud);
        }
      }
    });
    g.add(audSpectators);
    handles.peopleGroups.push(audSpectators);

    // Completely closed & sealed Silver Metal Gable Roof
    const hallRoof = createGableRoof(19.5, 4.2, 16.5, mats.roofSilverMetal);
    hallRoof.position.set(0, 7.0, -2.5);
    g.add(hallRoof);

    // Split Orange-brick Thai front portico wings leaving central open walk-through foyer (x = -2.0..+2.0)
    for (const px of [-4.75, 4.75]) {
      const porchWing = new THREE.Mesh(new THREE.BoxGeometry(5.5, 5.0, 5.2), mats.wallPeachBrick);
      porchWing.position.set(px, 2.75, 7.5);
      g.add(porchWing);
      registerBoxWall(W, px, 7.5, 5.5, 5.2, 0.5, 5.5, 28.5, 7.8, -Math.PI / 2);
    }
    const porchFoyerHeader = new THREE.Mesh(new THREE.BoxGeometry(4.0, 1.75, 5.2), mats.wallPeachBrick);
    porchFoyerHeader.position.set(0, 4.38, 7.5);
    g.add(porchFoyerHeader);

    // Wide stepped ceremonial entrance stairs descending cleanly outside plinth
    for (const [stW, stZ, stH, stD] of [
      [7.4, 11.3, 0.38, 0.6],
      [6.8, 11.9, 0.25, 0.6],
      [6.2, 12.5, 0.12, 0.6],
    ] as [number, number, number, number][]) {
      const step = new THREE.Mesh(new THREE.BoxGeometry(stW, stH, stD), mats.plazaTile);
      step.position.set(0, stH / 2, stZ);
      g.add(step);
    }
    for (const bx of [-3.95, 3.95]) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 1.55), mats.wallPeachBrick);
      bal.position.set(bx, 0.28, 11.82);
      const lotusBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 0.54), mats.wallPeachBrick);
      lotusBase.position.set(bx, 0.69, 12.42);
      const lotusBud = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.48, 6), mats.goldTrim);
      lotusBud.position.set(bx, 1.06, 12.42);
      g.add(bal, lotusBase, lotusBud);
    }

    // Grand central arched Thai double entrance doors swung OPEN inward so players can walk right in!
    const portalFrame = new THREE.Mesh(new THREE.BoxGeometry(4.4, 3.85, 0.16), mats.goldTrim);
    portalFrame.position.set(0, 2.45, 10.18);
    const portalArch = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.05, 4), mats.goldTrim);
    portalArch.rotation.y = Math.PI / 4;
    portalArch.scale.set(1.2, 1.0, 0.14);
    portalArch.position.set(0, 4.46, 10.24);
    const portalSpire = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.72, 6), mats.goldTrim);
    portalSpire.position.set(0, 5.15, 10.28);
    for (const side of [-1, 1]) {
      const teakLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.72, 2.95, 0.12), mats.wallWoodDark);
      teakLeaf.position.set(side * 1.88, 2.12, 9.45);
      teakLeaf.rotation.y = side * (Math.PI / 2 - 0.12);
      const trimLeaf = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.8, 0.06), mats.goldTrim);
      trimLeaf.position.set(side * 1.82, 2.12, 9.45);
      trimLeaf.rotation.y = side * (Math.PI / 2 - 0.12);
      g.add(teakLeaf, trimLeaf);
    }
    const doorTransom = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.6, 0.12), mats.lampGlowMat);
    doorTransom.position.set(0, 3.86, 10.30);
    doorTransom.userData.noShadow = true;
    g.add(portalFrame, portalArch, portalSpire, doorTransom);

    // Decorative Thai Lai Kanok frieze plaques & golden-framed side windows flanking entrance
    for (const sideX of [-4.6, 4.6]) {
      const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.4, 0.12), mats.goldTrim);
      panelFrame.position.set(sideX, 2.45, 10.16);
      const thaiRelief = new THREE.Mesh(new THREE.BoxGeometry(2.85, 1.0, 0.08), mats.thaiPatternMat);
      thaiRelief.position.set(sideX, 1.82, 10.25);
      const sideGlowWin = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.9, 0.08), mats.windowGlass);
      sideGlowWin.position.set(sideX, 2.98, 10.25);
      g.add(panelFrame, thaiRelief, sideGlowWin);
    }

    const thaiHeaderBand = new THREE.Mesh(new THREE.BoxGeometry(15.2, 0.52, 0.22), mats.thaiPatternMat);
    thaiHeaderBand.position.set(0, 4.96, 10.22);
    g.add(thaiHeaderBand);

    for (const px of [-5.8, -2.7, 2.7, 5.8]) {
      const ped = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.36, 0.76), mats.goldTrim);
      ped.position.set(px, 0.68, 10.52);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.88, 0.48), mats.wallWhite);
      col.position.set(px, 2.8, 10.52);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.26, 0.4, 8), mats.goldTrim);
      cap.position.set(px, 4.82, 10.52);
      const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.85, 0.65), mats.goldTrim);
      bracket.position.set(px, 4.35, 10.82);
      bracket.rotation.x = 0.52;
      g.add(ped, col, cap, bracket);
    }

    const porchRoof1 = createGableRoof(17, 3.2, 5.6, mats.roofOrangeTile);
    porchRoof1.position.set(0, 5.26, 7.5);
    g.add(porchRoof1);

    const porchRoof2 = createGableRoof(8.0, 2.15, 1.5, mats.roofOrangeTile);
    porchRoof2.position.set(0, 4.55, 11.28);
    g.add(porchRoof2);

    const addThaiGableOrnament = (gw: number, gh: number, baseY: number, frontZ: number) => {
      const tympShape = new THREE.Shape();
      tympShape.moveTo(-gw * 0.44, 0.14);
      tympShape.lineTo(gw * 0.44, 0.14);
      tympShape.lineTo(0, gh * 0.88);
      tympShape.closePath();
      const tympGeo = new THREE.ShapeGeometry(tympShape);
      const tymp = new THREE.Mesh(tympGeo, mats.thaiPatternMat);
      tymp.position.set(0, baseY, frontZ + 0.06);
      g.add(tymp);

      const emblem = new THREE.Mesh(new THREE.CylinderGeometry(gh * 0.2, gh * 0.2, 0.12, 12), mats.goldTrim);
      emblem.rotation.x = Math.PI / 2;
      emblem.position.set(0, baseY + gh * 0.36, frontZ + 0.14);
      g.add(emblem);

      const hw = gw / 2;
      const slopeLen = Math.hypot(hw + 0.2, gh);
      const slopeAng = Math.atan2(gh, hw + 0.2);
      for (const side of [-1, 1]) {
        const barge = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.24, 0.14), mats.goldTrim);
        barge.position.set(side * (hw * 0.5), baseY + gh * 0.5 + 0.04, frontZ + 0.14);
        barge.rotation.z = -side * slopeAng;
        g.add(barge);

        const hangHong = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.72, 6), mats.goldTrim);
        hangHong.position.set(side * (hw + 0.15), baseY + 0.32, frontZ + 0.18);
        hangHong.rotation.z = -side * 0.48;
        g.add(hangHong);
      }

      const chofaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.55, 6), mats.goldTrim);
      chofaBase.position.set(0, baseY + gh + 0.18, frontZ + 0.14);
      chofaBase.rotation.x = 0.22;
      const chofaTip = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.15, 6), mats.goldTrim);
      chofaTip.position.set(0, baseY + gh + 0.88, frontZ + 0.28);
      chofaTip.rotation.x = 0.32;
      g.add(chofaBase, chofaTip);
    };

    addThaiGableOrnament(17, 3.2, 5.26, 10.3);
    addThaiGableOrnament(8.0, 2.15, 4.55, 12.03);

    const audLight = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.12, 0.24), mats.buildingLightMat);
    audLight.position.set(0, 4.42, 11.15);
    audLight.userData.noShadow = true;
    g.add(audLight);
    for (const lx of [-2.4, 2.4]) {
      const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.16, 0.42, 6), mats.cafeGlowMat);
      lantern.position.set(lx, 4.08, 11.25);
      lantern.userData.noShadow = true;
      g.add(lantern);
      addHalo(g, lx, 4.08, 11.25, 0.78, mats.haloWarmMat);
    }

    // Walkable Floors, Steps & Outer Perimeter Walls for Karawik Auditorium
    registerRamp(W, 0, 11.8, 6.8, 2.0, 'z', 0.64, 0.12, 28.5, 7.8, -Math.PI / 2);
    registerBoxFloor(W, 0, 7.85, 4.2, 6.2, 0.64, 28.5, 7.8, -Math.PI / 2);
    registerBoxFloor(W, 0, -2.5, 17.4, 15.4, 0.64, 28.5, 7.8, -Math.PI / 2);
    registerRamp(W, 0, -6.5, 5.4, 0.9, 'z', 1.03, 0.64, 28.5, 7.8, -Math.PI / 2);
    registerBoxFloor(W, 0, -8.35, 15.0, 3.0, 1.03, 28.5, 7.8, -Math.PI / 2);
    registerBoxWall(W, 0, -10.12, 17.6, 0.45, 0, 7.0, 28.5, 7.8, -Math.PI / 2);
    registerBoxWall(W, -8.66, -2.5, 0.45, 15.2, 0, 7.0, 28.5, 7.8, -Math.PI / 2);
    registerBoxWall(W, 8.66, -2.5, 0.45, 15.2, 0, 7.0, 28.5, 7.8, -Math.PI / 2);
    registerBoxWall(W, -6.05, 5.12, 5.4, 0.45, 0, 7.0, 28.5, 7.8, -Math.PI / 2);
    registerBoxWall(W, 6.05, 5.12, 5.4, 0.45, 0, 7.0, 28.5, 7.8, -Math.PI / 2);
    registerBoxWall(W, -7.55, -9.4, 0.9, 0.7, 0.64, 4.7, 28.5, 7.8, -Math.PI / 2);
    registerBoxWall(W, 7.55, -9.4, 0.9, 0.7, 0.64, 4.7, 28.5, 7.8, -Math.PI / 2);

    g.rotation.y = -Math.PI / 2;
    g.position.set(28.5, 0, 7.8);
    enableShadows(g);
    tagClickable(g, 'auditorium', handles);
    scene.add(g);
  }

  // 5.1.5 อาคารสนามเทเบิลเทนนิส 5 สนาม (ต่อด้านหลังหอประชุมการเวก พร้อมนักกีฬากำลังแข่งขัน)
  {
    const g = new THREE.Group();
    const w = 12.6;
    const d = 18.2;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.42, d + 0.8), mats.plazaTile);
    plinth.position.y = 0.21;
    g.add(plinth);

    // Sports hall dark green/blue court flooring
    const courtFloor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 0.06, d - 0.6), mats.roofTeal);
    courtFloor.position.y = 0.45;
    g.add(courtFloor);

    // Perimeter columns & low brick dado wall + translucent glass walls so all 5 courts are visible
    for (const cx of [-w / 2 + 0.3, 0, w / 2 - 0.3]) {
      for (const cz of [-d / 2 + 0.3, -d / 4, 0, d / 4, d / 2 - 0.3]) {
        if (cx === 0 && Math.abs(cz) < d / 2 - 1) continue;
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.38, 5.2, 0.38), mats.wallCream);
        col.position.set(cx, 3.0, cz);
        g.add(col);
      }
    }

    // Low dado walls & clear panoramic glass around North (+Z), South (-Z), and East (+X) sides (no portal protruding into Auditorium!)
    const wallN = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 1.0, 0.24), mats.wallPeachBrick);
    wallN.position.set(0, 0.9, d / 2 - 0.2);
    const glassN = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 3.8, 0.14), mats.clearGalleryGlass);
    glassN.position.set(0, 3.3, d / 2 - 0.2);

    const wallS = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 1.0, 0.24), mats.wallPeachBrick);
    wallS.position.set(0, 0.9, -d / 2 + 0.2);
    const glassS = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 3.8, 0.14), mats.clearGalleryGlass);
    glassS.position.set(0, 3.3, -d / 2 + 0.2);

    const wallE = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.0, d - 0.2), mats.wallPeachBrick);
    wallE.position.set(w / 2 - 0.2, 0.9, 0);
    const glassE = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.8, d - 0.6), mats.clearGalleryGlass);
    glassE.position.set(w / 2 - 0.2, 3.3, 0);

    g.add(wallN, glassN, wallS, glassS, wallE, glassE);

    // Silver gable roof with orange trim harmonizing with Auditorium
    const ttRoof = createGableRoof(w + 1.2, 2.8, d + 1.0, mats.roofSilverMetal);
    ttRoof.position.y = 5.6;
    g.add(ttRoof);

    const fasciaN = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.1, 0.22), mats.tableTennisSignMat);
    fasciaN.position.set(0, 5.45, d / 2 + 0.15);
    const fasciaE = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.1, 6.8), mats.tableTennisSignMat);
    fasciaE.rotation.y = Math.PI / 2;
    fasciaE.position.set(w / 2 + 0.15, 5.45, 0);
    g.add(fasciaN, fasciaE);

    // Bright indoor ceiling LED panels
    for (const tz of [-5.8, 0, 5.8]) {
      const led = new THREE.Mesh(new THREE.BoxGeometry(6.5, 0.12, 0.45), mats.buildingLightMat);
      led.position.set(0, 5.35, tz);
      led.userData.noShadow = true;
      g.add(led);
      addHalo(g, 0, 5.2, tz, 0.85, mats.haloCoolMat);
    }

    // 5 Table Tennis Courts lined neatly with tables, nets, and 10 competing players
    const courtZPositions = [-6.4, -3.2, 0.0, 3.2, 6.4];
    courtZPositions.forEach((tz, idx) => {
      // Court perimeter court divider lines
      const cBorder = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.02, 2.8), mats.steelBlue);
      cBorder.position.set(0, 0.49, tz);
      g.add(cBorder);

      // Ping-Pong table (ITTF blue surface + white border & net)
      const tableTop = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.12, 1.65), mats.roofBlueMetal);
      tableTop.position.set(0, 1.24, tz);
      const centerLine = new THREE.Mesh(new THREE.BoxGeometry(3.22, 0.02, 0.06), mats.wallWhite);
      centerLine.position.set(0, 1.31, tz);
      const net = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.24, 1.78), mats.wallWhite);
      net.position.set(0, 1.4, tz);
      g.add(tableTop, centerLine, net);

      for (const lx of [-1.2, 1.2]) {
        for (const lz of [-0.6, 0.6]) {
          const leg = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.1), mats.wallMatteBlack);
          leg.position.set(lx, 0.85, tz + lz);
          g.add(leg);
        }
      }

      // Animated white ping-pong ball rallying back & forth across the net
      const pBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), mats.wallWhite);
      pBall.position.set(0, 1.65, tz);
      g.add(pBall);
      handles.sportBalls.push({
        mesh: pBall,
        mode: 'volley',
        sport: 'volleyball',
        waypoints: [
          [-1.35, 1.38, tz - 0.35],
          [1.35, 1.38, tz + 0.35],
          [-1.1, 1.4, tz + 0.4],
          [1.2, 1.38, tz - 0.3],
        ],
        arcHeight: 0.48,
        speed: 2.8 + (idx % 3) * 0.35,
        progress: idx * 0.7,
      });

      // 2 Competing Table Tennis Players (Left & Right ends of each table)
      const leftJ = idx % 2 === 0 ? 0xe11d48 : 0xf59e0b;
      const rightJ = idx % 2 === 0 ? 0x2563eb : 0x10b981;
      for (const [px, jCol, ph] of [
        [-2.35, leftJ, idx * 0.8],
        [2.35, rightJ, idx * 0.8 + 1.6],
      ] as [number, number, number][]) {
        const player = createAthleteFigure(jCol, 0x0f172a, mats, 0.92);
        player.group.position.set(px, 0.48, tz);
        // Tiny red/black table-tennis paddle in right hand
        const paddle = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 8), mats.heartRed);
        paddle.rotation.z = Math.PI / 2;
        paddle.position.set(0, -0.45, 0.18);
        player.armR.add(paddle);
        g.add(player.group);

        handles.sportPlayers.push({
          mesh: player.group,
          homePos: new THREE.Vector3(px, 0.48, tz),
          moveAmpX: 0.25,
          moveAmpZ: 0.55,
          speed: 2.6 + (idx % 2) * 0.4,
          phase: ph,
          jumpAmp: 0.08,
          jumpSpeed: 2.2,
          pose: 'basket',
          faceTarget: pBall,
          armL: player.armL,
          armR: player.armR,
          legL: player.legL,
          legR: player.legR,
        });
      }
    });

    g.position.set(45.1, 0, 7.8);
    enableShadows(g);
    tagClickable(g, 'table-tennis-hall', handles);
    scene.add(g);
  }

  // 5.2 ห้องสมุด (มีทางเข้าฝั่งใต้และฝั่งตะวันตก เดินเข้าไปอ่านหนังสือและนั่งเก้าอี้ได้จริง)
  {
    const g = new THREE.Group();
    const w = 6.8;
    const d = 23.4;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.9, 0.36, d + 0.9), mats.plazaTile);
    plinth.position.y = 0.18;
    g.add(plinth);

    // Warm interior hardwood floor (top y = 0.46)
    const libFloor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.12, d - 0.2), mats.wallWoodDark);
    libFloor.position.y = 0.4;
    g.add(libFloor);

    // Solid light-brick North end wall; South end wall has wide open entrance doorway (x = -1.1..+1.1)
    const northWall = new THREE.Mesh(new THREE.BoxGeometry(w, 4.1, 0.3), mats.wallPeachBrick);
    northWall.position.set(0, 2.4, -d / 2 + 0.15);
    g.add(northWall);
    for (const sx of [-2.25, 2.25]) {
      const southSide = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.1, 0.3), mats.wallPeachBrick);
      southSide.position.set(sx, 2.4, d / 2 - 0.15);
      g.add(southSide);
    }
    const southHeader = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.35, 0.3), mats.wallPeachBrick);
    southHeader.position.set(0, 3.78, d / 2 - 0.15);
    g.add(southHeader);
    // South entry stairs + ramp
    for (let st = 0; st < 2; st++) {
      const sMesh = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 0.52), mats.plazaTile);
      sMesh.position.set(0, 0.24 - st * 0.12, d / 2 + 0.45 + st * 0.45);
      g.add(sMesh);
    }
    registerRamp(W, 0, d / 2 + 0.65, 2.6, 1.25, 'z', 0.46, 0.1, 21.0, -18.5);

    // East wall full clear panoramic window; West wall leaves open walk-in doorway at z = 1.0..3.2
    const eastDado = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.88, d), mats.wallPeachBrick);
    eastDado.position.set(w / 2 - 0.14, 0.88, 0);
    const eastHeader = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, d), mats.wallPeachBrick);
    eastHeader.position.set(w / 2 - 0.14, 4.08, 0);
    const eastWin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.45, d - 0.8), mats.clearGalleryGlass);
    eastWin.position.set(w / 2 - 0.14, 2.55, 0);
    eastWin.userData.noShadow = true;
    g.add(eastDado, eastHeader, eastWin);

    // West wall split cleanly around West doorway (z = 1.0..3.2)
    for (const [segLen, segZ] of [
      [12.7, -5.35],
      [8.5, 7.45],
    ] as [number, number][]) {
      const wDado = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.88, segLen), mats.wallPeachBrick);
      wDado.position.set(-w / 2 + 0.14, 0.88, segZ);
      const wGlass = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.45, segLen - 0.4), mats.clearGalleryGlass);
      wGlass.position.set(-w / 2 + 0.14, 2.55, segZ);
      wGlass.userData.noShadow = true;
      g.add(wDado, wGlass);
    }
    const westHeader = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.72, d), mats.wallPeachBrick);
    westHeader.position.set(-w / 2 + 0.14, 4.08, 0);
    const westDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.0, 2.3), mats.wallPeachBrick);
    westDoorHeader.position.set(-w / 2 + 0.14, 3.22, 2.1);
    g.add(westHeader, westDoorHeader);
    // West entry steps + doorway frame
    for (let st = 0; st < 2; st++) {
      const ws = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 2.4), mats.plazaTile);
      ws.position.set(-w / 2 - 0.35 - st * 0.45, 0.24 - st * 0.12, 2.1);
      g.add(ws);
    }
    registerRamp(W, -w / 2 - 0.55, 2.1, 1.25, 2.4, 'x', 0.1, 0.46, 21.0, -18.5);

    // Vertical light-brick pilasters & eave lights between window bays
    for (let bz = -d / 2 + 0.3; bz <= d / 2 - 0.2; bz += 3.8) {
      for (const sx of [-w / 2 + 0.14, w / 2 - 0.14]) {
        if (sx < 0 && bz > 0.6 && bz < 3.6) continue;
        const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.1, 0.45), mats.wallPeachBrick);
        pilaster.position.set(sx, 2.4, bz);
        g.add(pilaster);
      }
    }
    for (let bz = -d / 2 + 2.2; bz <= d / 2 - 2.2; bz += 3.8) {
      const eaveTube = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.09, 1.8), mats.buildingLightMat);
      eaveTube.position.set(-w / 2 - 0.15, 4.25, bz);
      eaveTube.userData.noShadow = true;
      g.add(eaveTube);

      const intStrip = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.3), mats.buildingLightMat);
      intStrip.position.set(0, 4.12, bz);
      intStrip.userData.noShadow = true;
      g.add(intStrip);
    }

    // Interior Library Furniture with wide walkable center aisle:
    // 1) West-side wooden bookshelves filled with colorful books (shifted to x = -1.75)
    const bookColors = [0xdc2626, 0x2563eb, 0xd97706, 0x059669, 0x7c3aed, 0xfef08a];
    for (const sz of [-8.4, -4.2, -0.6, 5.2, 8.8]) {
      const shelfFrame = new THREE.Mesh(new THREE.BoxGeometry(0.7, 2.45, 2.2), mats.wallWoodDark);
      shelfFrame.position.set(-1.75, 1.68, sz);
      g.add(shelfFrame);
      registerBoxWall(W, -1.75, sz, 0.8, 2.25, 0.4, 2.9, 21.0, -18.5);

      for (let tier = 0; tier < 4; tier++) {
        const tierY = 0.85 + tier * 0.55;
        for (let b = 0; b < 5; b++) {
          const bookCol = mats.getColorMat(bookColors[(tier + b + Math.abs(Math.round(sz))) % bookColors.length]);
          const bookRow = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.32, 0.34), bookCol);
          bookRow.position.set(-1.75, tierY, sz - 0.78 + b * 0.39);
          g.add(bookRow);
        }
      }
    }

    // 2) East-side reading tables, chairs, open books & desk lamps (shifted to x = 1.55)
    for (const [tIdx, tz] of ([-8.2, -4.4, -0.6, 3.2, 7.0] as const).entries()) {
      const tableTop = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.1, 2.0), mats.wallCream);
      tableTop.position.set(1.55, 1.18, tz);
      const tLeg = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.72, 1.35), mats.wallWoodDark);
      tLeg.position.set(1.55, 0.78, tz);
      const openBook = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.05, 0.6), mats.wallWhite);
      openBook.position.set(1.55, 1.26, tz - 0.35);
      const deskLamp = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.22, 6), mats.cafeGlowMat);
      deskLamp.position.set(1.55, 1.4, tz + 0.4);
      deskLamp.userData.noShadow = true;
      g.add(tableTop, tLeg, openBook, deskLamp);
      registerBoxWall(W, 1.55, tz, 1.45, 2.05, 0.4, 1.7, 21.0, -18.5);

      for (const cx of [0.65, 2.45]) {
        for (const czOff of [-0.55, 0.55]) {
          const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.42), mats.roofMaroon);
          chairSeat.position.set(cx, 0.88, tz + czOff);
          const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.42), mats.wallWoodDark);
          chairBack.position.set(cx + (cx < 1.55 ? -0.18 : 0.18), 1.12, tz + czOff);
          g.add(chairSeat, chairBack);
        }
        registerSeat(
          W,
          `lib-chair-${tIdx}-${cx}`,
          'เก้าอี้อ่านหนังสือ ห้องสมุด',
          cx,
          0.92 - 0.24,
          tz - 0.55,
          cx < 1.55 ? Math.PI / 2 : -Math.PI / 2,
          21.0,
          -18.5
        );
      }
    }

    // Walkable Library floor & perimeter walls
    registerBoxFloor(W, 0, 0, w - 0.3, d - 0.3, 0.46, 21.0, -18.5);
    registerBoxWall(W, 0, -d / 2 + 0.15, w, 0.35, 0, 4.5, 21.0, -18.5);
    registerBoxWall(W, -2.25, d / 2 - 0.15, 2.35, 0.35, 0, 4.5, 21.0, -18.5);
    registerBoxWall(W, 2.25, d / 2 - 0.15, 2.35, 0.35, 0, 4.5, 21.0, -18.5);
    registerBoxWall(W, w / 2 - 0.14, 0, 0.3, d, 0, 4.5, 21.0, -18.5);
    registerBoxWall(W, -w / 2 + 0.14, -5.35, 0.3, 12.7, 0, 4.5, 21.0, -18.5);
    registerBoxWall(W, -w / 2 + 0.14, 7.45, 0.3, 8.5, 0, 4.5, 21.0, -18.5);

    const libLight = new THREE.PointLight(0xffe4a0, 8, 20, 1.3);
    libLight.position.set(0, 3.6, 0);
    libLight.castShadow = false;
    g.add(libLight);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.45, 0.28, d + 0.45), mats.wallCream);
    trim.position.y = 4.45;
    g.add(trim);

    const roof = createHippedRoof(w + 1.1, 2.1, d + 1.0, mats.roofDarkGrey);
    roof.position.y = 4.6;
    g.add(roof);

    g.position.set(21.0, 0, -18.5);
    enableShadows(g);
    tagClickable(g, 'library', handles);
    scene.add(g);
  }

  // 5.3 โรงอาหาร (โถงโปร่งเดินเข้าได้จริง มีร้านอาหาร 4 ร้าน โต๊ะทานอาหาร 6 ชุด นั่งได้จริง)
  {
    const g = new THREE.Group();
    const cw = 15.6;
    const cd = 10.0;

    // Raised plinth + clean tiled dining hall floor (top y = 0.35)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(cw + 0.8, 0.28, cd + 0.8), mats.plazaTile);
    plinth.position.y = 0.14;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(cw - 0.2, 0.08, cd - 0.2), mats.plazaTile);
    floor.position.y = 0.31;
    g.add(plinth, floor);

    // Concrete access steps + ramps at South (+Z), West (-X facing Library), and East (+X) entrances
    for (let st = 0; st < 2; st++) {
      const sSouth = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.48), mats.wallConcrete);
      sSouth.position.set(0, 0.2 - st * 0.1, cd / 2 + 0.42 + st * 0.42);
      const sWest = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 3.0), mats.wallConcrete);
      sWest.position.set(-cw / 2 - 0.42 - st * 0.42, 0.2 - st * 0.1, 1.2);
      const sEast = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 3.0), mats.wallConcrete);
      sEast.position.set(cw / 2 + 0.42 + st * 0.42, 0.2 - st * 0.1, 1.2);
      g.add(sSouth, sWest, sEast);
    }
    registerRamp(W, 0, cd / 2 + 0.6, 3.8, 1.2, 'z', 0.35, 0.08, 37.8, -12.0);
    registerRamp(W, -cw / 2 - 0.6, 1.2, 1.2, 3.2, 'x', 0.08, 0.35, 37.8, -12.0);
    registerRamp(W, cw / 2 + 0.6, 1.2, 1.2, 3.2, 'x', 0.35, 0.08, 37.8, -12.0);

    // North solid back wall (-Z) & open-arched South (+Z) / West / East low perimeter walls
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(cw, 4.45, 0.28), mats.wallWhite);
    backWall.position.set(0, 2.55, -cd / 2 + 0.14);
    g.add(backWall);
    registerBoxWall(W, 0, -cd / 2 + 0.14, cw, 0.32, 0, 4.8, 37.8, -12.0);

    for (const sx of [-4.75, 4.75]) {
      const sDado = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.9, 0.24), mats.wallWhite);
      sDado.position.set(sx, 0.78, cd / 2 - 0.12);
      const sGlass = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.2, 0.1), mats.clearGalleryGlass);
      sGlass.position.set(sx, 2.35, cd / 2 - 0.12);
      sGlass.userData.noShadow = true;
      g.add(sDado, sGlass);
      registerBoxWall(W, sx, cd / 2 - 0.12, 6.1, 0.28, 0, 4.8, 37.8, -12.0);
    }
    const sHeader = new THREE.Mesh(new THREE.BoxGeometry(cw, 1.15, 0.28), mats.wallWhite);
    sHeader.position.set(0, 4.2, cd / 2 - 0.12);
    g.add(sHeader);

    // West & East walls leaving wide doorway at z = -0.3..+2.7
    for (const sideX of [-cw / 2 + 0.12, cw / 2 - 0.12]) {
      for (const [segLen, segZ] of [[4.7, -2.65], [2.3, 3.85]] as [number, number][]) {
        const wSeg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.0, segLen), mats.wallWhite);
        wSeg.position.set(sideX, 0.85, segZ);
        const wGl = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.2, segLen - 0.2), mats.clearGalleryGlass);
        wGl.position.set(sideX, 2.45, segZ);
        wGl.userData.noShadow = true;
        g.add(wSeg, wGl);
        registerBoxWall(W, sideX, segZ, 0.28, segLen, 0, 4.8, 37.8, -12.0);
      }
      const wHead = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, cd), mats.wallWhite);
      wHead.position.set(sideX, 4.2, 0);
      g.add(wHead);
    }

    // 4 School Canteen Food Stalls along the North wall (ร้านข้าวราดแกง, ก๋วยเตี๋ยว, น้ำดื่ม, ขนมหวาน)
    const stallColors = [mats.roofOrangeTile, mats.roofLightBlueAwning, mats.roofTeal, mats.goldTrim];
    for (let i = 0; i < 4; i++) {
      const stX = -5.4 + i * 3.6;
      const counter = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.05, 0.85), mats.wallCream);
      counter.position.set(stX, 0.88, -3.35);
      const topBar = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.1, 0.95), mats.steelSilver);
      topBar.position.set(stX, 1.44, -3.35);
      const awning = new THREE.Mesh(new THREE.BoxGeometry(3.35, 0.16, 1.15), stallColors[i]);
      awning.position.set(stX, 2.85, -3.5);
      awning.rotation.x = 0.22;
      const sign = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.52, 0.1), mats.cafeMenuTvMat);
      sign.position.set(stX, 3.42, -4.62);
      g.add(counter, topBar, awning, sign);

      const stallLabels = ['ข้าวราดแกงโรงอาหาร', 'ก๋วยเตี๋ยวโรงอาหาร', 'เครื่องดื่มโรงอาหาร', 'ขนมหวานโรงอาหาร'];
      handles.edibleFoods.push({
        id: `food-canteen-${i}`,
        label: stallLabels[i],
        worldPos: new THREE.Vector3(37.8 + stX, 0.35, -12.0 - 2.3),
      });
    }
    registerBoxWall(W, 0, -3.65, 14.4, 1.4, 0.35, 2.6, 37.8, -12.0);

    // 6 Canteen Dining Tables + 12 Benches in 2 neat rows
    for (const [rIdx, tz] of ([0.35, 2.75] as const).entries()) {
      for (const [cIdx, tx] of ([-4.4, 0, 4.4] as const).entries()) {
        const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.85), mats.wallCream);
        tableTop.position.set(tx, 1.1, tz);
        const leg = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.72, 0.35), mats.steelSilver);
        leg.position.set(tx, 0.72, tz);
        g.add(tableTop, leg);
        registerBoxWall(W, tx, tz, 2.35, 0.9, 0.35, 1.5, 37.8, -12.0);

        for (const bzOff of [-0.66, 0.66]) {
          const bench = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.36), mats.roofOrangeTile);
          bench.position.set(tx, 0.74, tz + bzOff);
          g.add(bench);
          registerSeat(
            W,
            `canteen-seat-${rIdx}-${cIdx}-${bzOff > 0 ? 's' : 'n'}`,
            'โต๊ะทานอาหาร โรงอาหาร',
            tx,
            0.79 - 0.24,
            tz + bzOff,
            bzOff > 0 ? Math.PI : 0,
            37.8,
            -12.0
          );
        }
      }
    }

    // Interior & facade illumination
    const canteenLightF = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.12, 0.22), mats.buildingLightMat);
    canteenLightF.position.set(0, 4.45, 5.1);
    canteenLightF.userData.noShadow = true;
    const intLamp = new THREE.Mesh(new THREE.BoxGeometry(11.0, 0.1, 0.35), mats.buildingLightMat);
    intLamp.position.set(0, 4.5, 0.5);
    intLamp.userData.noShadow = true;
    const intGlow = new THREE.PointLight(0xfffbeb, 10, 20, 1.3);
    intGlow.position.set(0, 3.9, 0.5);
    intGlow.castShadow = false;
    g.add(canteenLightF, intLamp, intGlow);

    const roof = createGableRoof(17.0, 3.0, 11.0, mats.roofSilverMetal);
    roof.position.y = 4.8;
    g.add(roof);

    registerBoxFloor(W, 0, 0, cw - 0.2, cd - 0.2, 0.35, 37.8, -12.0);

    g.position.set(37.8, 0, -12.0);
    enableShadows(g);
    tagClickable(g, 'canteen', handles);
    scene.add(g);
  }

  // 5.4 ตึกอุตสาหกรรม 2 ชั้น (ชั้น 1 โรงฝึกงาน, ชั้น 2 ห้องดนตรีไทย + นักเรียนกำลังเล่นดนตรีไทย + บันไดทางขึ้นด้านซ้าย)
  {
    const g = new THREE.Group();
    const w = 15.6;
    const d = 8.4;

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.4, d + 0.8), mats.wallConcrete);
    plinth.position.y = 0.2;
    g.add(plinth);

    // Floor 1: Industrial Engineering Workshop
    const f1Body = new THREE.Mesh(new THREE.BoxGeometry(w, 3.8, d), mats.wallCream);
    f1Body.position.y = 2.3;
    g.add(f1Body);
    for (const bx of [-4.6, 0, 4.6]) {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(3.0, 2.6, d + 0.15), mats.steelBlue);
      bay.position.set(bx, 1.7, 0);
      g.add(bay);
    }

    // Floor 2 slab & wooden interior floor for Thai Music Room (ห้องดนตรีไทย ชั้น 2)
    const f2Slab = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.28, d + 0.5), mats.wallConcrete);
    f2Slab.position.y = 4.25;
    g.add(f2Slab);
    const f2WoodFloor = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, 0.08, d - 0.4), mats.wallWoodDark);
    f2WoodFloor.position.y = 4.42;
    g.add(f2WoodFloor);

    // Woven red-cream Thai music performance mat on Floor 2
    const musicMat = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.04, 5.2), mats.roofOrangeTile);
    musicMat.position.set(0.2, 4.48, 0.2);
    g.add(musicMat);

    // Floor 2 Perimeter Pillars & Panoramic Clear Glass Showcase Walls (so Thai musicians inside are clearly visible!)
    for (const cx of [-w / 2 + 0.3, -2.5, 2.5, w / 2 - 0.3]) {
      for (const cz of [-d / 2 + 0.3, d / 2 - 0.3]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.38, 3.5, 0.38), mats.wallCream);
        col.position.set(cx, 6.1, cz);
        g.add(col);
      }
    }
    const f2BackWall = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 1.1, 0.22), mats.wallPeachBrick);
    f2BackWall.position.set(0, 4.9, -d / 2 + 0.2);
    const f2FrontDado = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 0.9, 0.22), mats.wallPeachBrick);
    f2FrontDado.position.set(0, 4.8, d / 2 - 0.2);
    const f2GlassF = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 2.6, 0.12), mats.clearGalleryGlass);
    f2GlassF.position.set(0, 6.45, d / 2 - 0.2);
    const f2GlassB = new THREE.Mesh(new THREE.BoxGeometry(w - 0.6, 2.4, 0.12), mats.clearGalleryGlass);
    f2GlassB.position.set(0, 6.55, -d / 2 + 0.2);
    g.add(f2BackWall, f2FrontDado, f2GlassF, f2GlassB);

    // Bright warm ceiling lights inside Floor 2 Thai Music Room
    for (const lx of [-4.2, 0, 4.2]) {
      const f2Lamp = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.1, 0.24), mats.buildingLightMat);
      f2Lamp.position.set(lx, 7.65, 0);
      f2Lamp.userData.noShadow = true;
      g.add(f2Lamp);
      addHalo(g, lx, 7.45, 0, 0.72, mats.haloWarmMat);
    }

    // "ห้องดนตรีไทย (ชั้น 2)" Signboards on both sides (including facing Building 6 front road)
    const thaiSign = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.05, 0.2), mats.thaiMusicSignMat);
    thaiSign.position.set(0, 8.2, d / 2 + 0.25);
    const thaiSignSouth = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.05, 0.2), mats.thaiMusicSignMat);
    thaiSignSouth.rotation.y = Math.PI;
    thaiSignSouth.position.set(0, 8.2, -d / 2 - 0.25);
    g.add(thaiSign, thaiSignSouth);

    // High industrial pitched roof + clerestory monitor above Floor 2
    const roof = createGableRoof(d + 1.3, 2.3, w + 1.2, mats.roofDarkGrey);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 7.85;
    g.add(roof);
    const monitor = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.9, 2.2), mats.roofLightBlueAwning);
    monitor.position.y = 9.7;
    g.add(monitor);

    // Left-side External Staircase (-X side facing Library & Campus Center) rising up to Floor 2 Thai Music Room
    const stairX = -w / 2 - 1.05; // -8.85 local (world x = 28.95, clear of Library east wall at 24.4)
    // Entry sidewalk pad meeting Building 6 front road curb edge at south corner
    const entryPad = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.16, 1.35), mats.plazaTile);
    entryPad.position.set(stairX, 0.08, -4.65);
    g.add(entryPad);

    // Main flight (11 concrete steps climbing North along the left wall up to Floor 2 landing)
    const stepCount = 11;
    for (let s = 0; s < stepCount; s++) {
      const sy = 0.28 + (s / (stepCount - 1)) * 3.82;
      const sz = -3.75 + (s / (stepCount - 1)) * 5.2;
      const step = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.24, 0.56), mats.wallConcrete);
      step.position.set(stairX, sy, sz);
      g.add(step);
    }

    // Floor 2 upper balcony landing & ajar entrance door on left side wall (-X) into Thai Music Room
    const topLanding = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.24, 2.7), mats.wallConcrete);
    topLanding.position.set(stairX, 4.25, 2.75);
    const topPostL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.25, 0.18), mats.steelBlue);
    topPostL.position.set(stairX - 0.82, 2.12, 4.0);
    const topPostR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.25, 0.18), mats.steelBlue);
    topPostR.position.set(stairX - 0.82, 2.12, 1.5);
    const topRailOuter = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.9, 2.7), mats.steelBlue);
    topRailOuter.position.set(stairX - 0.88, 4.8, 2.75);
    const topRailEnd = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.9, 0.1), mats.steelBlue);
    topRailEnd.position.set(stairX, 4.8, 4.05);
    // Open ajar wooden doorway leaf swung inward so player walks right into Floor 2 Thai Music Room
    const topDoor = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 1.2), mats.wallWoodDark);
    topDoor.position.set(-w / 2 + 0.55, 5.45, 2.02);
    topDoor.rotation.y = 1.25;
    g.add(topLanding, topPostL, topPostR, topRailOuter, topRailEnd, topDoor);

    // Register full walkable collision for Industrial Building (Floor 1 body, left-side external stairs, Floor 2 landing & Thai Music Room)
    registerBoxWall(W, 0, 0, w, d, 0, 4.2, 37.8, -25.8);
    registerBoxFloor(W, stairX, -4.65, 2.0, 1.65, 0.16, 37.8, -25.8);
    registerRamp(W, stairX, -1.2, 1.85, 5.3, 'z', 0.16, 4.37, 37.8, -25.8);
    registerBoxFloor(W, stairX, 2.75, 2.0, 2.8, 4.37, 37.8, -25.8);
    registerBoxWall(W, stairX - 0.88, 2.75, 0.18, 2.8, 4.37, 5.45, 37.8, -25.8);
    registerBoxWall(W, stairX, 4.05, 1.9, 0.18, 4.37, 5.45, 37.8, -25.8);
    registerBoxFloor(W, -w / 2, 2.75, 0.7, 1.5, 4.44, 37.8, -25.8);
    registerBoxFloor(W, 0, 0, w - 0.3, d - 0.3, 4.46, 37.8, -25.8);
    // Floor 2 walls leaving -X doorway (z = 2.0..3.5) completely unobstructed
    registerBoxWall(W, 0, -d / 2 + 0.2, w, 0.28, 4.4, 7.8, 37.8, -25.8);
    registerBoxWall(W, 0, d / 2 - 0.2, w, 0.28, 4.4, 7.8, 37.8, -25.8);
    registerBoxWall(W, w / 2 - 0.2, 0, 0.28, d, 4.4, 7.8, 37.8, -25.8);
    registerBoxWall(W, -w / 2 + 0.12, -1.1, 0.28, 6.2, 4.4, 7.8, 37.8, -25.8);
    registerBoxWall(W, -w / 2 + 0.12, 3.85, 0.28, 0.7, 4.4, 7.8, 37.8, -25.8);

    // Sloped outer handrail & black steel stringer along the left-side staircase
    const stairRail = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.14, 6.45), mats.steelBlue);
    stairRail.position.set(stairX - 0.82, 2.85, -1.15);
    stairRail.rotation.x = -0.62;
    const stairStringer = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 6.55), mats.wallMatteBlack);
    stairStringer.position.set(stairX - 0.82, 1.95, -1.15);
    stairStringer.rotation.x = -0.62;
    const stairLamp = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.12, 0.9), mats.lampGlowMat);
    stairLamp.position.set(-w / 2 - 0.35, 6.75, 2.75);
    stairLamp.userData.noShadow = true;
    g.add(stairRail, stairStringer, stairLamp);

    // Thai Classical Music Instruments & Animated Students inside Floor 2
    const createSeatedMusician = (
      mx: number,
      mz: number,
      rotY: number,
      shirtCol: number,
      instrument: 'ranad' | 'khong' | 'drum' | 'flute',
      phase: number
    ) => {
      const mg = new THREE.Group();
      const lower = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 0.55), mats.getColorMat(0x1e293b));
      lower.position.y = 0.14;
      const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.54, 0.3), mats.getColorMat(shirtCol));
      torso.position.y = 0.52;
      const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 8, 6), mats.getColorMat(0xf5cbb0));
      head.position.y = 0.96;
      const hair = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), mats.getColorMat(0x1e1b18));
      hair.position.set(0, 1.0, -0.02);
      hair.scale.set(1.0, 0.85, 1.0);

      const armL = new THREE.Group();
      armL.position.set(-0.28, 0.7, 0.08);
      const armLMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.44, 0.13), mats.getColorMat(shirtCol));
      armLMesh.position.y = -0.18;
      armL.add(armLMesh);

      const armR = new THREE.Group();
      armR.position.set(0.28, 0.7, 0.08);
      const armRMesh = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.44, 0.13), mats.getColorMat(shirtCol));
      armRMesh.position.y = -0.18;
      armR.add(armRMesh);

      if (instrument === 'ranad' || instrument === 'khong') {
        for (const arm of [armL, armR]) {
          const mallet = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.42, 5), mats.wallWoodDark);
          mallet.rotation.x = Math.PI / 2;
          mallet.position.set(0, -0.36, 0.22);
          arm.add(mallet);
        }
      } else if (instrument === 'flute') {
        const flute = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.52, 6), mats.goldTrim);
        flute.rotation.x = Math.PI / 2;
        flute.position.set(-0.18, -0.25, 0.26);
        armR.add(flute);
      }

      mg.add(lower, torso, head, hair, armL, armR);
      mg.position.set(mx, 4.5, mz);
      mg.rotation.y = rotY;
      g.add(mg);

      handles.thaiMusicians.push({ group: mg, torso, armL, armR, phase, instrument });
    };

    // 1) Ranad Ek (ระนาดเอก) + Player
    const ranadBase = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.45, 0.55), mats.wallWoodDark);
    ranadBase.position.set(-3.2, 4.72, 0.75);
    const ranadKeys = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.14, 0.62), mats.wallCream);
    ranadKeys.position.set(-3.2, 5.0, 0.75);
    g.add(ranadBase, ranadKeys);
    createSeatedMusician(-3.2, 1.45, Math.PI, 0xfef08a, 'ranad', 0.0);

    // 2) Khong Wong Yai (ฆ้องวงใหญ่) + Player
    const khongRing = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.14, 6, 14, Math.PI * 1.45), mats.goldTrim);
    khongRing.rotation.x = Math.PI / 2;
    khongRing.rotation.z = -Math.PI * 0.22;
    khongRing.position.set(0.2, 4.82, 0.6);
    g.add(khongRing);
    createSeatedMusician(0.2, 0.65, 0, 0xffffff, 'khong', 1.1);

    // 3) Thai Drum Set (กลองทัด / กลองยาว) + Player
    const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.3, 0.95, 10), mats.wallDarkBrick);
    drumBody.rotation.z = 0.25;
    drumBody.position.set(3.4, 4.98, 0.65);
    const drumHead = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.08, 10), mats.wallCream);
    drumHead.rotation.z = 0.25;
    drumHead.position.set(3.28, 5.45, 0.65);
    g.add(drumBody, drumHead);
    createSeatedMusician(3.4, 1.5, Math.PI, 0x93c5fd, 'drum', 2.2);

    // 4) Thai Flute / Saw Player (ขลุ่ย / ซออู้)
    createSeatedMusician(-1.5, -1.1, 0, 0xfda4af, 'flute', 3.1);

    g.position.set(37.8, 0, -25.8);
    enableShadows(g);
    tagClickable(g, 'industrial-building', handles);
    scene.add(g);
  }

  // 5.5 อาคาร 6 (4 ชั้น อิฐอ่อน กระเบื้องสีอิฐเข้ม — ชั้น 1-4 เดินขึ้นบันไดภายในอาคารซ้าย-ขวาได้)
  {
    const b6 = createSchoolBuilding({
      width: 28,
      depth: 9.2,
      floors: 4,
      floorHeight: 3.1,
      wallMat: mats.wallPeachBrick,
      trimMat: mats.wallCream,
      roofMat: mats.roofMaroon,
      roofType: 'hipped',
      mats,
      showcase: true,
      worldPos: [36, -44],
      walkable: W,
      stairSlots: [{ x: -8.9, halfW: 1.22 }, { x: 8.7, halfW: 1.22 }],
      partitionXsByFloor: [
        [-10.2, -7.6, -3.4, 0.2, 3.8, 7.4, 10.0],
        [-10.2, -7.6, -2.5, 2.5, 7.4, 10.0],
        [-10.2, -7.6, -2.5, 2.5, 7.4, 10.0],
        [-10.2, -7.6, -2.5, 2.5, 7.4, 10.0],
      ],
      doorXsByFloor: [
        [-12.1, -5.5, -1.6, 2.0, 5.6, 12.0],
        [-12.1, -5.05, 0, 4.95, 12.0],
        [-12.1, -5.05, 0, 4.95, 12.0],
        [-12.1, -5.05, 0, 4.95, 12.0],
      ],
    });
    buildBuilding6Interior(b6, mats, handles);
    b6.position.set(36, 0, -44);
    enableShadows(b6);
    tagClickable(b6, 'building-6', handles);
    scene.add(b6);
  }

  // 5.5.5 ที่จอดรถด้านหลังอาคาร 6 (โรงจอดรถสถาปัตยกรรมหลังคาโค้งคลุมครบ 7 ช่องจอด ตกแต่งระแนงไม้ ขอบสีมารูน-ครีม กระถางต้นไม้ และไฟส่องสว่างทุกช่อง)
  {
    const g = new THREE.Group();
    const lotW = 26.2;
    const lotD = 7.4;

    // 1) Raised cream concrete plaza & walkway frame
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(lotW, 0.12, lotD), mats.plazaTile);
    plaza.position.y = 0.06;
    plaza.receiveShadow = true;
    g.add(plaza);

    // Dark asphalt parking apron (7 bays, leaving raised pedestrian walkway on Building 6 North side)
    const apronW = 23.4;
    const apronD = 5.45;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(apronW, 0.14, apronD), mats.road);
    apron.position.set(0, 0.08, -0.65);
    apron.receiveShadow = true;
    g.add(apron);

    // Approach road branching from the Alley Road (x=14 -> x=16.5) across the front of all 7 bays
    const approachRoad = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.1, 3.1), mats.road);
    approachRoad.position.set(-7.9, 0.1, -4.8);
    approachRoad.receiveShadow = true;
    g.add(approachRoad);

    // White edge lines & dashed center line along the garage access road
    const roadEdgeS = new THREE.Mesh(new THREE.BoxGeometry(36.8, 0.02, 0.18), mats.wallWhite);
    roadEdgeS.position.set(-7.9, 0.155, -6.22);
    const roadEdgeN = new THREE.Mesh(new THREE.BoxGeometry(10.8, 0.02, 0.18), mats.wallWhite);
    roadEdgeN.position.set(-20.9, 0.155, -3.38);
    g.add(roadEdgeS, roadEdgeN);
    for (let rx = -24.5; rx <= 9.2; rx += 3.6) {
      const dash = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.02, 0.16), mats.goldTrim);
      dash.position.set(rx, 0.155, -4.8);
      g.add(dash);
    }

    // Sloped concrete/asphalt entrance ramp (ทางขึ้นโรงจอดรถอาคาร 6) leading up onto the parking apron
    const entryRamp = new THREE.Mesh(new THREE.BoxGeometry(23.4, 0.12, 1.05), mats.wallConcrete);
    entryRamp.position.set(0, 0.11, -3.62);
    entryRamp.rotation.x = -0.095;
    entryRamp.receiveShadow = true;
    g.add(entryRamp);

    // Raised walkway curb along Building 6 side (North z=+2.08) + side curbs
    const walkwayCurb = new THREE.Mesh(new THREE.BoxGeometry(apronW + 0.4, 0.18, 0.24), mats.wallConcrete);
    walkwayCurb.position.set(0, 0.12, 2.12);
    g.add(walkwayCurb);

    // Yellow-black ramp threshold strip + entry lane arrows along drive-in edge (z=-3.25)
    for (let sx = -10.8; sx <= 10.8; sx += 1.2) {
      const bump = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.06, 0.28),
        Math.round(sx * 10) % 24 === 0 ? mats.goldTrim : mats.wallMatteBlack
      );
      bump.position.set(sx, 0.15, -3.22);
      g.add(bump);
    }

    // 2) Crisp full-box parking bay markings, painted floor accents, and wheel stops (7 bays)
    const frontBayBorder = new THREE.Mesh(new THREE.BoxGeometry(22.54, 0.02, 0.16), mats.goldTrim);
    frontBayBorder.position.set(0, 0.158, -2.22);
    const rearBayBorder = new THREE.Mesh(new THREE.BoxGeometry(22.54, 0.02, 0.16), mats.wallWhite);
    rearBayBorder.position.set(0, 0.158, 1.88);
    g.add(frontBayBorder, rearBayBorder);

    for (let i = 0; i <= 7; i++) {
      const lx = -11.2 + i * 3.2;
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.022, 4.24), mats.wallWhite);
      line.position.set(lx, 0.16, -0.17);
      g.add(line);

      if (i < 7) {
        const bx = lx + 1.6;
        // Subtle colored bay threshold stripe (blue EV/VIP style on end bays, crisp slate on middle)
        const bayPad = new THREE.Mesh(
          new THREE.BoxGeometry(2.6, 0.015, 0.42),
          i === 0 || i === 6 ? mats.steelBlue : mats.wallConcrete
        );
        bayPad.position.set(bx, 0.155, -2.02);
        g.add(bayPad);

        // Two-tone safety wheel stop
        const stopBase = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.12, 0.24), mats.wallMatteBlack);
        stopBase.position.set(bx, 0.21, 1.52);
        const stopStripe = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.13, 0.26), mats.goldTrim);
        stopStripe.position.set(bx, 0.21, 1.52);
        g.add(stopBase, stopStripe);

        // White painted entry arrow on approach lane pointing into each bay
        const arrowStem = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 0.65), mats.wallWhite);
        arrowStem.position.set(bx, 0.155, -4.35);
        const arrowTip = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.02, 0.3), mats.wallWhite);
        arrowTip.position.set(bx, 0.155, -3.95);
        g.add(arrowStem, arrowTip);
      }
    }

    // Open bay (Bay 5 at x=+6.4) painted blue P icon pad
    const openPad = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.016, 1.3), mats.steelBlue);
    openPad.position.set(6.4, 0.156, -0.2);
    g.add(openPad);
    const openBorder = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.012, 1.5), mats.wallWhite);
    openBorder.position.set(6.4, 0.154, -0.2);
    g.add(openBorder);

    // 3) Full-Span Curved Cantilever Architectural Carport Canopy (covering ALL 7 bays!)
    const canopySpanX = 23.8;
    const canopyZ = -0.1;

    // 8 Sleek cantilevered matte-black steel columns along rear walkway curb
    for (let i = 0; i <= 7; i++) {
      const cx = -11.2 + i * 3.2;
      const footing = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.46), mats.wallConcrete);
      footing.position.set(cx, 0.22, 2.35);
      const collar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.32), mats.goldTrim);
      collar.position.set(cx, 0.42, 2.35);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.05, 0.28), mats.wallMatteBlack);
      col.position.set(cx, 1.85, 2.35);
      // Angled cantilever arm reaching over the bay
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.22, 4.7), mats.wallMatteBlack);
      arm.position.set(cx, 3.12, 0.15);
      arm.rotation.x = 0.04;
      // Diagonal knee brace
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 1.55), mats.steelSilver);
      brace.position.set(cx, 2.65, 1.72);
      brace.rotation.x = -0.68;
      g.add(footing, collar, col, arm, brace);
    }

    // Gracefully arched silver metal barrel roof spanning all 7 bays
    const archRoof = createBarrelRoof(5.1, 0.72, canopySpanX, mats.roofSilverMetal);
    archRoof.rotation.y = Math.PI / 2;
    archRoof.position.set(0, 3.18, canopyZ);
    g.add(archRoof);

    // Warm wood louver soffit slats tucked beneath the arched canopy
    for (const wz of [-1.45, -0.55, 0.35, 1.25]) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(canopySpanX - 0.4, 0.08, 0.36), mats.wallWoodDark);
      slat.position.set(0, 3.24, wz);
      g.add(slat);
    }

    // Maroon & Cream architectural fascia bands harmonizing with Building 6
    for (const [fz, fMat] of [
      [-2.58, mats.roofMaroon],
      [2.38, mats.roofMaroon],
    ] as [number, THREE.Material][]) {
      const fascia = new THREE.Mesh(new THREE.BoxGeometry(canopySpanX + 0.18, 0.32, 0.16), fMat);
      fascia.position.set(0, 3.12, fz);
      const creamTrim = new THREE.Mesh(new THREE.BoxGeometry(canopySpanX + 0.22, 0.09, 0.2), mats.wallCream);
      creamTrim.position.set(0, 3.3, fz);
      g.add(fascia, creamTrim);
    }

    // Central overhead "P ที่จอดรถอาคาร 6" signboard on south fascia
    const overheadSign = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.15, 0.22), mats.bldg6ParkingSignMat);
    overheadSign.position.set(0, 3.58, -2.55);
    g.add(overheadSign);
    for (const sx of [-2.0, 2.0]) {
      const signSpot = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 0.18), mats.lampGlowMat);
      signSpot.position.set(sx, 2.95, -2.62);
      signSpot.userData.noShadow = true;
      g.add(signSpot);
      addHalo(g, sx, 2.92, -2.68, 0.55, mats.haloWarmMat);
    }

    // 4) Ceiling LED strip lights centered above ALL 7 bays
    for (let i = 0; i < 7; i++) {
      const lx = -9.6 + i * 3.2;
      const tube = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.09, 0.22), mats.garageLightMat);
      tube.position.set(lx, 3.16, -0.1);
      tube.userData.noShadow = true;
      g.add(tube);
      addHalo(g, lx, 3.06, -0.1, 0.58, mats.haloCoolMat, true, 'garage');
    }

    // 5) Landscaped brick/cream flower planters & ornamental trees flanking both ends
    for (const px of [-12.4, 12.4]) {
      const planter = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.48, 5.2), mats.wallPeachBrick);
      planter.position.set(px, 0.32, -0.35);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.1, 5.32), mats.wallCream);
      cap.position.set(px, 0.58, -0.35);
      const fb = createFlowerBed(1.0, 4.6, mats);
      fb.position.set(px, 0.56, -0.35);
      g.add(planter, cap, fb);

      const shrub = createTreeGroup(mats, 0.48, px < 0 ? 11 : 23);
      shrub.position.set(px, 0.56, 1.35);
      g.add(shrub);
    }

    // Safety corner bollards & modern walkway lamps
    for (const bx of [-11.55, 11.55]) {
      const bol = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.85, 8), mats.wallMatteBlack);
      bol.position.set(bx, 0.52, -3.05);
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.16, 8), mats.goldTrim);
      band.position.set(bx, 0.78, -3.05);
      g.add(bol, band);
    }

    for (const [plx, plz] of [[-12.4, -3.1], [0, 3.1], [12.4, -3.1]] as [number, number][]) {
      const pLamp = createStreetLamp('park');
      pLamp.position.set(plx, 0.12, plz);
      pLamp.scale.setScalar(0.8);
      g.add(pLamp);
    }

    // Sleek East Entrance Parking Totem Sign
    const totemBase = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 0.85), mats.wallConcrete);
    totemBase.position.set(12.45, 0.25, -2.15);
    const totemBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 2.35, 0.42), mats.wallMatteBlack);
    totemBody.position.set(12.45, 1.5, -2.15);
    const totemCap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.15, 0.22), mats.steelBlue);
    totemCap.position.set(12.45, 2.25, -2.15);
    const totemLight = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.28), mats.lampGlowMat);
    totemLight.position.set(12.45, 2.88, -2.15);
    totemLight.userData.noShadow = true;
    g.add(totemBase, totemBody, totemCap, totemLight);

    // 6) 6 Parked cars neatly arranged across the 7 covered bays (Bay 5 open for visitor) — all driveable!
    for (const [bx, col, isSuv, label] of [
      [-9.6, 0xf8fafc, true, 'รถ SUV สีขาว (ที่จอดอาคาร 6)'],
      [-6.4, 0x3b82f6, false, 'รถเก๋งสีน้ำเงิน (ที่จอดอาคาร 6)'],
      [-3.2, 0x10b981, false, 'รถเก๋งสีเขียว (ที่จอดอาคาร 6)'],
      [0.0, 0x94a3b8, true, 'รถ SUV สีเทา (ที่จอดอาคาร 6)'],
      [3.2, 0xef4444, false, 'รถเก๋งสีแดง (ที่จอดอาคาร 6)'],
      [9.6, 0x1e293b, true, 'รถ SUV สีดำ (ที่จอดอาคาร 6)'],
    ] as [number, number, boolean, string][]) {
      const car = createLowPolyCar(col, mats);
      const wx = 40.5 + bx;
      const wy = 0.15;
      const wz = -52.85;
      car.position.set(wx, wy, wz);
      car.rotation.y = Math.PI / 2;
      if (isSuv) car.scale.set(1.06, 1.16, 1.04);
      enableShadows(car);
      scene.add(car);
      handles.driveableCars.push({
        mesh: car,
        homePos: new THREE.Vector3(wx, wy, wz),
        homeYaw: Math.PI / 2,
        label,
        vehicleType: 'car',
      });
    }

    g.position.set(40.5, 0, -52.7);
    enableShadows(g);
    tagClickable(g, 'bldg6-parking', handles);
    scene.add(g);
  }

  // 5.6 ตึกคหกรรม (1 ชั้น)
  buildOneStoryUnit('home-econ', 22, -60.8, 9.5, 7.2, mats.wallCream, mats.roofDarkGrey);

  // 5.7 ห้องน้ำชาย-หญิง (ยาวๆ 1 ชั้น)
  buildOneStoryUnit('restrooms', 36, -62.2, 15, 5.5, mats.wallWhite, mats.roofLightBlueAwning);

  // 5.8 อาคาร 7 (1 ชั้น)
  buildOneStoryUnit('building-7', 34, -75, 18, 6.5, mats.wallCream, mats.roofTeal);

  // 5.9 อาคารกำลังก่อสร้าง (ยาว 28 ม. เท่ากับอาคาร 6 ทรงเหมือนอาคาร 6 เสร็จแล้ว ~30% พร้อมคนงานก่อสร้าง)
  {
    const g = new THREE.Group();
    const w = 28; // Same length as Building 6
    const d = 9.2; // Same depth as Building 6
    const floors = 4; // Same 4-story proportion as Building 6
    const fh = 3.1;
    const totalH = floors * fh;

    // 1) Full concrete foundation plinth matching Building 6 (width+0.8 x 0.5 x depth+0.8)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.5, d + 0.8), mats.wallConcrete);
    plinth.position.y = 0.25;
    g.add(plinth);

    // 2) Full structural concrete columns matching Building 6 bay grid (6 bays / 7 column lines)
    const numCols = Math.max(4, Math.floor(w / 5)); // 5 bays -> 6 column lines
    for (let i = 0; i <= numCols; i++) {
      const cx = -w / 2 + (w / numCols) * i;
      // Left 2 bays (approx 30% completed) rise full height; right bays rise 2–3 floors with exposed rebar above
      const colFloors = i <= 2 ? 4 : i <= 4 ? 3 : 2;
      const colH = colFloors * fh;
      for (const cz of [-d / 2 + 0.25, 0, d / 2 + 0.18]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.46, colH, 0.46), mats.wallConcrete);
        col.position.set(cx, 0.5 + colH / 2, cz);
        g.add(col);

        // Exposed vertical steel rebar rods poking out above incomplete columns
        const rebar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.35, 4), mats.steelSilver);
        rebar.position.set(cx, 0.5 + colH + 0.65, cz);
        g.add(rebar);
      }
    }

    // 3) Floor slabs (Floor 1 & Floor 2 poured full 28m; Floor 3 poured ~55% from left; Floor 4 roof slab only ~25% on left)
    const slabConfigs: { floorIdx: number; spanW: number; centerX: number }[] = [
      { floorIdx: 1, spanW: w + 0.5, centerX: 0 },
      { floorIdx: 2, spanW: w + 0.5, centerX: 0 },
      { floorIdx: 3, spanW: 16.8, centerX: -w / 2 + 16.8 / 2 - 0.25 },
      { floorIdx: 4, spanW: 8.6, centerX: -w / 2 + 8.6 / 2 - 0.25 },
    ];
    for (const sc of slabConfigs) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(sc.spanW, 0.3, d + 0.65), mats.wallConcrete);
      slab.position.set(sc.centerX, 0.5 + sc.floorIdx * fh - 0.15, 0);
      g.add(slab);
    }

    // 4) ~30% Completed Building-6-style masonry section (light peach brick walls, cream ledges, window frames, white rails)
    // Floor 1: left 3 bays (~14m of 28m) walled; Floor 2: left ~8.5m walled (~30% total enclosure)
    const completedSections: { floor: number; secW: number; secX: number }[] = [
      { floor: 0, secW: 13.6, secX: -w / 2 + 13.6 / 2 },
      { floor: 1, secW: 8.2, secX: -w / 2 + 8.2 / 2 },
    ];
    for (const sec of completedSections) {
      const fy = 0.5 + sec.floor * fh;
      const wallBlock = new THREE.Mesh(new THREE.BoxGeometry(sec.secW, fh - 0.28, d), mats.wallPeachBrick);
      wallBlock.position.set(sec.secX, fy + fh / 2 - 0.14, 0);
      g.add(wallBlock);

      // Cream floor trim ledge matching Building 6
      const trim = new THREE.Mesh(new THREE.BoxGeometry(sec.secW + 0.4, 0.26, d + 0.65), mats.wallCream);
      trim.position.set(sec.secX, fy + fh - 0.15, 0);
      g.add(trim);

      // Dark window cutout bays & partial glass frames
      const winF = new THREE.Mesh(new THREE.BoxGeometry(sec.secW * 0.84, fh * 0.42, 0.18), mats.windowGlass);
      winF.position.set(sec.secX, fy + fh * 0.56, d / 2 + 0.04);
      g.add(winF);

      const winB = new THREE.Mesh(new THREE.BoxGeometry(sec.secW * 0.84, fh * 0.42, 0.18), mats.windowGlass);
      winB.position.set(sec.secX, fy + fh * 0.56, -d / 2 - 0.04);
      g.add(winB);

      // White balcony rail matching Building 6
      const rail = new THREE.Mesh(new THREE.BoxGeometry(sec.secW + 0.2, 0.14, 0.12), mats.wallWhite);
      rail.position.set(sec.secX, fy + 0.85, d / 2 + 0.28);
      g.add(rail);
    }

    // 5) Steel scaffolding & orange safety netting across active construction bays
    for (let sx = -4.0; sx <= w / 2 - 0.5; sx += 3.5) {
      for (const sz of [d / 2 + 0.72, d / 2 + 1.35]) {
        const scafPost = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, fh * 2.7, 5), mats.steelSilver);
        scafPost.position.set(sx, 0.5 + (fh * 2.7) / 2, sz);
        g.add(scafPost);
      }
      for (const sy of [2.1, 3.8, 5.4, 7.1]) {
        const tie = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.72), mats.steelSilver);
        tie.position.set(sx, sy, d / 2 + 1.04);
        g.add(tie);
      }
    }
    for (const sy of [2.2, 5.2, 8.2]) {
      const ledger = new THREE.Mesh(new THREE.BoxGeometry(18.5, 0.08, 0.08), mats.steelSilver);
      ledger.position.set(4.8, sy, d / 2 + 1.35);
      g.add(ledger);
    }
    // Wooden scaffold plank walkboards
    for (const sy of [3.8, 6.9]) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(17.5, 0.1, 0.65), mats.wallWoodDark);
      plank.position.set(4.8, sy, d / 2 + 1.04);
      g.add(plank);
    }

    const netMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.55,
      side: THREE.DoubleSide,
      flatShading: true,
    });
    const meshF = new THREE.Mesh(new THREE.PlaneGeometry(18.2, fh * 2.3), netMat);
    meshF.position.set(4.8, 0.5 + fh * 1.45, d / 2 + 1.42);
    g.add(meshF);

    const meshSide = new THREE.Mesh(new THREE.PlaneGeometry(d + 0.8, fh * 1.9), netMat);
    meshSide.rotation.y = Math.PI / 2;
    meshSide.position.set(w / 2 + 0.5, 0.5 + fh * 1.15, 0);
    g.add(meshSide);

    // 6) Construction site materials & equipment in front yard (bricks, rebar bundles, cement mixer, cones)
    // Peach brick pallets waiting to build the remaining 70%
    for (const [px, pz] of [[-11.5, d / 2 + 2.6], [-8.8, d / 2 + 2.8], [10.8, d / 2 + 2.7]]) {
      const pallet = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.14, 1.3), mats.wallWoodDark);
      pallet.position.set(px, 0.07, pz);
      g.add(pallet);
      const brickStack = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.95, 1.05), mats.wallPeachBrick);
      brickStack.position.set(px, 0.62, pz);
      g.add(brickStack);
    }

    // Steel rebar bundle
    for (let r = 0; r < 5; r++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.6, 5), mats.steelSilver);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(5.0, 0.15 + (r % 2) * 0.1, d / 2 + 2.9 + Math.floor(r / 2) * 0.14);
      g.add(bar);
    }

    // Yellow-orange cement mixer on site
    const mixerBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 1.1), mats.wallMatteBlack);
    mixerBase.position.set(-1.5, 0.25, d / 2 + 3.1);
    g.add(mixerBase);
    const mixerDrum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 1.35, 10), mats.safetyOrange);
    mixerDrum.rotation.z = 0.65;
    mixerDrum.position.set(-1.3, 0.98, d / 2 + 3.1);
    g.add(mixerDrum);

    // Orange safety cones along front construction line
    for (const cx of [-13.5, -5.5, 1.5, 8.0, 13.5]) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.62, 6), mats.safetyOrange);
      cone.position.set(cx, 0.31, d / 2 + 4.3);
      g.add(cone);
    }

    // 7) Active Construction Workers (คนงานกำลังก่อสร้างบนตัวอาคาร นั่งร้าน และลานหน้าตึก)
    const workerSpecs: {
      x: number;
      y: number;
      z: number;
      rotY: number;
      helmet: number;
      vest: number;
      tool: 'hammer' | 'trowel' | 'none';
      mode: 'hammer' | 'carry' | 'signal';
      phase: number;
    }[] = [
      // Bricklayer on Floor 2 slab near wall edge
      { x: -5.2, y: 0.5 + fh, z: d / 2 - 0.6, rotY: 0.4, helmet: 0xfacc15, vest: 0xf97316, tool: 'trowel', mode: 'hammer', phase: 0.2 },
      // Carpenter on Floor 2 open slab
      { x: 2.8, y: 0.5 + fh, z: 0.4, rotY: -0.6, helmet: 0xf97316, vest: 0xa3e635, tool: 'hammer', mode: 'hammer', phase: 1.5 },
      // Rebar worker on Floor 3 partial slab
      { x: -2.5, y: 0.5 + fh * 2, z: 1.2, rotY: 0.3, helmet: 0xfacc15, vest: 0xf97316, tool: 'hammer', mode: 'hammer', phase: 2.4 },
      // Crane signaler on Floor 3 slab edge guiding the crane load
      { x: 0.8, y: 0.5 + fh * 2, z: d / 2 - 1.1, rotY: Math.PI * 0.35, helmet: 0xffffff, vest: 0xf97316, tool: 'none', mode: 'signal', phase: 0.9 },
      // Worker standing on front scaffolding plank
      { x: 4.2, y: 3.85, z: d / 2 + 1.04, rotY: Math.PI, helmet: 0xfacc15, vest: 0xa3e635, tool: 'trowel', mode: 'hammer', phase: 3.1 },
      // Ground worker operating cement mixer
      { x: -3.0, y: 0, z: d / 2 + 3.0, rotY: Math.PI / 2, helmet: 0xfacc15, vest: 0xf97316, tool: 'hammer', mode: 'carry', phase: 1.8 },
      // Ground worker near brick pallets
      { x: -9.8, y: 0, z: d / 2 + 3.6, rotY: Math.PI, helmet: 0xf97316, vest: 0xa3e635, tool: 'none', mode: 'carry', phase: 4.0 },
      // Site foreman supervising & signaling near right bay
      { x: 8.6, y: 0, z: d / 2 + 3.5, rotY: Math.PI * 0.9, helmet: 0xffffff, vest: 0xf97316, tool: 'none', mode: 'signal', phase: 2.7 },
    ];
    for (const ws of workerSpecs) {
      const wObj = createConstructionWorker(ws.helmet, ws.vest, mats, ws.tool);
      wObj.group.position.set(ws.x, ws.y, ws.z);
      wObj.group.rotation.y = ws.rotY;
      g.add(wObj.group);
      handles.workers.push({
        group: wObj.group,
        armL: wObj.armL,
        armR: wObj.armR,
        torso: wObj.torso,
        phase: ws.phase,
        mode: ws.mode,
      });
    }

    // 8) Tower Crane hoisting materials over the 28m building
    const mast = new THREE.Mesh(new THREE.BoxGeometry(1.0, 21.5, 1.0), mats.goldTrim);
    mast.position.set(w / 2 + 2.6, 10.75, 0);
    g.add(mast);

    const craneArmPivot = new THREE.Group();
    craneArmPivot.position.set(w / 2 + 2.6, 21.0, 0);
    const jib = new THREE.Mesh(new THREE.BoxGeometry(20, 0.75, 0.75), mats.goldTrim);
    jib.position.set(-6.5, 0, 0);
    craneArmPivot.add(jib);
    const counterWeight = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.6, 1.5), mats.wallConcrete);
    counterWeight.position.set(3.8, -0.35, 0);
    craneArmPivot.add(counterWeight);
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 5.2, 4), mats.steelSilver);
    cable.position.set(-14.0, -2.6, 0);
    craneArmPivot.add(cable);
    const hook = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 1.0), mats.safetyOrange);
    hook.position.set(-14.0, -5.4, 0);
    craneArmPivot.add(hook);

    g.add(craneArmPivot);
    handles.craneArm = craneArmPivot;

    // Work floodlights on Floor 2, Floor 3 & Crane mast
    for (const [fx, fy, fz] of [[-5.0, 3.8, d / 2 + 0.3], [1.5, 6.9, d / 2 + 0.3], [w / 2 + 2.1, 18.0, 0]] as [number, number, number][]) {
      const flood = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.35, 0.25), mats.lampGlowMat);
      flood.position.set(fx, fy, fz);
      flood.userData.noShadow = true;
      g.add(flood);
      const halo = addHalo(g, fx, fy, fz, 0.85, mats.haloWarmMat, false);
      handles.lampUnits.push({ bulb: flood, halo, litMat: mats.lampGlowMat, isConstruction: true });
    }

    g.position.set(36, 0, -88.5);
    enableShadows(g);
    tagClickable(g, 'construction-5f', handles);
    scene.add(g);
  }

  // =========================================================
  // 6. โซนขวาสุด: Gate 2 & Bike Shed, PE Room, Dome 1 (2 Volley + 1 Basket), Phanom Rung Stage + Flag, Agri Garden
  // =========================================================

  // 6.1 ประตู 2 (ป้ายโรงเรียนนางรองอยู่ด้านล่าง + ดอกไม้สวยงาม) & โรงรถจักรยานยนต์อยู่ตรงกลางประตู 2
  {
    const g = new THREE.Group();
    // Gate 2 wide entrance pillars spanning x=53.8 (-14.2) and x=80.2 (+12.2) around centered garage at x=68
    for (const px of [-14.2, 12.2]) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(0.95, 3.8, 0.95), mats.wallCream);
      p.position.set(px, 1.9, 13.0);
      g.add(p);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), mats.goldTrim);
      cap.position.set(px, 4.0, 13.0);
      g.add(cap);
    }

    // Ground-level "โรงเรียนนางรอง" sign monument shifted flush to the left wall edge of Gate 2 (ป้ายประตู 2 ชิดฝั่งซ้ายของกำแพง)
    const signBase = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.55, 2.2), mats.pavement);
    signBase.position.set(-9.6, 0.275, 12.8);
    g.add(signBase);
    const signBack = new THREE.Mesh(new THREE.BoxGeometry(7.8, 2.2, 0.55), mats.wallCream);
    signBack.position.set(-9.6, 1.45, 12.8);
    g.add(signBack);
    const gate2Sign = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.85, 0.68), mats.gate2SignMat);
    gate2Sign.position.set(-9.6, 1.48, 12.8);
    g.add(gate2Sign);
    for (const gx of [-11.8, -7.4]) {
      const gLight = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.14, 0.22), mats.lampGlowMat);
      gLight.position.set(gx, 0.62, 13.48);
      gLight.userData.noShadow = true;
      g.add(gLight);
      addHalo(g, gx, 0.68, 13.5, 0.55, mats.haloWarmMat);
    }

    // Colorful flowerbed decorations framing the left-side sign & right side of entrance
    for (const [fx, fz, fw] of [
      [-9.6, 14.3, 6.8],
      [-9.6, 11.4, 6.2],
      [7.4, 13.0, 4.2],
      [-5.5, 5.2, 3.2],
      [5.5, 5.2, 3.2],
    ] as [number, number, number][]) {
      const fb = createFlowerBed(fw, 1.15, mats);
      fb.position.set(fx, 0, fz);
      g.add(fb);
    }

    // Gate 2 Asphalt Entrance Driveway + Sloped Ramp (ถนนทางเข้าและทางขึ้นโรงรถประตู 2)
    // Connects Main Northern Road (world z=77 -> local z=+15) straight through Gate 2 up onto the motorcycle shed apron (local z=+6)
    const gate2Road = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.1, 9.4), mats.road);
    gate2Road.position.set(0, 0.1, 10.7);
    gate2Road.receiveShadow = true;
    g.add(gate2Road);

    for (const rx of [-3.98, 3.98]) {
      const sideEdge = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 9.4), mats.wallWhite);
      sideEdge.position.set(rx, 0.12, 10.7);
      g.add(sideEdge);
    }
    for (let rz = 7.4; rz <= 14.4; rz += 2.2) {
      const cDash = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 1.1), mats.goldTrim);
      cDash.position.set(0, 0.158, rz);
      g.add(cDash);
    }

    // Sloped concrete entrance ramp bridging road up onto Gate 2 motorcycle garage platform
    const shedRamp = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.14, 1.3), mats.wallConcrete);
    shedRamp.position.set(0, 0.11, 6.2);
    shedRamp.rotation.x = 0.095;
    shedRamp.receiveShadow = true;
    g.add(shedRamp);
    for (let rx = -3.6; rx <= 3.6; rx += 0.9) {
      const rampStrip = new THREE.Mesh(
        new THREE.BoxGeometry(0.65, 0.025, 0.24),
        Math.round(rx * 10) % 18 === 0 ? mats.goldTrim : mats.wallMatteBlack
      );
      rampStrip.position.set(rx, 0.168, 5.75);
      g.add(rampStrip);
    }

    // Extended long motorcycle parking shelter centered in Gate 2 (โรงจอดรถจักรยานยนต์ขยายความยาวเพิ่มขึ้น + มีต้นไม้ขนาบซ้าย-ขวา)
    const shedLen = 34;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(8.4, 0.16, shedLen + 4), mats.pavement);
    floor.position.set(0, 0.08, -13);
    floor.receiveShadow = true;
    g.add(floor);

    // Asphalt center aisle + crisp white & yellow motorcycle parking bay lines (เส้นจอดรถจักรยานยนต์ทั้ง 2 ฝั่งตลอดแนว)
    const motoAisle = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.02, shedLen + 2.6), mats.road);
    motoAisle.position.set(0, 0.17, -12.8);
    g.add(motoAisle);
    for (let az = -28.8; az <= 4.5; az += 2.2) {
      const aDash = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.02, 1.1), mats.goldTrim);
      aDash.position.set(0, 0.185, az);
      g.add(aDash);
    }
    for (const sideSign of [-1, 1]) {
      const innerLine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 33.2), mats.goldTrim);
      innerLine.position.set(sideSign * 1.25, 0.175, -12.6);
      const outerLine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 33.2), mats.wallWhite);
      outerLine.position.set(sideSign * 3.55, 0.175, -12.6);
      g.add(innerLine, outerLine);
      for (let bz = -29.2; bz <= 4.0; bz += 2.1) {
        const stallLine = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.02, 0.12), mats.wallWhite);
        stallLine.position.set(sideSign * 2.4, 0.175, bz);
        g.add(stallLine);
      }
    }

    for (let z = -27.5; z <= 3.5; z += 4.4) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 2.8, 6), mats.steelSilver);
      post.position.set(0, 1.4, z);
      g.add(post);
    }
    const roof = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.22, shedLen + 1), mats.roofSilverMetal);
    roof.position.set(0, 2.9, -12);
    roof.rotation.z = 0.1;
    g.add(roof);

    // Bright LED strip lights under the extended Gate 2 motorcycle garage roof
    for (const mz of [-26.5, -21.6, -16.7, -11.8, -6.9, -2.0, 2.8]) {
      const tube = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, 2.2), mats.garageLightMat);
      tube.position.set(0, 2.74, mz);
      tube.userData.noShadow = true;
      g.add(tube);
      addHalo(g, 0, 2.68, mz, 0.7, mats.haloCoolMat, true, 'garage');
    }

    // Cute parked motorbikes neatly aligned inside the extended painted parking stalls (14 bikes) — all rideable!
    const bikeColors = [0xef4444, 0x3b82f6, 0x10b981, 0xf59e0b, 0x1e293b];
    for (let i = 0; i < 14; i++) {
      const bike = createParkedMotorcycle(bikeColors[i % bikeColors.length], mats);
      const wx = 68 + (i % 2 === 0 ? -2.35 : 2.35);
      const wy = 0.16;
      const wz = 62 + (-28.0 + Math.floor(i / 2) * 4.2);
      bike.position.set(wx, wy, wz);
      enableShadows(bike);
      scene.add(bike);
      handles.driveableCars.push({
        mesh: bike,
        homePos: new THREE.Vector3(wx, wy, wz),
        homeYaw: 0,
        label: `รถจักรยานยนต์ #${i + 1}`,
        vehicleType: 'motorcycle',
      });
    }

    // Lush shade trees flanking BOTH the left (-X) and right (+X) sides of the motorcycle garage
    for (const tz of [-28.5, -22.2, -15.8, -9.4, -3.0, 2.5]) {
      const leftTree = createTreeGroup(mats, 0.95 + (Math.abs(tz) % 3) * 0.08, Math.abs(tz) + 2);
      leftTree.position.set(-6.35, 0.08, tz);
      g.add(leftTree);

      const rightTree = createTreeGroup(mats, 0.95 + (Math.abs(tz + 1) % 3) * 0.08, Math.abs(tz) + 7);
      rightTree.position.set(6.35, 0.08, tz);
      g.add(rightTree);
    }

    // Rear security zone behind extended motorcycle shed:
    // 2 CCTV cameras mounted at the rear watching the motorcycles
    for (const [cx, rotY] of [[-2.8, 0.2], [2.8, -0.2]] as [number, number][]) {
      const cam = createCctvCamera(mats);
      cam.position.set(cx, 2.75, -28.8);
      cam.rotation.y = rotY;
      g.add(cam);
    }
    // 1 TV monitor at the rear of the motorcycle parking shelter
    const shedTv = createTvMonitor(mats, true);
    shedTv.position.set(-2.0, 0.16, -30.6);
    g.add(shedTv);
    // 1 Object scanner machine at the rear of the motorcycle parking shelter
    const shedScanner = createObjectScanner(mats);
    shedScanner.position.set(1.8, 0.16, -30.5);
    g.add(shedScanner);

    g.position.set(68, 0, 62);
    enableShadows(g);
    tagClickable(g, 'gate-2', handles);
    scene.add(g);

    // 2 Animated motorcycles with riders continuously driving from main road through Gate 2 into the motorcycle garage
    const motoConfigs: { bikeCol: number; helmetCol: number; phase: number; label: string; pts: [number, number, number][] }[] = [
      {
        bikeCol: 0xef4444,
        helmetCol: 0xfacc15,
        phase: 0,
        label: 'รถจักรยานยนต์สีแดง (ขับเข้าประตู 2)',
        pts: [
          [78.5, 0.16, 80.5],
          [73.0, 0.16, 78.2],
          [70.8, 0.16, 73.2],
          [69.8, 0.16, 65.5],
          [69.8, 0.16, 56.8],
        ],
      },
      {
        bikeCol: 0x3b82f6,
        helmetCol: 0xffffff,
        phase: 3.5,
        label: 'รถจักรยานยนต์สีน้ำเงิน (ขับเข้าประตู 2)',
        pts: [
          [65.5, 0.16, 80.5],
          [67.8, 0.16, 77.2],
          [67.2, 0.16, 71.5],
          [66.2, 0.16, 64.5],
          [66.2, 0.16, 55.2],
        ],
      },
    ];
    motoConfigs.forEach((cfg, motoIdx) => {
      const moto = createMotorcycleWithRider(cfg.bikeCol, cfg.helmetCol, mats);
      moto.position.set(...cfg.pts[0]);
      enableShadows(moto);
      scene.add(moto);
      const riderGroup = moto.userData.riderGroup as THREE.Group | undefined;
      handles.motorcycleMovers.push({
        mesh: moto,
        curve: new THREE.CatmullRomCurve3(cfg.pts.map(([px, py, pz]) => new THREE.Vector3(px, py, pz))),
        cycleSec: 7.0,
        phase: cfg.phase,
        hijacked: false,
        riderGroup,
      });
      handles.driveableCars.push({
        mesh: moto,
        homePos: new THREE.Vector3(...cfg.pts[0]),
        homeYaw: Math.PI,
        label: cfg.label,
        vehicleType: 'motorcycle',
        isNpcControlled: true,
        npcDriverVisual: riderGroup ?? null,
        npcScript: { kind: 'moto-mover', index: motoIdx },
      });
    });
  }

  // 6.2 ห้องน้ำ ชาย หญิง LGBT (ด้านซ้ายของอาคารพละศึกษา)
  {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.6, 0.36, 8.8), mats.plazaTile);
    plinth.position.y = 0.18;
    g.add(plinth);

    const body = new THREE.Mesh(new THREE.BoxGeometry(14.2, 3.4, 7.2), mats.wallWhite);
    body.position.y = 2.06;
    g.add(body);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(14.7, 0.28, 7.7), mats.wallConcrete);
    trim.position.y = 3.85;
    g.add(trim);

    // Upper ventilation louvers along front & rear
    const louver = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.48, 7.36), mats.steelSilver);
    louver.position.y = 3.25;
    g.add(louver);

    // Front veranda awning & main "ชาย · หญิง · LGBT" sign
    const awning = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.2, 1.9), mats.roofLightBlueAwning);
    awning.position.set(0, 2.85, 4.4);
    g.add(awning);

    const mainSign = new THREE.Mesh(new THREE.BoxGeometry(8.6, 1.45, 0.22), mats.lgbtRestroomSignMat);
    mainSign.position.set(0, 4.35, 4.05);
    g.add(mainSign);

    // 3 Color-coded entrances: ชาย (ซ้าย - น้ำเงิน), หญิง (กลาง - ชมพู), LGBT (ขวา - สีรุ้ง 6 แถบ)
    const bays: [number, number][] = [
      [-4.2, 0x2563eb], // Men
      [0.0, 0xec4899],  // Women
    ];
    for (const [bx, col] of bays) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.35, 0.22), mats.getColorMat(col));
      door.position.set(bx, 1.54, 3.58);
      g.add(door);

      const badge = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.42, 0.24), mats.getColorMat(col));
      badge.position.set(bx, 2.95, 3.62);
      g.add(badge);
    }

    // LGBT Pride rainbow doorway & overhead pride band (right bay)
    const rainbowCols = [0xef4444, 0xf97316, 0xfacc15, 0x22c55e, 0x3b82f6, 0x8b5cf6];
    const rbDoor = new THREE.Mesh(new THREE.BoxGeometry(2.05, 2.35, 0.22), mats.wallCream);
    rbDoor.position.set(4.2, 1.54, 3.58);
    g.add(rbDoor);
    rainbowCols.forEach((col, i) => {
      const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.36, 0.26), mats.getColorMat(col));
      stripe.position.set(4.2, 0.56 + i * 0.37, 3.6);
      g.add(stripe);

      const topStripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.42, 0.26), mats.getColorMat(col));
      topStripe.position.set(4.2 - 0.8 + i * 0.32, 2.98, 3.64);
      g.add(topStripe);
    });

    const roof = createGableRoof(8.6, 2.0, 15.2, mats.roofTeal);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 4.0;
    g.add(roof);

    // สวนหย่อมรอบห้องน้ำ ชาย หญิง LGBT พร้อมรั้วต้นไม้ล้อมรอบ
    const gardenLawn = new THREE.Mesh(new THREE.BoxGeometry(24.4, 0.12, 15.2), mats.grassCampus);
    gardenLawn.position.set(1.5, 0.06, -2.2);
    gardenLawn.receiveShadow = true;
    g.add(gardenLawn);

    const addHedgeSegment = (hx: number, hz: number, hw: number, hd: number) => {
      const baseHedge = new THREE.Mesh(new THREE.BoxGeometry(hw, 0.92, hd), mats.foliageDark);
      baseHedge.position.set(hx, 0.52, hz);
      g.add(baseHedge);

      const isX = hw >= hd;
      const span = isX ? hw : hd;
      const steps = Math.max(2, Math.floor(span / 1.4));
      for (let i = 0; i <= steps; i++) {
        const offset = -span / 2 + 0.4 + ((span - 0.8) / Math.max(1, steps)) * i;
        const px = isX ? hx + offset : hx;
        const pz = isX ? hz : hz + offset;
        const crown = new THREE.Mesh(
          new THREE.IcosahedronGeometry(0.46, 0),
          i % 2 === 0 ? mats.foliageLight : mats.foliageDark
        );
        crown.scale.set(1.05, 0.78, 1.05);
        crown.position.set(px, 1.02, pz);
        g.add(crown);
        if (i % 3 === 1) {
          const flw = new THREE.Mesh(
            new THREE.IcosahedronGeometry(0.14, 0),
            i % 2 === 0 ? mats.flowerPink : mats.flowerYellow
          );
          flw.position.set(px, 1.32, pz);
          g.add(flw);
        }
      }
    };

    // รั้วต้นไม้ด้านหลัง, ด้านข้างซ้าย-ขวา และด้านหน้า (เว้นช่องทางเดินเข้าหน้าห้องน้ำและฝั่งถนน)
    addHedgeSegment(1.5, -9.55, 24.0, 0.72); // Rear/North hedge
    addHedgeSegment(-10.35, -2.2, 0.72, 14.8); // East hedge
    addHedgeSegment(13.35, -4.6, 0.72, 10.0); // West hedge (north segment)
    addHedgeSegment(13.35, 4.3, 0.72, 2.2); // West hedge (south corner leaving side path opening)
    addHedgeSegment(-7.6, 5.15, 5.2, 0.72); // Front/South left hedge wing
    addHedgeSegment(9.35, 5.15, 8.2, 0.72); // Front/South right hedge wing

    // White corner & entrance hedge gate posts
    for (const [px, pz] of [
      [-10.35, -9.55],
      [13.35, -9.55],
      [-10.35, 5.15],
      [-4.95, 5.15],
      [5.15, 5.15],
      [13.35, 5.15],
      [13.35, 0.45],
      [13.35, 3.15],
    ] as [number, number][]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.25, 0.38), mats.wallCream);
      post.position.set(px, 0.625, pz);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.46), mats.wallPeachBrick);
      cap.position.set(px, 1.28, pz);
      g.add(post, cap);
    }

    // Front central stone entry path + West side garden stepping stones
    const frontWalk = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 1.45), mats.plazaTile);
    frontWalk.position.set(0.1, 0.08, 4.95);
    g.add(frontWalk);
    for (const sx of [9.0, 10.6, 12.2, 13.8]) {
      const pad = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.15, 1.4), mats.plazaTile);
      pad.position.set(sx, 0.075, 1.8);
      g.add(pad);
    }

    // Small ornamental garden trees, flowerbeds & benches inside the restroom garden
    for (const [tx, tz, sc] of [
      [10.8, -6.8, 0.62],
      [10.8, -1.6, 0.56],
      [-4.5, -7.2, 0.58],
      [4.2, -7.2, 0.6],
    ] as [number, number, number][]) {
      const gTree = createTreeGroup(mats, sc, Math.abs(Math.round(tx * 3 + tz)));
      gTree.position.set(tx, 0.12, tz);
      g.add(gTree);
    }
    for (const [fx, fz, fw, fd] of [
      [10.8, -4.2, 2.2, 3.0],
      [0.0, -7.4, 5.8, 1.6],
      [10.8, 3.6, 2.4, 1.3],
    ] as [number, number, number, number][]) {
      const fb = createFlowerBed(fw, fd, mats);
      fb.position.set(fx, 0.12, fz);
      g.add(fb);
    }
    for (const [bx, bz, rotY] of [
      [9.4, -0.1, Math.PI / 2],
      [-0.2, -5.6, 0],
    ] as [number, number, number][]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.42, 0.65), mats.wallWoodDark);
      bench.position.set(bx, 0.32, bz);
      bench.rotation.y = rotY;
      g.add(bench);
      const sx = rotY !== 0 ? 0.65 : 1.85;
      const sz = rotY !== 0 ? 1.85 : 0.65;
      registerBoxWall(W, bx, bz, sx, sz, 0, 0.7, 73.5, 18.5, Math.PI);
      registerSeat(W, `restroom-bench-${bx}`, 'ม้านั่งสวนข้างห้องน้ำ', bx, 0.53 - 0.24, bz, rotY, 73.5, 18.5, Math.PI);
    }

    g.rotation.y = Math.PI;
    g.position.set(73.5, 0, 18.5);
    enableShadows(g);
    tagClickable(g, 'restrooms-lgbt', handles);
    scene.add(g);
  }

  // 6.2.5 อาคารพละศึกษา (ขยับมาให้ตรงแนวเดียวกับเวทีทรงปราสาทพนมรุ้ง)
  {
    const g = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(15.5, 0.4, 9.5), mats.plazaTile);
    plinth.position.y = 0.2;
    g.add(plinth);
    const body = new THREE.Mesh(new THREE.BoxGeometry(14.2, 3.8, 8), mats.wallPeachBrick);
    body.position.y = 2.3;
    g.add(body);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(14.7, 0.35, 8.5), mats.wallCream);
    trim.position.y = 4.2;
    g.add(trim);
    const win = new THREE.Mesh(new THREE.BoxGeometry(10.8, 1.5, 8.2), mats.windowGlass);
    win.position.y = 2.5;
    g.add(win);
    // Front veranda canopy facing Dome / road
    const awning = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.22, 2.2), mats.roofLightBlueAwning);
    awning.position.set(0, 3.1, 4.9);
    g.add(awning);
    const roof = createGableRoof(9.5, 2.2, 15.6, mats.roofRedSala);
    roof.rotation.y = Math.PI / 2;
    roof.position.y = 4.35;
    g.add(roof);

    g.position.set(93.5, 0, 18.5);
    enableShadows(g);
    tagClickable(g, 'pe-building', handles);
    scene.add(g);
  }

  // 6.3 โดมเข้าแถว 1 (หันปากโดมไปทางซ้าย -X ทอดยาวไปทางขวา +X, กางปีกออกกว้างทั้งสองฝั่งพร้อมเสาและผนังปิดด้านข้าง)
  {
    const g = new THREE.Group();
    const spanW = 24;
    const len = 38;
    const wingOut = 6.8;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(spanW + wingOut * 2 + 2.5, 0.22, len + 2.4), mats.pavement);
    floor.position.y = 0.11;
    g.add(floor);

    // Register walkable Dome 1 concrete floor (rotY = Math.PI / 2 at 77, -8)
    registerBoxFloor(W, 0, 0, spanW + wingOut * 2 + 2.5, len + 2.4, 0.22, 77, -8, Math.PI / 2);

    // 2 Volleyball Courts + 1 Basketball Court inside
    for (const [courtIdx, vz] of ([11, 0] as const).entries()) {
      const vc = new THREE.Mesh(new THREE.BoxGeometry(16, 0.06, 8.5), mats.volleyballCourtMat);
      vc.position.set(-1, 0.24, vz);
      g.add(vc);
      const net = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.7, 7.5), mats.wallWhite);
      net.position.set(-1, 1.3, vz);
      g.add(net);
      registerBoxWall(W, -1, vz, 0.3, 7.6, 0.2, 2.2, 77, -8, Math.PI / 2);

      // Active Volleyball Match on each court (4 vs 4 + animated volleyball arcing over net)
      const vBall = new THREE.Mesh(new THREE.IcosahedronGeometry(0.26, 1), mats.volleyballMat);
      vBall.position.set(-1, 2.4, vz);
      g.add(vBall);

      const vBallEntry: AnimatedSportBall = {
        mesh: vBall,
        mode: 'volley',
        sport: 'volleyball',
        waypoints: [
          [-5.2, 1.35, vz - 1.5],
          [3.2, 1.3, vz + 1.3],
          [1.6, 1.85, vz - 0.9],
          [-4.6, 1.25, vz + 1.6],
          [-2.4, 1.9, vz - 0.7],
          [4.0, 1.35, vz - 1.4],
        ],
        arcHeight: 2.05,
        speed: 1.35,
        progress: courtIdx * 2.1,
      };
      handles.sportBalls.push(vBallEntry);
      const [vx1, vz1] = transformXZ(-9, vz - 4.25, 77, -8, Math.PI / 2);
      const [vx2, vz2] = transformXZ(7, vz + 4.25, 77, -8, Math.PI / 2);
      handles.interactiveVolleyballs.push({
        ball: vBallEntry,
        courtMinX: Math.min(vx1, vx2),
        courtMaxX: Math.max(vx1, vx2),
        courtMinZ: Math.min(vz1, vz2),
        courtMaxZ: Math.max(vz1, vz2),
        floorY: 0.27,
        netCoord: -7,
        netAxis: 'z',
        homeLocalPos: new THREE.Vector3(-1, 2.4, vz),
      });

      const leftCol = courtIdx === 0 ? 0x0ea5e9 : 0x10b981;
      const rightCol = courtIdx === 0 ? 0xe11d48 : 0xf59e0b;
      const volleyPositions: [number, number, number, boolean][] = [
        [-2.3, vz - 1.6, leftCol, true],
        [-2.3, vz + 1.5, leftCol, true],
        [-5.2, vz - 1.4, leftCol, false],
        [-5.2, vz + 1.5, leftCol, false],
        [0.3, vz - 1.5, rightCol, true],
        [0.3, vz + 1.6, rightCol, true],
        [3.3, vz - 1.5, rightCol, false],
        [3.3, vz + 1.4, rightCol, false],
      ];
      volleyPositions.forEach(([px, pz, jCol, frontRow], pIdx) => {
        const fig = createAthleteFigure(jCol, 0x1e293b, mats, 1.0);
        fig.group.position.set(px, 0.27, pz);
        g.add(fig.group);
        const onLeftTeam = px < -1.0;
        handles.sportPlayers.push({
          mesh: fig.group,
          homePos: new THREE.Vector3(px, 0.27, pz),
          moveAmpX: frontRow ? 0.35 : 0.9,
          moveAmpZ: 0.95,
          speed: 1.3 + (pIdx % 3) * 0.2,
          phase: pIdx * 0.8 + courtIdx * 1.4,
          jumpAmp: frontRow ? 0.5 : 0.16,
          jumpSpeed: 1.9,
          pose: 'volley',
          faceTarget: vBall,
          armL: fig.armL,
          armR: fig.armR,
          legL: fig.legL,
          legR: fig.legR,
          sport: 'volleyball',
          activePos: new THREE.Vector3(px, 0.27, pz),
          bounds: {
            minX: onLeftTeam ? -7.8 : -0.5,
            maxX: onLeftTeam ? -1.5 : 5.8,
            minZ: vz - 3.6,
            maxZ: vz + 3.6,
          },
        });
      });
    }

    const bc = new THREE.Mesh(new THREE.BoxGeometry(17, 0.06, 10.5), mats.basketballCourtMat);
    bc.position.set(-1, 0.24, -11.5);
    g.add(bc);

    // Basketball hoops on Dome 1 basketball court
    const dome1HoopsWorld: [number, number, number][] = [];
    for (const hx of [-8.8, 6.8]) {
      const stanchion = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 3.5, 6), mats.steelBlue);
      stanchion.position.set(hx, 1.8, -11.5);
      g.add(stanchion);
      const board = new THREE.Mesh(new THREE.BoxGeometry(0.15, 1.1, 1.8), mats.wallWhite);
      board.position.set(hx + (hx < 0 ? 0.5 : -0.5), 3.2, -11.5);
      g.add(board);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 6, 10), mats.safetyOrange);
      rim.rotation.x = Math.PI / 2;
      const rimX = hx + (hx < 0 ? 0.88 : -0.88);
      rim.position.set(rimX, 2.88, -11.5);
      g.add(rim);
      registerBoxWall(W, hx, -11.5, 0.45, 0.45, 0.2, 3.8, 77, -8, Math.PI / 2);
      const [hwx, hwz] = transformXZ(rimX, -11.5, 77, -8, Math.PI / 2);
      dome1HoopsWorld.push([hwx, 2.88, hwz]);
    }

    // Active Basketball Match on Dome 1 court (3 vs 3 + orange basketball)
    const dome1Ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), mats.basketballMat);
    dome1Ball.position.set(-1, 0.55, -11.5);
    g.add(dome1Ball);

    const dome1BallEntry: AnimatedSportBall = {
      mesh: dome1Ball,
      mode: 'rally',
      sport: 'basketball',
      waypoints: [
        [-5.2, 0.55, -13.2],
        [-1.2, 0.55, -9.5],
        [2.8, 0.55, -10.0],
        [4.2, 0.55, -12.6],
        [5.9, 3.05, -11.5],
        [3.5, 0.55, -13.0],
        [-0.8, 0.55, -13.6],
        [-4.6, 0.55, -9.8],
        [-6.0, 0.55, -12.2],
        [-7.9, 3.05, -11.5],
      ],
      arcHeight: 1.3,
      speed: 1.4,
      progress: 3.4,
    };
    handles.sportBalls.push(dome1BallEntry);
    const [bx1, bz1] = transformXZ(-9.5, -16.75, 77, -8, Math.PI / 2);
    const [bx2, bz2] = transformXZ(7.5, -6.25, 77, -8, Math.PI / 2);
    handles.interactiveBasketballs.push({
      ball: dome1BallEntry,
      courtMinX: Math.min(bx1, bx2),
      courtMaxX: Math.max(bx1, bx2),
      courtMinZ: Math.min(bz1, bz2),
      courtMaxZ: Math.max(bz1, bz2),
      floorY: 0.27,
      hoopsWorld: dome1HoopsWorld,
      homeLocalPos: new THREE.Vector3(-1, 0.55, -11.5),
    });

    const dome1BballPlayers: [number, number, number, number, number][] = [
      [-5.2, -13.0, 0x7c3aed, 0xffffff, 0.2],
      [-1.0, -9.6, 0x7c3aed, 0xffffff, 1.4],
      [3.4, -12.8, 0x7c3aed, 0xffffff, 2.6],
      [-4.2, -10.0, 0xfacc15, 0x1e293b, 0.9],
      [0.4, -13.3, 0xfacc15, 0x1e293b, 2.0],
      [4.1, -10.1, 0xfacc15, 0x1e293b, 3.2],
    ];
    dome1BballPlayers.forEach(([px, pz, jCol, sCol, ph], idx) => {
      const fig = createAthleteFigure(jCol, sCol, mats, 1.02);
      fig.group.position.set(px, 0.27, pz);
      g.add(fig.group);
      handles.sportPlayers.push({
        mesh: fig.group,
        homePos: new THREE.Vector3(px, 0.27, pz),
        moveAmpX: 1.5,
        moveAmpZ: 1.2,
        speed: 1.45 + (idx % 3) * 0.22,
        phase: ph,
        jumpAmp: idx % 2 === 0 ? 0.34 : 0.16,
        jumpSpeed: 1.65,
        pose: 'basket',
        faceTarget: dome1Ball,
        armL: fig.armL,
        armR: fig.armR,
        legL: fig.legL,
        legR: fig.legR,
        sport: 'basketball',
        activePos: new THREE.Vector3(px, 0.27, pz),
        bounds: { minX: -8.2, maxX: 6.2, minZ: -16.2, maxZ: -6.8 },
      });
    });

    // Tall white steel columns supporting dome
    for (let z = -len / 2 + 2; z <= len / 2 - 2; z += 6.5) {
      for (const px of [-spanW / 2 + 0.5, spanW / 2 - 0.5]) {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 9.0, 8), mats.wallWhite);
        col.position.set(px, 4.5, z);
        g.add(col);
      }
    }

    // Massive Silver Barrel Roof
    const domeRoof = createBarrelRoof(spanW + 2.2, 6.5, len + 1.5, mats.roofSilverMetal);
    domeRoof.position.y = 9.0;
    g.add(domeRoof);

    // High-bay stadium LED floodlights inside Dome 1 ceiling & side bays
    for (const lz of [-11, 0, 11]) {
      for (const lx of [-4.6, 4.6]) {
        const housing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.22, 2.5), mats.wallMatteBlack);
        housing.position.set(lx, 13.75, lz);
        g.add(housing);
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.14, 2.2), mats.domeLightMat);
        panel.position.set(lx, 13.6, lz);
        panel.userData.noShadow = true;
        g.add(panel);
        addHalo(g, lx, 13.45, lz, 1.3, mats.haloCoolMat, true, 'dome');
      }
    }
    for (const lz of [-8.5, 8.5]) {
      for (const lx of [-11.2, 11.2]) {
        const sideLight = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.25, 2.0), mats.domeLightMat);
        sideLight.position.set(lx, 5.4, lz);
        sideLight.userData.noShadow = true;
        g.add(sideLight);
      }
    }

    // Wide extended side wings, outer column rows & enclosed side cladding on both sides (กางออกมายาวขึ้น + เพิ่มเสาทั้งสองฝั่ง + ปิดด้านข้าง)
    for (const side of [-1, 1] as const) {
      const innerX = side * (spanW / 2 - 0.15);
      const outerX = side * (spanW / 2 + wingOut - 0.4);
      const roofOuterX = side * (spanW / 2 + wingOut + 0.35);

      // Upper vertical metal cladding panel enclosing upper side bay between inner columns
      const upperSideWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 3.8, len + 1.4),
        mats.roofSilverMetal
      );
      upperSideWall.position.set(innerX, 7.1, 0);
      g.add(upperSideWall);

      // Wide outward-flared angled side roof extending far out to the side (y: 9.15 -> 4.55)
      const dx = Math.abs(roofOuterX - innerX);
      const dy = 9.15 - 4.55;
      const slopeLen = Math.hypot(dx, dy);
      const slopeAngle = Math.atan2(dy, dx);

      const sideWingRoof = new THREE.Mesh(
        new THREE.BoxGeometry(slopeLen + 0.4, 0.26, len + 1.8),
        mats.roofSilverMetal
      );
      sideWingRoof.position.set((innerX + roofOuterX) / 2, (9.15 + 4.55) / 2, 0);
      sideWingRoof.rotation.z = -side * slopeAngle;
      g.add(sideWingRoof);

      // Outer blue fascia trim along the wide flared side eave
      const edgeTrim = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.48, len + 1.85),
        mats.steelBlue
      );
      edgeTrim.position.set(roofOuterX, 4.55, 0);
      g.add(edgeTrim);

      // Side enclosure cladding along outer column line (upper louvered metal wall + lower dado wall)
      const outerUpperWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 1.85, len + 1.0),
        mats.roofSilverMetal
      );
      outerUpperWall.position.set(outerX, 3.65, 0);
      g.add(outerUpperWall);

      const outerLowerWall = new THREE.Mesh(
        new THREE.BoxGeometry(0.26, 1.15, len + 1.0),
        mats.wallCream
      );
      outerLowerWall.position.set(outerX, 0.78, 0);
      g.add(outerLowerWall);

      // Outer row of steel support columns & roof rafters along both sides
      for (let z = -len / 2 + 2; z <= len / 2 - 2; z += 6.5) {
        const outerCol = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.26, 4.65, 8),
          mats.wallWhite
        );
        outerCol.position.set(outerX, 2.325, z);
        g.add(outerCol);

        const colBase = new THREE.Mesh(
          new THREE.BoxGeometry(0.65, 0.45, 0.65),
          mats.steelBlue
        );
        colBase.position.set(outerX, 0.35, z);
        g.add(colBase);

        // Roof truss beam connecting inner tall column to new outer column
        const rafter = new THREE.Mesh(
          new THREE.BoxGeometry(slopeLen, 0.22, 0.2),
          mats.steelBlue
        );
        rafter.position.set((innerX + outerX) / 2, (8.9 + 4.45) / 2, z);
        rafter.rotation.z = -side * slopeAngle;
        g.add(rafter);
      }
    }

    // 3 Giant Industrial Fans on Dome 1 (พัดลมขนาดใหญ่ 3 ตัว ด้านบนโดมเข้าแถว 1 - ยกสูงขึ้น)
    for (const fz of [-12.0, 0, 12.0]) {
      // 1) Giant roof-mounted exhaust fan raised higher on a cylindrical riser neck
      const riserNeck = new THREE.Mesh(
        new THREE.CylinderGeometry(2.2, 2.6, 1.0, 14),
        mats.roofSilverMetal
      );
      riserNeck.position.set(0, 15.55, fz);
      g.add(riserNeck);

      const roofFanCollar = new THREE.Mesh(
        new THREE.CylinderGeometry(2.35, 2.45, 0.72, 14, 1, true),
        mats.steelBlue
      );
      roofFanCollar.position.set(0, 16.35, fz);
      g.add(roofFanCollar);

      const roofFanHub = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.5, 10), mats.goldTrim);
      roofFanHub.position.set(0, 16.5, fz);
      g.add(roofFanHub);

      const roofRotor = new THREE.Group();
      roofRotor.position.set(0, 16.55, fz);
      for (let b = 0; b < 5; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.08, 0.42), mats.wallWhite);
        blade.position.x = 1.05;
        blade.rotation.x = 0.25;
        const arm = new THREE.Group();
        arm.rotation.y = (b / 5) * Math.PI * 2;
        arm.add(blade);
        roofRotor.add(arm);
      }
      g.add(roofRotor);
      handles.fans.push(roofRotor);

      // Guard ring across top of roof fan
      const guard = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.08, 6, 16), mats.steelSilver);
      guard.rotation.x = Math.PI / 2;
      guard.position.set(0, 16.72, fz);
      g.add(guard);

      // 2) Giant HVLS ceiling fan suspended higher near top dome apex
      const downrod = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 3.3, 8), mats.steelSilver);
      downrod.position.set(0, 13.55, fz);
      g.add(downrod);

      const motor = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.52, 0.6, 10), mats.steelBlue);
      motor.position.set(0, 11.9, fz);
      g.add(motor);

      const ceilingRotor = new THREE.Group();
      ceilingRotor.position.set(0, 11.75, fz);
      for (let b = 0; b < 6; b++) {
        const blade = new THREE.Mesh(new THREE.BoxGeometry(3.7, 0.07, 0.46), mats.wallWhite);
        blade.position.x = 2.0;
        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.1, 0.48), mats.safetyOrange);
        tip.position.x = 3.75;
        const arm = new THREE.Group();
        arm.rotation.y = (b / 6) * Math.PI * 2;
        arm.add(blade, tip);
        ceilingRotor.add(arm);
      }
      g.add(ceilingRotor);
      handles.fans.push(ceilingRotor);
    }

    g.rotation.y = Math.PI / 2;
    g.position.set(77, 0, -8);
    enableShadows(g);
    tagClickable(g, 'dome-1', handles);
    scene.add(g);
  }

  // 6.3.5 วงโยธวาทิต 10 คน ชุดสีแดง ยืนเล่นเครื่องดนตรีอย่างเป็นระเบียบ (หน้าปีกโดมฝั่งสวนเกษตร)
  {
    const bandGroup = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.BoxGeometry(17.2, 0.18, 6.8), mats.plazaTile);
    pad.position.y = 0.09;
    pad.receiveShadow = true;
    bandGroup.add(pad);

    const trimLineF = new THREE.Mesh(new THREE.BoxGeometry(17.3, 0.04, 0.22), mats.getColorMat(0xdc2626));
    trimLineF.position.set(0, 0.19, -3.28);
    const trimLineB = new THREE.Mesh(new THREE.BoxGeometry(17.3, 0.04, 0.22), mats.getColorMat(0xdc2626));
    trimLineB.position.set(0, 0.19, 3.28);
    bandGroup.add(trimLineF, trimLineB);

    const redUniform = mats.getColorMat(0xdc2626);
    const darkRedTrim = mats.getColorMat(0x991b1b);
    const skinMat = mats.getColorMat(0xf5cbb0);
    const hairMat = mats.wallMatteBlack;
    const whiteMat = mats.wallWhite;
    const brassMat = mats.goldTrim;
    const silverMat = mats.steelSilver;

    const createBandMember = (
      x: number,
      z: number,
      instrument: 'trumpet' | 'cymbal' | 'horn' | 'snare' | 'bass' | 'tuba',
      phase: number
    ) => {
      const mg = new THREE.Group();
      mg.position.set(x, 0.18, z);
      mg.rotation.y = 0; // Face neatly toward Dome 1 (+Z)

      // Neat dark trousers with red side stripes + white marching shoes
      for (const lx of [-0.14, 0.14]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.68, 0.18), darkRedTrim);
        leg.position.set(lx, 0.34, 0);
        const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.1, 0.26), whiteMat);
        shoe.position.set(lx, 0.05, 0.04);
        mg.add(leg, shoe);
      }

      const torso = new THREE.Group();
      torso.position.set(0, 0.68, 0);

      // Crisp red marching band jacket with gold belt, white cross-sash & gold shoulder epaulets
      const jacket = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.62, 0.28), redUniform);
      jacket.position.y = 0.31;
      const belt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.3), whiteMat);
      belt.position.y = 0.08;
      const sash = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.66, 0.31), brassMat);
      sash.position.set(0, 0.32, 0);
      sash.rotation.z = 0.45;
      const epL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.26), brassMat);
      epL.position.set(-0.22, 0.63, 0);
      const epR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.07, 0.26), brassMat);
      epR.position.set(0.22, 0.63, 0);

      // Head + Tall red/gold marching Shako Hat with white feather plume
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), skinMat);
      head.position.y = 0.8;
      const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), hairMat);
      hair.position.set(0, 0.82, -0.04);
      const shako = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.34, 10), redUniform);
      shako.position.set(0, 1.04, 0);
      const shakoBand = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.07, 10), brassMat);
      shakoBand.position.set(0, 0.92, 0);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.05, 0.14), hairMat);
      visor.position.set(0, 0.89, 0.18);
      const plume = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.28, 6), whiteMat);
      plume.position.set(0, 1.32, 0.05);

      torso.add(jacket, belt, sash, epL, epR, head, hair, shako, shakoBand, visor, plume);

      // Arms
      const armL = new THREE.Group();
      armL.position.set(-0.31, 0.55, 0.02);
      const armLM = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.46, 0.13), redUniform);
      armLM.position.y = -0.18;
      armL.add(armLM);

      const armR = new THREE.Group();
      armR.position.set(0.31, 0.55, 0.02);
      const armRM = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.46, 0.13), redUniform);
      armRM.position.y = -0.18;
      armR.add(armRM);

      // Distinct Marching Band Instruments
      if (instrument === 'trumpet') {
        armL.rotation.x = -1.25;
        armR.rotation.x = -1.25;
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.58, 6), brassMat);
        tube.rotation.x = Math.PI / 2;
        tube.position.set(0, 0.76, 0.42);
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.2, 8, 1, true), brassMat);
        bell.rotation.x = -Math.PI / 2;
        bell.position.set(0, 0.76, 0.72);
        torso.add(tube, bell);
      } else if (instrument === 'horn') {
        armL.rotation.x = -1.1;
        armR.rotation.x = -1.1;
        const loop = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 12), brassMat);
        loop.position.set(0.06, 0.48, 0.32);
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 8), brassMat);
        bell.rotation.x = -Math.PI / 2.2;
        bell.position.set(0.14, 0.58, 0.46);
        torso.add(loop, bell);
      } else if (instrument === 'cymbal') {
        armL.rotation.x = -1.05;
        armR.rotation.x = -1.05;
        const cymL = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 12), brassMat);
        cymL.rotation.z = Math.PI / 2;
        cymL.position.set(0.06, -0.34, 0.18);
        armL.add(cymL);
        const cymR = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.03, 12), brassMat);
        cymR.rotation.z = Math.PI / 2;
        cymR.position.set(-0.06, -0.34, 0.18);
        armR.add(cymR);
      } else if (instrument === 'snare') {
        armL.rotation.x = -0.82;
        armR.rotation.x = -0.82;
        const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.22, 12), whiteMat);
        shell.position.set(0, 0.16, 0.36);
        const rimTop = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.275, 0.04, 12), brassMat);
        rimTop.position.set(0, 0.26, 0.36);
        torso.add(shell, rimTop);
        for (const arm of [armL, armR]) {
          const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.36, 5), whiteMat);
          stick.rotation.x = Math.PI / 2;
          stick.position.set(0, -0.36, 0.22);
          arm.add(stick);
        }
      } else if (instrument === 'bass') {
        armL.rotation.x = -0.95;
        armR.rotation.x = -0.95;
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.38, 14), redUniform);
        drum.rotation.z = Math.PI / 2;
        drum.position.set(0, 0.28, 0.42);
        const headL = new THREE.Mesh(new THREE.CylinderGeometry(0.41, 0.41, 0.4, 14), whiteMat);
        headL.rotation.z = Math.PI / 2;
        headL.position.set(0, 0.28, 0.42);
        const trimRing = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.3, 14), brassMat);
        trimRing.rotation.z = Math.PI / 2;
        trimRing.position.set(0, 0.28, 0.42);
        torso.add(headL, trimRing, drum);
        const mallet = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.34, 5), silverMat);
        mallet.rotation.x = Math.PI / 2;
        mallet.position.set(0, -0.34, 0.2);
        armR.add(mallet);
      } else {
        // Sousaphone / Tuba
        armL.rotation.x = -0.95;
        armR.rotation.x = -0.95;
        const coil = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.065, 8, 16), brassMat);
        coil.position.set(0.05, 0.46, 0.06);
        const bell = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.42, 12, 1, true), brassMat);
        bell.rotation.x = -Math.PI / 4;
        bell.position.set(-0.22, 1.08, 0.34);
        torso.add(coil, bell);
      }

      torso.add(armL, armR);
      mg.add(torso);
      bandGroup.add(mg);

      handles.marchingPlayers.push({
        group: mg,
        torso,
        armL,
        armR,
        phase,
        instrument,
      });
    };

    // Orderly 2 rows x 5 columns = 10 marching band musicians facing toward Dome 1 (+Z)
    const formation: [number, number, 'trumpet' | 'cymbal' | 'horn' | 'snare' | 'bass' | 'tuba'][] = [
      // Front row (5) closest to Dome 1 (+Z) facing Dome 1
      [-5.6, 1.35, 'trumpet'],
      [-2.8, 1.35, 'trumpet'],
      [0.0, 1.35, 'cymbal'],
      [2.8, 1.35, 'trumpet'],
      [5.6, 1.35, 'horn'],
      // Back row (5) neatly aligned behind facing Dome 1 (+Z)
      [-5.6, -1.35, 'snare'],
      [-2.8, -1.35, 'bass'],
      [0.0, -1.35, 'bass'],
      [2.8, -1.35, 'snare'],
      [5.6, -1.35, 'tuba'],
    ];
    formation.forEach(([mx, mz, inst], idx) => {
      createBandMember(mx, mz, inst, idx * 0.45);
    });

    bandGroup.position.set(77, 0, -34.5);
    enableShadows(bandGroup);
    tagClickable(bandGroup, 'marching-band', handles);
    scene.add(bandGroup);
  }

  // 6.4 เวทีสีอิฐทรงปราสาทพนมรุ้ง & เสาธงชาติกลางเวที
  {
    const g = new THREE.Group();
    const stageDeck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.4, 21), mats.wallKhmerBrick);
    stageDeck.position.y = 0.7;
    g.add(stageDeck);

    // Khmer Phanom Rung tiered sandstone/brick sanctuary towers behind stage
    const mainWall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 5.2, 14), mats.wallKhmerBrick);
    mainWall.position.set(2.2, 3.8, 0);
    g.add(mainWall);

    for (let t = 0; t < 4; t++) {
      const s = 3.2 - t * 0.65;
      const tier = new THREE.Mesh(new THREE.BoxGeometry(s, 1.35, s), mats.wallKhmerBrick);
      tier.position.set(2.2, 6.8 + t * 1.25, 0);
      g.add(tier);
    }
    const prangTop = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.5, 4), mats.goldTrim);
    prangTop.rotation.y = Math.PI / 4;
    prangTop.position.set(2.2, 11.8, 0);
    g.add(prangTop);

    for (const wz of [-5.2, 5.2]) {
      const wing = new THREE.Mesh(new THREE.ConeGeometry(1.8, 2.8, 4), mats.wallKhmerBrick);
      wing.rotation.y = Math.PI / 4;
      wing.position.set(2.2, 7.2, wz);
      g.add(wing);
    }

    const stageFlag = createFlagpole(11.5, mats, handles, 1.0);
    stageFlag.position.set(-1.5, 1.4, 0);
    g.add(stageFlag);

    g.position.set(98, 0, -8);
    enableShadows(g);
    tagClickable(g, 'phanom-rung-stage', handles);
    scene.add(g);
  }

  // ต้นไม้ใหญ่ข้างเวทีทรงปราสาทพนมรุ้ง ข้างละ 1 ต้น
  for (const [tz, idx] of [[7.2, 0], [-23.2, 1]] as [number, number][]) {
    const bigTree = createTreeGroup(mats, 2.1, idx);
    // Add third extra lush canopy cluster so the two flanking trees look grand
    const crown3 = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.4, 0),
      idx === 0 ? mats.foliageDark : mats.foliageLight
    );
    crown3.position.set(-0.65, 3.6, -0.3);
    bigTree.add(crown3);
    bigTree.position.set(100.5, 0, tz);
    enableShadows(bigTree);
    scene.add(bigTree);
  }

  // 6.5 สวนเกษตร & แปลงผัก (ด้านหลังโดมเข้าแถว 1) — สามารถเก็บผลผลิตได้ พร้อมรากผักหลังเก็บ & คูลดาวน์โตใหม่ 5 นาที
  {
    const g = new THREE.Group();
    const gardenBase = new THREE.Mesh(new THREE.BoxGeometry(24, 0.14, 28), mats.grassCampus);
    gardenBase.position.y = 0.07;
    g.add(gardenBase);
    registerBoxFloor(W, 0, 0, 24, 28, 0.14, 76, -57);

    // Raised vegetable beds (แปลงผัก) with mature, harvested-root-stump, and regrowth-sprout visual states
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 2; col++) {
        const bx = -5 + col * 10;
        const bz = -9 + row * 6;
        const soil = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.35, 2.8), mats.soilBrown);
        soil.position.set(bx, 0.25, bz);
        g.add(soil);
        registerBoxFloor(W, bx, bz, 7.2, 2.8, 0.425, 76, -57);

        const matureGroup = new THREE.Group();
        matureGroup.position.set(bx, 0, bz);
        matureGroup.visible = false;

        const stumpGroup = new THREE.Group();
        stumpGroup.position.set(bx, 0, bz);
        stumpGroup.visible = false;

        const sproutGroup = new THREE.Group();
        sproutGroup.position.set(bx, 0, bz);
        sproutGroup.visible = true;

        // 5x2 vegetable spots per bed
        for (let c = -2.6; c <= 2.6; c += 1.3) {
          for (const [rz, leafMat] of [
            [-0.55, mats.foliageLight],
            [0.55, mats.foliageDark],
          ] as [number, THREE.Material][]) {
            // Mature lush cabbage crown
            const crop = new THREE.Mesh(new THREE.IcosahedronGeometry(0.44, 0), leafMat);
            crop.position.set(c, 0.64, rz);
            matureGroup.add(crop);

            // Harvested vegetable root/stump left in the soil (เห็นแค่ราก/ตอผัก)
            const rootTap = new THREE.Mesh(
              new THREE.CylinderGeometry(0.11, 0.05, 0.16, 6),
              mats.wallWoodDark
            );
            rootTap.position.set(c, 0.46, rz);
            const cutStump = new THREE.Mesh(
              new THREE.CylinderGeometry(0.085, 0.115, 0.07, 6),
              mats.wallCream
            );
            cutStump.position.set(c, 0.55, rz);
            const rootArmL = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.06), mats.wallWoodDark);
            rootArmL.position.set(c, 0.44, rz);
            rootArmL.rotation.y = 0.55;
            const rootArmR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.045, 0.06), mats.wallWoodDark);
            rootArmR.position.set(c, 0.44, rz);
            rootArmR.rotation.y = -0.65;
            stumpGroup.add(rootTap, cutStump, rootArmL, rootArmR);

            // Young sprouting shoots during initial 1s or late regrowth stage
            const sproutStem = new THREE.Mesh(
              new THREE.CylinderGeometry(0.035, 0.05, 0.14, 5),
              mats.foliageLight
            );
            sproutStem.position.set(c, 0.49, rz);
            const leafA = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.1), mats.foliageLight);
            leafA.position.set(c - 0.07, 0.56, rz);
            leafA.rotation.z = 0.35;
            const leafB = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.04, 0.1), mats.foliageDark);
            leafB.position.set(c + 0.07, 0.56, rz);
            leafB.rotation.z = -0.35;
            sproutGroup.add(sproutStem, leafA, leafB);
          }
        }

        g.add(matureGroup, stumpGroup, sproutGroup);
        handles.cropPlots.push({
          id: `crop-${row}-${col}`,
          label: `แปลงผักเกษตร ${row * 2 + col + 1}`,
          worldPos: new THREE.Vector3(76 + bx, 0.425, -57 + bz),
          matureGroup,
          stumpGroup,
          sproutGroup,
        });
      }
    }

    // Small greenhouse nursery
    const gh = new THREE.Mesh(new THREE.BoxGeometry(5.5, 2.6, 5.5), mats.wallWhite);
    gh.position.set(7.5, 1.3, 10);
    g.add(gh);
    const ghRoof = createGableRoof(6.2, 1.6, 6.2, mats.roofTeal);
    ghRoof.position.set(7.5, 2.6, 10);
    g.add(ghRoof);
    registerBoxWall(W, 7.5, 10, 5.5, 5.5, 0, 4.2, 76, -57);

    g.position.set(76, 0, -57);
    enableShadows(g);
    tagClickable(g, 'agri-garden', handles);
    scene.add(g);
  }

  // 6.7 หนองตาหมู่ & ลู่วิ่ง-เดินด้านนอก + ลู่ปั่นจักรยานด้านใน + คนกำลังวิ่งและปั่นจักรยาน
  {
    const lakeCenterX = 150;
    const lakeCenterZ = -12;
    const lakeGroup = new THREE.Group();

    // Base CCW organic shoreline polygon
    const basePts: [number, number][] = [
      [-32, -52],
      [-9, -65],
      [22, -63],
      [38, -37],
      [40, 10],
      [32, 49],
      [5, 63],
      [-24, 57],
      [-33, 26],
      [-32, -16],
    ];

    const makeScaledShape = (scale: number): THREE.Shape => {
      const s = new THREE.Shape();
      basePts.forEach(([px, pz], idx) => {
        if (idx === 0) s.moveTo(px * scale, pz * scale);
        else s.lineTo(px * scale, pz * scale);
      });
      s.closePath();
      return s;
    };

    const makeScaledRing = (outerScale: number, innerScale: number): THREE.Shape => {
      const s = makeScaledShape(outerScale);
      const hole = new THREE.Path();
      for (let i = basePts.length - 1; i >= 0; i--) {
        const [px, pz] = basePts[i];
        if (i === basePts.length - 1) hole.moveTo(px * innerScale, pz * innerScale);
        else hole.lineTo(px * innerScale, pz * innerScale);
      }
      hole.closePath();
      s.holes.push(hole);
      return s;
    };

    // Shoreline soil bank (r <= 0.90)
    const bankGeo = new THREE.ExtrudeGeometry(makeScaledShape(0.9), { depth: 0.18, bevelEnabled: false });
    bankGeo.rotateX(Math.PI / 2);
    const bankMesh = new THREE.Mesh(bankGeo, mats.soilBrown);
    bankMesh.position.y = 0.04;
    bankMesh.receiveShadow = true;
    lakeGroup.add(bankMesh);

    // Lake water surface (r <= 0.86)
    const waterGeo = new THREE.ExtrudeGeometry(makeScaledShape(0.86), { depth: 0.14, bevelEnabled: false });
    waterGeo.rotateX(Math.PI / 2);
    const waterMesh = new THREE.Mesh(waterGeo, mats.water);
    waterMesh.position.y = 0.14;
    waterMesh.receiveShadow = true;
    lakeGroup.add(waterMesh);

    // Inner Cycling Track (ลู่ปั่นจักรยานด้านใน: 0.90 .. 1.02)
    const bikeGeo = new THREE.ExtrudeGeometry(makeScaledRing(1.02, 0.9), { depth: 0.16, bevelEnabled: false });
    bikeGeo.rotateX(Math.PI / 2);
    const bikeMesh = new THREE.Mesh(bikeGeo, mats.cyclingTrackMat);
    bikeMesh.position.y = 0.09;
    bikeMesh.receiveShadow = true;
    lakeGroup.add(bikeMesh);

    // White curb divider between cycling & running tracks (1.02 .. 1.038)
    const dividerGeo = new THREE.ExtrudeGeometry(makeScaledRing(1.038, 1.02), { depth: 0.18, bevelEnabled: false });
    dividerGeo.rotateX(Math.PI / 2);
    const dividerMesh = new THREE.Mesh(dividerGeo, mats.wallWhite);
    dividerMesh.position.y = 0.11;
    lakeGroup.add(dividerMesh);

    // Outer Running / Walking Track (ลู่วิ่ง-เดินด้านนอก: 1.038 .. 1.16)
    const runGeo = new THREE.ExtrudeGeometry(makeScaledRing(1.16, 1.038), { depth: 0.16, bevelEnabled: false });
    runGeo.rotateX(Math.PI / 2);
    const runMesh = new THREE.Mesh(runGeo, mats.runningTrackMat);
    runMesh.position.y = 0.09;
    runMesh.receiveShadow = true;
    lakeGroup.add(runMesh);

    // Cute wooden viewing pier on the school-facing bank
    const pierDeck = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.25, 4.4), mats.wallWoodDark);
    pierDeck.position.set(-26, 0.55, 2);
    lakeGroup.add(pierDeck);
    for (const [px, pz] of [[-29.5, -1.6], [-29.5, 2.2], [-22.5, -1.6], [-22.5, 2.2]]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 1.1, 6), mats.trunkWood);
      post.position.set(px, 0.35, pz + 1.8);
      lakeGroup.add(post);
    }

    // Outdoor exercise benches / park stretching bars along outer perimeter
    for (const [ex, ez] of [[-40, -14], [48, 14], [8, 76]] as [number, number][]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 0.85), mats.wallWoodDark);
      bench.position.set(ex, 0.25, ez);
      lakeGroup.add(bench);
    }

    // Shoreline rocks & lily pads inside the water
    const lakeRocks: [number, number, number][] = [
      [-26, -24, 1.2], [-24, 36, 1.4], [12, 50, 1.5], [31, 15, 1.3], [28, -38, 1.4], [-10, -52, 1.1],
    ];
    for (const [rx, rz, rs] of lakeRocks) {
      const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), mats.rockGrey);
      rock.position.set(rx, 0.45, rz);
      rock.rotation.set(rx * 0.2, rz * 0.3, 0.2);
      lakeGroup.add(rock);
    }

    const lilyPads: [number, number, number][] = [
      [-15, -18, 1.3], [-11, -15, 0.95], [15, 24, 1.5], [19, 20, 1.0], [7, -32, 1.2], [-10, 32, 1.3],
    ];
    for (const [lx, lz, ls] of lilyPads) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(ls, ls, 0.08, 7), mats.foliageLight);
      pad.position.set(lx, 0.16, lz);
      lakeGroup.add(pad);
    }

    // Lush lakeside trees placed safely outside the outer running track (เพิ่มต้นไม้รอบหนองตาหมู่)
    const shoreTrees: [number, number, number][] = [
      // West / school-facing park edge (safely east of school brick wall x=104)
      [-42, -55, 1.2], [-42, -32, 1.35], [-42, -10, 1.25], [-42, 14, 1.3], [-42, 38, 1.35], [-40, 62, 1.35],
      // North & North-East perimeter
      [-36, -68, 1.3], [-22, -77, 1.45], [-6, -82, 1.5], [10, -82, 1.4], [24, -79, 1.45], [40, -64, 1.35],
      // East perimeter
      [50, -45, 1.4], [52, -24, 1.5], [53, 0, 1.55], [52, 24, 1.45], [48, 48, 1.4],
      // South & South-West perimeter
      [34, 68, 1.4], [14, 78, 1.45], [-4, 80, 1.35], [-24, 74, 1.3],
    ];
    shoreTrees.forEach(([tx, tz, ts], i) => {
      const t = createTreeGroup(mats, ts, i);
      t.position.set(tx, 0, tz);
      lakeGroup.add(t);
    });

    // Park lamp posts encircling Nong Ta Mu outer running track + pier lanterns (ใส่ไฟรอบสวนหนองตาหมู่)
    for (let i = 0; i < basePts.length; i++) {
      const [ax, az] = basePts[i];
      const [bx, bz] = basePts[(i + 1) % basePts.length];
      const lampMain = createStreetLamp('park');
      lampMain.position.set(ax * 1.21, 0, az * 1.21);
      lakeGroup.add(lampMain);

      // Midpoint park lamp on longer stretches for even illumination around the entire lake loop
      if (i % 2 === 0 || i === 3 || i === 5) {
        const lampMid = createStreetLamp('park');
        lampMid.position.set(((ax + bx) * 0.5) * 1.21, 0, ((az + bz) * 0.5) * 1.21);
        lakeGroup.add(lampMid);
      }
    }
    // Warm wooden pier lanterns
    for (const pz of [0.1, 3.9]) {
      const pBulb = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), mats.parkLampMat);
      pBulb.position.set(-29.5, 1.05, pz);
      pBulb.userData.noShadow = true;
      lakeGroup.add(pBulb);
      const halo = addHalo(lakeGroup, -29.5, 1.05, pz, 0.75, mats.haloWarmMat, false);
      handles.lampUnits.push({ bulb: pBulb, halo, litMat: mats.parkLampMat });
    }

    lakeGroup.position.set(lakeCenterX, 0, lakeCenterZ);
    enableShadows(lakeGroup);
    tagClickable(lakeGroup, 'nong-ta-mu', handles);
    scene.add(lakeGroup);

    // Smooth closed curves for active runners (outer track) and cyclists (inner track)
    const runningCurve = new THREE.CatmullRomCurve3(
      basePts.map(([px, pz]) => new THREE.Vector3(lakeCenterX + px * 1.1, 0, lakeCenterZ + pz * 1.1)),
      true
    );
    const cyclingCurve = new THREE.CatmullRomCurve3(
      basePts.map(([px, pz]) => new THREE.Vector3(lakeCenterX + px * 0.96, 0, lakeCenterZ + pz * 0.96)),
      true
    );

    // 6 Active Runners & Walkers on the outer running/walking track
    const runnerColors = [0xef4444, 0xf59e0b, 0x3b82f6, 0x10b981, 0xec4899, 0xffffff];
    for (let i = 0; i < 6; i++) {
      const runner = createRunnerFigure(runnerColors[i], mats);
      const t = i / 6;
      const pt = runningCurve.getPointAt(t);
      runner.position.set(pt.x, 0.1, pt.z);
      enableShadows(runner);
      scene.add(runner);
      handles.trackMovers.push({
        mesh: runner,
        curve: runningCurve,
        t,
        speed: 0.022 + (i % 3) * 0.005,
        baseY: 0.1,
        bounceAmp: i % 2 === 0 ? 0.18 : 0.08, // mix of joggers & brisk walkers
      });
    }

    // 5 Active Cyclists on the inner cycling track
    const bikeColors = [0xe11d48, 0x2563eb, 0xf59e0b, 0x10b981, 0x7c3aed];
    const jerseyColors = [0xfef08a, 0xffffff, 0x93c5fd, 0xfda4af, 0xa7f3d0];
    for (let i = 0; i < 5; i++) {
      const cyclist = createCyclistFigure(bikeColors[i], jerseyColors[i], mats);
      const t = (i + 0.35) / 5;
      const pt = cyclingCurve.getPointAt(t);
      cyclist.position.set(pt.x, 0.1, pt.z);
      enableShadows(cyclist);
      scene.add(cyclist);
      handles.trackMovers.push({
        mesh: cyclist,
        curve: cyclingCurve,
        t,
        speed: 0.044 + (i % 2) * 0.008,
        baseY: 0.1,
        bounceAmp: 0,
      });
    }
  }

  // =========================================================
  // 7. INSTANCED TREES, CUTE CARS, STUDENTS & FLUFFY CLOUDS
  // =========================================================

  // 7.1 Campus & Perimeter Trees (InstancedMesh for high performance!)
  const treePositions: [number, number, number][] = [
    // Front fence & football field border (keep z=72 clear between x=-35..+27 for 6 cheering stands)
    [-46, 0, 68], [33, 0, 72], [44, 0, 72],
    [-48, 0, 42], [-48, 0, 56], [-48, 0, 32], [-42, 0, 29],
    // Promenade trees (clear of alleys at x=-22 and x=14 and Right Auditorium road at x=54.2)
    [-26, 0, 17.5], [-17.5, 0, 17.5], [18.5, 0, 18.0], [24, 0, 18.0], [42, 0, 18.0], [47.5, 0, 18.0],
    // Cafe courtyard lush shade trees (strictly inside courtyard bounds, clear of all roads & right-corner cafe)
    [-18.0, 0, -35.8], [-18.0, 0, -28.5], [-13.5, 0, -36.5], [-13.5, 0, -26.5],
    [-8.0, 0, -36.8], [-7.5, 0, -27.2], [-6.5, 0, -23.0], [0.0, 0, -24.2],
    [4.5, 0, -24.0], [9.5, 0, -24.2], [5.0, 0, -39.5], [-13.0, 0, -40.5],
    // Left side perimeter (clear space for extended West-wall car garage & teacher houses)
    [-68, 0, 55], [-68, 0, 35], [-68, 0, 15], [-68, 0, -5], [-68, 0, -24.5],
    // Rear perimeter & pond bank
    [-50, 0, -100.5], [-30, 0, -100.5], [-10, 0, -100.5], [10, 0, -100.5], [28, 0, -100.5], [46, 0, -100.5], [68, 0, -96], [88, 0, -94],
    // Right perimeter
    [98, 0, 50], [98, 0, 30], [98, 0, -35], [98, 0, -65],
  ];

  const trunkGeo = new THREE.CylinderGeometry(0.26, 0.4, 2.3, 6);
  trunkGeo.translate(0, 1.15, 0);
  const crownGeo = new THREE.IcosahedronGeometry(2.0, 0);
  crownGeo.translate(0, 3.3, 0);

  const trunkInst = new THREE.InstancedMesh(trunkGeo, mats.trunkWood, treePositions.length);
  const crownInst = new THREE.InstancedMesh(crownGeo, mats.foliageLight, treePositions.length);
  trunkInst.castShadow = true;
  crownInst.castShadow = true;
  crownInst.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const colorVar = new THREE.Color();
  treePositions.forEach(([tx, ty, tz], idx) => {
    const s = 0.85 + ((idx * 17) % 35) / 100;
    dummy.position.set(tx, ty, tz);
    dummy.rotation.y = (idx * 1.1) % (Math.PI * 2);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    crownInst.setMatrixAt(idx, dummy.matrix);

    colorVar.setHSL(0.28 + ((idx * 7) % 10) * 0.005, 0.55, 0.44 + ((idx * 5) % 12) * 0.012);
    crownInst.setColorAt(idx, colorVar);
  });
  trunkInst.instanceMatrix.needsUpdate = true;
  crownInst.instanceMatrix.needsUpdate = true;
  if (crownInst.instanceColor) crownInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  crownInst.computeBoundingSphere();
  scene.add(trunkInst);
  scene.add(crownInst);

  // Additional decorative trees centered inside the two flagpole lawns (including moved right-side Building 1 tree inside front garden, clear of gazebos & road)
  for (const [tx, tz] of [[-14.2, 13.0], [1.1, 11.4], [3.6, 15.0]]) {
    const t = createTreeGroup(mats, 0.9, Math.abs(tx + tz));
    t.position.set(tx, 0.25, tz);
    enableShadows(t);
    scene.add(t);
  }

  // 7.2 Cute Moving & Parked Cars (ALL cars driveable; moving NPC cars can be jump-kick hijacked!)
  const car1 = createLowPolyCar(0xef4444, mats);
  car1.position.set(-40, 0.16, 80);
  enableShadows(car1);
  scene.add(car1);
  handles.cars.push({ mesh: car1, axis: 'x', min: -85, max: 95, speed: 9.5, dir: 1, hijacked: false });
  handles.driveableCars.push({
    mesh: car1,
    homePos: new THREE.Vector3(-40, 0.16, 80),
    homeYaw: 0,
    label: 'รถเก๋งสีแดง (ถนนหน้าโรงเรียน)',
    vehicleType: 'car',
    isNpcControlled: true,
    npcDriverVisual: null,
    npcScript: { kind: 'road-car', index: 0 },
  });

  const car2 = createLowPolyCar(0x3b82f6, mats);
  car2.position.set(45, 0.16, 84);
  car2.rotation.y = Math.PI;
  enableShadows(car2);
  scene.add(car2);
  handles.cars.push({ mesh: car2, axis: 'x', min: -85, max: 95, speed: 8.0, dir: -1, hijacked: false });
  handles.driveableCars.push({
    mesh: car2,
    homePos: new THREE.Vector3(45, 0.16, 84),
    homeYaw: Math.PI,
    label: 'รถเก๋งสีน้ำเงิน (ถนนหน้าโรงเรียน)',
    vehicleType: 'car',
    isNpcControlled: true,
    npcDriverVisual: null,
    npcScript: { kind: 'road-car', index: 1 },
  });

  // Moving car along West outer perimeter road (ถนนด้านซ้ายของกำแพง)
  const westRoadCar = createLowPolyCar(0x10b981, mats);
  westRoadCar.position.set(-76.6, 0.16, 15);
  westRoadCar.rotation.y = -Math.PI / 2;
  enableShadows(westRoadCar);
  scene.add(westRoadCar);
  handles.cars.push({ mesh: westRoadCar, axis: 'z', min: -102, max: 74, speed: 8.5, dir: 1, hijacked: false });
  handles.driveableCars.push({
    mesh: westRoadCar,
    homePos: new THREE.Vector3(-76.6, 0.16, 15),
    homeYaw: -Math.PI / 2,
    label: 'รถเก๋งสีเขียว (ถนนด้านข้าง)',
    vehicleType: 'car',
    isNpcControlled: true,
    npcDriverVisual: null,
    npcScript: { kind: 'road-car', index: 2 },
  });

  // Moving car along Rear outer perimeter road (ถนนด้านหลังโรงเรียน)
  const rearRoadCar = createLowPolyCar(0xf8fafc, mats);
  rearRoadCar.position.set(12, 0.16, -110.4);
  enableShadows(rearRoadCar);
  scene.add(rearRoadCar);
  handles.cars.push({ mesh: rearRoadCar, axis: 'x', min: -74, max: 104, speed: 9.0, dir: 1, hijacked: false });
  handles.driveableCars.push({
    mesh: rearRoadCar,
    homePos: new THREE.Vector3(12, 0.16, -110.4),
    homeYaw: 0,
    label: 'รถเก๋งสีขาว (ถนนด้านหลัง)',
    vehicleType: 'car',
    isNpcControlled: true,
    npcDriverVisual: null,
    npcScript: { kind: 'road-car', index: 3 },
  });

  // Parked cars along central promenade & Building 5 front (driveable by the walk explorer!)
  ([
    [-25, 21, 0xf8fafc, 'รถเก๋งสีขาว (หน้าอาคาร 5)'],
    [-20, 21, 0x1e293b, 'รถเก๋งสีดำ (หน้าอาคาร 5)'],
    [10, 21, 0xf8fafc, 'รถเก๋งสีขาว (หน้าอาคาร 1)'],
  ] as [number, number, number, string][]).forEach(([px, pz, col, label]) => {
    const pCar = createLowPolyCar(col, mats);
    pCar.position.set(px, 0.16, pz);
    pCar.rotation.y = Math.PI / 2;
    enableShadows(pCar);
    scene.add(pCar);
    handles.driveableCars.push({
      mesh: pCar,
      homePos: new THREE.Vector3(px, 0.16, pz),
      homeYaw: Math.PI / 2,
      label,
      vehicleType: 'car',
    });
  });

  // Campus street lamps lining ALL major walkways, alleys & plazas
  for (const [lx, lz] of [
    // Entrance, Guardhouse, Sign, Scan Point, Buddha Sala & Blue Walkway (cleanly spaced clear of trees)
    [-64.4, 69], [-52, 69], [-42, 69], [-64.0, 50], [-64.2, 43], [-64.2, 30], [-55.4, 17.5],
    // Central Promenade (strictly centered in gaps between promenade & lawn trees >= 4.2m away)
    [-38, 17.7], [-21.8, 17.7], [-10.2, 17.7], [8.5, 17.7], [29.5, 17.7], [36.8, 17.7], [52.2, 17.7], [73, 30.2], [90, 25.0],
    // West campus road (east roadside curb clear of x=-63.75..-56.25 asphalt & cross-roads)
    [-55.4, -4], [-55.4, -24], [-55.4, -40], [-55.4, -55], [-55.4, -72],
    // Inner walkway alleys (moved from road centers onto roadside curbs clear of asphalt & intersections & trees)
    [-26.7, 4], [-25.4, -16], [-25.4, -36.5], [-25.4, -55], [-25.4, -73.2],
    [10.8, 6.8], [10.8, -29.2], [10.5, -40], [10.5, -61.5], [17.4, -78],
    // East walkway & Gate 2 (cleanly spaced clear of Right Auditorium road & Gate 2 shade trees)
    [51.2, -6.6], [54, -28], [54, -48], [63.2, 68], [78.5, 66.5],
    // Outer roads outside school perimeter walls (ไฟข้างถนนนอกโรงเรียน: หน้าโรงเรียน, ถนนด้านซ้าย, ถนนด้านหลัง)
    // Main Northern Road curbs (z=76.6 & z=87.4)
    [-96, 76.6], [-74, 76.6], [-50, 76.6], [-28, 76.6], [-4, 76.6], [20, 76.6], [44, 76.6], [84, 76.6], [108, 76.6],
    [-85, 87.4], [-38, 87.4], [8, 87.4], [56, 87.4], [98, 87.4],
    // Outer West Road along West wall (x=-83.6)
    [-83.6, 72], [-83.6, 48], [-83.6, 24], [-83.6, 0], [-83.6, -24], [-83.6, -48], [-83.6, -72], [-83.6, -96],
    // Outer Rear Road behind school (z=-113.6)
    [-72, -113.6], [-48, -113.6], [-24, -113.6], [0, -113.6], [24, -113.6], [48, -113.6], [72, -113.6], [96, -113.6],
  ] as [number, number][]) {
    const lamp = createStreetLamp('street');
    lamp.position.set(lx, 0, lz);
    scene.add(lamp);
  }

  // Real PointLights (37 strategic lights illuminating signs, football field, garages, outer roads, walkways, building floors, domes, cafes & Nong Ta Mu)
  // 1) School Sign, Main Gate, Walkways & Entrances
  addCampusPointLight(-62, 5.2, 72, 0xffd28a, 42, 30, 1.25, 11, 'road'); // Main Gate & Guardhouse
  addCampusPointLight(-43, 4.6, 75.5, 0xffe4a0, 50, 30, 1.25, 14, 'road'); // Front School Sign & North-West Front Road
  addCampusPointLight(-54.5, 4.8, 55, 0xffd28a, 38, 26, 1.25, 10, 'road'); // Scan Point & Buddha Sala
  addCampusPointLight(-55, 3.6, 38, 0xdbeafe, 40, 26, 1.25, 10, 'road'); // Blue Walkway Canopy
  addCampusPointLight(-45, 5.2, 23, 0xffd28a, 38, 28, 1.25, 10, 'road'); // Heart Check-in & Promenade West
  addCampusPointLight(-6, 6.0, 19, 0xffd28a, 42, 30, 1.25, 12, 'road'); // Flagpole Plaza & Promenade Center
  addCampusPointLight(62, 5.2, 20, 0xffd28a, 38, 28, 1.25, 10, 'road'); // Promenade East / LGBT Restrooms / PE
  addCampusPointLight(68, 5.0, 62, 0xe0f2fe, 44, 32, 1.25, 12, 'garage'); // Gate 2 Sign & Motorcycle Garage

  // 2) Outer Roads & Garages
  addCampusPointLight(16, 6.2, 82, 0xffd28a, 48, 46, 1.2, 12, 'road'); // Main Northern Outer Road Center
  addCampusPointLight(78, 6.2, 82, 0xffd28a, 46, 42, 1.2, 12, 'road'); // Main Northern Outer Road East / Gate 2
  addCampusPointLight(-78.5, 6.0, -14, 0xffd28a, 46, 52, 1.2, 12, 'road'); // West Outer Road
  addCampusPointLight(15, 6.0, -108.5, 0xffd28a, 48, 56, 1.2, 12, 'road'); // Rear Outer Road
  addCampusPointLight(-65.5, 3.2, -46.5, 0xe0f2fe, 34, 22, 1.25, 9, 'garage'); // West-Wall Car Garage
  addCampusPointLight(35, 3.4, -55.0, 0xe0f2fe, 36, 22, 1.25, 10, 'garage'); // Building 6 Parking Garage

  // 3) Football Field Stadium Floodlights
  addCampusPointLight(-20, 13.5, 48, 0xf0f9ff, 95, 50, 1.15, 20, 'stadium'); // Football Pitch West Half
  addCampusPointLight(8, 13.5, 48, 0xf0f9ff, 95, 50, 1.15, 20, 'stadium'); // Football Pitch East Half

  // 4) Buildings (Buildings 1-6 at 30% intensity in Evening mode, 100% at Night, 10% white in lateNight)
  addCampusPointLight(-6, 5.8, 6.0, 0xffe4a0, 38, 32, 1.25, 11.4, 'building'); // Building 1 (3 floors)
  addCampusPointLight(-6, 4.6, -9.0, 0xffe4a0, 36, 28, 1.25, 10.8, 'building'); // Building 2 (2 floors)
  addCampusPointLight(-4, 5.8, -49.0, 0xffe4a0, 38, 28, 1.25, 11.4, 'building'); // Building 3 (3 floors)
  addCampusPointLight(-4, 5.8, -78.5, 0xffe4a0, 38, 28, 1.25, 11.4, 'building'); // Building 4 (3 floors)
  addCampusPointLight(-40, 5.5, -13.0, 0xffe4a0, 42, 32, 1.25, 12.6, 'building'); // Building 5 Lower Floors
  addCampusPointLight(-40, 17.5, -13.0, 0xffe4a0, 44, 30, 1.25, 13.2, 'building'); // Building 5 Upper Floors (4-7F)
  addCampusPointLight(36, 6.5, -38.0, 0xffe4a0, 38, 32, 1.25, 11.4, 'building'); // Building 6 (4 floors)
  addCampusPointLight(24, 5.5, 7.5, 0xffe4a0, 38, 30, 1.25, 10, 'building'); // Auditorium Portico & Promenade
  addCampusPointLight(44.3, 5.5, 7.8, 0xe0f2fe, 40, 28, 1.25, 11, 'building'); // Table Tennis Arena (5 Courts)
  addCampusPointLight(34, 6.5, -19.0, 0xffe4a0, 44, 34, 1.25, 11, 'building'); // Library, Canteen & Industrial Building 2F Thai Music Room
  addCampusPointLight(-38, 4.8, -47.0, 0xffd28a, 38, 32, 1.25, 10, 'building'); // Council, Bank, Bridgestone, Infirmary, Guidance
  addCampusPointLight(-42, 4.8, -76.0, 0xffd28a, 38, 32, 1.25, 10, 'building'); // Shops, Chinese House & Teacher Houses
  addCampusPointLight(35, 5.2, -62.0, 0xffd28a, 42, 34, 1.25, 11, 'building'); // Home Econ, Restrooms, Building 7 & Bldg 6 Parking Garage
  addCampusPointLight(36, 9.0, -84.0, 0xffb347, 34, 28, 1.25, 9, 'construction'); // Construction Building

  // 5) Domes (Dome 1 & Dome 2)
  addCampusPointLight(69, 10.5, -8, 0xe0f2fe, 92, 38, 1.2, 22, 'dome'); // Dome 1 West Courts
  addCampusPointLight(85, 10.5, -8, 0xe0f2fe, 92, 38, 1.2, 22, 'dome'); // Dome 1 East Courts
  addCampusPointLight(-40, 8.8, 5, 0xfff7ed, 92, 36, 1.2, 22, 'dome'); // Dome 2 Basketball Court

  // 6) Cafes (Cafe Gun-Eng + Salas & Sundew Cafe + Plaza)
  addCampusPointLight(3.5, 4.2, -31.5, 0xffa94d, 52, 28, 1.25, 14); // Cafe Gun-Eng & Waterfall
  addCampusPointLight(-10.0, 4.2, -32.0, 0xffb866, 44, 28, 1.25, 12); // Cafe Courtyard & 8 Salas
  addCampusPointLight(-6.5, 4.5, -68.5, 0xffad52, 48, 30, 1.25, 13); // Sundew Cafe & Round Table Plaza

  // 7) Nong Ta Mu Lake Park Perimeter Loop (5 evenly spaced lights around the ring)
  addCampusPointLight(116, 5.2, -12, 0xffd28a, 54, 42, 1.2, 14); // West / Viewing Pier
  addCampusPointLight(145, 5.2, -73, 0xffd28a, 54, 42, 1.2, 14); // North Track
  addCampusPointLight(192, 5.2, -28, 0xffd28a, 54, 42, 1.2, 14); // North-East Track
  addCampusPointLight(185, 5.2, 32, 0xffd28a, 54, 42, 1.2, 14); // South-East Track
  addCampusPointLight(134, 5.2, 48, 0xffd28a, 54, 42, 1.2, 14); // South-West Track

  // 7.3 Cute Students around Entrance, Walkway, Check-in & Cafe
  const studentSpots: [number, number, number][] = [
    [-55, 65, 0xffffff], [-54, 42, 0xffffff],
    [-46, 23, 0xfef08a], [-44, 24, 0xffffff],
    [-2, -31, 0xffffff], [2, -33, 0xfef08a],
  ];
  studentSpots.forEach(([sx, sz, col], idx) => {
    const stu = createCuteStudent(col, mats);
    stu.position.set(sx, 0.14, sz);
    stu.rotation.y = (idx * 1.4) % (Math.PI * 2);
    enableShadows(stu);
    scene.add(stu);
    handles.students.push({ mesh: stu, basePos: stu.position.clone(), phase: idx * 0.9 });
  });

  // 7.4 Fluffy Low-Poly Clouds
  for (let i = 0; i < 6; i++) {
    const cg = new THREE.Group();
    const c1 = new THREE.Mesh(new THREE.IcosahedronGeometry(4.5, 0), mats.cloudMat);
    const c2 = new THREE.Mesh(new THREE.IcosahedronGeometry(3.4, 0), mats.cloudMat);
    c2.position.set(3.8, -0.5, 0.5);
    const c3 = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 0), mats.cloudMat);
    c3.position.set(-3.6, -0.6, -0.4);
    cg.add(c1, c2, c3);
    const bx = -75 + i * 32;
    const bz = -65 + ((i * 37) % 120);
    cg.position.set(bx, 48 + (i % 3) * 5, bz);
    cg.scale.set(1.2, 0.65, 0.9);
    scene.add(cg);
    handles.clouds.push({ mesh: cg, speed: 1.2 + (i % 3) * 0.4, baseX: bx });
  }

  return handles;
}
