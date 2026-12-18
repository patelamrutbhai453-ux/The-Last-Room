import * as THREE from 'three';
import {
  createBankerLamp,
  createBrassGear,
  createChandelier,
  createDustParticles,
  createGrandfatherClock,
  createMarbleBust,
  createPottedFern,
  createStoneWallUrn,
  createVintageRadio,
  tagInteractable,
} from '../props';
import type { BuiltLevel, ColliderBox, LevelBuildContext } from './types';

function createHighlightHalo(colorHex: number, radius = 0.24): THREE.Mesh {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius * 0.72, radius, 24),
    new THREE.MeshBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0.42,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.025;
  return ring;
}

/**
 * LEVEL 1 — THE ENTRANCE (Matches Image 1: Abandoned Mansion Hallway)
 */
export function buildLevel1(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures } = ctx;

  const hallW = 4.8;
  const hallL = 17.0;
  const hallH = 4.6;

  // Lighting: cool misty exterior blue at far end + warm amber chandelier glow
  const hemi = new THREE.HemisphereLight(0x4c688a, 0x241911, 0.75);
  root.add(hemi);

  const chandelierLight1 = new THREE.PointLight(0xffb45c, 16, 13, 1.5);
  chandelierLight1.position.set(0, 3.15, 2.2);
  if (!ctx.isSoftwareGl) {
    chandelierLight1.castShadow = true;
    chandelierLight1.shadow.mapSize.set(512, 512);
    chandelierLight1.shadow.bias = -0.002;
  }
  root.add(chandelierLight1);

  const chandelierLight2 = new THREE.PointLight(0xffa94d, 12, 12, 1.6);
  chandelierLight2.position.set(0, 3.15, -3.6);
  root.add(chandelierLight2);

  // Cool blue moonlight pouring through the far arched glass door
  const moonLight = new THREE.SpotLight(0x7eb8eb, 28, 18, Math.PI / 3.4, 0.6, 1.4);
  moonLight.position.set(0, 2.8, -8.3);
  moonLight.target.position.set(0, 0, 2.5);
  root.add(moonLight, moonLight.target);

  // Floor (dark reflective wooden planks matching Image 1's glossy center sheen)
  const floorMat = new THREE.MeshStandardMaterial({
    map: textures.woodPlanks,
    roughnessMap: textures.woodRoughness,
    roughness: 0.42,
    metalness: 0.14,
  });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallL), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Coffered Dark Wood Ceiling
  const ceilMat = new THREE.MeshStandardMaterial({
    map: textures.mahogany,
    color: 0x3b2a1d,
    roughness: 0.72,
  });
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallL), ceilMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = hallH;
  root.add(ceiling);

  const beamMat = new THREE.MeshStandardMaterial({ color: 0x261a12, roughness: 0.65 });
  for (let z = -7; z <= 7; z += 2.8) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(hallW, 0.22, 0.26), beamMat);
    beam.position.set(0, hallH - 0.11, z);
    root.add(beam);
  }

  // Side walls (warm ochre peeling plaster upper + slate-blue wainscoting lower)
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.hallwayWall,
    roughness: 0.78,
    metalness: 0.05,
  });
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(hallL, hallH), wallMat);
  leftWall.position.set(-hallW / 2, hallH / 2, 0);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(hallL, hallH), wallMat);
  rightWall.position.set(hallW / 2, hallH / 2, 0);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.receiveShadow = true;
  root.add(rightWall);

  // Back wall behind spawn
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallH), wallMat);
  backWall.position.set(0, hallH / 2, hallL / 2);
  backWall.rotation.y = Math.PI;
  root.add(backWall);

  // Ornate dark wooden side archways & moldings along corridor (matching Image 1)
  const trimMat = new THREE.MeshStandardMaterial({
    map: textures.mahogany,
    color: 0x362316,
    roughness: 0.52,
    metalness: 0.12,
  });
  const darkRecessMat = new THREE.MeshStandardMaterial({ color: 0x09111b, roughness: 0.9 });
  [-3.8, 2.2].forEach((zPos) => {
    [-1, 1].forEach((side) => {
      const frame = new THREE.Group();
      const pilL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.4, 0.22), trimMat);
      pilL.position.set(0, 1.7, -0.95);
      const pilR = pilL.clone();
      pilR.position.z = 0.95;
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 2.18), trimMat);
      lintel.position.set(0, 3.45, 0);
      const recess = new THREE.Mesh(new THREE.BoxGeometry(0.06, 3.3, 1.72), darkRecessMat);
      recess.position.set(-side * 0.04, 1.65, 0);
      frame.add(pilL, pilR, lintel, recess);
      frame.position.set(side * (hallW / 2 - 0.08), 0, zPos);
      root.add(frame);
    });
  });

  // Two Hanging Brass Chandeliers
  const ch1 = createChandelier();
  ch1.group.position.set(0, hallH, 2.2);
  root.add(ch1.group);

  const ch2 = createChandelier();
  ch2.group.position.set(0, hallH, -3.6);
  ch2.group.scale.setScalar(0.85);
  root.add(ch2.group);

  // Potted Ferns along hallway sides (Image 1 signature detail)
  const fernPositions: [number, number][] = [
    [-1.92, 4.6],
    [-1.92, -0.8],
    [-1.92, -5.6],
    [1.92, -0.8],
    [1.92, -5.6],
  ];
  fernPositions.forEach(([fx, fz]) => {
    const fern = createPottedFern();
    fern.position.set(fx, 0, fz);
    fern.rotation.y = fx * fz;
    root.add(fern);
  });

  // Scattered parchment letters & debris on the reflective wood floor
  const paperMat = new THREE.MeshStandardMaterial({
    map: textures.parchmentNote,
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 24; i++) {
    const p = new THREE.Mesh(
      new THREE.PlaneGeometry(0.22 + (i % 3) * 0.06, 0.28 + (i % 2) * 0.05),
      paperMat,
    );
    p.rotation.x = -Math.PI / 2;
    p.rotation.z = (i * 1.17) % Math.PI;
    p.position.set(
      ((i % 5) - 2) * 0.68 + Math.sin(i) * 0.2,
      0.012 + (i % 3) * 0.002,
      -6.2 + i * 0.54,
    );
    root.add(p);
  }

  // INTERACTABLE 1: Vintage Field Radio on a narrow console table (Right side)
  const tableGroup = new THREE.Group();
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 1.1), trimMat);
  tableTop.position.y = 0.82;
  tableTop.castShadow = true;
  tableGroup.add(tableTop);
  [
    [-0.24, -0.46],
    [0.24, -0.46],
    [-0.24, 0.46],
    [0.24, 0.46],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.82, 0.055), trimMat);
    leg.position.set(lx, 0.41, lz);
    tableGroup.add(leg);
  });
  const radio = createVintageRadio();
  radio.position.set(0, 0.85, 0);
  radio.rotation.y = -Math.PI / 2;
  tableGroup.add(radio);
  tableGroup.position.set(1.98, 0, 4.4);
  root.add(tableGroup);
  colliders.push({ minX: 1.55, maxX: 2.4, minZ: 3.7, maxZ: 5.1 });

  tagInteractable(
    radio,
    {
      id: 'l1_radio',
      label: 'Vintage Field Radio',
      actionHint: 'Listen to Radio Log',
      type: 'clue',
      clue: {
        id: 'clue_l1_radio',
        title: 'Radio Broadcast #01',
        levelId: 1,
        excerpt: '“…the estate bell stopped on the 94th chime…”',
        body: 'Static clears into a familiar voice: "Do not trust the silence. The Brass Seal on the arched entrance holds four digits. The mansion was sealed in the 18th century? No—check the stone wall urn for the first two digits, and remember the estate bell stopped on the 94th chime."',
      },
    },
    interactables,
  );

  // INTERACTABLE 2: Stone Wall Urn on Left Wall (matching Image 1 left foreground!)
  const wallUrn = createStoneWallUrn();
  wallUrn.position.set(-2.12, 1.38, 4.2);
  wallUrn.rotation.y = Math.PI / 2;
  root.add(wallUrn);
  tagInteractable(
    wallUrn,
    {
      id: 'l1_urn',
      label: 'Engraved Stone Wall Urn',
      actionHint: 'Inspect Brass Plaque',
      type: 'clue',
      clue: {
        id: 'clue_l1_urn',
        title: 'Wall Urn Inscription',
        levelId: 1,
        excerpt: '“FOUNDED — 18 _ _ — BLACKWOOD ESTATE”',
        body: 'Etched deep into the tarnished brass plaque beneath the classical urn: "BLACKWOOD MANOR — FOUNDED 18[scratched]. The midnight chime completes the seal." The first two digits of the lock are clearly 1 and 8.',
      },
    },
    interactables,
  );

  // INTERACTABLE 3: Scattered Wax-Sealed Letter + Brass Key Pickup in center corridor
  if (!ctx.collectedItemIds.has('item_l1_brass_key')) {
    const keyPedestal = new THREE.Group();
    const letterMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.015, 0.4), paperMat);
    letterMesh.position.y = 0.02;
    const brassMat = new THREE.MeshStandardMaterial({
      color: 0xe6b95c,
      emissive: 0x6b4710,
      emissiveIntensity: 0.55,
      metalness: 0.92,
      roughness: 0.22,
    });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.014, 8, 16), brassMat);
    bow.rotation.x = Math.PI / 2;
    bow.position.set(-0.07, 0.045, 0);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.19, 8), brassMat);
    shaft.rotation.z = Math.PI / 2;
    shaft.position.set(0.05, 0.045, 0);
    const bit = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.014, 0.045), brassMat);
    bit.position.set(0.12, 0.045, 0.025);
    keyPedestal.add(letterMesh, bow, shaft, bit, createHighlightHalo(0xffc966, 0.34));
    keyPedestal.position.set(-0.55, 0, -1.2);
    root.add(keyPedestal);

    tagInteractable(
      keyPedestal,
      {
        id: 'l1_brass_key',
        label: 'Tarnished Brass Key & Letter',
        actionHint: 'Pick Up Brass Key',
        type: 'pickup',
        item: {
          id: 'item_l1_brass_key',
          name: 'Estate Brass Key',
          description: 'An ornate brass key tagged "ARCHWAY SEAL — 1894". Required alongside the combination lock.',
          levelId: 1,
          icon: 'key',
        },
        clue: {
          id: 'clue_l1_letter',
          title: 'Torn Floor Letter',
          levelId: 1,
          excerpt: '“Four digits: Year of founding (18) + Chime count (94).”',
          body: 'A hurried handwritten note pinned beneath the Estate Brass Key: "If you wake with no memory, do not panic. The arched doorway requires both this Brass Key and the four-digit combination: 1894."',
        },
      },
      interactables,
    );
  }

  // Far End: Mist-Lit Arched Mullioned Glass Exit Door (matching Image 1 focal point!)
  const endWallGroup = new THREE.Group();
  endWallGroup.position.set(0, 0, -hallL / 2);

  // Wall cheeks flanking the arched doorway
  const cheekL = new THREE.Mesh(new THREE.BoxGeometry(1.3, hallH, 0.35), wallMat);
  cheekL.position.set(-1.75, hallH / 2, 0);
  const cheekR = cheekL.clone();
  cheekR.position.x = 1.75;
  const header = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.2, 0.35), wallMat);
  header.position.set(0, hallH - 0.6, 0);
  endWallGroup.add(cheekL, cheekR, header);

  // Glowing cool blue mist backdrop behind the doorway
  const mistBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 3.6),
    new THREE.MeshBasicMaterial({ color: 0x7cb0d8 }),
  );
  mistBackdrop.position.set(0, 1.8, -0.8);
  endWallGroup.add(mistBackdrop);

  // Arched wood frame
  const archRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.12, 0.12, 10, 24, Math.PI),
    trimMat,
  );
  archRing.position.set(0, 2.35, 0.15);
  endWallGroup.add(archRing);

  // Hinged Double Mullioned Door Panels
  const doorLeftPivot = new THREE.Group();
  doorLeftPivot.position.set(-1.05, 0, 0.08);
  const doorRightPivot = new THREE.Group();
  doorRightPivot.position.set(1.05, 0, 0.08);

  const doorWoodMat = new THREE.MeshStandardMaterial({ color: 0x222933, roughness: 0.45, metalness: 0.2 });
  const frostedGlassMat = new THREE.MeshStandardMaterial({
    color: 0x9ec8e8,
    emissive: 0x3b6c94,
    emissiveIntensity: 0.85,
    roughness: 0.25,
    transparent: true,
    opacity: 0.72,
  });

  const makeDoorLeaf = (sign: number) => {
    const leaf = new THREE.Group();
    const panel = new THREE.Mesh(new THREE.BoxGeometry(1.02, 3.3, 0.1), doorWoodMat);
    panel.position.set(sign * 0.51, 1.65, 0);
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.9, 0.12), frostedGlassMat);
    glass.position.set(sign * 0.51, 2.1, 0);
    // Brass combination lock plate on right leaf
    if (sign < 0) {
      const lockPlate = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 0.34, 0.08),
        new THREE.MeshStandardMaterial({
          color: 0xd4a448,
          emissive: 0x614210,
          emissiveIntensity: 0.55,
          metalness: 0.9,
          roughness: 0.25,
        }),
      );
      lockPlate.position.set(-0.84, 1.38, 0.07);
      leaf.add(lockPlate);
    }
    leaf.add(panel, glass);
    return leaf;
  };

  doorLeftPivot.add(makeDoorLeaf(1));
  doorRightPivot.add(makeDoorLeaf(-1));
  endWallGroup.add(doorLeftPivot, doorRightPivot);
  root.add(endWallGroup);

  let doorOpen = ctx.alreadySolved;
  let doorAngle = ctx.alreadySolved ? 1.45 : 0;
  doorLeftPivot.rotation.y = -doorAngle;
  doorRightPivot.rotation.y = doorAngle;

  tagInteractable(
    doorRightPivot,
    {
      id: 'l1_exit_door',
      label: 'Arched Entrance Door (Combination Lock)',
      actionHint: 'Unlock Door',
      type: 'puzzle',
      puzzleType: 'combination_lock',
      requiredItemId: 'item_l1_brass_key',
    },
    interactables,
  );
  tagInteractable(
    doorLeftPivot,
    {
      id: 'l1_exit_door_left',
      label: 'Arched Entrance Door (Combination Lock)',
      actionHint: 'Unlock Door',
      type: 'puzzle',
      puzzleType: 'combination_lock',
      requiredItemId: 'item_l1_brass_key',
    },
    interactables,
  );

  // Floating dust motes illuminated by chandelier & moonlight
  const dust = createDustParticles(90, { x: hallW - 0.6, y: hallH - 0.8, z: hallL - 1.2 }, 0xffdca8, 0.042);
  root.add(dust);

  return {
    id: 1,
    root,
    spawnPosition: new THREE.Vector3(0, 1.65, 6.6),
    spawnYaw: 0,
    bounds: { minX: -1.85, maxX: 1.85, minZ: -7.75, maxZ: 7.4 },
    colliders,
    interactables,
    bgHex: 0x0b121d,
    fogHex: 0x101c2c,
    fogDensity: 0.045,
    footstepSurface: 'wood',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
    },
    exitTriggerZone: { x: 0, z: -7.6, radius: 1.35 },
    update: (dt, elapsed) => {
      // Subtle warm lantern flicker
      const flick = Math.sin(elapsed * 7.3) * 0.4 + Math.sin(elapsed * 13.7) * 0.25;
      chandelierLight1.intensity = 15.5 + flick;
      chandelierLight2.intensity = 11.8 - flick * 0.7;

      // Smooth door swing animation when unlocked
      const targetAngle = doorOpen ? 1.48 : 0;
      doorAngle = THREE.MathUtils.damp(doorAngle, targetAngle, 3.2, dt);
      doorLeftPivot.rotation.y = -doorAngle;
      doorRightPivot.rotation.y = doorAngle;

      // Gentle upward drift of dust motes
      const pos = dust.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * 0.08;
        if (y > hallH - 0.5) y = 0.25;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    },
  };
}

/**
 * LEVEL 2 — THE FORGOTTEN LIBRARY (Matches Image 2: Octagonal Zodiac Library)
 */
export function buildLevel2(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures } = ctx;

  const radius = 6.4;
  const roomH = 4.9;

  // Warm library amber sconces + green desk lamp glow + blue cipher glow
  root.add(new THREE.HemisphereLight(0x523c28, 0x18100a, 0.72));

  const mainAmber = new THREE.PointLight(0xffb45c, 22, 16, 1.4);
  mainAmber.position.set(0, 3.8, 0);
  if (!ctx.isSoftwareGl) {
    mainAmber.castShadow = true;
    mainAmber.shadow.mapSize.set(512, 512);
  }
  root.add(mainAmber);

  const sconceLightR = new THREE.PointLight(0xffb347, 14, 9, 1.5);
  sconceLightR.position.set(4.5, 2.7, -2.0);
  root.add(sconceLightR);

  const lampGreenLight = new THREE.PointLight(0x42e67c, 8, 5, 1.6);
  lampGreenLight.position.set(-2.3, 1.4, -1.6);
  root.add(lampGreenLight);

  const cipherBlueLight = new THREE.PointLight(0x3ab6ff, 6, 4.5, 1.6);
  cipherBlueLight.position.set(-3.1, 1.25, -1.2);
  root.add(cipherBlueLight);

  // Dark Parquet Wood Floor (matching Image 2)
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(radius + 0.3, 8),
    new THREE.MeshStandardMaterial({
      map: textures.woodPlanks,
      color: 0x5c422c,
      roughness: 0.52,
      metalness: 0.08,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.rotation.z = Math.PI / 8;
  floor.receiveShadow = true;
  root.add(floor);

  // Domed Mahogany Ceiling
  const ceiling = new THREE.Mesh(
    new THREE.CircleGeometry(radius + 0.3, 8),
    new THREE.MeshStandardMaterial({ map: textures.mahogany, color: 0x3b2416, roughness: 0.75 }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.rotation.z = Math.PI / 8;
  ceiling.position.y = roomH;
  root.add(ceiling);

  // Octagonal Mahogany Bookshelf Walls (8 sides, North side = Zodiac Vault)
  const shelfMat = new THREE.MeshStandardMaterial({ map: textures.bookshelfSpines, roughness: 0.68 });
  const mahoganyMat = new THREE.MeshStandardMaterial({
    map: textures.mahogany,
    color: 0x56321d,
    roughness: 0.5,
  });
  const sideW = 2 * radius * Math.tan(Math.PI / 8);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const wallGroup = new THREE.Group();
    wallGroup.rotation.y = angle;

    // North wall (i === 0) houses the giant circular Zodiac Vault
    if (i === 0) {
      const backFrame = new THREE.Mesh(new THREE.BoxGeometry(sideW, roomH, 0.3), mahoganyMat);
      backFrame.position.set(0, roomH / 2, -radius);
      wallGroup.add(backFrame);
    } else {
      const bookcase = new THREE.Mesh(new THREE.BoxGeometry(sideW, roomH - 0.9, 0.35), shelfMat);
      bookcase.position.set(0, roomH / 2 + 0.35, -radius);
      bookcase.receiveShadow = true;
      wallGroup.add(bookcase);

      // Lower wooden cabinet wainscot
      const wainscot = new THREE.Mesh(new THREE.BoxGeometry(sideW, 1.05, 0.42), mahoganyMat);
      wainscot.position.set(0, 0.525, -radius + 0.05);
      wallGroup.add(wainscot);
    }

    // Ornate Corner Pilaster
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.32, roomH, 0.48), mahoganyMat);
    pilaster.position.set(sideW / 2, roomH / 2, -radius + 0.06);
    wallGroup.add(pilaster);

    // Upper cornice crown
    const crown = new THREE.Mesh(new THREE.BoxGeometry(sideW + 0.2, 0.35, 0.55), mahoganyMat);
    crown.position.set(0, roomH - 0.18, -radius + 0.12);
    wallGroup.add(crown);

    root.add(wallGroup);
  }

  // CENTERPIECE: Giant Circular 4-Lobed Zodiac Vault Wheel on North Wall (Image 2 signature!)
  const vaultGroup = new THREE.Group();
  vaultGroup.position.set(0, 2.35, -radius + 0.26);

  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.16, 12, 40),
    new THREE.MeshStandardMaterial({ color: 0x5c4732, metalness: 0.65, roughness: 0.38 }),
  );
  vaultGroup.add(outerRim);

  const vaultWheel = new THREE.Mesh(
    new THREE.CylinderGeometry(1.68, 1.68, 0.16, 36),
    new THREE.MeshStandardMaterial({
      map: textures.zodiacDial,
      metalness: 0.55,
      roughness: 0.34,
    }),
  );
  vaultWheel.rotation.x = Math.PI / 2;
  vaultGroup.add(vaultWheel);

  // Warm golden passage behind vault once opened
  const passageGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.64, 32),
    new THREE.MeshBasicMaterial({ color: 0xffc773 }),
  );
  passageGlow.position.z = -0.1;
  vaultGroup.add(passageGlow);
  root.add(vaultGroup);

  let doorOpen = ctx.alreadySolved;
  let slideAmount = ctx.alreadySolved ? 3.2 : 0;
  vaultWheel.position.x = slideAmount;

  tagInteractable(
    vaultWheel,
    {
      id: 'l2_zodiac_vault',
      label: 'Zodiac Vault Wheel',
      actionHint: 'Align Zodiac Rings',
      type: 'puzzle',
      puzzleType: 'zodiac_vault',
    },
    interactables,
  );

  // Twin White Marble Busts flanking the Zodiac Vault (matching Image 2!)
  const bustL = createMarbleBust();
  bustL.position.set(-2.35, 0, -4.85);
  bustL.rotation.y = 0.28;
  root.add(bustL);
  tagInteractable(
    bustL,
    {
      id: 'l2_bust_left',
      label: 'Western Marble Bust',
      actionHint: 'Inspect Plinth Carving',
      type: 'clue',
      clue: {
        id: 'clue_l2_busts',
        title: 'Twin Bust Inscriptions',
        levelId: 2,
        excerpt: '“NORTH: STAG of Dawn · WEST: RAM of Iron”',
        body: 'Carved across the twin marble pedestals flanking the Zodiac Vault: "Let the STAG crown the NORTH, and the RAM guard the WEST. Seek the painted Fool to learn what stands to the East and South."',
      },
    },
    interactables,
  );

  const bustR = createMarbleBust();
  bustR.position.set(2.35, 0, -4.85);
  bustR.rotation.y = -0.28;
  root.add(bustR);
  tagInteractable(
    bustR,
    {
      id: 'l2_bust_right',
      label: 'Eastern Marble Bust',
      actionHint: 'Inspect Plinth Carving',
      type: 'inspect',
      inspectText: 'The marble eyes stare directly toward the golden Jester painting on the eastern bookcase.',
    },
    interactables,
  );

  // Golden Jester Mask Painting on the Right/East Bookcase (Image 2 signature!)
  const jesterFrame = new THREE.Group();
  const frameBox = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 1.42, 0.12),
    new THREE.MeshStandardMaterial({ color: 0xb08338, metalness: 0.78, roughness: 0.34 }),
  );
  const canvasMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1.24, 1.24),
    new THREE.MeshStandardMaterial({ map: textures.jesterPainting, roughness: 0.45 }),
  );
  canvasMesh.position.z = 0.065;
  jesterFrame.add(frameBox, canvasMesh);
  jesterFrame.position.set(5.4, 2.0, -2.25);
  jesterFrame.rotation.y = -Math.PI / 2.6;
  root.add(jesterFrame);
  tagInteractable(
    jesterFrame,
    {
      id: 'l2_jester',
      label: 'Golden Jester Portrait',
      actionHint: 'Read Hidden Verse',
      type: 'clue',
      clue: {
        id: 'clue_l2_jester',
        title: 'The Jester’s Riddle',
        levelId: 2,
        excerpt: '“EAST charges the BULL · SOUTH watches the OWL”',
        body: 'Scratched into the gilt frame around the porcelain mask: "When fools play kings, the BULL charges EAST and the nocturnal OWL watches from the SOUTH. Align all four to wake the clock."',
      },
    },
    interactables,
  );

  // Scholar's Carved Wooden Desk (Left Foreground matching Image 2!)
  const deskGroup = new THREE.Group();
  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.12, 1.05), mahoganyMat);
  deskTop.position.y = 0.92;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  const pedL = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.9, 0.92), mahoganyMat);
  pedL.position.set(-0.78, 0.45, 0);
  const pedR = pedL.clone();
  pedR.position.x = 0.78;
  deskGroup.add(deskTop, pedL, pedR);

  // Green Banker's Lamp on Desk
  const lamp = createBankerLamp();
  lamp.position.set(0.68, 0.98, 0.06);
  deskGroup.add(lamp);

  // Glowing Blue Cipher Typewriter Terminal on Desk (Image 2 signature!)
  const cipherMachine = new THREE.Group();
  const cipherBase = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.24, 0.48), mahoganyMat);
  cipherBase.position.y = 0.12;
  const cipherGlowPad = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.26),
    new THREE.MeshStandardMaterial({
      color: 0x3ec6ff,
      emissive: 0x269dff,
      emissiveIntensity: 2.1,
      roughness: 0.2,
    }),
  );
  cipherGlowPad.rotation.x = -Math.PI / 2.4;
  cipherGlowPad.position.set(0, 0.25, 0.12);
  cipherMachine.add(cipherBase, cipherGlowPad);
  cipherMachine.position.set(-0.52, 0.98, 0.05);
  deskGroup.add(cipherMachine);

  // Open Ledger Book
  const book = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.04, 0.32),
    new THREE.MeshStandardMaterial({ map: textures.parchmentNote, roughness: 0.85 }),
  );
  book.position.set(0.14, 1.0, 0.04);
  deskGroup.add(book);

  deskGroup.position.set(-2.55, 0, -1.55);
  deskGroup.rotation.y = 0.34;
  root.add(deskGroup);
  colliders.push({ minX: -3.9, maxX: -1.2, minZ: -2.4, maxZ: -0.7 });

  tagInteractable(
    cipherMachine,
    {
      id: 'l2_cipher_desk',
      label: 'Illuminated Scholar Cipher Desk',
      actionHint: 'Read Cipher Log',
      type: 'clue',
      clue: {
        id: 'clue_l2_cipher',
        title: 'Cipher Desk Entry',
        levelId: 2,
        excerpt: '“Cardinal Zodiac Order: N=Stag, E=Bull, S=Owl, W=Ram.”',
        body: 'The glowing blue runes translate a forgotten research log: "The four cardinal locks on the Zodiac Vault wheel correspond to the manor’s four guardians: North = Stag, East = Bull, South = Owl, West = Ram."',
      },
    },
    interactables,
  );

  const dust = createDustParticles(85, { x: 10, y: 4.2, z: 10 }, 0xf5cc84, 0.038);
  root.add(dust);

  return {
    id: 2,
    root,
    spawnPosition: new THREE.Vector3(0.4, 1.65, 4.4),
    spawnYaw: 0,
    bounds: { minX: -5.3, maxX: 5.3, minZ: -5.55, maxZ: 5.3 },
    colliders,
    interactables,
    bgHex: 0x120c08,
    fogHex: 0x1a110b,
    fogDensity: 0.042,
    footstepSurface: 'wood',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
    },
    exitTriggerZone: { x: 0, z: -5.3, radius: 1.5 },
    update: (dt, elapsed) => {
      mainAmber.intensity = 21 + Math.sin(elapsed * 4.2) * 0.8;
      if (doorOpen) {
        slideAmount = THREE.MathUtils.damp(slideAmount, 3.1, 2.4, dt);
        vaultWheel.position.x = slideAmount;
        vaultWheel.rotation.z = slideAmount * 0.9;
      }
      const pos = dust.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        pos.setY(i, 0.3 + ((pos.getY(i) + dt * 0.05) % 4.1));
      }
      pos.needsUpdate = true;
    },
  };
}

/**
 * LEVEL 3 — THE CLOCK ROOM (Matches Image 3: Horologist Workshop & Grandfather Clock)
 */
export function buildLevel3(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures } = ctx;

  const roomW = 6.8;
  const roomL = 9.2;
  const roomH = 4.6;

  // Warm dusty amber workshop lighting + bright window beam from the right (Image 3!)
  root.add(new THREE.HemisphereLight(0x6d563c, 0x1b130c, 0.72));

  const windowSun = new THREE.SpotLight(0xffd28c, 34, 15, Math.PI / 3.2, 0.65, 1.3);
  windowSun.position.set(3.2, 2.9, -0.6);
  windowSun.target.position.set(-1.2, 0.4, -1.2);
  if (!ctx.isSoftwareGl) {
    windowSun.castShadow = true;
    windowSun.shadow.mapSize.set(512, 512);
  }
  root.add(windowSun, windowSun.target);

  const overheadWarm = new THREE.PointLight(0xffb45c, 12, 12, 1.5);
  overheadWarm.position.set(0, 3.9, 0.8);
  root.add(overheadWarm);

  // Plank Floor, Walls & Beamed Ceiling
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(roomW, roomL),
    new THREE.MeshStandardMaterial({
      map: textures.woodPlanks,
      color: 0x6b5139,
      roughness: 0.65,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.mahogany,
    color: 0x3b2619,
    roughness: 0.78,
  });

  const makeWall = (w: number, h: number, x: number, z: number, ry: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
    m.position.set(x, h / 2, z);
    m.rotation.y = ry;
    m.receiveShadow = true;
    root.add(m);
  };
  makeWall(roomW, roomH, 0, -roomL / 2, 0);
  makeWall(roomW, roomH, 0, roomL / 2, Math.PI);
  makeWall(roomL, roomH, -roomW / 2, 0, Math.PI / 2);
  makeWall(roomL, roomH, roomW / 2, 0, -Math.PI / 2);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomL), wallMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = roomH;
  root.add(ceiling);

  // Right-wall glowing sunlit multi-paned window (matching Image 3!)
  const windowFrame = new THREE.Group();
  const winGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 2.3),
    new THREE.MeshBasicMaterial({ color: 0xffe4ad }),
  );
  windowFrame.add(winGlow);
  const mullionMat = new THREE.MeshStandardMaterial({ color: 0x26180f, roughness: 0.7 });
  for (let i = -1; i <= 1; i++) {
    const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.3, 0.08), mullionMat);
    barV.position.x = i * 0.7;
    const barH = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.06, 0.08), mullionMat);
    barH.position.y = i * 0.72;
    windowFrame.add(barV, barH);
  }
  windowFrame.position.set(roomW / 2 - 0.04, 2.35, -0.8);
  windowFrame.rotation.y = -Math.PI / 2;
  root.add(windowFrame);

  // Left & Right Clockmaker Workbenches + Shelving packed with brass gears
  const benchMat = new THREE.MeshStandardMaterial({
    map: textures.mahogany,
    color: 0x5c3c24,
    roughness: 0.62,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a448,
    metalness: 0.88,
    roughness: 0.25,
  });

  [-1, 1].forEach((side) => {
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.96, 5.8), benchMat);
    bench.position.set(side * 2.78, 0.48, -0.5);
    bench.castShadow = true;
    bench.receiveShadow = true;
    root.add(bench);

    // Decorative wall shelves on left wall
    if (side === -1) {
      for (let sy = 1.65; sy <= 3.15; sy += 0.75) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.06, 5.4), benchMat);
        shelf.position.set(-3.1, sy, -0.5);
        root.add(shelf);
      }
    }

    // Scattered decorative brass gears on both benches
    for (let g = 0; g < 6; g++) {
      const gear = createBrassGear(0.18 + (g % 3) * 0.08, 10 + (g % 3) * 4, 0.04, brassMat);
      gear.position.set(side * 2.55, 1.02 + (g % 2) * 0.16, -2.8 + g * 0.95);
      gear.rotation.x = g % 2 === 0 ? Math.PI / 2 : 0.2;
      gear.rotation.y = g * 0.7;
      root.add(gear);
    }
  });
  colliders.push({ minX: -3.4, maxX: -2.05, minZ: -3.6, maxZ: 2.6 });
  colliders.push({ minX: 2.05, maxX: 3.4, minZ: -3.6, maxZ: 2.6 });

  // CENTERPIECE: Towering Mahogany Grandfather Clock (Image 3 exact centerpiece!)
  const clockObj = createGrandfatherClock(textures.mahogany, textures.clockFace);
  clockObj.group.position.set(0, 0, -3.55);
  root.add(clockObj.group);

  // Hidden Secret Laboratory passage behind the grandfather clock
  const secretDoorBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(1.35, 3.0),
    new THREE.MeshBasicMaterial({ color: 0x26d8a6 }),
  );
  secretDoorBackdrop.position.set(0, 1.5, -roomL / 2 + 0.04);
  root.add(secretDoorBackdrop);

  let doorOpen = ctx.alreadySolved;
  let clockOffsetX = ctx.alreadySolved ? 1.75 : 0;
  clockObj.group.position.x = clockOffsetX;
  if (ctx.alreadySolved) {
    clockObj.hourHand.rotation.z = -(11.75 / 12) * Math.PI * 2;
    clockObj.minuteHand.rotation.z = -(45 / 60) * Math.PI * 2;
  }

  tagInteractable(
    clockObj.group,
    {
      id: 'l3_grandfather_clock',
      label: 'Grandfather Clock Mechanism',
      actionHint: 'Calibrate Clockwork',
      type: 'puzzle',
      puzzleType: 'clock_calibration',
      requiredItemId: 'item_l3_brass_gear',
    },
    interactables,
  );

  // INTERACTABLE 1: Pick up the Golden Escapement Gear on the Right Workbench
  if (!ctx.collectedItemIds.has('item_l3_brass_gear')) {
    const pickupGear = createBrassGear(0.24, 16, 0.055, new THREE.MeshStandardMaterial({
      color: 0xffd56e,
      emissive: 0x805510,
      emissiveIntensity: 0.7,
      metalness: 0.95,
      roughness: 0.18,
    }));
    pickupGear.position.set(2.38, 1.08, 1.15);
    pickupGear.rotation.x = Math.PI / 2;
    root.add(pickupGear);

    tagInteractable(
      pickupGear,
      {
        id: 'l3_escapement_gear',
        label: 'Golden Escapement Gear',
        actionHint: 'Pick Up Brass Gear',
        type: 'pickup',
        item: {
          id: 'item_l3_brass_gear',
          name: 'Golden Escapement Gear',
          description: 'A precision 16-tooth brass escapement wheel missing from the grandfather clock.',
          levelId: 3,
          icon: 'gear',
        },
      },
      interactables,
    );
  }

  // INTERACTABLE 2: Stacked Antique Horology Tomes on Left Foreground Floor (matching Image 3!)
  const tomeStack = new THREE.Group();
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x6b4528, roughness: 0.82 });
  const pageMat = new THREE.MeshStandardMaterial({ map: textures.parchmentNote, roughness: 0.88 });
  for (let i = 0; i < 3; i++) {
    const cover = new THREE.Mesh(new THREE.BoxGeometry(0.56 - i * 0.05, 0.11, 0.42 - i * 0.03), leatherMat);
    cover.position.set(i * 0.04, 0.06 + i * 0.115, i * -0.04);
    cover.rotation.y = (i - 1) * 0.24;
    cover.castShadow = true;
    tomeStack.add(cover);
  }
  const openPage = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.03, 0.34), pageMat);
  openPage.position.set(0.52, 0.03, 0.15);
  openPage.rotation.y = 0.3;
  tomeStack.add(openPage);
  tomeStack.position.set(-1.35, 0, 1.6);
  root.add(tomeStack);

  tagInteractable(
    tomeStack,
    {
      id: 'l3_horology_tomes',
      label: 'Stacked Horology Tomes',
      actionHint: 'Read Ritual Time',
      type: 'clue',
      clue: {
        id: 'clue_l3_tomes',
        title: 'Horologist’s Marginalia',
        levelId: 3,
        excerpt: '“Fifteen minutes before midnight — 11:45 — opens the sub-level.”',
        body: 'Inscribed across a diagram of concentric gears: "Once the 16-tooth Golden Escapement Gear is restored to the central tower, turn the Roman dial to precisely 11:45—fifteen minutes before midnight—to disengage the floor latch."',
      },
    },
    interactables,
  );

  // Floating sunlit dust motes
  const dust = createDustParticles(100, { x: roomW - 0.8, y: roomH - 0.6, z: roomL - 1.2 }, 0xffdca0, 0.042);
  root.add(dust);

  return {
    id: 3,
    root,
    spawnPosition: new THREE.Vector3(0, 1.65, 3.4),
    spawnYaw: 0,
    bounds: { minX: -2.9, maxX: 2.9, minZ: -4.25, maxZ: 3.9 },
    colliders,
    interactables,
    bgHex: 0x130e0a,
    fogHex: 0x1e160f,
    fogDensity: 0.052,
    footstepSurface: 'wood',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
      clockObj.hourHand.rotation.z = -(11.75 / 12) * Math.PI * 2;
      clockObj.minuteHand.rotation.z = -(45 / 60) * Math.PI * 2;
    },
    exitTriggerZone: { x: 0, z: -4.1, radius: 1.4 },
    update: (dt) => {
      const gearSpeed = doorOpen ? 1.4 : 0.22;
      clockObj.gears.forEach((g, idx) => {
        g.rotation.z += dt * gearSpeed * (idx % 2 === 0 ? 1 : -1.25);
      });
      if (doorOpen) {
        clockOffsetX = THREE.MathUtils.damp(clockOffsetX, 1.75, 2.2, dt);
        clockObj.group.position.x = clockOffsetX;
      }
      const pos = dust.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let x = pos.getX(i) - dt * 0.05;
        if (x < -roomW / 2 + 0.5) x = roomW / 2 - 0.5;
        pos.setX(i, x);
      }
      pos.needsUpdate = true;
    },
  };
}
