import * as THREE from 'three';

export interface BoxColliderXZ {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  maxY: number;
}

export interface CampusCollisionWorld {
  boxes: BoxColliderXZ[];
  /** Nong Ta Mu lake inner water polygon (world XZ) */
  lakeWaterPoly: [number, number][];
}

// Solid closed-wall buildings extracted from clickable groups (excluding open-air domes, fields, tracks, garages)
const SOLID_BUILDING_IDS = new Set<string>([
  'building-1',
  'building-2',
  'building-3',
  'building-4',
  'building-5',
  'building-6',
  'building-7',
  'temp-building',
  'parent-assoc-hall',
  'pr-building',
  'council-room',
  'school-bank',
  'bridgestone',
  'infirmary',
  'guidance',
  'school-shops',
  'chinese-teacher-house',
  'teacher-housing',
  'teacher-housing-garage',
  'auditorium',
  'table-tennis-hall',
  'library',
  'canteen',
  'industrial-building',
  'home-econ',
  'restrooms',
  'restrooms-lgbt',
  'pe-building',
  'construction-5f',
  'sundew-cafe',
]);

// Base shoreline polygon matching builders.ts Nong Ta Mu Lake (center: 150, -12, water scale 0.86)
const NONG_TA_MU_WATER_BASE: [number, number][] = [
  [-24, -46],
  [-30, -26],
  [-31, -4],
  [-29, 20],
  [-23, 44],
  [-8, 56],
  [12, 57],
  [27, 45],
  [35, 22],
  [37, -4],
  [34, -30],
  [23, -50],
  [6, -58],
  [-12, -55],
];

const _tmpBox = new THREE.Box3();

export function buildCampusCollisionWorld(clickableGroups: THREE.Group[]): CampusCollisionWorld {
  const boxes: BoxColliderXZ[] = [];

  for (const grp of clickableGroups) {
    const id = grp.userData.locationId as string | undefined;
    if (!id || !SOLID_BUILDING_IDS.has(id)) continue;

    grp.updateWorldMatrix(true, true);
    _tmpBox.setFromObject(grp);
    if (_tmpBox.isEmpty()) continue;

    // Slight inward margin so roof eaves (~0.5m) don't block walking next to walls
    const shrink = id.startsWith('building-') ? 0.55 : 0.35;
    const minX = _tmpBox.min.x + shrink;
    const maxX = _tmpBox.max.x - shrink;
    const minZ = _tmpBox.min.z + shrink;
    const maxZ = _tmpBox.max.z - shrink;
    if (maxX > minX && maxZ > minZ) {
      boxes.push({
        minX,
        maxX,
        minZ,
        maxZ,
        maxY: _tmpBox.max.y,
      });
    }
  }

  // Tight footprints for open courtyard landmarks so only the enclosed structure itself collides
  const addBox = (cx: number, cz: number, hw: number, hd: number, maxY: number) => {
    boxes.push({ minX: cx - hw, maxX: cx + hw, minZ: cz - hd, maxZ: cz + hd, maxY });
  };

  // Cafe Gun-Eng building + waterfall rockery (courtyard & 8 salas remain walkable)
  addBox(6.0, -32.0, 3.0, 2.5, 4.5);
  addBox(1.4, -31.0, 2.3, 2.0, 4.2);

  // Entrance & plaza landmarks
  addBox(-43.0, 72.0, 6.0, 1.3, 4.8); // School Sign
  addBox(-62.0, 71.0, 1.7, 1.5, 4.5); // Guardhouse (leaves Main Gate lane open)
  addBox(-55.0, 62.0, 1.8, 1.2, 3.5); // Scan point
  addBox(-54.0, 52.0, 2.2, 2.2, 5.5); // Buddha Sala
  addBox(-47.0, 26.0, 3.4, 1.1, 3.2); // Heart check-in sculpture
  addBox(-50.2, -9.6, 2.6, 1.4, 4.5); // Bldg 5 waterfall sign wall
  addBox(98.0, -8.0, 3.0, 8.2, 10.0); // Phanom Rung stage

  // Light-brick school perimeter walls (gates remain open: Main Gate -66.5..-53.5, Sign -52..-35, Gate 2 53.8..80.2)
  addBox(-68.75, 75.5, 2.25, 0.45, 2.2);
  addBox(9.4, 75.5, 44.4, 0.45, 2.2);
  addBox(92.1, 75.5, 11.9, 0.45, 2.2);
  addBox(-71.0, -13.5, 0.45, 89.0, 2.2);
  addBox(104.0, -13.5, 0.45, 89.0, 2.2);
  addBox(16.5, -102.5, 87.5, 0.45, 2.2);

  // Rear scenic pond behind rear perimeter road (x: -63..107, z: -155..-115)
  addBox(22.0, -135.0, 85.0, 20.0, 0.35);

  const lakeWaterPoly: [number, number][] = NONG_TA_MU_WATER_BASE.map(([px, pz]) => [
    150 + px * 0.85,
    -12 + pz * 0.85,
  ]);

  return { boxes, lakeWaterPoly };
}

function isOnNongTaMuPier(x: number, z: number): boolean {
  return x >= 119.0 && x <= 129.0 && z >= -12.4 && z <= -7.6;
}

export function getGroundHeightAt(x: number, z: number): number {
  if (isOnNongTaMuPier(x, z)) {
    return 0.68;
  }
  // Flagpole center monument pedestal
  if (Math.abs(x + 6) < 2.2 && Math.abs(z - 13) < 2.2) {
    return 0.55;
  }
  // Campus roads & central concrete plaza sit around y=0.16, grass at y=0.08, outer ground at y=0.0
  const inCentralPavement = x >= -64 && x <= 92 && z >= -98 && z <= 29;
  const onMainRoad = z >= 76.5 && z <= 87.5 && x >= -108 && x <= 125;
  const onWestRoad = x >= -83.5 && x <= -73.5 && z >= -114 && z <= 88;
  const onRearRoad = z >= -113.5 && z <= -103.5 && x >= -84 && x <= 114;
  if (inCentralPavement || onMainRoad || onWestRoad || onRearRoad) {
    return 0.16;
  }
  const inCampusGrass = x >= -72 && x <= 107 && z >= -103 && z <= 80;
  if (inCampusGrass) {
    return 0.08;
  }
  return 0.0;
}

function pointInPolygonXZ(x: number, z: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const zi = poly[i][1];
    const xj = poly[j][0];
    const zj = poly[j][1];
    const intersect = zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Resolves circle (radius) XZ collisions against campus buildings, walls, lake water, and world bounds.
 */
export function resolvePlayerCollisions(
  pos: THREE.Vector3,
  prevX: number,
  prevZ: number,
  radius: number,
  world: CampusCollisionWorld
) {
  // Clamp to playable outer world bounds
  pos.x = THREE.MathUtils.clamp(pos.x, -112, 212);
  pos.z = THREE.MathUtils.clamp(pos.z, -114, 108);

  // Two relaxation passes handle corner sliding cleanly
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < world.boxes.length; i++) {
      const b = world.boxes[i];
      if (pos.y >= b.maxY - 0.12) continue;

      const closestX = THREE.MathUtils.clamp(pos.x, b.minX, b.maxX);
      const closestZ = THREE.MathUtils.clamp(pos.z, b.minZ, b.maxZ);
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-6) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          // Deep inside: push out along nearest edge
          const penLeft = pos.x - b.minX;
          const penRight = b.maxX - pos.x;
          const penFront = pos.z - b.minZ;
          const penBack = b.maxZ - pos.z;
          const m = Math.min(penLeft, penRight, penFront, penBack);
          if (m === penLeft) pos.x = b.minX - radius;
          else if (m === penRight) pos.x = b.maxX + radius;
          else if (m === penFront) pos.z = b.minZ - radius;
          else pos.z = b.maxZ + radius;
        }
      }
    }
  }

  // Keep player out of deep Nong Ta Mu water unless standing on the wooden viewing pier
  if (!isOnNongTaMuPier(pos.x, pos.z) && pointInPolygonXZ(pos.x, pos.z, world.lakeWaterPoly)) {
    // Allow sliding along shore by stepping back along axis if possible
    const tryXOk = !pointInPolygonXZ(pos.x, prevZ, world.lakeWaterPoly);
    const tryZOk = !pointInPolygonXZ(prevX, pos.z, world.lakeWaterPoly);
    if (tryXOk) {
      pos.z = prevZ;
    } else if (tryZOk) {
      pos.x = prevX;
    } else {
      // Gently push radially outward from lake center (150, -12)
      const lx = pos.x - 150;
      const lz = pos.z + 12;
      const len = Math.hypot(lx, lz) || 1;
      pos.x = prevX + (lx / len) * 0.15;
      pos.z = prevZ + (lz / len) * 0.15;
    }
  }
}
