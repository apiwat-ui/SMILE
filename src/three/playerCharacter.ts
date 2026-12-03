import * as THREE from 'three';
import { CampusMaterials } from './materials';

export interface ExplorerCharacterOptions {
  accentColor?: number;
  label?: string;
}

export interface ExplorerCharacterHandle {
  group: THREE.Group;
  hips: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  shadowMesh: THREE.Mesh;
  fillLight: THREE.PointLight;
  setGoldenAura: (active: boolean, elapsed: number) => void;
  setIdentity: (label?: string, accentHex?: number) => void;
  dispose: () => void;
}

export interface CharacterAnimState {
  speedRatio: number; // 0 = idle, ~0.5 = walk, ~1.0 = sprint
  sprinting: boolean;
  grounded: boolean;
  verticalVel: number;
  airHeight: number;
  landingSquash: number; // 0..1
  stridePhase: number;
  seated?: boolean;
  kickProgress?: number; // 0..1 during football kick
  holdingBall?: boolean;
  somersaultProgress?: number; // 0..1 during double-jump 360 flip
  jumpKickProgress?: number; // 0..1 during flying jump-kick hijack
  ridingMoto?: boolean;
  goldenAura?: boolean;
}

export interface EjectedNpcHandle {
  group: THREE.Group;
  torso: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  dispose: () => void;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.72)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.32)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlayerNameplateTexture(label: string, accentHex: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, 256, 64);

  const hexStr = `#${accentHex.toString(16).padStart(6, '0')}`;
  ctx.fillStyle = 'rgba(9, 14, 26, 0.88)';
  ctx.strokeStyle = hexStr;
  ctx.lineWidth = 4;
  const x = 14;
  const y = 10;
  const w = 228;
  const h = 44;
  const r = 14;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px "Noto Sans Thai", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 128, 33, 204);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Composite procedural 3D Thai high-school explorer character (+Z forward, bottom-center pivot at y=0).
 */
export function createExplorerCharacter(
  mats: CampusMaterials,
  options: ExplorerCharacterOptions = {}
): ExplorerCharacterHandle {
  const accentColor = options.accentColor ?? 0x1d4ed8;
  const group = new THREE.Group();
  group.name = options.label ? `Explorer-${options.label}` : 'ExplorerPlayer';

  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTex: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };

  // Varied PBR materials for crisp silhouette separation (kept per-player for Golden Aura transformation)
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf7cbb2, roughness: 0.78, metalness: 0.02, flatShading: true })
  );
  const shirtMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72, metalness: 0.02, flatShading: true })
  );
  const shortsMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.86, metalness: 0.04, flatShading: true })
  );
  const hairMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.82, metalness: 0.05, flatShading: true })
  );
  const packMat = trackMat(
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.52, metalness: 0.08, flatShading: true })
  );
  const packAccentMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.35, metalness: 0.45, flatShading: true })
  );
  const shoeMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.48, metalness: 0.05, flatShading: true })
  );
  const soleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.9, metalness: 0.05, flatShading: true })
  );
  const sockMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85, metalness: 0.0, flatShading: true })
  );
  const tieMat = trackMat(
    new THREE.MeshStandardMaterial({ color: accentColor, roughness: 0.55, metalness: 0.1, flatShading: true })
  );
  const buckleMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.22, metalness: 0.82, flatShading: true })
  );
  const eyeMat = mats.wallMatteBlack;

  // Base color snapshot for clean restoration when golden aura turns off
  const baseColors = {
    skin: skinMat.color.getHex(),
    shirt: shirtMat.color.getHex(),
    shorts: shortsMat.color.getHex(),
    hair: hairMat.color.getHex(),
    pack: packMat.color.getHex(),
    tie: tieMat.color.getHex(),
    shoe: shoeMat.color.getHex(),
  };

  // Hips / pelvis pivot at y = 0.68
  const hips = new THREE.Group();
  hips.position.y = 0.68;
  group.add(hips);

  // Pelvis shorts block + belt + gold buckle
  const pelvis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.2, 0.28)), shortsMat);
  pelvis.position.y = 0.04;
  hips.add(pelvis);

  const belt = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.06, 0.3)), soleMat);
  belt.position.y = 0.14;
  hips.add(belt);

  const buckle = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.07, 0.04)), buckleMat);
  buckle.position.set(0, 0.14, 0.155);
  hips.add(buckle);

  // Helper for left/right articulated legs (hip pivot at local y=0 -> world y=0.68)
  const buildLeg = (side: -1 | 1) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.13, 0, 0);

    const shortLeg = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.24, 0.22)), shortsMat);
    shortLeg.position.y = -0.11;
    leg.add(shortLeg);

    const calf = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.24, 0.17)), skinMat);
    calf.position.y = -0.34;
    leg.add(calf);

    const sock = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.12, 0.18)), sockMat);
    sock.position.y = -0.5;
    leg.add(sock);

    const shoe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.19, 0.11, 0.29)), shoeMat);
    shoe.position.set(0, -0.59, 0.045);
    leg.add(shoe);

    const sole = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.045, 0.3)), soleMat);
    sole.position.set(0, -0.655, 0.045);
    leg.add(sole);

    const stripe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.2, 0.03, 0.14)), packMat);
    stripe.position.set(0, -0.59, 0.02);
    leg.add(stripe);

    hips.add(leg);
    return leg;
  };

  const legL = buildLeg(-1);
  const legR = buildLeg(1);

  // Torso group pivoted at waist (local y = 0.16 above hips)
  const torso = new THREE.Group();
  torso.position.y = 0.16;
  hips.add(torso);

  const shirtBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.5, 0.54, 0.3)), shirtMat);
  shirtBody.position.y = 0.27;
  torso.add(shirtBody);

  // Collar + school tie on front (+Z) + emblem badge
  const collarL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.06, 0.16)), shirtMat);
  collarL.position.set(-0.08, 0.54, 0.09);
  collarL.rotation.z = -0.25;
  const collarR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.06, 0.16)), shirtMat);
  collarR.position.set(0.08, 0.54, 0.09);
  collarR.rotation.z = 0.25;
  torso.add(collarL, collarR);

  const tie = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.3, 0.04)), tieMat);
  tie.position.set(0, 0.37, 0.155);
  torso.add(tie);

  const chestBadge = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 8)), buckleMat);
  chestBadge.rotation.x = Math.PI / 2;
  chestBadge.position.set(0.14, 0.38, 0.155);
  torso.add(chestBadge);

  // School Backpack on the back (-Z)
  const backpack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.44, 0.18)), packMat);
  backpack.position.set(0, 0.29, -0.23);
  torso.add(backpack);

  const packPocket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.3, 0.2, 0.06)), packMat);
  packPocket.position.set(0, 0.18, -0.33);
  torso.add(packPocket);

  const packTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.05, 0.07)), packAccentMat);
  packTrim.position.set(0, 0.3, -0.33);
  torso.add(packTrim);

  const packHandle = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.06, 0.018, 5, 10, Math.PI)), soleMat);
  packHandle.position.set(0, 0.52, -0.22);
  torso.add(packHandle);

  for (const sx of [-0.14, 0.14]) {
    const strap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.46, 0.34)), packMat);
    strap.position.set(sx, 0.31, -0.02);
    torso.add(strap);
  }

  // Articulated Arms pivoted at shoulders
  const buildArm = (side: -1 | 1) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.33, 0.47, 0);

    const sleeve = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.16, 0.18, 0.18)), shirtMat);
    sleeve.position.y = -0.06;
    arm.add(sleeve);

    const forearm = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.12, 0.28, 0.13)), skinMat);
    forearm.position.y = -0.27;
    arm.add(forearm);

    const hand = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.07, 7, 6)), skinMat);
    hand.position.y = -0.43;
    arm.add(hand);

    torso.add(arm);
    return arm;
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);

  // Head + Hair + Face (+Z forward)
  const head = new THREE.Group();
  head.position.set(0, 0.58, 0);
  torso.add(head);

  const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.09, 0.1, 8)), skinMat);
  neck.position.y = 0.02;
  head.add(neck);

  const skull = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.24, 1)), skinMat);
  skull.position.y = 0.23;
  head.add(skull);

  const hairCap = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.255, 1)), hairMat);
  hairCap.position.set(0, 0.29, -0.03);
  hairCap.scale.set(1.02, 0.92, 1.04);
  head.add(hairCap);

  const bangs = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.1, 0.16)), hairMat);
  bangs.position.set(0, 0.4, 0.14);
  bangs.rotation.x = 0.22;
  head.add(bangs);

  const tuft = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.07, 0.16, 5)), hairMat);
  tuft.position.set(0.04, 0.54, 0.02);
  tuft.rotation.z = -0.28;
  head.add(tuft);

  for (const ex of [-0.085, 0.085]) {
    const eye = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.05, 0.03)), eyeMat);
    eye.position.set(ex, 0.24, 0.225);
    head.add(eye);
  }

  // Enable shadow casting on character body meshes before adding non-shadow aura/label
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  // Shimmering Full-Body Golden Aura (ออร่าสีทองกะพริบแผ่ออกมาทั้งตัว) attached to hips so it follows jumps/flips
  const auraGroup = new THREE.Group();
  auraGroup.visible = false;
  auraGroup.position.set(0, 0.28, 0);
  hips.add(auraGroup);

  const auraInnerMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.34,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const auraOuterMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.2,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const auraFlameMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfde047,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  const auraSparkMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xfffbeb,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const auraInnerShell = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.48, 1.72, 12, 1, true)), auraInnerMat);
  auraInnerShell.position.y = 0.08;
  auraInnerShell.userData.noShadow = true;

  const auraOuterShell = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.92, 1)), auraOuterMat);
  auraOuterShell.scale.set(0.82, 1.18, 0.82);
  auraOuterShell.position.y = 0.1;
  auraOuterShell.userData.noShadow = true;

  const auraGroundRing = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.46, 0.96, 20)), auraFlameMat);
  auraGroundRing.rotation.x = -Math.PI / 2;
  auraGroundRing.position.y = -0.9;
  auraGroundRing.userData.noShadow = true;

  auraGroup.add(auraInnerShell, auraOuterShell, auraGroundRing);

  const flameGeo = trackGeo(new THREE.ConeGeometry(0.14, 0.85, 5));
  const flameBlades: { mesh: THREE.Mesh; angle: number; radius: number; baseY: number; phase: number }[] = [];
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const radius = 0.48 + (i % 2) * 0.14;
    const baseY = -0.35 + (i % 3) * 0.24;
    const blade = new THREE.Mesh(flameGeo, auraFlameMat);
    blade.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
    blade.rotation.z = -Math.cos(angle) * 0.18;
    blade.rotation.x = Math.sin(angle) * 0.18;
    blade.userData.noShadow = true;
    auraGroup.add(blade);
    flameBlades.push({ mesh: blade, angle, radius, baseY, phase: i * 0.83 });
  }

  const sparkGeo = trackGeo(new THREE.IcosahedronGeometry(0.055, 0));
  const sparks: { mesh: THREE.Mesh; phase: number; radius: number; speed: number }[] = [];
  for (let i = 0; i < 14; i++) {
    const spark = new THREE.Mesh(sparkGeo, auraSparkMat);
    spark.userData.noShadow = true;
    auraGroup.add(spark);
    sparks.push({
      mesh: spark,
      phase: i * 0.72,
      radius: 0.46 + (i % 4) * 0.12,
      speed: 1.5 + (i % 3) * 0.45,
    });
  }

  const auraLight = new THREE.PointLight(0xfbbf24, 0, 10, 1.5);
  auraLight.position.set(0, 0.35, 0);
  auraLight.castShadow = false;
  auraLight.visible = false;
  auraGroup.add(auraLight);

  // Optional floating multiplayer nameplate (dynamically updatable when Gmail user updates name/color)
  let currentLabel = options.label ?? '';
  let currentAccent = accentColor;
  let nameTex: THREE.CanvasTexture | null = null;
  let nameMat: THREE.SpriteMaterial | null = null;
  let nameSprite: THREE.Sprite | null = null;

  const applyNameplate = (labelText: string, borderHex: number) => {
    if (!labelText) {
      if (nameSprite) nameSprite.visible = false;
      return;
    }
    const nextTex = createPlayerNameplateTexture(labelText, borderHex);
    if (!nameSprite || !nameMat) {
      nameMat = trackMat(
        new THREE.SpriteMaterial({
          map: nextTex,
          transparent: true,
          depthWrite: false,
        })
      );
      nameSprite = new THREE.Sprite(nameMat);
      nameSprite.position.set(0, 2.25, 0);
      nameSprite.scale.set(1.55, 0.39, 1);
      nameSprite.userData.noShadow = true;
      group.add(nameSprite);
    } else {
      if (nameTex) {
        nameTex.dispose();
        const idx = ownedTex.indexOf(nameTex);
        if (idx >= 0) ownedTex.splice(idx, 1);
      }
      nameMat.map = nextTex;
      nameMat.needsUpdate = true;
      nameSprite.visible = true;
    }
    nameTex = nextTex;
    ownedTex.push(nextTex);
  };

  if (currentLabel) {
    applyNameplate(currentLabel, currentAccent);
  }

  // Soft radial contact shadow decal on the ground (kept separate from vertical jump motion)
  const shadowTex = createContactShadowTexture();
  ownedTex.push(shadowTex);
  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.44,
      depthWrite: false,
    })
  );
  const shadowMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(1.1, 1.1)), shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.userData.noShadow = true;

  // Subtle personal fill light so character stays legible in dark lateNight corners
  const fillLight = new THREE.PointLight(0xfffbeb, 0, 7.5, 1.5);
  fillLight.position.set(0, 2.1, -0.5);
  fillLight.castShadow = false;
  fillLight.visible = false;
  group.add(fillLight);

  let wasGoldenActive = false;
  const setGoldenAura = (active: boolean, elapsed: number) => {
    if (!active) {
      if (wasGoldenActive) {
        wasGoldenActive = false;
        auraGroup.visible = false;
        auraLight.visible = false;
        auraLight.intensity = 0;

        skinMat.color.setHex(baseColors.skin);
        skinMat.emissive.setHex(0x000000);
        skinMat.emissiveIntensity = 0;

        shirtMat.color.setHex(baseColors.shirt);
        shirtMat.emissive.setHex(0x000000);
        shirtMat.emissiveIntensity = 0;

        shortsMat.color.setHex(baseColors.shorts);
        shortsMat.emissive.setHex(0x000000);
        shortsMat.emissiveIntensity = 0;

        hairMat.color.setHex(baseColors.hair);
        hairMat.emissive.setHex(0x000000);
        hairMat.emissiveIntensity = 0;

        packMat.color.setHex(baseColors.pack);
        packMat.emissive.setHex(0x000000);
        packMat.emissiveIntensity = 0;

        tieMat.color.setHex(baseColors.tie);
        tieMat.emissive.setHex(0x000000);
        tieMat.emissiveIntensity = 0;

        shoeMat.color.setHex(baseColors.shoe);
        shoeMat.emissive.setHex(0x000000);
        shoeMat.emissiveIntensity = 0;
      }
      return;
    }

    wasGoldenActive = true;
    auraGroup.visible = true;
    auraLight.visible = true;

    // Rapid shimmering/flickering pulse across the entire golden body & aura
    const flickerFast = 0.5 + 0.5 * Math.sin(elapsed * 26.0);
    const flickerMid = 0.5 + 0.5 * Math.sin(elapsed * 13.5 + 1.1);
    const shimmer = flickerFast * 0.65 + flickerMid * 0.35;

    // Whole-body golden transformation
    skinMat.color.setHex(0xfde047);
    skinMat.emissive.setHex(0xf59e0b);
    skinMat.emissiveIntensity = 0.35 + shimmer * 0.45;

    shirtMat.color.setHex(0xfef08a);
    shirtMat.emissive.setHex(0xfbbf24);
    shirtMat.emissiveIntensity = 0.6 + shimmer * 0.8;

    shortsMat.color.setHex(0xd97706);
    shortsMat.emissive.setHex(0xf59e0b);
    shortsMat.emissiveIntensity = 0.45 + shimmer * 0.6;

    hairMat.color.setHex(0xfacc15);
    hairMat.emissive.setHex(0xfef08a);
    hairMat.emissiveIntensity = 0.75 + shimmer * 0.85;

    packMat.color.setHex(0xf59e0b);
    packMat.emissive.setHex(0xfde047);
    packMat.emissiveIntensity = 0.55 + shimmer * 0.7;

    tieMat.color.setHex(0xfef08a);
    tieMat.emissive.setHex(0xf59e0b);
    tieMat.emissiveIntensity = 0.65 + shimmer * 0.7;

    shoeMat.color.setHex(0xfef9c3);
    shoeMat.emissive.setHex(0xfbbf24);
    shoeMat.emissiveIntensity = 0.5 + shimmer * 0.6;

    // Animate shimmering golden aura envelope, rising flames, ground ring & motes
    auraInnerMat.opacity = 0.22 + shimmer * 0.26;
    auraOuterMat.opacity = 0.12 + flickerFast * 0.18;
    auraFlameMat.opacity = 0.38 + flickerFast * 0.52;
    auraSparkMat.opacity = 0.55 + flickerMid * 0.45;

    const shellPulse = 0.94 + shimmer * 0.16;
    auraInnerShell.scale.set(shellPulse, 0.96 + flickerMid * 0.1, shellPulse);
    auraInnerShell.rotation.y = elapsed * 3.8;

    auraOuterShell.scale.set(0.78 + flickerFast * 0.18, 1.12 + shimmer * 0.22, 0.78 + flickerFast * 0.18);
    auraOuterShell.rotation.y = -elapsed * 2.6;

    auraGroundRing.rotation.z = elapsed * 4.2;
    const ringScale = 0.88 + shimmer * 0.32;
    auraGroundRing.scale.set(ringScale, ringScale, 1);

    auraLight.intensity = 2.8 + shimmer * 3.4;

    for (let i = 0; i < flameBlades.length; i++) {
      const b = flameBlades[i];
      const wave = 0.5 + 0.5 * Math.sin(elapsed * 19.0 + b.phase);
      const lift = ((elapsed * 1.4 + b.phase) % 1) * 0.38;
      const a = b.angle + elapsed * 2.2;
      const rad = b.radius * (0.9 + wave * 0.22);
      b.mesh.position.set(Math.cos(a) * rad, b.baseY + lift, Math.sin(a) * rad);
      b.mesh.scale.set(0.75 + wave * 0.65, 0.65 + wave * 1.1, 0.75 + wave * 0.65);
      b.mesh.rotation.y = -a;
    }

    for (let i = 0; i < sparks.length; i++) {
      const sp = sparks[i];
      const u = (elapsed * sp.speed + sp.phase) % 1;
      const a = sp.phase + elapsed * 3.8 + u * 2.4;
      const r = sp.radius * (1 - u * 0.25);
      sp.mesh.position.set(Math.cos(a) * r, -0.75 + u * 1.95, Math.sin(a) * r);
      const s = Math.sin(u * Math.PI) * (0.7 + 0.6 * flickerFast);
      sp.mesh.scale.setScalar(Math.max(0.05, s));
    }
  };

  const setIdentity = (label?: string, accentHex?: number) => {
    if (typeof accentHex === 'number' && accentHex !== currentAccent) {
      currentAccent = accentHex;
      baseColors.pack = accentHex;
      baseColors.tie = accentHex;
      if (!wasGoldenActive) {
        packMat.color.setHex(accentHex);
        tieMat.color.setHex(accentHex);
      }
    }
    const nextLabel = label ?? '';
    if (nextLabel !== currentLabel || (nextLabel && typeof accentHex === 'number')) {
      currentLabel = nextLabel;
      applyNameplate(currentLabel, currentAccent);
    }
  };

  return {
    group,
    hips,
    torso,
    head,
    armL,
    armR,
    legL,
    legR,
    shadowMesh,
    fillLight,
    setGoldenAura,
    setIdentity,
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
      for (const m of ownedMats) m.dispose();
      for (const t of ownedTex) t.dispose();
    },
  };
}

/**
 * Smoothly updates procedural character limb kinematics for idle, walk, sprint, and jump/land.
 */
export function updateExplorerAnimation(
  handle: ExplorerCharacterHandle,
  state: CharacterAnimState,
  dt: number,
  elapsed: number
) {
  handle.setGoldenAura(Boolean(state.goldenAura), elapsed);

  const { hips, torso, head, armL, armR, legL, legR, shadowMesh } = handle;
  const moveAmp = THREE.MathUtils.clamp(state.speedRatio, 0, 1.2);
  const isMoving = moveAmp > 0.05;

  // Flying jump-kick hijack override (กระโดดถีบ)
  if (state.jumpKickProgress && state.jumpKickProgress > 0) {
    const k = Math.sin(state.jumpKickProgress * Math.PI);
    hips.position.y = 0.78 + k * 0.14;
    hips.scale.set(1, 1, 1);
    hips.rotation.x = -0.34 * k;
    legR.rotation.set(-1.55 * k, 0, 0);
    legL.rotation.set(0.62 * k, 0, 0);
    torso.rotation.x = -0.42 * k;
    torso.rotation.y = -0.25 * k;
    armL.rotation.set(0.68 * k, 0, 0.55 * k);
    armR.rotation.set(-0.88 * k, 0, -0.42 * k);
    head.rotation.x = 0.22 * k;
    shadowMesh.scale.setScalar(0.75);
    (shadowMesh.material as THREE.MeshBasicMaterial).opacity = 0.25;
    return;
  }

  // Seated riding motorcycle pose
  if (state.ridingMoto) {
    hips.position.y = THREE.MathUtils.damp(hips.position.y, 0.68, 18, dt);
    hips.scale.set(1, 1, 1);
    hips.rotation.x = THREE.MathUtils.damp(hips.rotation.x, 0, 16, dt);
    legL.rotation.x = THREE.MathUtils.damp(legL.rotation.x, -0.92, 18, dt);
    legR.rotation.x = THREE.MathUtils.damp(legR.rotation.x, -0.92, 18, dt);
    legL.rotation.z = THREE.MathUtils.damp(legL.rotation.z, -0.26, 18, dt);
    legR.rotation.z = THREE.MathUtils.damp(legR.rotation.z, 0.26, 18, dt);
    armL.rotation.x = THREE.MathUtils.damp(armL.rotation.x, -1.06, 18, dt);
    armR.rotation.x = THREE.MathUtils.damp(armR.rotation.x, -1.06, 18, dt);
    armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, -0.18, 16, dt);
    armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, 0.18, 16, dt);
    torso.rotation.x = THREE.MathUtils.damp(torso.rotation.x, 0.24, 16, dt);
    torso.rotation.y = THREE.MathUtils.damp(torso.rotation.y, 0, 16, dt);
    head.rotation.x = THREE.MathUtils.damp(head.rotation.x, -0.16, 16, dt);
    shadowMesh.scale.setScalar(0.75);
    (shadowMesh.material as THREE.MeshBasicMaterial).opacity = 0.22;
    return;
  }

  // Reset leg straddle cleanly when off motorcycle
  legL.rotation.z = THREE.MathUtils.damp(legL.rotation.z, 0, 14, dt);
  legR.rotation.z = THREE.MathUtils.damp(legR.rotation.z, 0, 14, dt);

  // Seated pose on benches, chairs, cars, auditorium & sala seats
  if (state.seated) {
    const breath = Math.sin(elapsed * 2.1);
    hips.position.y = THREE.MathUtils.damp(hips.position.y, 0.32, 16, dt);
    hips.rotation.x = THREE.MathUtils.damp(hips.rotation.x, 0, 16, dt);
    hips.scale.set(1, 1, 1);
    legL.rotation.x = THREE.MathUtils.damp(legL.rotation.x, -1.32, 16, dt);
    legR.rotation.x = THREE.MathUtils.damp(legR.rotation.x, -1.32, 16, dt);
    armL.rotation.x = THREE.MathUtils.damp(armL.rotation.x, -0.45 + breath * 0.03, 12, dt);
    armR.rotation.x = THREE.MathUtils.damp(armR.rotation.x, -0.45 - breath * 0.03, 12, dt);
    armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, 0.14, 12, dt);
    armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, -0.14, 12, dt);
    torso.rotation.x = THREE.MathUtils.damp(torso.rotation.x, -0.05 + breath * 0.015, 12, dt);
    torso.rotation.y = THREE.MathUtils.damp(torso.rotation.y, 0, 12, dt);
    head.rotation.x = THREE.MathUtils.damp(head.rotation.x, 0.02, 12, dt);
    shadowMesh.scale.setScalar(0.72);
    (shadowMesh.material as THREE.MeshBasicMaterial).opacity = 0.28;
    return;
  }

  // Contact shadow tracks air height cleanly
  const airFactor = 1 / (1 + Math.max(0, state.airHeight) * 0.42);
  shadowMesh.scale.setScalar(0.85 + 0.2 * airFactor);
  (shadowMesh.material as THREE.MeshBasicMaterial).opacity = 0.44 * airFactor;

  if (!state.grounded) {
    if (state.somersaultProgress && state.somersaultProgress > 0) {
      // Mid-air 360 forward somersault tuck (กระโดดสองครั้งหมุนตัว)
      hips.position.y = 0.72;
      hips.scale.set(1, 1, 1);
      hips.rotation.x = state.somersaultProgress * Math.PI * 2;
      legL.rotation.x = THREE.MathUtils.damp(legL.rotation.x, -0.98, 22, dt);
      legR.rotation.x = THREE.MathUtils.damp(legR.rotation.x, -0.92, 22, dt);
      armL.rotation.x = THREE.MathUtils.damp(armL.rotation.x, -0.95, 22, dt);
      armR.rotation.x = THREE.MathUtils.damp(armR.rotation.x, -0.95, 22, dt);
      armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, 0.34, 16, dt);
      armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, -0.34, 16, dt);
      torso.rotation.x = THREE.MathUtils.damp(torso.rotation.x, 0.48, 20, dt);
      head.rotation.x = THREE.MathUtils.damp(head.rotation.x, 0.25, 18, dt);
      return;
    }

    // Mid-air athletic jump pose
    const rise = THREE.MathUtils.clamp(state.verticalVel / 10, -1, 1);
    hips.position.y = THREE.MathUtils.damp(hips.position.y, 0.72, 14, dt);
    hips.rotation.x = THREE.MathUtils.damp(hips.rotation.x, 0, 18, dt);
    hips.scale.set(1, 1, 1);

    legL.rotation.x = THREE.MathUtils.damp(legL.rotation.x, -0.55 + rise * 0.15, 14, dt);
    legR.rotation.x = THREE.MathUtils.damp(legR.rotation.x, 0.45 - rise * 0.12, 14, dt);
    armL.rotation.x = THREE.MathUtils.damp(armL.rotation.x, -1.05 - rise * 0.25, 14, dt);
    armR.rotation.x = THREE.MathUtils.damp(armR.rotation.x, -0.75 - rise * 0.2, 14, dt);
    armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, 0.26, 12, dt);
    armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, -0.26, 12, dt);
    torso.rotation.x = THREE.MathUtils.damp(torso.rotation.x, 0.14 - rise * 0.08, 12, dt);
    head.rotation.x = THREE.MathUtils.damp(head.rotation.x, -0.06, 12, dt);
    return;
  }

  hips.rotation.x = THREE.MathUtils.damp(hips.rotation.x, 0, 18, dt);

  // Landing squash-and-stretch recovery
  const squash = state.landingSquash;
  const scaleY = 1 - squash * 0.14;
  const scaleXZ = 1 + squash * 0.08;
  hips.scale.set(scaleXZ, scaleY, scaleXZ);

  if (isMoving) {
    const stride = Math.sin(state.stridePhase);
    const bounce = Math.abs(Math.cos(state.stridePhase));
    const maxSwing = state.sprinting ? 0.92 : 0.62 * Math.min(1, moveAmp * 1.6);
    const armSwing = state.sprinting ? 1.02 : 0.68 * Math.min(1, moveAmp * 1.6);
    const lean = state.sprinting ? 0.25 : 0.09 * Math.min(1, moveAmp * 1.4);

    legL.rotation.x = stride * maxSwing;
    legR.rotation.x = -stride * maxSwing;
    if (state.holdingBall) {
      armL.rotation.x = THREE.MathUtils.damp(armL.rotation.x, -0.95, 16, dt);
      armR.rotation.x = THREE.MathUtils.damp(armR.rotation.x, -0.95 + Math.sin(elapsed * 8) * 0.15, 16, dt);
      armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, -0.22, 14, dt);
      armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, 0.22, 14, dt);
    } else {
      armL.rotation.x = -stride * armSwing;
      armR.rotation.x = stride * armSwing;
      armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, 0.12, 12, dt);
      armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, -0.12, 12, dt);
    }

    torso.rotation.x = THREE.MathUtils.damp(torso.rotation.x, lean, 12, dt);
    torso.rotation.y = stride * (state.sprinting ? 0.11 : 0.05);
    head.rotation.x = THREE.MathUtils.damp(head.rotation.x, -lean * 0.45, 12, dt);

    const bobAmp = state.sprinting ? 0.085 : 0.045;
    hips.position.y = 0.68 + bounce * bobAmp - squash * 0.08;
  } else {
    // Calm idle breathing
    const breath = Math.sin(elapsed * 2.4);
    legL.rotation.x = THREE.MathUtils.damp(legL.rotation.x, 0, 12, dt);
    legR.rotation.x = THREE.MathUtils.damp(legR.rotation.x, 0, 12, dt);
    if (state.holdingBall) {
      armL.rotation.x = THREE.MathUtils.damp(armL.rotation.x, -0.88, 14, dt);
      armR.rotation.x = THREE.MathUtils.damp(armR.rotation.x, -0.88, 14, dt);
      armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, -0.22, 12, dt);
      armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, 0.22, 12, dt);
    } else {
      armL.rotation.x = THREE.MathUtils.damp(armL.rotation.x, breath * 0.04, 10, dt);
      armR.rotation.x = THREE.MathUtils.damp(armR.rotation.x, -breath * 0.04, 10, dt);
      armL.rotation.z = THREE.MathUtils.damp(armL.rotation.z, 0.06, 10, dt);
      armR.rotation.z = THREE.MathUtils.damp(armR.rotation.z, -0.06, 10, dt);
    }
    torso.rotation.x = THREE.MathUtils.damp(torso.rotation.x, 0.02 + breath * 0.015, 10, dt);
    torso.rotation.y = THREE.MathUtils.damp(torso.rotation.y, 0, 10, dt);
    head.rotation.x = THREE.MathUtils.damp(head.rotation.x, 0, 10, dt);
    hips.position.y = THREE.MathUtils.damp(hips.position.y, 0.68 + breath * 0.012 - squash * 0.08, 12, dt);
  }

  // Dynamic kick / shoot swing override on right leg & arms
  if (state.kickProgress && state.kickProgress > 0) {
    const k = Math.sin(state.kickProgress * Math.PI);
    legR.rotation.x = -1.25 * k;
    legL.rotation.x = 0.28 * k;
    armL.rotation.x = -0.75 * k;
    armR.rotation.x = 0.65 * k;
    torso.rotation.x = -0.18 * k;
  }
}

/**
 * Reusable NPC driver figure that tumbles out onto the road when jump-kick hijacked.
 */
export function createEjectedNpcActor(mats: CampusMaterials): EjectedNpcHandle {
  const group = new THREE.Group();
  group.name = 'EjectedNpcActor';
  group.visible = false;

  const ownedGeos: THREE.BufferGeometry[] = [];
  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };

  const skinMat = mats.getColorMat(0xf4c7a5);
  const jacketMat = mats.getColorMat(0xf59e0b);
  const pantsMat = mats.wallMatteBlack;
  const helmetMat = mats.getColorMat(0xef4444);

  const torso = new THREE.Group();
  torso.position.y = 0.72;
  group.add(torso);

  const body = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.56, 0.28)), jacketMat);
  body.position.y = 0.28;
  torso.add(body);

  const head = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.24, 0)), skinMat);
  head.position.y = 0.74;
  const cap = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.26, 0)), helmetMat);
  cap.position.set(0, 0.79, -0.02);
  cap.scale.set(1.02, 0.85, 1.04);
  torso.add(head, cap);

  const makeLimb = (w: number, h: number, d: number, mat: THREE.Material, px: number, py: number, parent: THREE.Object3D) => {
    const pivot = new THREE.Group();
    pivot.position.set(px, py, 0);
    const mesh = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
    mesh.position.y = -h * 0.5;
    pivot.add(mesh);
    parent.add(pivot);
    return pivot;
  };

  const armL = makeLimb(0.14, 0.44, 0.14, skinMat, -0.32, 0.5, torso);
  const armR = makeLimb(0.14, 0.44, 0.14, skinMat, 0.32, 0.5, torso);
  const legL = makeLimb(0.17, 0.56, 0.19, pantsMat, -0.13, 0.72, group);
  const legR = makeLimb(0.17, 0.56, 0.19, pantsMat, 0.13, 0.72, group);

  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });

  return {
    group,
    torso,
    armL,
    armR,
    legL,
    legR,
    dispose: () => {
      for (const g of ownedGeos) g.dispose();
    },
  };
}
