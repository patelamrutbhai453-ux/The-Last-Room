import * as THREE from 'three';
import {
  createCrystalCluster,
  createDustParticles,
  createHoodedGuardian,
  createLabFlask,
  tagInteractable,
} from '../props';
import type { BuiltLevel, ColliderBox, LevelBuildContext } from './types';

/**
 * LEVEL 4 — THE SECRET LABORATORY (Matches Image 4: Emerald & Cyan Alchemical Lab)
 */
export function buildLevel4(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures, isSoftwareGl } = ctx;

  const roomW = 8.6;
  const roomL = 10.6;
  const roomH = 4.6;

  // Signature emerald & cyan bioluminescent laboratory lighting (Image 4!)
  root.add(new THREE.HemisphereLight(0x3ce6c6, 0x0b1c19, 0.75));

  const domeLampLight = new THREE.SpotLight(0xd2fff3, 28, 12, Math.PI / 2.8, 0.5, 1.4);
  domeLampLight.position.set(-1.3, 3.0, 1.1);
  domeLampLight.target.position.set(-1.3, 0.8, 1.1);
  if (!isSoftwareGl) {
    domeLampLight.castShadow = true;
    domeLampLight.shadow.mapSize.set(512, 512);
  }
  root.add(domeLampLight, domeLampLight.target);

  const hoodLight1 = new THREE.PointLight(0x2cf2c2, 18, 11, 1.4);
  hoodLight1.position.set(1.2, 3.2, -2.6);
  root.add(hoodLight1);

  const hoodLight2 = new THREE.PointLight(0x32d6ff, 14, 10, 1.5);
  hoodLight2.position.set(-1.6, 3.2, -2.8);
  root.add(hoodLight2);

  // Grimy Industrial Concrete Floor & Walls
  const concreteMat = new THREE.MeshStandardMaterial({
    map: textures.labConcrete,
    roughness: 0.58,
    metalness: 0.16,
  });
  const steelMat = new THREE.MeshStandardMaterial({
    color: 0x263838,
    roughness: 0.42,
    metalness: 0.72,
  });

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomL), concreteMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(roomW, roomL), concreteMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = roomH;
  root.add(ceiling);

  const addWall = (w: number, h: number, x: number, z: number, ry: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), concreteMat);
    m.position.set(x, h / 2, z);
    m.rotation.y = ry;
    m.receiveShadow = true;
    root.add(m);
  };
  addWall(roomW, roomH, 0, -roomL / 2, 0);
  addWall(roomW, roomH, 0, roomL / 2, Math.PI);
  addWall(roomL, roomH, -roomW / 2, 0, Math.PI / 2);
  addWall(roomL, roomH, roomW / 2, 0, -Math.PI / 2);

  // Barred Industrial Window on Left Wall (matching Image 4!)
  const winGroup = new THREE.Group();
  const winPane = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.9),
    new THREE.MeshBasicMaterial({ color: 0xa6f7eb }),
  );
  winGroup.add(winPane);
  for (let i = -5; i <= 5; i++) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.9, 6), steelMat);
    bar.position.set(i * 0.23, 0, 0.04);
    winGroup.add(bar);
  }
  winGroup.position.set(-roomW / 2 + 0.05, 2.55, 0.8);
  winGroup.rotation.y = Math.PI / 2;
  root.add(winGroup);

  // Foreground Round Metal Table under Heavy Dome Lamp (Image 4 focal composition!)
  const roundTable = new THREE.Group();
  const tableDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.09, 28), steelMat);
  tableDisc.position.y = 0.94;
  tableDisc.castShadow = true;
  tableDisc.receiveShadow = true;
  const tablePed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.56, 0.94, 16), steelMat);
  tablePed.position.y = 0.47;
  roundTable.add(tableDisc, tablePed);

  // Decorative emerald volumetric flasks on the round table
  const f1 = createLabFlask(0x18e06c, 1.05, isSoftwareGl);
  f1.position.set(-0.35, 0.985, 0.12);
  const f2 = createLabFlask(0x28f2b4, 0.82, isSoftwareGl);
  f2.position.set(0.18, 0.985, 0.25);
  const f3 = createLabFlask(0x19c956, 1.15, isSoftwareGl);
  f3.position.set(0.44, 0.985, -0.22);
  roundTable.add(f1, f2, f3);
  roundTable.position.set(-1.3, 0, 1.1);
  root.add(roundTable);
  colliders.push({ minX: -2.6, maxX: 0.05, minZ: -0.2, maxZ: 2.4 });

  // Heavy Hanging Industrial Dome Lamp directly above the round table
  const domeGroup = new THREE.Group();
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.45, 8), steelMat);
  cord.position.y = 3.88;
  const shade = new THREE.Mesh(
    new THREE.SphereGeometry(0.46, 20, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    steelMat,
  );
  shade.position.y = 2.95;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 12),
    new THREE.MeshBasicMaterial({ color: 0xe6fff9 }),
  );
  bulb.position.y = 2.98;
  domeGroup.add(cord, shade, bulb);
  domeGroup.position.set(-1.3, 0, 1.1);
  root.add(domeGroup);

  // INTERACTABLE 1: Pick up the Emerald Catalyst Vial on the round table
  if (!ctx.collectedItemIds.has('item_l4_catalyst')) {
    const catalystVial = createLabFlask(0x52ff7f, 0.92, isSoftwareGl);
    catalystVial.position.set(-1.3, 0.99, 1.55);
    root.add(catalystVial);
    tagInteractable(
      catalystVial,
      {
        id: 'l4_catalyst_vial',
        label: 'Emerald Catalyst Vial',
        actionHint: 'Pick Up Catalyst Vial',
        type: 'pickup',
        item: {
          id: 'item_l4_catalyst',
          name: 'Emerald Catalyst Vial',
          description: 'Glowing concentrated alchemical reagent needed to prime the synthesis console.',
          levelId: 4,
          icon: 'vial',
        },
      },
      interactables,
    );
  }

  // Rear Long Steel Synthesis Bench + Two Glowing Cyan Overhead Fume Hoods (Image 4!)
  const bench = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.96, 1.25), steelMat);
  bench.position.set(0.3, 0.48, -2.55);
  bench.castShadow = true;
  bench.receiveShadow = true;
  root.add(bench);
  colliders.push({ minX: -2.0, maxX: 2.6, minZ: -3.3, maxZ: -1.8 });

  // Glowing cyan overhead fume hood fixtures
  const hoodGlowMat = new THREE.MeshBasicMaterial({ color: 0x5fffe0 });
  [-1.15, 1.35].forEach((hx) => {
    const hood = new THREE.Group();
    const duct = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.2, 0.45), steelMat);
    duct.position.y = 4.0;
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.18, 1.1), steelMat);
    canopy.position.y = 3.32;
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.9), hoodGlowMat);
    panel.rotation.x = Math.PI / 2;
    panel.position.y = 3.22;
    hood.add(duct, canopy, panel);
    hood.position.set(hx, 0, -2.55);
    root.add(hood);
  });

  // Row of glowing cyan/emerald flasks on the rear synthesis bench
  for (let i = 0; i < 6; i++) {
    const fl = createLabFlask(i % 2 === 0 ? 0x2df5c8 : 0x26e676, 0.72 + (i % 3) * 0.14, isSoftwareGl);
    fl.position.set(-1.35 + i * 0.65, 0.96, -2.55 + (i % 2 === 0 ? 0.18 : -0.18));
    root.add(fl);
  }

  // INTERACTABLE 2: Lab Synthesis Ledger on Left End of Rear Bench
  const ledger = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.05, 0.34),
    new THREE.MeshStandardMaterial({ map: textures.parchmentNote, roughness: 0.85 }),
  );
  ledger.position.set(-1.45, 0.99, -2.18);
  ledger.rotation.y = 0.22;
  root.add(ledger);
  tagInteractable(
    ledger,
    {
      id: 'l4_ledger',
      label: 'Alchemical Synthesis Ledger',
      actionHint: 'Read Formula Ratios',
      type: 'clue',
      clue: {
        id: 'clue_l4_formula',
        title: 'Catalyst Synthesis Ratios',
        levelId: 4,
        excerpt: '“Aether 70% · Verdigris 40% · Lumen 90%”',
        body: 'Stained in emerald ink: "To open the bedrock bulkhead without destabilizing the subterranean portal, prime the synthesis bench with the Emerald Catalyst Vial and balance the valves to: Aether = 70%, Verdigris = 40%, Lumen = 90%."',
      },
    },
    interactables,
  );

  // INTERACTABLE 3: Synthesis Console on Right End of Rear Bench
  const consoleGroup = new THREE.Group();
  const consoleBox = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.38, 0.44), steelMat);
  consoleBox.position.y = 0.19;
  const screen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.68, 0.22),
    new THREE.MeshBasicMaterial({ color: 0x3ef7c9 }),
  );
  screen.position.set(0, 0.24, 0.225);
  consoleGroup.add(consoleBox, screen);
  consoleGroup.position.set(1.45, 0.96, -2.18);
  root.add(consoleGroup);
  tagInteractable(
    consoleGroup,
    {
      id: 'l4_synthesis_console',
      label: 'Reagent Synthesis Console',
      actionHint: 'Synthesize Catalyst',
      type: 'puzzle',
      puzzleType: 'lab_reagents',
      requiredItemId: 'item_l4_catalyst',
    },
    interactables,
  );

  // Metal Wall Ladder on the Right (matching Image 4 right foreground!)
  const ladder = new THREE.Group();
  [-0.24, 0.24].forEach((rx) => {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 4.4, 8), steelMat);
    rail.position.set(rx, 2.2, 0);
    ladder.add(rail);
  });
  for (let ry = 0.4; ry < 4.2; ry += 0.42) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.48, 8), steelMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.y = ry;
    ladder.add(rung);
  }
  ladder.position.set(roomW / 2 - 0.16, 0, 1.4);
  ladder.rotation.y = -Math.PI / 2;
  root.add(ladder);

  // Retractable Steel Containment Blast Door at North Wall
  const blastDoor = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 3.0, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x1c2b2c, metalness: 0.82, roughness: 0.36 }),
  );
  blastDoor.position.set(0, 1.5, -roomL / 2 + 0.14);
  root.add(blastDoor);

  const cavernGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.0, 2.9),
    new THREE.MeshBasicMaterial({ color: 0x38d0ff }),
  );
  cavernGlow.position.set(0, 1.45, -roomL / 2 + 0.02);
  root.add(cavernGlow);

  let doorOpen = ctx.alreadySolved;
  let doorY = ctx.alreadySolved ? 4.2 : 1.5;
  blastDoor.position.y = doorY;

  const mistParticles = createDustParticles(95, { x: roomW - 0.8, y: roomH - 0.6, z: roomL - 1.0 }, 0x4ef5c8, 0.048);
  root.add(mistParticles);

  return {
    id: 4,
    root,
    spawnPosition: new THREE.Vector3(0.5, 1.65, 4.2),
    spawnYaw: 0.15,
    bounds: { minX: -3.7, maxX: 3.7, minZ: -4.8, maxZ: 4.6 },
    colliders,
    interactables,
    bgHex: 0x061614,
    fogHex: 0x0a2420,
    fogDensity: 0.052,
    footstepSurface: 'metal',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
    },
    exitTriggerZone: { x: 0, z: -4.65, radius: 1.5 },
    update: (dt, elapsed) => {
      hoodLight1.intensity = 17.5 + Math.sin(elapsed * 9.2) * 1.1;
      const targetY = doorOpen ? 4.25 : 1.5;
      doorY = THREE.MathUtils.damp(doorY, targetY, 2.6, dt);
      blastDoor.position.y = doorY;

      const pos = mistParticles.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * 0.12;
        if (y > roomH - 0.4) y = 0.2;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    },
  };
}

/**
 * LEVEL 5 — THE UNDERGROUND CHAMBER (Matches Image 5: Ancient Stargate Cavern)
 */
export function buildLevel5(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures, isSoftwareGl } = ctx;

  // Dramatic subterranean cavern lighting: cool daylight mist upper-left + electric cyan portal glow
  root.add(new THREE.HemisphereLight(0x6da7bf, 0x151e29, 0.85));

  const portalLight = new THREE.PointLight(0x3ad8ff, 38, 22, 1.35);
  portalLight.position.set(0, 3.8, -5.2);
  if (!isSoftwareGl) {
    portalLight.castShadow = true;
    portalLight.shadow.mapSize.set(512, 512);
  }
  root.add(portalLight);

  const leftCrystalLight = new THREE.PointLight(0x4be6ff, 12, 9, 1.6);
  leftCrystalLight.position.set(-4.6, 1.4, 2.6);
  root.add(leftCrystalLight);

  const rightCrystalLight = new THREE.PointLight(0x4be6ff, 12, 9, 1.6);
  rightCrystalLight.position.set(4.6, 1.4, 1.8);
  root.add(rightCrystalLight);

  const rockMat = new THREE.MeshStandardMaterial({
    map: textures.cavernRock,
    roughness: 0.9,
    metalness: 0.06,
  });

  // Cavern Flagstone Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(16, 18), rockMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Sculpted jagged rock perimeter cliffs & cavern dome (natural stone outcrops, not flat box walls!)
  const cliffGeo = new THREE.DodecahedronGeometry(2.4, 1);
  for (let i = 0; i < 18; i++) {
    const angle = (i / 18) * Math.PI * 2;
    const rx = Math.cos(angle) * 7.8;
    const rz = Math.sin(angle) * 8.6;
    if (rz < -5.8 && Math.abs(rx) < 3.6) continue; // Keep clear for the Stargate monument
    const rock = new THREE.Mesh(cliffGeo, rockMat);
    rock.position.set(rx, 2.2 + (i % 3) * 1.4, rz);
    rock.scale.set(1.3, 2.4 + (i % 2) * 0.8, 1.2);
    rock.rotation.set(i * 0.4, i * 0.9, 0.2);
    root.add(rock);
  }

  // Hanging Stalactites overhead (matching Image 5!)
  for (let i = 0; i < 14; i++) {
    const st = new THREE.Mesh(new THREE.ConeGeometry(0.35 + (i % 3) * 0.16, 1.9 + (i % 4) * 0.5, 7), rockMat);
    st.rotation.x = Math.PI;
    st.position.set(((i % 5) - 2) * 2.5, 7.2, -5.5 + Math.floor(i / 5) * 4.2);
    root.add(st);
  }

  // Carved Ancient Stone Sarcophagi / Altars scattered across cavern floor (Image 5!)
  const altarMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneBlocks,
    color: 0x625a4d,
    roughness: 0.82,
  });
  const altarPositions: [number, number, number][] = [
    [-2.8, 0.38, 1.8],
    [2.6, 0.38, 2.1],
    [0.1, 0.35, 0.3],
    [-3.1, 0.38, -2.1],
    [3.3, 0.38, -1.6],
  ];
  altarPositions.forEach(([ax, ay, az], idx) => {
    const altar = new THREE.Mesh(new THREE.BoxGeometry(1.7, ay * 2, 1.05), altarMat);
    altar.position.set(ax, ay, az);
    altar.rotation.y = (idx % 2 === 0 ? 0.12 : -0.15);
    altar.castShadow = true;
    altar.receiveShadow = true;
    root.add(altar);
  });

  // Glowing Cyan Crystal Pedestals flanking the chamber
  const crysR = createCrystalCluster(0x4ae8ff);
  crysR.position.set(4.6, 0, 1.8);
  root.add(crysR);

  // INTERACTABLE 1: Left Glowing Resonance Crystal Pickup
  const crysL = createCrystalCluster(0x63f2ff);
  crysL.position.set(-4.6, 0, 2.6);
  root.add(crysL);
  if (!ctx.collectedItemIds.has('item_l5_crystal')) {
    tagInteractable(
      crysL,
      {
        id: 'l5_crystal_pickup',
        label: 'Luminous Resonance Crystal',
        actionHint: 'Take Resonance Crystal',
        type: 'pickup',
        item: {
          id: 'item_l5_crystal',
          name: 'Resonance Crystal',
          description: 'A humming subterranean quartz shard that energizes the Stargate rune ring.',
          levelId: 5,
          icon: 'crystal',
        },
      },
      interactables,
    );
  }

  // INTERACTABLE 2: Central Carved Rune Obelisk with Glowing Blue Core (Image 5 foreground!)
  const obelisk = new THREE.Group();
  const obBody = new THREE.Mesh(new THREE.BoxGeometry(0.92, 1.75, 0.92), altarMat);
  obBody.position.y = 0.875;
  obBody.castShadow = true;
  const obRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.24, 0.045, 10, 24),
    new THREE.MeshStandardMaterial({
      color: 0x54e8ff,
      emissive: 0x26c6ff,
      emissiveIntensity: 2.0,
    }),
  );
  obRing.position.set(0, 1.05, 0.48);
  obelisk.add(obBody, obRing);
  obelisk.position.set(-2.35, 0, 0.25);
  obelisk.rotation.y = 0.42;
  root.add(obelisk);
  colliders.push({ minX: -3.0, maxX: -1.7, minZ: -0.4, maxZ: 0.9 });

  tagInteractable(
    obelisk,
    {
      id: 'l5_rune_obelisk',
      label: 'Carved Rune Obelisk',
      actionHint: 'Decipher Portal Sequence',
      type: 'clue',
      clue: {
        id: 'clue_l5_obelisk',
        title: 'Obelisk Conduit Order',
        levelId: 5,
        excerpt: '“STAR -> TIDE -> ECLIPSE -> CROWN”',
        body: 'Glowing cyan hieroglyphs pulse across the obelisk face: "Channel the Resonance Crystal into the Great Ring and ignite the four conduits in celestial succession: 1. STAR, 2. TIDE, 3. ECLIPSE, 4. CROWN."',
      },
    },
    interactables,
  );

  // Broad Carved Stone Steps leading up to the Colossal Circular Stargate (Image 5!)
  for (let s = 0; s < 5; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.22, 0.65), altarMat);
    step.position.set(0, 0.11 + s * 0.14, -3.4 - s * 0.55);
    step.receiveShadow = true;
    root.add(step);
  }

  // CENTERPIECE: Colossal Circular Hieroglyphic Stargate Ring & Cosmic Vortex (Image 5!)
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 3.6, -6.5);

  // Monumental carved flanking pillars
  const pillarGeo = new THREE.BoxGeometry(1.4, 7.6, 1.4);
  const pilL = new THREE.Mesh(pillarGeo, altarMat);
  pilL.position.set(-4.3, 0, 0);
  const pilR = pilL.clone();
  pilR.position.x = 4.3;
  gateGroup.add(pilL, pilR);

  // Giant engraved Torus Stargate Ring
  const stargateMesh = new THREE.Mesh(
    new THREE.TorusGeometry(3.25, 0.56, 16, 48),
    new THREE.MeshStandardMaterial({
      map: textures.stargateRing,
      roughness: 0.52,
      metalness: 0.35,
    }),
  );
  gateGroup.add(stargateMesh);

  // Swirling Luminous Cyan-Violet Portal Vortex Plane
  const vortexMat = new THREE.MeshBasicMaterial({
    map: textures.portalVortex,
    transparent: true,
    opacity: ctx.alreadySolved ? 0.96 : 0.45,
    side: THREE.DoubleSide,
  });
  const vortexMesh = new THREE.Mesh(new THREE.CircleGeometry(2.85, 40), vortexMat);
  gateGroup.add(vortexMesh);
  root.add(gateGroup);

  let doorOpen = ctx.alreadySolved;

  tagInteractable(
    gateGroup,
    {
      id: 'l5_stargate',
      label: 'Ancient Stargate Portal',
      actionHint: 'Ignite Portal Glyphs',
      type: 'puzzle',
      puzzleType: 'stargate_runes',
      requiredItemId: 'item_l5_crystal',
    },
    interactables,
  );

  // Floating luminous cyan energy spores
  const spores = createDustParticles(120, { x: 12, y: 6.5, z: 12 }, 0x54ecff, 0.065);
  root.add(spores);

  return {
    id: 5,
    root,
    spawnPosition: new THREE.Vector3(0, 1.65, 5.4),
    spawnYaw: 0,
    bounds: { minX: -5.8, maxX: 5.8, minZ: -6.1, maxZ: 6.2 },
    colliders,
    interactables,
    bgHex: 0x0b1620,
    fogHex: 0x142634,
    fogDensity: 0.036,
    footstepSurface: 'stone',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
    },
    exitTriggerZone: { x: 0, z: -5.6, radius: 1.9 },
    update: (dt, elapsed) => {
      const spinSpeed = doorOpen ? 0.85 : 0.16;
      vortexMesh.rotation.z -= dt * spinSpeed;
      vortexMat.opacity = THREE.MathUtils.damp(vortexMat.opacity, doorOpen ? 0.98 : 0.42, 2.5, dt);
      portalLight.intensity = (doorOpen ? 48 : 26) + Math.sin(elapsed * 3.5) * 4;
      stargateMesh.rotation.z = doorOpen ? Math.sin(elapsed * 0.5) * 0.06 : 0;

      const pos = spores.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * 0.18;
        if (y > 6.5) y = 0.25;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    },
  };
}

/**
 * LEVEL 6 — THE LAST ROOM (Matches Image 6: Monumental Golden Vault Sanctum & Hooded Guardian)
 */
export function buildLevel6(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures, isSoftwareGl } = ctx;

  const hallW = 9.4;
  const hallL = 14.4;
  const hallH = 7.4;

  // Dramatic golden backlit sanctuary illumination (Image 6!)
  root.add(new THREE.HemisphereLight(0xf5cf86, 0x261a0c, 0.72));

  const goldenHaloLight = new THREE.SpotLight(0xffd77a, 62, 24, Math.PI / 2.6, 0.55, 1.2);
  goldenHaloLight.position.set(0, 4.2, -6.5);
  goldenHaloLight.target.position.set(0, 0, 5.0);
  if (!isSoftwareGl) {
    goldenHaloLight.castShadow = true;
    goldenHaloLight.shadow.mapSize.set(1024, 1024);
    goldenHaloLight.shadow.bias = -0.0008;
  }
  root.add(goldenHaloLight, goldenHaloLight.target);

  const warmGlow = new THREE.PointLight(0xffc95c, 26, 16, 1.35);
  warmGlow.position.set(0, 2.5, -5.8);
  root.add(warmGlow);

  // Ceremonial Geometric Inlaid Stone Floor (Image 6!)
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(hallW, hallL),
    new THREE.MeshStandardMaterial({
      map: textures.ceremonialFloor,
      roughness: 0.48,
      metalness: 0.22,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Dressed Sandstone Block Walls & High Vaulted Ceiling
  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneBlocks,
    roughness: 0.84,
    metalness: 0.06,
  });

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(hallL, hallH), sandstoneMat);
  leftWall.position.set(-hallW / 2, hallH / 2, 0);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.receiveShadow = true;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(hallL, hallH), sandstoneMat);
  rightWall.position.set(hallW / 2, hallH / 2, 0);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.receiveShadow = true;
  root.add(rightWall);

  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallH), sandstoneMat);
  backWall.position.set(0, hallH / 2, hallL / 2);
  backWall.rotation.y = Math.PI;
  root.add(backWall);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(hallW, hallL), sandstoneMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = hallH;
  root.add(ceiling);

  // Towering Carved Sandstone Pilasters on Left & Right Walls (matching Image 6!)
  const pilasterZ = [-3.6, 0.8, 4.6];
  pilasterZ.forEach((pz, idx) => {
    [-1, 1].forEach((side) => {
      const pil = new THREE.Group();
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 1.05), sandstoneMat);
      plinth.position.y = 0.36;
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(0.72, hallH - 1.1, 0.78), sandstoneMat);
      shaft.position.y = hallH / 2 + 0.15;
      shaft.castShadow = true;
      shaft.receiveShadow = true;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.45, 1.08), sandstoneMat);
      cap.position.y = hallH - 0.25;
      pil.add(plinth, shaft, cap);
      pil.position.set(side * (hallW / 2 - 0.38), 0, pz);
      root.add(pil);

      // Make the front-left and front-right pilasters interactive clues
      if (idx === 1 && side === -1) {
        tagInteractable(
          pil,
          {
            id: 'l6_pilaster_left',
            label: 'Carved Left Pilaster',
            actionHint: 'Read Sanctuary Tablet',
            type: 'clue',
            clue: {
              id: 'clue_l6_left',
              title: 'First Pillar of the Sanctum',
              levelId: 6,
              excerpt: '“Upper Left: ALL-SEEING TRIANGLE · Upper Right: EIGHT-SPOKED WHEEL”',
              body: 'Chiseled in ancient gold-leaf relief: "Three seals bind The Last Room against the midnight tide. Set the Upper Left to the ALL-SEEING TRIANGLE, and the Upper Right to the EIGHT-SPOKED WHEEL."',
            },
          },
          interactables,
        );
      }
      if (idx === 1 && side === 1) {
        tagInteractable(
          pil,
          {
            id: 'l6_pilaster_right',
            label: 'Carved Right Pilaster',
            actionHint: 'Read Sanctuary Tablet',
            type: 'clue',
            clue: {
              id: 'clue_l6_right',
              title: 'Second Pillar of the Sanctum',
              levelId: 6,
              excerpt: '“Center Seal: AWAKENING EYE — Speak to the Guardian.”',
              body: 'The inscription concludes: "Crown the Center Seal with the AWAKENING EYE. Then face the Hooded Guardian—for the voice on your radio was your own."',
            },
          },
          interactables,
        );
      }
    });
  });

  // CENTERPIECE: Enormous Double Golden-Bronze Embossed Vault Door (Image 6!)
  const doorFrame = new THREE.Group();
  doorFrame.position.set(0, 0, -hallL / 2 + 0.2);

  // Brilliant Dawn Light radiating from behind the golden door
  const dawnBackdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 6.8),
    new THREE.MeshBasicMaterial({ color: 0xfff3c9 }),
  );
  dawnBackdrop.position.set(0, 3.4, -0.3);
  doorFrame.add(dawnBackdrop);

  // Split UV textures for Left & Right huge golden doors
  const doorMat = new THREE.MeshStandardMaterial({
    map: textures.goldenVaultDoor,
    metalness: 0.78,
    roughness: 0.28,
    emissive: 0x5c3d0e,
    emissiveIntensity: 0.35,
  });

  const leftLeafPivot = new THREE.Group();
  leftLeafPivot.position.set(-2.55, 0, 0);
  const leftGeo = new THREE.BoxGeometry(2.55, 6.5, 0.26);
  const leftDoor = new THREE.Mesh(leftGeo, doorMat);
  leftDoor.position.set(1.275, 3.25, 0);
  leftDoor.castShadow = true;
  leftLeafPivot.add(leftDoor);

  const rightLeafPivot = new THREE.Group();
  rightLeafPivot.position.set(2.55, 0, 0);
  const rightGeo = new THREE.BoxGeometry(2.55, 6.5, 0.26);
  const rightDoor = new THREE.Mesh(rightGeo, doorMat);
  rightDoor.position.set(-1.275, 3.25, 0);
  rightDoor.castShadow = true;
  rightLeafPivot.add(rightDoor);

  doorFrame.add(leftLeafPivot, rightLeafPivot);
  root.add(doorFrame);

  // Dramatic Hooded Guardian Silhouette standing center before the golden door (Image 6!)
  const guardian = createHoodedGuardian();
  guardian.position.set(0, 0, -4.5);
  root.add(guardian);
  colliders.push({ minX: -0.65, maxX: 0.65, minZ: -5.1, maxZ: -3.9 });

  tagInteractable(
    guardian,
    {
      id: 'l6_guardian',
      label: 'The Hooded Guardian',
      actionHint: 'Confront Guardian & Unlock Vault',
      type: 'puzzle',
      puzzleType: 'final_sigils',
    },
    interactables,
  );
  tagInteractable(
    doorFrame,
    {
      id: 'l6_vault_door',
      label: 'The Golden Vault Door',
      actionHint: 'Align Final Seals',
      type: 'puzzle',
      puzzleType: 'final_sigils',
    },
    interactables,
  );

  let doorOpen = ctx.alreadySolved;
  let openAngle = ctx.alreadySolved ? 1.25 : 0;
  leftLeafPivot.rotation.y = -openAngle;
  rightLeafPivot.rotation.y = openAngle;

  // Golden sunlit dust motes drifting across the hall
  const goldenDust = createDustParticles(110, { x: hallW - 1.2, y: hallH - 1.0, z: hallL - 1.4 }, 0xffe094, 0.05);
  root.add(goldenDust);

  return {
    id: 6,
    root,
    spawnPosition: new THREE.Vector3(0, 1.65, 5.2),
    spawnYaw: 0,
    bounds: { minX: -3.85, maxX: 3.85, minZ: -6.0, maxZ: 6.2 },
    colliders,
    interactables,
    bgHex: 0x1a1308,
    fogHex: 0x2a1f0e,
    fogDensity: 0.032,
    footstepSurface: 'stone',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
    },
    exitTriggerZone: { x: 0, z: -5.85, radius: 1.8 },
    update: (dt, elapsed) => {
      warmGlow.intensity = 25 + Math.sin(elapsed * 2.2) * 3.0;
      guardian.position.y = Math.sin(elapsed * 1.4) * 0.025;
      const targetAngle = doorOpen ? 1.28 : 0;
      openAngle = THREE.MathUtils.damp(openAngle, targetAngle, 1.8, dt);
      leftLeafPivot.rotation.y = -openAngle;
      rightLeafPivot.rotation.y = openAngle;

      const pos = goldenDust.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) + dt * 0.09;
        if (y > hallH - 0.6) y = 0.25;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    },
  };
}
