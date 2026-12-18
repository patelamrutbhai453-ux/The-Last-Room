import * as THREE from 'three';
import type { InteractableTarget } from '../types/game';

/**
 * Marks a Group and its child meshes as raycast-interactive with a proxy target.
 */
export function tagInteractable(
  group: THREE.Object3D,
  target: InteractableTarget,
  interactiveList: THREE.Object3D[],
): void {
  group.userData.interactable = target;
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.interactable = target;
      child.userData.interactableRoot = group;
    }
  });
  interactiveList.push(group);
}

/**
 * Procedural toothed brass gear using ExtrudeGeometry with inner cutouts & hub.
 */
export function createBrassGear(
  outerRadius: number,
  teeth: number,
  thickness: number,
  material: THREE.Material,
): THREE.Group {
  const group = new THREE.Group();
  const shape = new THREE.Shape();
  const innerR = outerRadius * 0.84;
  const step = (Math.PI * 2) / teeth;

  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.25;
    const a2 = a0 + step * 0.5;
    const a3 = a0 + step * 0.75;
    const p0x = Math.cos(a0) * innerR;
    const p0y = Math.sin(a0) * innerR;
    if (i === 0) shape.moveTo(p0x, p0y);
    else shape.lineTo(p0x, p0y);
    shape.lineTo(Math.cos(a1) * outerRadius, Math.sin(a1) * outerRadius);
    shape.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
    shape.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  shape.closePath();

  const hole = new THREE.Path();
  hole.absarc(0, 0, outerRadius * 0.58, 0, Math.PI * 2, true);
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: thickness * 0.14,
    bevelSize: outerRadius * 0.02,
    bevelSegments: 2,
  });
  geo.center();
  const rim = new THREE.Mesh(geo, material);
  rim.castShadow = true;
  rim.receiveShadow = true;
  group.add(rim);

  // Inner spokes (4)
  const spokeGeo = new THREE.BoxGeometry(outerRadius * 1.18, outerRadius * 0.1, thickness * 0.8);
  const spoke1 = new THREE.Mesh(spokeGeo, material);
  const spoke2 = new THREE.Mesh(spokeGeo, material);
  spoke2.rotation.z = Math.PI / 2;
  group.add(spoke1, spoke2);

  // Center axle hub
  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(outerRadius * 0.18, outerRadius * 0.18, thickness * 1.6, 16),
    material,
  );
  hub.rotation.x = Math.PI / 2;
  group.add(hub);

  return group;
}

/**
 * Ornate multi-candle brass chandelier (Level 1 ceiling centerpiece).
 */
export function createChandelier(): { group: THREE.Group; flameMeshes: THREE.Mesh[] } {
  const group = new THREE.Group();
  const flameMeshes: THREE.Mesh[] = [];

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0x8f6b36,
    metalness: 0.85,
    roughness: 0.3,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c8,
    emissive: 0xffb85c,
    emissiveIntensity: 2.2,
    roughness: 0.25,
  });

  // Chain & stem
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.9, 10), brassMat);
  stem.position.y = -0.45;
  group.add(stem);

  // Lathe-turned central urn body
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.14, 0.08),
    new THREE.Vector2(0.08, 0.22),
    new THREE.Vector2(0.17, 0.34),
    new THREE.Vector2(0.06, 0.5),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), brassMat);
  body.position.y = -1.1;
  group.add(body);

  // 4 arms + candle lanterns
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const armGroup = new THREE.Group();
    armGroup.rotation.y = angle;

    const arm = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 8, 16, Math.PI * 0.85), brassMat);
    arm.position.set(0.22, -0.86, 0);
    arm.rotation.z = -Math.PI * 0.85;
    armGroup.add(arm);

    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.03, 0.05, 10), brassMat);
    cup.position.set(0.42, -0.78, 0);
    armGroup.add(cup);

    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.22, 10), glassMat);
    lantern.position.set(0.42, -0.65, 0);
    armGroup.add(lantern);
    flameMeshes.push(lantern);

    group.add(armGroup);
  }

  // Center lantern glass
  const centerGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.3, 12), glassMat);
  centerGlass.position.y = -0.74;
  group.add(centerGlass);
  flameMeshes.push(centerGlass);

  return { group, flameMeshes };
}

/**
 * Potted botanical fern in a classical stone urn (Level 1 hallway flanks).
 */
export function createPottedFern(): THREE.Group {
  const group = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({
    color: 0x6b6a66,
    roughness: 0.78,
    metalness: 0.08,
  });
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x241a12, roughness: 0.95 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x264427,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });

  const potPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.22, 0),
    new THREE.Vector2(0.19, 0.12),
    new THREE.Vector2(0.29, 0.42),
    new THREE.Vector2(0.32, 0.48),
    new THREE.Vector2(0.26, 0.48),
  ];
  const pot = new THREE.Mesh(new THREE.LatheGeometry(potPts, 14), potMat);
  pot.castShadow = true;
  pot.receiveShadow = true;
  group.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.25, 0.04, 12), soilMat);
  soil.position.y = 0.44;
  group.add(soil);

  // Fronds arching outward
  const leafGeo = new THREE.PlaneGeometry(0.14, 0.56, 2, 4);
  const pos = leafGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = (y + 0.28) / 0.56;
    pos.setZ(i, Math.sin(t * Math.PI) * 0.12 - t * t * 0.14);
    pos.setX(i, pos.getX(i) * (1 - Math.abs(t - 0.35) * 1.1));
  }
  leafGeo.computeVertexNormals();

  for (let i = 0; i < 9; i++) {
    const frond = new THREE.Mesh(leafGeo, leafMat);
    const angle = (i / 9) * Math.PI * 2 + (i % 2) * 0.2;
    frond.position.set(Math.cos(angle) * 0.07, 0.65 + (i % 3) * 0.04, Math.sin(angle) * 0.07);
    frond.rotation.y = -angle + Math.PI / 2;
    frond.rotation.x = 0.42 + (i % 3) * 0.14;
    group.add(frond);
  }

  return group;
}

/**
 * Carved classical stone wall urn (Level 1 left-wall clue prop).
 */
export function createStoneWallUrn(): THREE.Group {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x8f9296,
    roughness: 0.72,
    metalness: 0.12,
  });
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.06, 0.12),
    new THREE.Vector2(0.16, 0.35),
    new THREE.Vector2(0.24, 0.62),
    new THREE.Vector2(0.26, 0.74),
    new THREE.Vector2(0.18, 0.8),
    new THREE.Vector2(0.12, 0.9),
    new THREE.Vector2(0.02, 1.02),
  ];
  const urn = new THREE.Mesh(new THREE.LatheGeometry(pts, 18), stoneMat);
  urn.castShadow = true;
  urn.receiveShadow = true;
  group.add(urn);

  const plaque = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.09, 0.04),
    new THREE.MeshStandardMaterial({ color: 0xb08440, metalness: 0.82, roughness: 0.32 }),
  );
  plaque.position.set(0, 0.56, 0.23);
  group.add(plaque);

  return group;
}

/**
 * Vintage wooden field radio with glowing amber frequency dial (story anchor).
 */
export function createVintageRadio(): THREE.Group {
  const group = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x452716, roughness: 0.58 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xb98b44, metalness: 0.85, roughness: 0.28 });
  const dialMat = new THREE.MeshStandardMaterial({
    color: 0xffd584,
    emissive: 0xff9a2e,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.28, 0.24), woodMat);
  body.position.y = 0.14;
  body.castShadow = true;
  group.add(body);

  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.16, 0.02), brassMat);
  grille.position.set(-0.09, 0.15, 0.12);
  group.add(grille);

  const dial = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.02), dialMat);
  dial.position.set(0.11, 0.18, 0.12);
  group.add(dial);

  for (let i = 0; i < 2; i++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.03, 12), brassMat);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(0.07 + i * 0.08, 0.09, 0.125);
    group.add(knob);
  }

  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.009, 0.48, 8), brassMat);
  antenna.position.set(0.18, 0.5, -0.06);
  antenna.rotation.z = -0.14;
  group.add(antenna);

  return group;
}

/**
 * Classical marble bust on a carved pedestal (Level 2 Forgotten Library).
 */
export function createMarbleBust(): THREE.Group {
  const group = new THREE.Group();
  const marbleMat = new THREE.MeshStandardMaterial({
    color: 0xd9d2c5,
    roughness: 0.42,
    metalness: 0.06,
  });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.56), marbleMat);
  base.position.y = 0.07;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  const column = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.22, 1.02, 12), marbleMat);
  column.position.y = 0.65;
  column.castShadow = true;
  group.add(column);

  const capital = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.12, 0.5), marbleMat);
  capital.position.y = 1.2;
  group.add(capital);

  const shoulders = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), marbleMat);
  shoulders.scale.set(1.25, 0.65, 0.72);
  shoulders.position.y = 1.44;
  shoulders.castShadow = true;
  group.add(shoulders);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.14, 10), marbleMat);
  neck.position.y = 1.62;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), marbleMat);
  head.scale.set(0.88, 1.15, 0.96);
  head.position.y = 1.78;
  head.castShadow = true;
  group.add(head);

  return group;
}

/**
 * Green glass banker's lamp (Level 2 Scholar's Desk).
 */
export function createBankerLamp(): THREE.Group {
  const group = new THREE.Group();
  const brass = new THREE.MeshStandardMaterial({ color: 0xc29542, metalness: 0.88, roughness: 0.24 });
  const greenGlass = new THREE.MeshStandardMaterial({
    color: 0x1a9e48,
    emissive: 0x1ee665,
    emissiveIntensity: 1.35,
    roughness: 0.18,
  });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.04, 14), brass);
  base.position.y = 0.02;
  group.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.36, 10), brass);
  stem.position.y = 0.2;
  group.add(stem);

  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.07, 0.14, 0.24, 12, 1, false, 0, Math.PI),
    greenGlass,
  );
  shade.rotation.z = Math.PI / 2;
  shade.rotation.x = -0.35;
  shade.position.set(0, 0.38, 0.04);
  group.add(shade);

  return group;
}

/**
 * Ornate Grandfather Clock centerpiece (Level 3 Clock Room).
 */
export function createGrandfatherClock(
  mahoganyTex: THREE.Texture,
  clockFaceTex: THREE.Texture,
): { group: THREE.Group; gears: THREE.Object3D[]; hourHand: THREE.Object3D; minuteHand: THREE.Object3D } {
  const group = new THREE.Group();
  const gears: THREE.Object3D[] = [];

  const woodMat = new THREE.MeshStandardMaterial({
    map: mahoganyTex,
    color: 0x6b3d24,
    roughness: 0.45,
    metalness: 0.08,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a448,
    metalness: 0.9,
    roughness: 0.22,
  });
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x140d09, roughness: 0.8 });

  // Base plinth
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.85, 0.72), woodMat);
  base.position.y = 0.425;
  base.castShadow = true;
  base.receiveShadow = true;
  group.add(base);

  // Trunk sides & back (leaving front recessed for gears)
  const back = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.85, 0.12), interiorMat);
  back.position.set(0, 1.77, -0.24);
  group.add(back);

  const leftSide = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.85, 0.6), woodMat);
  leftSide.position.set(-0.44, 1.77, 0);
  const rightSide = leftSide.clone();
  rightSide.position.x = 0.44;
  group.add(leftSide, rightSide);

  // Fluted brass columns framing the gear trunk
  const colGeo = new THREE.CylinderGeometry(0.055, 0.06, 1.82, 12);
  const colL = new THREE.Mesh(colGeo, brassMat);
  colL.position.set(-0.45, 1.77, 0.28);
  const colR = colL.clone();
  colR.position.x = 0.45;
  group.add(colL, colR);

  // Visible interlocking brass gears inside the trunk
  const gearSpecs: [number, number, number, number][] = [
    [0.24, 16, 0, 2.32],
    [0.16, 12, 0.14, 1.98],
    [0.2, 14, -0.05, 1.64],
    [0.25, 18, 0.02, 1.24],
  ];
  gearSpecs.forEach(([r, t, x, y]) => {
    const g = createBrassGear(r, t, 0.04, brassMat);
    g.position.set(x, y, 0.08);
    group.add(g);
    gears.push(g);
  });

  // Upper clock hood
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.96, 0.74), woodMat);
  hood.position.y = 3.16;
  hood.castShadow = true;
  group.add(hood);

  // Pediment crown & 3 brass finials
  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.36, 4), woodMat);
  crown.rotation.y = Math.PI / 4;
  crown.position.y = 3.82;
  group.add(crown);

  [-0.5, 0, 0.5].forEach((fx, idx) => {
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 8), brassMat);
    finial.position.set(fx, idx === 1 ? 4.08 : 3.74, 0.24);
    group.add(finial);
  });

  // Clock dial face
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.36, 32),
    new THREE.MeshStandardMaterial({ map: clockFaceTex, roughness: 0.32 }),
  );
  dial.position.set(0, 3.16, 0.38);
  group.add(dial);

  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.028, 10, 32), brassMat);
  bezel.position.set(0, 3.16, 0.38);
  group.add(bezel);

  // Clock hands (pivoted at center)
  const handMat = new THREE.MeshStandardMaterial({ color: 0x16120e, metalness: 0.7, roughness: 0.3 });
  const hourHand = new THREE.Group();
  hourHand.position.set(0, 3.16, 0.395);
  const hourBlade = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.2, 0.01), handMat);
  hourBlade.position.y = 0.09;
  hourHand.add(hourBlade);
  hourHand.rotation.z = 0.8; // Uncalibrated initial angle
  group.add(hourHand);

  const minuteHand = new THREE.Group();
  minuteHand.position.set(0, 3.16, 0.402);
  const minBlade = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.29, 0.01), handMat);
  minBlade.position.y = 0.13;
  minuteHand.add(minBlade);
  minuteHand.rotation.z = -1.2;
  group.add(minuteHand);

  return { group, gears, hourHand, minuteHand };
}

/**
 * Volumetric glowing emerald/cyan reagent glass flask (Level 4 Secret Laboratory).
 */
export function createLabFlask(liquidHex: number, heightScale = 1, isSoftwareGl = false): THREE.Group {
  const group = new THREE.Group();

  const glassPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.115, 0.3),
    new THREE.Vector2(0.04, 0.42),
    new THREE.Vector2(0.04, 0.68),
    new THREE.Vector2(0.052, 0.7),
  ];
  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0xd9fff5,
    roughness: 0.1,
    metalness: 0.05,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 0.42,
    clearcoat: 1.0,
    depthWrite: false,
  });
  const glass = new THREE.Mesh(new THREE.LatheGeometry(glassPts, 16), glassMat);
  glass.renderOrder = 3;
  group.add(glass);

  const liquidMat = new THREE.MeshStandardMaterial({
    color: liquidHex,
    emissive: liquidHex,
    emissiveIntensity: 1.45,
    roughness: 0.2,
    transparent: true,
    opacity: 0.88,
  });
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.096, 0.098, 0.25, 14), liquidMat);
  liquid.position.y = 0.135;
  group.add(liquid);

  const cap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.032, 0.06, 10),
    new THREE.MeshStandardMaterial({ color: 0x3b4446, roughness: 0.65 }),
  );
  cap.position.y = 0.71;
  group.add(cap);

  group.scale.setScalar(heightScale);
  return group;
}

/**
 * Glowing cyan crystal cluster on a carved stone pedestal (Level 5 Underground Chamber).
 */
export function createCrystalCluster(colorHex = 0x38e8ff): THREE.Group {
  const group = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x3d444a, roughness: 0.85 });
  const crystalMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 1.9,
    roughness: 0.15,
    metalness: 0.15,
  });

  const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.4, 0.35, 8), stoneMat);
  ped.position.y = 0.175;
  ped.castShadow = true;
  ped.receiveShadow = true;
  group.add(ped);

  const specs: [number, number, number, number, number][] = [
    [0, 0.58, 0, 0.14, 0.62],
    [0.14, 0.46, 0.08, 0.09, 0.38],
    [-0.13, 0.44, -0.07, 0.08, 0.34],
    [0.05, 0.42, -0.14, 0.07, 0.3],
  ];
  specs.forEach(([x, y, z, r, h], idx) => {
    const shard = new THREE.Mesh(new THREE.ConeGeometry(r, h, 6), crystalMat);
    shard.position.set(x, y, z);
    shard.rotation.z = (idx - 1.5) * 0.16;
    shard.rotation.x = (idx % 2 === 0 ? 1 : -1) * 0.12;
    group.add(shard);
  });

  return group;
}

/**
 * Hooded Guardian silhouette standing before the golden vault door (Level 6 The Last Room).
 */
export function createHoodedGuardian(): THREE.Group {
  const group = new THREE.Group();
  const robeMat = new THREE.MeshStandardMaterial({
    color: 0x0b0c10,
    roughness: 0.88,
    metalness: 0.08,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x997434,
    emissive: 0x47320d,
    emissiveIntensity: 0.5,
    metalness: 0.7,
    roughness: 0.35,
  });

  // Long cloak skirt
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.44, 1.38, 14), robeMat);
  skirt.position.y = 0.69;
  skirt.castShadow = true;
  group.add(skirt);

  // Mantle / cape shoulders
  const mantle = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.46, 14), robeMat);
  mantle.position.y = 1.46;
  mantle.castShadow = true;
  group.add(mantle);

  // Golden clasp collar
  const clasp = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.018, 8, 18), trimMat);
  clasp.rotation.x = Math.PI / 2;
  clasp.position.y = 1.58;
  group.add(clasp);

  // Sculpted hood cowl
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 12), robeMat);
  hood.position.y = 1.82;
  hood.castShadow = true;
  group.add(hood);

  return group;
}

/**
 * Floating atmospheric dust/ember particles tuned per level.
 */
export function createDustParticles(
  count: number,
  bounds: { x: number; y: number; z: number },
  colorHex: number,
  size = 0.045,
): THREE.Points {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * bounds.x;
    positions[i * 3 + 1] = 0.25 + Math.random() * bounds.y;
    positions[i * 3 + 2] = (Math.random() - 0.5) * bounds.z;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    size,
    transparent: true,
    opacity: 0.62,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pts = new THREE.Points(geo, mat);
  pts.userData.particleBounds = bounds;
  return pts;
}
