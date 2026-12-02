import * as THREE from 'three';
import { CampusMaterials } from './materials';

export interface IndoorActorHandle {
  torso: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  phase: number;
  mode: 'dance' | 'paint' | 'work' | 'teach' | 'type';
}

export interface ThaiMusicianHandle {
  torso: THREE.Object3D;
  armL: THREE.Object3D;
  armR: THREE.Object3D;
  phase: number;
  instrument: 'ranad' | 'khong' | 'drum' | 'flute';
}

export interface InteriorHandles {
  indoorActors: IndoorActorHandle[];
  thaiMusicians: ThaiMusicianHandle[];
}

// Reusable batch collector converting thousands of repeated classroom props into ~12 InstancedMesh draw calls
class InteriorBatch {
  private buckets = new Map<string, { geo: THREE.BufferGeometry; mat: THREE.Material; matrices: THREE.Matrix4[] }>();
  private dummy = new THREE.Object3D();

  addBox(
    key: string,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    sx: number,
    sy: number,
    sz: number,
    rotY = 0,
    rotX = 0,
    rotZ = 0
  ) {
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = { geo: new THREE.BoxGeometry(1, 1, 1), mat, matrices: [] };
      this.buckets.set(key, bucket);
    }
    this.dummy.position.set(x, y, z);
    this.dummy.rotation.set(rotX, rotY, rotZ);
    this.dummy.scale.set(sx, sy, sz);
    this.dummy.updateMatrix();
    bucket.matrices.push(this.dummy.matrix.clone());
  }

  addSphere(
    key: string,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    r: number,
    sy = 1
  ) {
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = { geo: new THREE.IcosahedronGeometry(1, 0), mat, matrices: [] };
      this.buckets.set(key, bucket);
    }
    this.dummy.position.set(x, y, z);
    this.dummy.rotation.set(0, 0, 0);
    this.dummy.scale.set(r, r * sy, r);
    this.dummy.updateMatrix();
    bucket.matrices.push(this.dummy.matrix.clone());
  }

  flushInto(parent: THREE.Group) {
    this.buckets.forEach((bucket) => {
      const count = bucket.matrices.length;
      if (count === 0) return;
      const im = new THREE.InstancedMesh(bucket.geo, bucket.mat, count);
      for (let i = 0; i < count; i++) {
        im.setMatrixAt(i, bucket.matrices[i]);
      }
      im.instanceMatrix.needsUpdate = true;
      im.computeBoundingSphere();
      im.castShadow = false;
      im.receiveShadow = false;
      im.userData.noShadow = true;
      parent.add(im);
    });
  }
}

// Create an animated low-poly articulated person (seated or standing)
function createAnimatedPerson(
  mats: CampusMaterials,
  opts: {
    shirtHex: number;
    pantsHex?: number;
    hairHex?: number;
    seated?: boolean;
    scale?: number;
    crownGold?: boolean;
    propRight?: 'brush' | 'paper' | 'none';
  }
) {
  const g = new THREE.Group();
  const shirtMat = mats.getColorMat(opts.shirtHex);
  const pantsMat = mats.getColorMat(opts.pantsHex ?? 0x1e293b);
  const skinMat = mats.getColorMat(0xf5cbb0);
  const hairMat = mats.getColorMat(opts.hairHex ?? 0x1e1b18);

  const hipY = opts.seated ? 0.34 : 0.56;
  if (opts.seated) {
    const lap = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.36), pantsMat);
    lap.position.set(0, 0.3, 0.08);
    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.14), pantsMat);
    shin.position.set(0, 0.16, 0.22);
    g.add(lap, shin);
  } else {
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.16), pantsMat);
    legL.position.set(-0.1, 0.27, 0);
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.54, 0.16), pantsMat);
    legR.position.set(0.1, 0.27, 0);
    g.add(legL, legR);
  }

  const torso = new THREE.Group();
  torso.position.set(0, hipY, 0);
  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.48, 0.24), shirtMat);
  chest.position.y = 0.24;
  const head = new THREE.Mesh(new THREE.IcosahedronGeometry(0.18, 0), skinMat);
  head.position.y = 0.62;
  const hair = new THREE.Mesh(new THREE.IcosahedronGeometry(0.19, 0), hairMat);
  hair.position.set(0, 0.66, -0.02);
  torso.add(chest, head, hair);

  if (opts.crownGold) {
    const chada = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.32, 6), mats.goldTrim);
    chada.position.y = 0.9;
    torso.add(chada);
  }

  const armL = new THREE.Group();
  armL.position.set(-0.26, 0.42, 0.02);
  const armLM = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.38, 0.11), shirtMat);
  armLM.position.y = -0.15;
  armL.add(armLM);

  const armR = new THREE.Group();
  armR.position.set(0.26, 0.42, 0.02);
  const armRM = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.38, 0.11), shirtMat);
  armRM.position.y = -0.15;
  armR.add(armRM);

  if (opts.propRight === 'brush') {
    const brush = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 5), mats.goldTrim);
    brush.rotation.x = Math.PI / 2;
    brush.position.set(0, -0.3, 0.14);
    armR.add(brush);
  }

  torso.add(armL, armR);
  g.add(torso);
  if (opts.scale && opts.scale !== 1) {
    g.scale.setScalar(opts.scale);
  }
  return { group: g, torso, armL, armR };
}

// Helper: Add room partition wall
function addPartition(batch: InteriorBatch, mats: CampusMaterials, x: number, floorY: number, depth: number, h: number) {
  batch.addBox('partWall', mats.wallCream, x, floorY + h / 2, -0.2, 0.14, h, depth - 0.6);
}

// Helper: Add office/teacher desk + chair (+ optional computer monitor)
function addOfficeDesk(
  batch: InteriorBatch,
  mats: CampusMaterials,
  x: number,
  floorY: number,
  z: number,
  rotY = 0,
  withPc = true,
  chairMat: THREE.Material = mats.wallMatteBlack
) {
  batch.addBox('woodDesk', mats.wallWoodDark, x, floorY + 0.66, z, 1.15, 0.08, 0.62, rotY);
  batch.addBox('steelFrame', mats.steelSilver, x, floorY + 0.33, z, 1.05, 0.62, 0.52, rotY);
  // Chair tucked behind (-Z in local space if rotY === 0)
  const cz = z + (rotY === 0 ? -0.52 : rotY === Math.PI ? 0.52 : 0);
  const cx = x + (rotY === Math.PI / 2 ? -0.52 : rotY === -Math.PI / 2 ? 0.52 : 0);
  batch.addBox('officeChair', chairMat, cx, floorY + 0.36, cz, 0.42, 0.44, 0.42, rotY);
  batch.addBox('officeChair', chairMat, cx, floorY + 0.68, cz - (rotY === 0 ? 0.16 : rotY === Math.PI ? -0.16 : 0), 0.42, 0.42, 0.1, rotY);
  if (withPc) {
    batch.addBox('pcMonitor', mats.pcMonitorMat, x, floorY + 0.92, z, 0.46, 0.32, 0.08, rotY);
  }
}

// Helper: Add student desk + chair + optional static seated student
function addStudentDesk(
  batch: InteriorBatch,
  mats: CampusMaterials,
  x: number,
  floorY: number,
  z: number,
  options?: { withPc?: boolean; withStudent?: boolean; shirtColor?: number }
) {
  // Student desk facing front/left or toward teaching wall (-X or +X or -Z)
  batch.addBox('woodDesk', mats.wallWoodDark, x, floorY + 0.6, z, 0.72, 0.06, 0.48);
  batch.addBox('steelFrame', mats.steelSilver, x, floorY + 0.3, z, 0.64, 0.56, 0.4);
  // Chair behind desk (+Z or +X)
  batch.addBox('chairBlue', mats.steelBlue, x, floorY + 0.34, z + 0.42, 0.36, 0.38, 0.36);

  if (options?.withPc) {
    batch.addBox('pcMonitor', mats.pcMonitorMat, x, floorY + 0.84, z - 0.08, 0.44, 0.3, 0.07);
    batch.addBox('bezelBlack', mats.wallMatteBlack, x, floorY + 0.65, z + 0.12, 0.36, 0.03, 0.14);
  }

  if (options?.withStudent) {
    const shirt = mats.getColorMat(options.shirtColor ?? 0xffffff);
    batch.addBox('studentChest_' + (options.shirtColor ?? 0xffffff), shirt, x, floorY + 0.66, z + 0.38, 0.34, 0.38, 0.22);
    batch.addSphere('skinHead', mats.getColorMat(0xf5cbb0), x, floorY + 1.02, z + 0.38, 0.15);
    batch.addSphere('hairDark', mats.wallMatteBlack, x, floorY + 1.07, z + 0.4, 0.155);
  }
}

// Helper: Add wall-mounted split Air Conditioner (แอร์ติดผนังสีขาว)
function addWallAc(batch: InteriorBatch, mats: CampusMaterials, x: number, y: number, z: number, rotY = 0) {
  batch.addBox('acWhite', mats.wallWhite, x, y, z, 1.1, 0.32, 0.28, rotY);
  batch.addBox('acVent', mats.wallMatteBlack, x, y - 0.11, z + (rotY === 0 ? 0.11 : -0.11), 0.94, 0.06, 0.08, rotY);
}

// Helper: Add a standard classroom with chalkboard, front TV, teacher desk, and student desks (+ optional PCs / extra ACs)
function buildStandardClassroom(
  batch: InteriorBatch,
  mats: CampusMaterials,
  cx: number,
  floorY: number,
  roomW: number,
  roomD: number,
  opts?: {
    withPc?: boolean;
    withStudents?: boolean;
    acCount?: number;
    rows?: number;
    cols?: number;
  }
) {
  const backZ = -roomD / 2 + 0.32;
  // Chalkboard + Front TV mounted clearly on back/teaching wall facing +Z viewer
  batch.addBox('chalkboard', mats.chalkboardMat, cx - 0.55, floorY + 1.65, backZ, Math.min(2.6, roomW * 0.48), 1.05, 0.08);
  batch.addBox('bezelBlack', mats.wallMatteBlack, cx + 1.15, floorY + 1.72, backZ + 0.02, 1.25, 0.78, 0.1);
  batch.addBox('tvScreen', mats.tvScreenMat, cx + 1.15, floorY + 1.72, backZ + 0.08, 1.1, 0.64, 0.04);

  // Teacher podium desk in front
  addOfficeDesk(batch, mats, cx - 0.95, floorY, backZ + 0.9, 0, false, mats.wallWoodDark);

  // Wall AC units if requested (e.g., 2 ACs per Special Classroom on Building 6)
  const acCount = opts?.acCount ?? 0;
  if (acCount >= 1) {
    addWallAc(batch, mats, cx - roomW * 0.26, floorY + 2.48, backZ + 0.12);
  }
  if (acCount >= 2) {
    addWallAc(batch, mats, cx + roomW * 0.26, floorY + 2.48, backZ + 0.12);
  }

  // Grid of student desks
  const cols = opts?.cols ?? (roomW >= 5.6 ? 3 : 2);
  const rows = opts?.rows ?? 2;
  const spanX = Math.min(roomW - 1.4, cols * 1.18);
  for (let r = 0; r < rows; r++) {
    const dz = -0.35 + r * 1.55;
    for (let c = 0; c < cols; c++) {
      const dx = cx - spanX / 2 + (cols > 1 ? (spanX / (cols - 1)) * c : 0);
      addStudentDesk(batch, mats, dx, floorY, dz, {
        withPc: opts?.withPc,
        withStudent: opts?.withStudents,
        shirtColor: (r + c) % 2 === 0 ? 0xffffff : 0x93c5fd,
      });
    }
  }
}

// Helper: Add an internal multi-flight staircase spanning across floors
function addInternalStairwell(
  batch: InteriorBatch,
  mats: CampusMaterials,
  cx: number,
  floors: number,
  floorHeight: number,
  depth: number
) {
  const stairW = 2.1;
  for (let f = 0; f < floors - 1; f++) {
    const baseY = 0.5 + f * floorHeight + 0.24;
    const steps = 8;
    for (let s = 0; s < steps; s++) {
      const sy = baseY + ((s + 0.5) / steps) * floorHeight;
      const sz = depth * 0.28 - (s / steps) * (depth * 0.56);
      batch.addBox('stairConcrete', mats.wallConcrete, cx, sy, sz, stairW, 0.18, 0.44);
    }
    // Handrail along stairs
    batch.addBox('steelBlue', mats.steelBlue, cx - stairW / 2 + 0.08, baseY + floorHeight * 0.62, 0, 0.08, 0.12, depth * 0.62, 0, 0.58);
    batch.addBox('steelBlue', mats.steelBlue, cx + stairW / 2 - 0.08, baseY + floorHeight * 0.62, 0, 0.08, 0.12, depth * 0.62, 0, 0.58);
  }
}

// =========================================================================
// 1. อาคารเรียน 1 (3 ชั้น)
// =========================================================================
export function buildBuilding1Interior(
  buildingGroup: THREE.Group,
  mats: CampusMaterials,
  handles: InteriorHandles
) {
  const batch = new InteriorBatch();
  const w = 34;
  const d = 9;
  const fh = 3.1;

  // --- ชั้น 1 (f = 0, floorY = 0.74): 5 Administrative Rooms Left -> Right ---
  const y1 = 0.5 + 0.24;
  const bayW1 = w / 5; // 6.8m per bay
  for (let i = 1; i < 5; i++) {
    addPartition(batch, mats, -w / 2 + i * bayW1, y1, d, fh - 0.3);
  }

  // Room 1 (ซ้ายสุด): ห้องผู้อำนวยการโรงเรียน + ผู้อำนวยการนั่งทำงาน
  const r1x = -w / 2 + bayW1 * 0.5;
  batch.addBox('woodDesk', mats.wallWoodDark, r1x, y1 + 0.72, -0.2, 2.2, 0.1, 0.95);
  batch.addBox('woodDesk', mats.wallWoodDark, r1x - 0.85, y1 + 0.36, -0.2, 0.5, 0.7, 0.9);
  batch.addBox('woodDesk', mats.wallWoodDark, r1x + 0.85, y1 + 0.36, -0.2, 0.5, 0.7, 0.9);
  batch.addBox('pcMonitor', mats.pcMonitorMat, r1x + 0.4, y1 + 1.0, -0.3, 0.52, 0.34, 0.08);
  // Red/gold Thai flag & portrait behind Director desk
  batch.addBox('goldTrim', mats.goldTrim, r1x - 1.5, y1 + 1.15, -3.5, 0.12, 2.1, 0.12);
  batch.addBox('bezelBlack', mats.wallMatteBlack, r1x, y1 + 1.85, -d / 2 + 0.32, 2.2, 1.0, 0.1);
  // Animated Director seated working
  const director = createAnimatedPerson(mats, { shirtHex: 0xfef3c7, pantsHex: 0x1e293b, seated: true, scale: 1.05 });
  director.group.position.set(r1x, y1, -0.95);
  buildingGroup.add(director.group);
  handles.indoorActors.push({ torso: director.torso, armL: director.armL, armR: director.armR, phase: 0.2, mode: 'work' });

  // Room 2: ห้องบริหารทั่วไป (โต๊ะ 5 ตัว + คนทำงาน)
  const r2x = -w / 2 + bayW1 * 1.5;
  const r2Coords: [number, number][] = [
    [-1.7, -1.6], [0, -1.6], [1.7, -1.6],
    [-1.0, 1.1], [1.0, 1.1],
  ];
  r2Coords.forEach(([ox, oz], idx) => {
    addOfficeDesk(batch, mats, r2x + ox, y1, oz, 0, true);
    if (idx < 3) {
      const staff = createAnimatedPerson(mats, { shirtHex: idx % 2 === 0 ? 0xe0f2fe : 0xfdf2f8, seated: true });
      staff.group.position.set(r2x + ox, y1, oz - 0.52);
      buildingGroup.add(staff.group);
      handles.indoorActors.push({ torso: staff.torso, armL: staff.armL, armR: staff.armR, phase: idx * 0.9, mode: 'work' });
    }
  });

  // Room 3: ห้องบริหารงบประมาณ (โต๊ะทำงาน 8 ตัว + คนทำงานแผนกการเงิน)
  const r3x = -w / 2 + bayW1 * 2.5;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const ox = -2.1 + col * 1.4;
      const oz = -1.6 + row * 2.5;
      addOfficeDesk(batch, mats, r3x + ox, y1, oz, 0, true, mats.steelBlue);
      if ((row + col) % 2 === 0) {
        const fin = createAnimatedPerson(mats, { shirtHex: 0xfef08a, seated: true });
        fin.group.position.set(r3x + ox, y1, oz - 0.52);
        buildingGroup.add(fin.group);
        handles.indoorActors.push({ torso: fin.torso, armL: fin.armL, armR: fin.armR, phase: row + col * 0.7, mode: 'type' });
      }
    }
  }

  // Room 4: ห้องบริหารงานบุคคล (โต๊ะทำงาน 5 ตัว)
  const r4x = -w / 2 + bayW1 * 3.5;
  const r4Coords: [number, number][] = [
    [-1.7, -1.5], [0, -1.5], [1.7, -1.5],
    [-1.0, 1.1], [1.0, 1.1],
  ];
  r4Coords.forEach(([ox, oz], idx) => {
    addOfficeDesk(batch, mats, r4x + ox, y1, oz, 0, true);
    if (idx < 2) {
      const hr = createAnimatedPerson(mats, { shirtHex: 0xd1fae5, seated: true });
      hr.group.position.set(r4x + ox, y1, oz - 0.52);
      buildingGroup.add(hr.group);
      handles.indoorActors.push({ torso: hr.torso, armL: hr.armL, armR: hr.armR, phase: idx * 1.3, mode: 'work' });
    }
  });

  // Room 5 (ขวาสุด): ห้องบริหารวิชาการ (โต๊ะทำงาน 8 ตัว)
  const r5x = -w / 2 + bayW1 * 4.5;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 4; col++) {
      const ox = -2.1 + col * 1.4;
      const oz = -1.6 + row * 2.5;
      addOfficeDesk(batch, mats, r5x + ox, y1, oz, 0, true);
      if ((row === 0 && col % 2 === 1) || (row === 1 && col === 1)) {
        const acad = createAnimatedPerson(mats, { shirtHex: 0xddd6fe, seated: true });
        acad.group.position.set(r5x + ox, y1, oz - 0.52);
        buildingGroup.add(acad.group);
        handles.indoorActors.push({ torso: acad.torso, armL: acad.armL, armR: acad.armR, phase: col + 1.5, mode: 'work' });
      }
    }
  }

  // --- ชั้น 2 (f = 1): ตรงกลางเป็นห้องหมวดภาษาไทย (โต๊ะครู 10 ตัว + ครูนั่งทำงาน), ซ้าย-ขวาเป็นห้องเรียนภาษาไทย (โต๊ะเรียน+ทีวี+ครูสอน) ---
  const y2 = 0.5 + fh + 0.24;
  // Layout: 5 bays (Left 2 Thai classrooms, Center Thai Dept 10 desks, Right 2 Thai classrooms)
  const bayW2 = w / 5; // 6.8m
  for (let i = 1; i < 5; i++) {
    addPartition(batch, mats, -w / 2 + i * bayW2, y2, d, fh - 0.3);
  }
  for (const bayIdx of [0, 1, 3, 4]) {
    const cx = -w / 2 + (bayIdx + 0.5) * bayW2;
    buildStandardClassroom(batch, mats, cx, y2, bayW2 - 0.4, d, { withStudents: true, cols: 3, rows: 2 });
    const teacher = createAnimatedPerson(mats, { shirtHex: 0xfef3c7, seated: false });
    teacher.group.position.set(cx + 0.25, y2, -d / 2 + 1.6);
    buildingGroup.add(teacher.group);
    handles.indoorActors.push({ torso: teacher.torso, armL: teacher.armL, armR: teacher.armR, phase: bayIdx * 0.8, mode: 'teach' });
  }
  // Center bay (bayIdx = 2): ห้องหมวดภาษาไทย (โต๊ะครู 10 ตัว + ครูนั่งทำงาน)
  const thaiDeptX = 0;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 5; col++) {
      const ox = -2.4 + col * 1.2;
      const oz = -1.7 + row * 2.6;
      addOfficeDesk(batch, mats, thaiDeptX + ox, y2, oz, 0, true, mats.wallPeachBrick);
      if ((row + col) % 2 === 0) {
        const t = createAnimatedPerson(mats, { shirtHex: 0xfef08a, seated: true });
        t.group.position.set(thaiDeptX + ox, y2, oz - 0.52);
        buildingGroup.add(t.group);
        handles.indoorActors.push({ torso: t.torso, armL: t.armL, armR: t.armR, phase: row * 1.5 + col, mode: 'work' });
      }
    }
  }

  // --- ชั้น 3 (f = 2): ห้องเรียนภาษาไทย 5 ห้อง (มีโต๊ะเรียน + ทีวีทุกห้อง) ---
  const y3 = 0.5 + fh * 2 + 0.24;
  for (let i = 1; i < 5; i++) {
    addPartition(batch, mats, -w / 2 + i * bayW2, y3, d, fh - 0.3);
  }
  for (let bayIdx = 0; bayIdx < 5; bayIdx++) {
    const cx = -w / 2 + (bayIdx + 0.5) * bayW2;
    buildStandardClassroom(batch, mats, cx, y3, bayW2 - 0.4, d, { withStudents: true, cols: 3, rows: 2 });
  }

  batch.flushInto(buildingGroup);
}

// =========================================================================
// 2. อาคารเรียน 2 (ไม้ 2 ชั้น + ห้องนาฏศิลป์ + ห้องศิลปะใต้ห้องนาฏศิลป์ + ห้องดนตรีไทย 1)
// =========================================================================
export function buildBuilding2Interior(
  buildingGroup: THREE.Group,
  mats: CampusMaterials,
  handles: InteriorHandles
) {
  const batch = new InteriorBatch();
  const w = 34;
  const d = 8.5;
  const fh = 3.2;

  // Left 4 bays (x = -17 .. +9.2, width = 26.2m -> 6.55m each)
  const leftW = 26.2;
  const bayW = leftW / 4; // 6.55m
  const y1 = 0.5 + 0.24;
  const y2 = 0.5 + fh + 0.24;

  for (let i = 1; i <= 4; i++) {
    addPartition(batch, mats, -w / 2 + i * bayW, y1, d, fh - 0.3);
    addPartition(batch, mats, -w / 2 + i * bayW, y2, d, fh - 0.3);
  }

  // Floor 1 & Floor 2: 4 classrooms per floor (table + TV + students)
  for (let bay = 0; bay < 4; bay++) {
    const cx = -w / 2 + (bay + 0.5) * bayW;
    buildStandardClassroom(batch, mats, cx, y1, bayW - 0.4, d, { withStudents: true, cols: 3, rows: 2 });
    buildStandardClassroom(batch, mats, cx, y2, bayW - 0.4, d, { withStudents: true, cols: 3, rows: 2 });
  }

  // --- Right-End Stack (x = +9.4 .. +16.8, cx = +13.1, width = 7.4m) ---
  const rx = 13.1;
  // Ground-level: ห้องศิลปะ (ใต้ห้องนาฏศิลป์!) y = 0.24 .. 2.30
  const artY = 0.24;
  batch.addBox('artFloor', mats.plazaTile, rx, artY - 0.06, 0, 7.2, 0.14, d - 0.3);
  batch.addBox('artGlassF', mats.clearGalleryGlass, rx, artY + 1.0, d / 2 - 0.12, 6.8, 1.9, 0.1);
  // Easels + colorful canvases + kids painting
  const canvasColors = [0xf43f5e, 0x3b82f6, 0xfacc15, 0x10b981];
  for (let k = 0; k < 3; k++) {
    const ex = rx - 2.1 + k * 2.1;
    // Wooden easel + canvas
    batch.addBox('woodDesk', mats.wallWoodDark, ex, artY + 0.72, -1.0, 0.65, 1.35, 0.18, 0, -0.18);
    batch.addBox('artCanvas_' + k, mats.getColorMat(canvasColors[k]), ex, artY + 0.98, -0.85, 0.56, 0.48, 0.06, 0, -0.18);
    const youngArtist = createAnimatedPerson(mats, {
      shirtHex: k % 2 === 0 ? 0xfbbf24 : 0x60a5fa,
      seated: false,
      scale: 0.85,
      propRight: 'brush',
    });
    youngArtist.group.position.set(ex, artY, -0.1);
    youngArtist.group.rotation.y = Math.PI;
    buildingGroup.add(youngArtist.group);
    handles.indoorActors.push({ torso: youngArtist.torso, armL: youngArtist.armL, armR: youngArtist.armR, phase: k * 1.1, mode: 'paint' });
  }
  // Art supply table
  batch.addBox('woodDesk', mats.wallWoodDark, rx, artY + 0.55, 2.0, 2.8, 0.08, 0.9);
  batch.addBox('paintJar', mats.heartRed, rx - 0.6, artY + 0.7, 2.0, 0.2, 0.22, 0.2);
  batch.addBox('paintJar2', mats.steelBlue, rx + 0.2, artY + 0.7, 2.0, 0.2, 0.22, 0.2);

  // Raised Floor 1 Deck (เหนือห้องศิลปะ): ห้องนาฏศิลป์ (y = 2.45 .. 4.65)
  const danceY = 2.45;
  batch.addBox('danceSlab', mats.wallWoodDark, rx, danceY - 0.1, 0, 7.5, 0.2, d - 0.2);
  batch.addBox('mirrorWall', mats.mirrorGlassMat, rx, danceY + 1.05, -d / 2 + 0.35, 6.6, 1.75, 0.12);
  batch.addBox('danceMat', mats.roofOrangeTile, rx, danceY + 0.03, 0.3, 6.4, 0.04, 4.6);

  // Dance teacher + 3 students rehearsing Thai classical dance
  const danceTeacher = createAnimatedPerson(mats, { shirtHex: 0xfde047, pantsHex: 0x7c2d12, seated: false, scale: 0.92, crownGold: true });
  danceTeacher.group.position.set(rx, danceY, -1.6);
  buildingGroup.add(danceTeacher.group);
  handles.indoorActors.push({ torso: danceTeacher.torso, armL: danceTeacher.armL, armR: danceTeacher.armR, phase: 0, mode: 'dance' });

  for (let dIdx = 0; dIdx < 3; dIdx++) {
    const dancer = createAnimatedPerson(mats, {
      shirtHex: dIdx % 2 === 0 ? 0xfda4af : 0x93c5fd,
      pantsHex: 0x881337,
      seated: false,
      scale: 0.86,
      crownGold: true,
    });
    dancer.group.position.set(rx - 1.9 + dIdx * 1.9, danceY, 0.8);
    dancer.group.rotation.y = Math.PI;
    buildingGroup.add(dancer.group);
    handles.indoorActors.push({ torso: dancer.torso, armL: dancer.armL, armR: dancer.armR, phase: dIdx * 0.7 + 0.4, mode: 'dance' });
  }

  // Floor 2 Right-End Deck (ชั้น 2 ขวาสุด): ห้องดนตรีไทย 1 (y = 4.8 .. 6.85)
  const musicY = 4.8;
  batch.addBox('musicSlab', mats.wallWoodDark, rx, musicY - 0.1, 0, 7.5, 0.2, d - 0.2);
  batch.addBox('musicMat', mats.roofRedSala, rx, musicY + 0.03, 0.2, 6.2, 0.04, 4.4);
  // Ranad Ek + Khong Wong + Drum + animated Thai musicians
  batch.addBox('woodDesk', mats.wallWoodDark, rx - 1.6, musicY + 0.3, 0.4, 1.5, 0.42, 0.52);
  batch.addBox('goldTrim', mats.goldTrim, rx + 0.5, musicY + 0.34, 0.4, 1.25, 0.45, 1.15);
  batch.addBox('drumRed', mats.wallDarkBrick, rx + 2.2, musicY + 0.45, 0.4, 0.6, 0.82, 0.6);

  const instList: ('ranad' | 'khong' | 'drum')[] = ['ranad', 'khong', 'drum'];
  const mxList = [rx - 1.6, rx + 0.5, rx + 2.2];
  instList.forEach((inst, idx) => {
    const p = createAnimatedPerson(mats, { shirtHex: 0xfef08a, pantsHex: 0x1e293b, seated: true, scale: 0.86 });
    p.group.position.set(mxList[idx], musicY, 1.15);
    p.group.rotation.y = Math.PI;
    buildingGroup.add(p.group);
    handles.thaiMusicians.push({ torso: p.torso, armL: p.armL, armR: p.armR, phase: idx * 0.9, instrument: inst });
  });

  batch.flushInto(buildingGroup);
}

// =========================================================================
// 3. อาคารเรียน 3 (3 ชั้น สังคมศึกษา)
// =========================================================================
export function buildBuilding3Interior(
  buildingGroup: THREE.Group,
  mats: CampusMaterials,
  handles: InteriorHandles
) {
  const batch = new InteriorBatch();
  const w = 32;
  const d = 8.5;
  const fh = 3.1;

  // --- ชั้น 1: ซ้ายสุด ห้องหมวดสังคมศึกษา -> ถัดมา ห้องธรรมะ -> ถัดมา ห้องโบราณสถาน ---
  const y1 = 0.5 + 0.24;
  // Divide into 4 crisp zones across 32m:
  // Bay 0 (x=-16..-6.5, cx=-11.25): ห้องหมวดสังคมศึกษา (Social Studies Dept)
  // Bay 1 (x=-6.5..+2.5, cx=-2.0): ห้องธรรมะ (Dharma Room)
  // Bay 2 (x=+2.5..+11.5, cx=+7.0): ห้องโบราณสถาน (Ancient Heritage Museum)
  // Bay 3 (x=+11.5..+16, cx=+13.75): Social Studies Activity/Display Lounge
  addPartition(batch, mats, -6.5, y1, d, fh - 0.3);
  addPartition(batch, mats, 2.5, y1, d, fh - 0.3);
  addPartition(batch, mats, 11.5, y1, d, fh - 0.3);

  // ห้องหมวดสังคมศึกษา
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const dx = -14.2 + col * 2.5;
      const dz = -1.5 + row * 2.4;
      addOfficeDesk(batch, mats, dx, y1, dz, 0, true);
      if ((row + col) % 2 === 0) {
        const t = createAnimatedPerson(mats, { shirtHex: 0xbfdbfe, seated: true });
        t.group.position.set(dx, y1, dz - 0.52);
        buildingGroup.add(t.group);
        handles.indoorActors.push({ torso: t.torso, armL: t.armL, armR: t.armR, phase: row + col, mode: 'work' });
      }
    }
  }

  // ห้องธรรมะ (Dharma Room: golden Buddha altar, red/cream mat, Dharma mural, meditation mats)
  batch.addBox('dharmaWall', mats.dharmaWallMat, -2.0, y1 + 1.5, -d / 2 + 0.35, 4.6, 2.1, 0.1);
  batch.addBox('altarGold', mats.goldTrim, -2.0, y1 + 0.55, -2.4, 2.4, 0.95, 1.1);
  batch.addSphere('buddhaGold', mats.goldTrim, -2.0, y1 + 1.45, -2.4, 0.48, 1.3);
  batch.addBox('dharmaCarpet', mats.roofRedSala, -2.0, y1 + 0.04, 0.7, 6.5, 0.06, 4.0);
  for (const mx of [-4.2, -2.0, 0.2]) {
    batch.addBox('cushionWhite', mats.wallWhite, mx, y1 + 0.12, 0.8, 1.1, 0.12, 0.9);
  }

  // ห้องโบราณสถาน (Ancient Site / Historical Artifacts Room: Khmer prasat miniature & artifact display cases)
  batch.addBox('ancientWall', mats.ancientSiteWallMat, 7.0, y1 + 1.5, -d / 2 + 0.35, 4.6, 2.1, 0.1);
  // Central Phanom Rung sandstone scale replica on museum plinth
  batch.addBox('museumPlinth', mats.wallWhite, 7.0, y1 + 0.45, 0.2, 2.6, 0.85, 2.0);
  batch.addBox('khmerBrick', mats.wallKhmerBrick, 7.0, y1 + 1.1, 0.2, 1.5, 0.55, 1.2);
  batch.addBox('khmerTower', mats.wallKhmerBrick, 7.0, y1 + 1.65, 0.2, 0.65, 0.75, 0.65);
  // Side artifact pedestals
  for (const ax of [4.2, 9.8]) {
    batch.addBox('museumPlinth', mats.wallWhite, ax, y1 + 0.55, 0.5, 1.1, 1.0, 1.1);
    batch.addBox('goldTrim', mats.goldTrim, ax, y1 + 1.25, 0.5, 0.42, 0.45, 0.42);
  }

  // Bay 3 right lounge
  addOfficeDesk(batch, mats, 13.75, y1, -0.4, 0, true);

  // --- ชั้น 2 & ชั้น 3: ห้องเรียน 5 ห้องต่อชั้น (มีโต๊ะเรียน + ทีวีทุกห้อง) ---
  const bayW = w / 5; // 6.4m
  for (const floorIdx of [1, 2]) {
    const fy = 0.5 + floorIdx * fh + 0.24;
    for (let i = 1; i < 5; i++) {
      addPartition(batch, mats, -w / 2 + i * bayW, fy, d, fh - 0.3);
    }
    for (let bay = 0; bay < 5; bay++) {
      const cx = -w / 2 + (bay + 0.5) * bayW;
      buildStandardClassroom(batch, mats, cx, fy, bayW - 0.4, d, { withStudents: true, cols: 3, rows: 2 });
    }
  }

  batch.flushInto(buildingGroup);
}

// =========================================================================
// 4. อาคารเรียน 4 (3 ชั้น คอมพิวเตอร์)
// =========================================================================
export function buildBuilding4Interior(
  buildingGroup: THREE.Group,
  mats: CampusMaterials,
  handles: InteriorHandles
) {
  const batch = new InteriorBatch();
  const w = 32;
  const d = 8.5;
  const fh = 3.1;

  // --- ชั้น 1: ห้องเรียน 5 ห้อง (โต๊ะเรียน+ทีวี) + ห้องขวาสุดเป็นห้องหมวดคณิตศาสตร์ (6 bays) ---
  const y1 = 0.5 + 0.24;
  const bayW1 = w / 6; // 5.33m
  for (let i = 1; i < 6; i++) {
    addPartition(batch, mats, -w / 2 + i * bayW1, y1, d, fh - 0.3);
  }
  for (let bay = 0; bay < 5; bay++) {
    const cx = -w / 2 + (bay + 0.5) * bayW1;
    buildStandardClassroom(batch, mats, cx, y1, bayW1 - 0.35, d, { withStudents: true, cols: 2, rows: 2 });
  }
  // Bay 5 (ขวาสุด): ห้องหมวดคณิตศาสตร์
  const mathX = -w / 2 + 5.5 * bayW1;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      addOfficeDesk(batch, mats, mathX - 0.9 + col * 1.8, y1, -1.4 + row * 2.4, 0, true);
    }
  }
  batch.addBox('chalkboard', mats.chalkboardMat, mathX, y1 + 1.65, -d / 2 + 0.32, 3.0, 1.05, 0.08);

  // --- ชั้น 2: ห้องซ้ายสุดเป็นห้องหมวดคอมพิวเตอร์ + ห้องเรียนคอมพิวเตอร์ 7 ห้อง (มีนักเรียนเล่นคอมพิวเตอร์) (8 bays total) ---
  const y2 = 0.5 + fh + 0.24;
  const bayW2 = w / 8; // 4.0m
  for (let i = 1; i < 8; i++) {
    addPartition(batch, mats, -w / 2 + i * bayW2, y2, d, fh - 0.3);
  }
  // Bay 0 (ซ้ายสุด): ห้องหมวดคอมพิวเตอร์
  const compDeptX = -w / 2 + bayW2 * 0.5;
  addOfficeDesk(batch, mats, compDeptX - 0.7, y2, -1.2, 0, true, mats.steelBlue);
  addOfficeDesk(batch, mats, compDeptX + 0.7, y2, -1.2, 0, true, mats.steelBlue);
  addOfficeDesk(batch, mats, compDeptX, y2, 1.2, 0, true, mats.steelBlue);

  // Bays 1..7 (7 Computer Labs): glowing PC monitors + animated & seated students typing
  for (let bay = 1; bay <= 7; bay++) {
    const cx = -w / 2 + (bay + 0.5) * bayW2;
    buildStandardClassroom(batch, mats, cx, y2, bayW2 - 0.3, d, {
      withPc: true,
      withStudents: true,
      cols: 2,
      rows: 2,
    });
    // Add 1 foreground animated student actively playing/coding on PC per lab
    const coder = createAnimatedPerson(mats, { shirtHex: bay % 2 === 0 ? 0xffffff : 0x38bdf8, seated: true, scale: 0.9 });
    coder.group.position.set(cx - 0.85, y2, 1.55);
    coder.group.rotation.y = Math.PI;
    buildingGroup.add(coder.group);
    handles.indoorActors.push({ torso: coder.torso, armL: coder.armL, armR: coder.armR, phase: bay * 0.65, mode: 'type' });
  }

  // --- ชั้น 3: ห้องเรียน 5 ห้อง (มีโต๊ะเรียน + ทีวีทุกห้อง) ---
  const y3 = 0.5 + fh * 2 + 0.24;
  const bayW3 = w / 5; // 6.4m
  for (let i = 1; i < 5; i++) {
    addPartition(batch, mats, -w / 2 + i * bayW3, y3, d, fh - 0.3);
  }
  for (let bay = 0; bay < 5; bay++) {
    const cx = -w / 2 + (bay + 0.5) * bayW3;
    buildStandardClassroom(batch, mats, cx, y3, bayW3 - 0.4, d, { withStudents: true, cols: 3, rows: 2 });
  }

  batch.flushInto(buildingGroup);
}

// =========================================================================
// 5. อาคารเรียน 5 (7 ชั้น — ห้องอยู่ฝั่ง -11.4 .. +5.6 เพื่อให้เห็นชัดไม่ชนปล่องลิฟต์ด้านขวา)
// =========================================================================
export function buildBuilding5Interior(
  buildingGroup: THREE.Group,
  mats: CampusMaterials,
  handles: InteriorHandles
) {
  const batch = new InteriorBatch();
  const minX = -11.4;
  const maxX = 5.6;
  const spanW = maxX - minX; // 17.0m
  const d = 10.5;
  const fh = 3.1;

  // --- ชั้น 1 (f = 0): ห้องประชุมใหญ่เต็มชั้น ---
  const y1 = 0.5 + 0.24;
  const confCx = (minX + maxX) / 2; // -2.9
  // Stage & large conference projection screen on back wall
  batch.addBox('stageWood', mats.wallWoodDark, confCx, y1 + 0.22, -d / 2 + 1.3, 12.0, 0.42, 2.2);
  batch.addBox('bezelBlack', mats.wallMatteBlack, confCx, y1 + 1.75, -d / 2 + 0.35, 5.4, 1.85, 0.12);
  batch.addBox('tvScreen', mats.tvScreenMat, confCx, y1 + 1.75, -d / 2 + 0.43, 5.0, 1.55, 0.05);
  // Rows of auditorium chairs
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 10; col++) {
      const cx = minX + 1.6 + col * 1.5;
      const cz = -0.8 + row * 1.65;
      batch.addBox('audSeat', mats.roofMaroon, cx, y1 + 0.35, cz, 0.58, 0.65, 0.54);
    }
  }

  // --- ชั้น 2 (f = 1): ห้องแลปวิทยาศาสตร์ (ซ้าย) + ห้องดาราศาสตร์ (ขวา) ตกแต่งสวยงามทั้งชั้น ---
  const y2 = 0.5 + fh + 0.24;
  addPartition(batch, mats, confCx, y2, d, fh - 0.3);

  // Left half (x = -11.4 .. -2.9, cx = -7.15): ห้องแลปวิทยาศาสตร์
  const labCx = -7.15;
  batch.addBox('chalkboard', mats.chalkboardMat, labCx, y2 + 1.65, -d / 2 + 0.32, 3.8, 1.1, 0.08);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const bx = labCx - 2.0 + col * 4.0;
      const bz = -1.2 + row * 2.8;
      // Dark chemical lab island table
      batch.addBox('labTableBlack', mats.wallMatteBlack, bx, y2 + 0.72, bz, 2.8, 0.1, 1.15);
      batch.addBox('wallCream', mats.wallCream, bx, y2 + 0.34, bz, 2.5, 0.68, 0.92);
      // Glowing colorful chemical flasks & microscopes
      batch.addBox('flaskCyan', mats.waterfallStream, bx - 0.75, y2 + 0.94, bz, 0.16, 0.34, 0.16);
      batch.addBox('flaskAmber', mats.goldTrim, bx - 0.35, y2 + 0.92, bz, 0.16, 0.3, 0.16);
      batch.addBox('flaskPink', mats.flowerRed, bx + 0.05, y2 + 0.96, bz, 0.16, 0.38, 0.16);
      batch.addBox('steelSilver', mats.steelSilver, bx + 0.75, y2 + 0.98, bz, 0.22, 0.4, 0.24);
    }
  }

  // Right half (x = -2.9 .. +5.6, cx = +1.35): ห้องดาราศาสตร์ (Starry wall + glowing Solar System + telescope!)
  const astroCx = 1.35;
  batch.addBox('astroWall', mats.astronomyWallMat, astroCx, y2 + 1.5, -d / 2 + 0.34, 7.6, 2.4, 0.12);
  // Central glowing Sun + orbiting planets suspended above astronomy table
  batch.addBox('astroBase', mats.wallMatteBlack, astroCx, y2 + 0.45, 0.2, 2.2, 0.85, 2.2);
  batch.addSphere('sunGlow', mats.cafeGlowMat, astroCx, y2 + 1.85, 0.2, 0.45);
  batch.addSphere('earthBlue', mats.steelBlue, astroCx - 1.35, y2 + 1.78, 0.55, 0.22);
  batch.addSphere('marsRed', mats.heartRed, astroCx + 1.1, y2 + 1.92, -0.45, 0.18);
  batch.addSphere('saturnGold', mats.goldTrim, astroCx + 1.85, y2 + 1.7, 0.85, 0.26);
  // White astronomical telescope aiming out the window
  batch.addBox('steelSilver', mats.steelSilver, astroCx - 2.3, y2 + 0.7, 2.2, 0.14, 1.3, 0.14);
  batch.addBox('wallWhite', mats.wallWhite, astroCx - 2.3, y2 + 1.45, 2.2, 0.2, 0.2, 1.35, 0, -0.35);

  // --- ชั้น 3 (f = 2): ห้องเรียน 4 ห้อง (โต๊ะเรียน+ทีวี) + ห้องตรงกลางเป็นห้องหมวดวิทยาศาสตร์ ---
  const y3 = 0.5 + fh * 2 + 0.24;
  const bayW5 = spanW / 5; // 3.4m
  for (let i = 1; i < 5; i++) {
    addPartition(batch, mats, minX + i * bayW5, y3, d, fh - 0.3);
  }
  for (let bay = 0; bay < 5; bay++) {
    const cx = minX + (bay + 0.5) * bayW5;
    if (bay === 2) {
      // ตรงกลาง: ห้องหมวดวิทยาศาสตร์
      addOfficeDesk(batch, mats, cx - 0.65, y3, -1.5, 0, true);
      addOfficeDesk(batch, mats, cx + 0.65, y3, -1.5, 0, true);
      addOfficeDesk(batch, mats, cx, y3, 1.4, 0, true);
      const sciTeacher = createAnimatedPerson(mats, { shirtHex: 0xffffff, seated: true, scale: 0.9 });
      sciTeacher.group.position.set(cx, y3, 0.88);
      buildingGroup.add(sciTeacher.group);
      handles.indoorActors.push({ torso: sciTeacher.torso, armL: sciTeacher.armL, armR: sciTeacher.armR, phase: 2.1, mode: 'work' });
    } else {
      buildStandardClassroom(batch, mats, cx, y3, bayW5 - 0.25, d, { withStudents: true, cols: 2, rows: 2 });
    }
  }

  // --- ชั้น 4, 5, 6, 7 (f = 3..6): ห้องเรียน 5 ห้องทุกชั้น มีโต๊ะเรียน มีทีวีทุกห้อง ---
  for (const floorIdx of [3, 4, 5, 6]) {
    const fy = 0.5 + floorIdx * fh + 0.24;
    for (let i = 1; i < 5; i++) {
      addPartition(batch, mats, minX + i * bayW5, fy, d, fh - 0.3);
    }
    for (let bay = 0; bay < 5; bay++) {
      const cx = minX + (bay + 0.5) * bayW5;
      buildStandardClassroom(batch, mats, cx, fy, bayW5 - 0.25, d, { withStudents: true, cols: 2, rows: 2 });
    }
  }

  batch.flushInto(buildingGroup);
}

// =========================================================================
// 6. อาคารเรียน 6 (4 ชั้น)
// =========================================================================
export function buildBuilding6Interior(
  buildingGroup: THREE.Group,
  mats: CampusMaterials,
  handles: InteriorHandles
) {
  const batch = new InteriorBatch();
  const w = 28;
  const d = 9.2;
  const fh = 3.1;

  // --- ชั้น 1 (ซ้าย -> ขวา):
  // 0: ห้องหมวดภาษาต่างประเทศ (-14 .. -10.2, w=3.8)
  // 1: ทางขึ้นไปชั้น 2,3,4 (-10.2 .. -7.6, w=2.6)
  // 2: ห้องประชุมประกันคุณภาพภายใน (-7.6 .. -3.4, w=4.2)
  // 3,4,5: ห้องเรียนพิเศษ 3 ห้อง (-3.4 .. +7.4, 3.6m each) -> โต๊ะเรียน + ทีวีหน้าห้อง + แอร์ห้องละ 2 ตัว!
  // 6: ทางขึ้นอาคารไปชั้น 2,3,4 (+7.4 .. +10.0, w=2.6)
  // 7: ห้องดุริยางคศิลป์ (+10.0 .. +14.0, w=4.0)
  const y1 = 0.5 + 0.24;
  const splits = [-10.2, -7.6, -3.4, 0.2, 3.8, 7.4, 10.0];
  for (const sx of splits) {
    addPartition(batch, mats, sx, y1, d, fh - 0.3);
  }

  // 0) ห้องหมวดภาษาต่างประเทศ
  addOfficeDesk(batch, mats, -12.8, y1, -1.5, 0, true);
  addOfficeDesk(batch, mats, -11.4, y1, -1.5, 0, true);
  addOfficeDesk(batch, mats, -12.1, y1, 1.3, 0, true);
  const langT = createAnimatedPerson(mats, { shirtHex: 0xfbcfe8, seated: true, scale: 0.9 });
  langT.group.position.set(-12.1, y1, 0.78);
  buildingGroup.add(langT.group);
  handles.indoorActors.push({ torso: langT.torso, armL: langT.armL, armR: langT.armR, phase: 0.5, mode: 'work' });

  // 1) & 6) Two Internal Stairwells rising cleanly from Floor 1 -> Floor 4
  addInternalStairwell(batch, mats, -8.9, 4, fh, d);
  addInternalStairwell(batch, mats, 8.7, 4, fh, d);

  // 2) ห้องประชุมประกันคุณภาพภายใน (QA Conference Room)
  batch.addBox('woodDesk', mats.wallWoodDark, -5.5, y1 + 0.68, 0.2, 2.2, 0.1, 4.4);
  for (const qz of [-1.2, 0.2, 1.6]) {
    batch.addBox('officeChair', mats.roofMaroon, -6.9, y1 + 0.42, qz, 0.42, 0.5, 0.42);
    batch.addBox('officeChair', mats.roofMaroon, -4.1, y1 + 0.42, qz, 0.42, 0.5, 0.42);
  }
  batch.addBox('bezelBlack', mats.wallMatteBlack, -5.5, y1 + 1.75, -d / 2 + 0.32, 1.8, 1.0, 0.1);
  batch.addBox('tvScreen', mats.tvScreenMat, -5.5, y1 + 1.75, -d / 2 + 0.38, 1.6, 0.84, 0.04);

  // 3,4,5) ห้องเรียนพิเศษ 3 ห้อง (โต๊ะเรียน + ทีวีด้านหน้า + แอร์ห้องละ 2 ตัว)
  for (const spX of [-1.6, 2.0, 5.6]) {
    buildStandardClassroom(batch, mats, spX, y1, 3.4, d, {
      withStudents: true,
      acCount: 2,
      cols: 2,
      rows: 2,
    });
  }

  // 7) ห้องดุริยางคศิลป์ (Marching/Concert Band Room: drums, brass horns, music stands)
  const bandX = 12.0;
  batch.addBox('bandCarpet', mats.steelBlue, bandX, y1 + 0.04, 0.2, 3.4, 0.05, 6.2);
  // Bass drum & snare drums
  batch.addBox('drumRed', mats.heartRed, bandX - 0.8, y1 + 0.58, -1.4, 0.72, 0.8, 0.52);
  batch.addBox('wallWhite', mats.wallWhite, bandX + 0.7, y1 + 0.52, -1.4, 0.5, 0.58, 0.5);
  batch.addBox('goldTrim', mats.goldTrim, bandX, y1 + 0.75, 0.6, 0.65, 0.65, 0.45);
  for (const mx of [bandX - 0.85, bandX + 0.85]) {
    batch.addBox('bezelBlack', mats.wallMatteBlack, mx, y1 + 0.8, 1.8, 0.48, 0.08, 0.36, 0, -0.35);
    batch.addBox('steelSilver', mats.steelSilver, mx, y1 + 0.4, 1.8, 0.06, 0.8, 0.06);
  }

  // --- ชั้น 2, 3, 4: ห้องเรียนมาตรฐานพร้อมช่องบันไดเชื่อมต่อ ---
  for (const floorIdx of [1, 2, 3]) {
    const fy = 0.5 + floorIdx * fh + 0.24;
    for (const sx of [-10.2, -7.6, -2.5, 2.5, 7.4, 10.0]) {
      addPartition(batch, mats, sx, fy, d, fh - 0.3);
    }
    for (const cx of [-12.1, -5.05, 0, 4.95, 12.0]) {
      buildStandardClassroom(batch, mats, cx, fy, 3.5, d, { withStudents: true, cols: 2, rows: 2 });
    }
  }

  batch.flushInto(buildingGroup);
}

// =========================================================================
// 7. ศูนย์บริสโตน: อุปกรณ์วิทยาศาสตร์ การทดลอง และอนาโตมี่ร่างกาย
// =========================================================================
export function buildBridgestoneInterior(
  group: THREE.Group,
  mats: CampusMaterials
) {
  const batch = new InteriorBatch();
  const y = 0.2;

  // Science Experiment Table (Left-Center)
  batch.addBox('labTableBlack', mats.wallMatteBlack, -1.3, y + 0.78, -0.2, 2.6, 0.1, 1.3);
  batch.addBox('steelSilver', mats.steelSilver, -1.3, y + 0.39, -0.2, 2.3, 0.74, 1.0);
  // Colorful glowing beakers, flasks & microscope
  batch.addBox('flaskCyan', mats.waterfallStream, -2.1, y + 1.02, -0.2, 0.2, 0.38, 0.2);
  batch.addBox('flaskAmber', mats.goldTrim, -1.6, y + 1.0, -0.1, 0.2, 0.34, 0.2);
  batch.addBox('flaskPink', mats.flowerRed, -1.1, y + 1.05, -0.25, 0.22, 0.42, 0.22);
  batch.addBox('steelSilver', mats.steelSilver, -0.45, y + 1.06, -0.2, 0.28, 0.46, 0.28);

  // Human Body Anatomy Model & Skeleton Stand (Right side)
  const ax = 1.85;
  batch.addBox('museumPlinth', mats.wallWhite, ax, y + 0.2, -0.1, 1.15, 0.38, 1.15);
  batch.addBox('steelSilver', mats.steelSilver, ax, y + 0.9, -0.25, 0.08, 1.4, 0.08);
  // Anatomy legs, pelvis, torso with rib/organ highlights, arms, skull
  batch.addBox('boneWhite', mats.wallCream, ax - 0.14, y + 0.7, -0.1, 0.14, 0.65, 0.14);
  batch.addBox('boneWhite', mats.wallCream, ax + 0.14, y + 0.7, -0.1, 0.14, 0.65, 0.14);
  batch.addBox('anatomyTorso', mats.wallPeachBrick, ax, y + 1.3, -0.1, 0.52, 0.64, 0.28);
  // Heart & lungs organ accents on anatomical model
  batch.addBox('heartRed', mats.heartRed, ax + 0.08, y + 1.38, 0.05, 0.16, 0.18, 0.08);
  batch.addBox('lungBlue', mats.roofLightBlueAwning, ax - 0.11, y + 1.36, 0.05, 0.16, 0.24, 0.08);
  batch.addSphere('boneHead', mats.wallCream, ax, y + 1.8, -0.1, 0.2);

  // Back wall anatomy & experiment display board
  batch.addBox('bezelBlack', mats.wallMatteBlack, 0, y + 1.7, -2.2, 3.6, 1.3, 0.12);
  batch.addBox('tvScreen', mats.tvScreenMat, 0, y + 1.7, -2.13, 3.3, 1.08, 0.05);

  batch.flushInto(group);
}

// =========================================================================
// 8. ธนาคารโรงเรียนนางรอง (ป้ายชมพู + เคาน์เตอร์ฝาก-ถอน + พนักงานและนักเรียน)
// =========================================================================
export function buildSchoolBankInterior(
  group: THREE.Group,
  mats: CampusMaterials,
  handles: InteriorHandles
) {
  const batch = new InteriorBatch();
  const y = 0.2;

  // Pink & white teller counter across center
  batch.addBox('bankCounterPink', mats.pinkBankMat, 0, y + 0.55, -0.35, 5.2, 1.08, 0.75);
  batch.addBox('bankCounterTop', mats.wallWhite, 0, y + 1.12, -0.35, 5.4, 0.1, 0.85);
  // Glass teller divider with 2 service windows
  batch.addBox('clearGlass', mats.clearGalleryGlass, 0, y + 1.55, -0.35, 4.8, 0.75, 0.08);
  batch.addBox('goldTrim', mats.goldTrim, -1.2, y + 1.18, -0.35, 0.85, 0.08, 0.35);
  batch.addBox('goldTrim', mats.goldTrim, 1.2, y + 1.18, -0.35, 0.85, 0.08, 0.35);

  // Passbook / ATM kiosk on left side
  batch.addBox('bankCounterPink', mats.pinkBankMat, -2.7, y + 0.9, 1.35, 0.75, 1.75, 0.65);
  batch.addBox('pcMonitor', mats.pcMonitorMat, -2.7, y + 1.25, 1.68, 0.45, 0.35, 0.06);

  // 2 Bank tellers behind counter
  for (const tx of [-1.2, 1.2]) {
    const teller = createAnimatedPerson(mats, { shirtHex: 0xf472b6, seated: true, scale: 0.92 });
    teller.group.position.set(tx, y, -1.25);
    group.add(teller.group);
    handles.indoorActors.push({ torso: teller.torso, armL: teller.armL, armR: teller.armR, phase: tx, mode: 'work' });
  }

  // 2 Student customers queuing at deposit/withdrawal counter
  for (const sx of [-1.2, 1.2]) {
    const cust = createAnimatedPerson(mats, { shirtHex: 0xffffff, seated: false, scale: 0.9 });
    cust.group.position.set(sx, y, 0.85);
    cust.group.rotation.y = Math.PI;
    group.add(cust.group);
    handles.indoorActors.push({ torso: cust.torso, armL: cust.armL, armR: cust.armR, phase: sx + 1.4, mode: 'work' });
  }

  batch.flushInto(group);
}

// =========================================================================
// 9. คาเฟ่กั๋นเอ๋ง (โต๊ะนั่ง + เคาน์เตอร์กาแฟ + แอร์ + ทีวี)
// =========================================================================
export function buildCafeGunEngInterior(
  group: THREE.Group,
  mats: CampusMaterials,
  handles: InteriorHandles
) {
  const batch = new InteriorBatch();
  const floorY = 0.38;

  // Interior warm wood plank floor inside both Cafe wings
  batch.addBox('cafeFloor', mats.wallWoodDark, -1.0, floorY, -1.6, 9.2, 0.08, 4.8);
  batch.addBox('cafeFloor', mats.wallWoodDark, 1.4, floorY, 2.8, 4.4, 0.08, 5.4);

  // เคาน์เตอร์กาแฟ (Coffee Bar Counter + Espresso Machine + Pastry Display Case)
  batch.addBox('woodDesk', mats.wallWoodDark, -2.4, floorY + 0.52, -2.6, 4.2, 1.0, 0.95);
  batch.addBox('counterTop', mats.wallCream, -2.4, floorY + 1.05, -2.6, 4.35, 0.1, 1.05);
  // Stainless Espresso Machine & glowing pastry display
  batch.addBox('steelSilver', mats.steelSilver, -3.3, floorY + 1.38, -2.6, 0.95, 0.56, 0.55);
  batch.addBox('clearGlass', mats.clearGalleryGlass, -1.3, floorY + 1.36, -2.55, 1.15, 0.52, 0.62);
  // Barista behind coffee counter
  const barista = createAnimatedPerson(mats, { shirtHex: 0x18181b, seated: false, scale: 0.92 });
  barista.group.position.set(-2.6, floorY, -3.45);
  group.add(barista.group);
  handles.indoorActors.push({ torso: barista.torso, armL: barista.armL, armR: barista.armR, phase: 0.3, mode: 'work' });

  // ทีวีเมนู & ทีวีบันเทิงภายในคาเฟ่ (TV screens)
  batch.addBox('bezelBlack', mats.wallMatteBlack, -2.4, floorY + 2.35, -3.95, 1.9, 1.1, 0.12);
  batch.addBox('cafeTv', mats.cafeMenuTvMat, -2.4, floorY + 2.35, -3.88, 1.72, 0.94, 0.05);
  batch.addBox('bezelBlack', mats.wallMatteBlack, 1.4, floorY + 2.2, -3.95, 1.65, 0.98, 0.12);
  batch.addBox('tvScreen', mats.tvScreenMat, 1.4, floorY + 2.2, -3.88, 1.48, 0.82, 0.05);

  // แอร์ติดผนังสีขาว (Air Conditioners inside Cafe)
  addWallAc(batch, mats, -4.4, floorY + 2.7, -3.95);
  addWallAc(batch, mats, 3.2, floorY + 2.6, 0.5, -Math.PI / 2);

  // โต๊ะนั่งและเก้าอี้ภายในคาเฟ่ (Main wing & L-wing seating)
  const seatTables: [number, number][] = [
    [0.8, -1.6],
    [2.6, -1.6],
    [1.4, 1.6],
    [1.4, 3.8],
  ];
  for (const [tx, tz] of seatTables) {
    batch.addBox('woodDesk', mats.wallWoodDark, tx, floorY + 0.68, tz, 1.1, 0.08, 0.85);
    batch.addBox('steelBlack', mats.wallMatteBlack, tx, floorY + 0.34, tz, 0.14, 0.68, 0.14);
    batch.addBox('chairCream', mats.wallCream, tx - 0.72, floorY + 0.36, tz, 0.38, 0.42, 0.38);
    batch.addBox('chairCream', mats.wallCream, tx + 0.72, floorY + 0.36, tz, 0.38, 0.42, 0.38);
  }

  batch.flushInto(group);
}
