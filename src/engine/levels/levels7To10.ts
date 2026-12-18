import * as THREE from 'three';
import {
  createChandelier,
  createCrystalCluster,
  createDustParticles,
  createPottedFern,
  tagInteractable,
} from '../props';
import type { BuiltLevel, ColliderBox, LevelBuildContext } from './types';

/**
 * LEVEL 7 — THE FLOODED CONSERVATORY (Shattered Victorian Greenhouse)
 */
export function buildLevel7(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures, isSoftwareGl } = ctx;

  const w = 8.4;
  const l = 13.4;
  const h = 5.2;

  root.add(new THREE.HemisphereLight(0x5da7c9, 0x102026, 0.85));

  const moonSpot = new THREE.SpotLight(0x9ce2ff, 30, 18, Math.PI / 2.6, 0.65, 1.3);
  moonSpot.position.set(0, 5.0, -1.5);
  moonSpot.target.position.set(0, 0, -1.5);
  if (!isSoftwareGl) {
    moonSpot.castShadow = true;
    moonSpot.shadow.mapSize.set(512, 512);
  }
  root.add(moonSpot, moonSpot.target);

  const orchidLightL = new THREE.PointLight(0x3af0c8, 12, 9, 1.5);
  orchidLightL.position.set(-2.9, 1.3, 0.5);
  root.add(orchidLightL);

  const orchidLightR = new THREE.PointLight(0x52c8ff, 12, 9, 1.5);
  orchidLightR.position.set(2.9, 1.3, -1.2);
  root.add(orchidLightR);

  // Glossy flooded rainwater flagstone floor
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, l),
    new THREE.MeshStandardMaterial({
      map: textures.cavernRock,
      color: 0x3b5866,
      roughness: 0.18,
      metalness: 0.32,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Arched Victorian iron greenhouse ribs & misty glass walls
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x1e2c2e,
    metalness: 0.78,
    roughness: 0.38,
  });
  const glassWallMat = new THREE.MeshStandardMaterial({
    color: 0x6ea5bd,
    roughness: 0.15,
    metalness: 0.1,
    transparent: true,
    opacity: 0.28,
    side: THREE.DoubleSide,
  });

  for (let z = -5.8; z <= 5.8; z += 2.32) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(w / 2, 0.08, 8, 28, Math.PI), ironMat);
    rib.position.set(0, 2.0, z);
    root.add(rib);

    [-1, 1].forEach((side) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.2, 0.16), ironMat);
      post.position.set(side * (w / 2 - 0.08), 1.1, z);
      root.add(post);
    });
  }

  // Side glass curtain walls + low stone curb
  const curbMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneBlocks,
    color: 0x526166,
    roughness: 0.8,
  });
  [-1, 1].forEach((side) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.85, l), curbMat);
    curb.position.set(side * (w / 2 - 0.15), 0.425, 0);
    root.add(curb);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(l, 3.2), glassWallMat);
    glass.position.set(side * (w / 2 - 0.02), 2.4, 0);
    glass.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    root.add(glass);
  });

  // Back wall behind spawn
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), curbMat);
  backWall.position.set(0, h / 2, l / 2);
  backWall.rotation.y = Math.PI;
  root.add(backWall);

  // Botanical stone planters with lush ferns & glowing bioluminescent orchids
  [-1, 1].forEach((side) => {
    const planter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 7.6), curbMat);
    planter.position.set(side * 3.15, 0.36, -0.4);
    planter.castShadow = true;
    planter.receiveShadow = true;
    root.add(planter);

    for (let i = 0; i < 4; i++) {
      const fern = createPottedFern();
      fern.position.set(side * 3.15, 0.72, -3.2 + i * 2.1);
      fern.scale.setScalar(0.95);
      root.add(fern);
    }
  });
  colliders.push({ minX: -4.1, maxX: -2.3, minZ: -4.4, maxZ: 3.6 });
  colliders.push({ minX: 2.3, maxX: 4.1, minZ: -4.4, maxZ: 3.6 });

  // CENTERPIECE: Tiered Stone Prism Fountain
  const fountain = new THREE.Group();
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.92, 0.56, 16), curbMat);
  basin.position.y = 0.28;
  basin.castShadow = true;
  const waterDisc = new THREE.Mesh(
    new THREE.CircleGeometry(1.02, 20),
    new THREE.MeshStandardMaterial({
      color: 0x38d8e6,
      emissive: 0x12667a,
      emissiveIntensity: 0.75,
      roughness: 0.12,
    }),
  );
  waterDisc.rotation.x = -Math.PI / 2;
  waterDisc.position.y = 0.57;
  const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 1.35, 12), curbMat);
  spire.position.y = 0.95;
  const crystalCore = createCrystalCluster(0x4bf5d8);
  crystalCore.position.y = 1.48;
  crystalCore.scale.setScalar(0.65);
  fountain.add(basin, waterDisc, spire, crystalCore);
  fountain.position.set(0, 0, -1.6);
  root.add(fountain);
  colliders.push({ minX: -1.25, maxX: 1.25, minZ: -2.85, maxZ: -0.35 });

  tagInteractable(
    fountain,
    {
      id: 'l7_fountain_puzzle',
      label: 'Conservatory Prism Fountain',
      actionHint: 'Adjust Botanical Valves',
      type: 'puzzle',
      puzzleType: 'conservatory_prism',
      requiredItemId: 'item_l7_prism',
    },
    interactables,
  );

  // INTERACTABLE 1: Sun-Glass Prism Pickup on left orchid planter
  if (!ctx.collectedItemIds.has('item_l7_prism')) {
    const prismGroup = new THREE.Group();
    const prismMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({
        color: 0xfff0a8,
        emissive: 0xffb845,
        emissiveIntensity: 1.2,
        roughness: 0.15,
        metalness: 0.3,
      }),
    );
    prismMesh.position.y = 0.25;
    prismGroup.add(prismMesh);
    prismGroup.position.set(-2.55, 0.72, 1.5);
    root.add(prismGroup);

    tagInteractable(
      prismGroup,
      {
        id: 'l7_prism_pickup',
        label: 'Sun-Glass Prism',
        actionHint: 'Pick Up Sun-Glass Prism',
        type: 'pickup',
        item: {
          id: 'item_l7_prism',
          name: 'Sun-Glass Prism',
          description: 'A cut Victorian glass prism that refracts moonlight into the conservatory fountain.',
          levelId: 7,
          icon: 'crystal',
        },
      },
      interactables,
    );
  }

  // INTERACTABLE 2: Botanist Field Plaque on right stone planter
  const plaqueGroup = new THREE.Group();
  const plaqueStand = new THREE.Mesh(
    new THREE.BoxGeometry(0.45, 0.35, 0.08),
    new THREE.MeshStandardMaterial({ color: 0xb08440, metalness: 0.78, roughness: 0.35 }),
  );
  plaqueStand.position.y = 0.22;
  plaqueStand.rotation.x = -0.35;
  plaqueGroup.add(plaqueStand);
  plaqueGroup.position.set(2.55, 0.72, 1.2);
  plaqueGroup.rotation.y = -Math.PI / 2;
  root.add(plaqueGroup);

  tagInteractable(
    plaqueGroup,
    {
      id: 'l7_botanist_plaque',
      label: 'Botanist Field Plaque',
      actionHint: 'Read Irrigation Formula',
      type: 'clue',
      clue: {
        id: 'clue_l7_botanist',
        title: 'Conservatory Irrigation Ledger',
        levelId: 7,
        excerpt: '“SUN = 3 · RAIN = 1 · MOON = 4”',
        body: 'Engraved onto the brass botanical plate: "To awaken the prism fountain and unlock the northern garden gate, insert the Sun-Glass Prism and set the valves to: 3 turns of SUN, 1 turn of RAIN, and 4 turns of MOON."',
      },
    },
    interactables,
  );

  // North Wrought-Iron Double Garden Gate
  const gateLeft = new THREE.Group();
  gateLeft.position.set(-1.3, 0, -l / 2 + 0.2);
  const gateRight = new THREE.Group();
  gateRight.position.set(1.3, 0, -l / 2 + 0.2);

  const buildGateLeaf = (sign: number) => {
    const leaf = new THREE.Group();
    const frameTop = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.12, 0.08), ironMat);
    frameTop.position.set(sign * 0.625, 3.1, 0);
    const frameBot = frameTop.clone();
    frameBot.position.y = 0.25;
    leaf.add(frameTop, frameBot);
    for (let i = 0; i < 6; i++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 3.0, 8), ironMat);
      bar.position.set(sign * (0.1 + i * 0.21), 1.65, 0);
      leaf.add(bar);
    }
    return leaf;
  };
  gateLeft.add(buildGateLeaf(1));
  gateRight.add(buildGateLeaf(-1));
  root.add(gateLeft, gateRight);

  const mistExit = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 3.5),
    new THREE.MeshBasicMaterial({ color: 0x76d6f5 }),
  );
  mistExit.position.set(0, 1.75, -l / 2 + 0.04);
  root.add(mistExit);

  let doorOpen = ctx.alreadySolved;
  let openAngle = ctx.alreadySolved ? 1.4 : 0;
  gateLeft.rotation.y = -openAngle;
  gateRight.rotation.y = openAngle;

  // Falling gentle rainwater droplets
  const rain = createDustParticles(120, { x: w - 1, y: h - 0.5, z: l - 1 }, 0x8de6ff, 0.04);
  root.add(rain);

  return {
    id: 7,
    root,
    spawnPosition: new THREE.Vector3(0, 1.65, 5.2),
    spawnYaw: 0,
    bounds: { minX: -3.5, maxX: 3.5, minZ: -6.1, maxZ: 5.9 },
    colliders,
    interactables,
    bgHex: 0x09161f,
    fogHex: 0x0e222e,
    fogDensity: 0.042,
    footstepSurface: 'stone',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
    },
    exitTriggerZone: { x: 0, z: -5.9, radius: 1.5 },
    update: (dt, elapsed) => {
      crystalCore.rotation.y = elapsed * 0.7;
      openAngle = THREE.MathUtils.damp(openAngle, doorOpen ? 1.42 : 0, 2.6, dt);
      gateLeft.rotation.y = -openAngle;
      gateRight.rotation.y = openAngle;

      const pos = rain.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        let y = pos.getY(i) - dt * 1.4;
        if (y < 0.1) y = h - 0.4;
        pos.setY(i, y);
      }
      pos.needsUpdate = true;
    },
  };
}

/**
 * LEVEL 8 — THE BELL TOWER (High Stone Belfry)
 */
export function buildLevel8(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures, isSoftwareGl } = ctx;

  const w = 8.0;
  const l = 8.4;
  const h = 7.6;

  root.add(new THREE.HemisphereLight(0x6b8eb8, 0x1d1610, 0.75));

  const moonBeam = new THREE.SpotLight(0x8bc2ff, 34, 18, Math.PI / 2.8, 0.6, 1.3);
  moonBeam.position.set(-3.4, 5.2, 0);
  moonBeam.target.position.set(1.5, 0, 0);
  if (!isSoftwareGl) {
    moonBeam.castShadow = true;
    moonBeam.shadow.mapSize.set(512, 512);
  }
  root.add(moonBeam, moonBeam.target);

  const lanternWarm = new THREE.PointLight(0xffb55c, 16, 11, 1.5);
  lanternWarm.position.set(2.2, 2.4, 1.6);
  root.add(lanternWarm);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneBlocks,
    color: 0x5c5b61,
    roughness: 0.86,
  });
  const oakMat = new THREE.MeshStandardMaterial({
    map: textures.mahogany,
    color: 0x452d1d,
    roughness: 0.7,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: 0xb0843e,
    metalness: 0.88,
    roughness: 0.28,
  });

  // Heavy Timber Belfry Floor & Stone Walls
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, l),
    new THREE.MeshStandardMaterial({ map: textures.woodPlanks, color: 0x574331, roughness: 0.72 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const addWall = (ww: number, hh: number, x: number, z: number, ry: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), stoneMat);
    m.position.set(x, hh / 2, z);
    m.rotation.y = ry;
    m.receiveShadow = true;
    root.add(m);
  };
  addWall(w, h, 0, -l / 2, 0);
  addWall(w, h, 0, l / 2, Math.PI);
  addWall(l, h, -w / 2, 0, Math.PI / 2);
  addWall(l, h, w / 2, 0, -Math.PI / 2);

  // Heavy Oak Overhead Crossbeams
  for (let z = -2.6; z <= 2.6; z += 2.6) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(w, 0.34, 0.34), oakMat);
    beam.position.set(0, 5.4, z);
    root.add(beam);
  }

  // CENTERPIECE: Three Massive Lathe-Sculpted Suspended Bronze Bells!
  const bellPts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(0.32, 0.05),
    new THREE.Vector2(0.36, 0.28),
    new THREE.Vector2(0.48, 0.75),
    new THREE.Vector2(0.72, 1.15),
    new THREE.Vector2(0.66, 1.18),
  ];
  const bellGeo = new THREE.LatheGeometry(bellPts, 20);
  const bellPivots: THREE.Group[] = [];
  const bellSpecs: [number, number][] = [
    [-1.7, 0.92],
    [0, 1.18],
    [1.7, 0.8],
  ];
  bellSpecs.forEach(([bx, sc]) => {
    const pivot = new THREE.Group();
    pivot.position.set(bx, 5.2, -0.6);
    const bell = new THREE.Mesh(bellGeo, bronzeMat);
    bell.rotation.x = Math.PI;
    bell.position.y = -0.35;
    bell.scale.setScalar(sc);
    bell.castShadow = true;
    pivot.add(bell);
    root.add(pivot);
    bellPivots.push(pivot);
  });

  // Bell Rope Pull Console (Puzzle Center)
  const ropeConsole = new THREE.Group();
  const rail = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.96, 0.55), oakMat);
  rail.position.y = 0.48;
  rail.castShadow = true;
  ropeConsole.add(rail);
  const ropeMat = new THREE.MeshStandardMaterial({ color: 0xb89c72, roughness: 0.92 });
  [-0.95, 0, 0.95].forEach((rx) => {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 4.4, 8), ropeMat);
    rope.position.set(rx, 2.7, 0);
    ropeConsole.add(rope);
  });
  ropeConsole.position.set(0, 0, -0.6);
  root.add(ropeConsole);
  colliders.push({ minX: -1.5, maxX: 1.5, minZ: -1.0, maxZ: -0.2 });

  tagInteractable(
    ropeConsole,
    {
      id: 'l8_bell_console',
      label: 'Bronze Bell Pull Console',
      actionHint: 'Ring Harmonic Sequence',
      type: 'puzzle',
      puzzleType: 'belfry_chimes',
      requiredItemId: 'item_l8_tuning_fork',
    },
    interactables,
  );

  // INTERACTABLE 1: Brass Tuning Fork on Right Carpenter Crate
  const crate = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.78, 1.0), oakMat);
  crate.position.set(2.6, 0.39, 1.4);
  crate.castShadow = true;
  root.add(crate);
  colliders.push({ minX: 2.0, maxX: 3.2, minZ: 0.8, maxZ: 2.0 });

  if (!ctx.collectedItemIds.has('item_l8_tuning_fork')) {
    const fork = new THREE.Group();
    const forkMat = new THREE.MeshStandardMaterial({
      color: 0xffd56e,
      emissive: 0x7a5210,
      emissiveIntensity: 0.7,
      metalness: 0.92,
      roughness: 0.2,
    });
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8), forkMat);
    stem.position.y = 0.07;
    const prongL = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 8), forkMat);
    prongL.position.set(-0.04, 0.22, 0);
    const prongR = prongL.clone();
    prongR.position.x = 0.04;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.02, 0.02), forkMat);
    bridge.position.y = 0.13;
    fork.add(stem, prongL, prongR, bridge);
    fork.position.set(2.6, 0.8, 1.4);
    fork.rotation.z = 0.45;
    root.add(fork);

    tagInteractable(
      fork,
      {
        id: 'l8_tuning_fork',
        label: 'Brass Tuning Fork',
        actionHint: 'Pick Up Tuning Fork',
        type: 'pickup',
        item: {
          id: 'item_l8_tuning_fork',
          name: 'Brass Tuning Fork',
          description: 'A calibrated bronze fork needed to attune the belfry bell ropes.',
          levelId: 8,
          icon: 'key',
        },
      },
      interactables,
    );
  }

  // INTERACTABLE 2: Bellringer Score on Left Stone Pillar
  const scoreBoard = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.72, 0.56),
    new THREE.MeshStandardMaterial({ map: textures.parchmentNote, roughness: 0.85 }),
  );
  scoreBoard.position.set(-w / 2 + 0.06, 1.75, 0.9);
  root.add(scoreBoard);

  tagInteractable(
    scoreBoard,
    {
      id: 'l8_score',
      label: 'Bellringer Musical Score',
      actionHint: 'Read Bell Chime Order',
      type: 'clue',
      clue: {
        id: 'clue_l8_score',
        title: 'Belfry Harmonic Score',
        levelId: 8,
        excerpt: '“Great Bass -> Silver Treble -> Tenor -> Great Bass”',
        body: 'Inked across faded parchment staves: "Attune the ropes with the Brass Tuning Fork, then pull the four chimes in sequence to lift the iron portcullis: 1. Great Bass, 2. Silver Treble, 3. Tenor, 4. Great Bass."',
      },
    },
    interactables,
  );

  // North Iron Portcullis Exit
  const portcullis = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 3.0, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x262930, metalness: 0.85, roughness: 0.4 }),
  );
  portcullis.position.set(0, 1.5, -l / 2 + 0.14);
  root.add(portcullis);

  const exitGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1, 2.9),
    new THREE.MeshBasicMaterial({ color: 0xaad2ff }),
  );
  exitGlow.position.set(0, 1.45, -l / 2 + 0.03);
  root.add(exitGlow);

  let doorOpen = ctx.alreadySolved;
  let gateY = ctx.alreadySolved ? 4.3 : 1.5;
  portcullis.position.y = gateY;

  const dust = createDustParticles(80, { x: w - 1, y: h - 1, z: l - 1 }, 0xc8ddff, 0.04);
  root.add(dust);

  return {
    id: 8,
    root,
    spawnPosition: new THREE.Vector3(0, 1.65, 3.1),
    spawnYaw: 0,
    bounds: { minX: -3.4, maxX: 3.4, minZ: -3.7, maxZ: 3.6 },
    colliders,
    interactables,
    bgHex: 0x0b111c,
    fogHex: 0x121c2e,
    fogDensity: 0.044,
    footstepSurface: 'wood',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
    },
    exitTriggerZone: { x: 0, z: -3.55, radius: 1.45 },
    update: (dt, elapsed) => {
      const swingAmp = doorOpen ? 0.28 : 0.045;
      bellPivots.forEach((p, i) => {
        p.rotation.z = Math.sin(elapsed * (1.8 + i * 0.35) + i) * swingAmp;
      });
      gateY = THREE.MathUtils.damp(gateY, doorOpen ? 4.3 : 1.5, 2.5, dt);
      portcullis.position.y = gateY;
    },
  };
}

/**
 * LEVEL 9 — THE MIRROR GALLERY (Hall of Gilded Reflections)
 */
export function buildLevel9(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures, isSoftwareGl } = ctx;

  const w = 6.4;
  const l = 14.8;
  const h = 4.8;

  root.add(new THREE.HemisphereLight(0x8899bb, 0x261519, 0.78));

  const mainLight = new THREE.PointLight(0xffcf88, 22, 16, 1.4);
  mainLight.position.set(0, 3.5, 1.0);
  if (!isSoftwareGl) {
    mainLight.castShadow = true;
    mainLight.shadow.mapSize.set(512, 512);
  }
  root.add(mainLight);

  const beamLight = new THREE.PointLight(0x8be2ff, 14, 11, 1.5);
  beamLight.position.set(0, 1.7, -2.5);
  root.add(beamLight);

  // Dark polished slate floor & crimson/gold aristocratic walls
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, l),
    new THREE.MeshStandardMaterial({
      map: textures.ceremonialFloor,
      color: 0x3b3d4a,
      roughness: 0.22,
      metalness: 0.35,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.hallwayWall,
    color: 0x6b2f35,
    roughness: 0.65,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xd4a448,
    metalness: 0.9,
    roughness: 0.22,
  });
  const mirrorMat = new THREE.MeshStandardMaterial({
    color: 0xd8ecff,
    metalness: 0.96,
    roughness: 0.06,
  });

  const addWall = (ww: number, hh: number, x: number, z: number, ry: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(ww, hh), wallMat);
    m.position.set(x, hh / 2, z);
    m.rotation.y = ry;
    root.add(m);
  };
  addWall(w, h, 0, l / 2, Math.PI);
  addWall(l, h, -w / 2, 0, Math.PI / 2);
  addWall(l, h, w / 2, 0, -Math.PI / 2);

  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(w, l),
    new THREE.MeshStandardMaterial({ color: 0x1a141c, roughness: 0.78 }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = h;
  root.add(ceiling);

  // Two Crystal Chandeliers
  const ch1 = createChandelier();
  ch1.group.position.set(0, h, 2.5);
  const ch2 = createChandelier();
  ch2.group.position.set(0, h, -3.2);
  root.add(ch1.group, ch2.group);

  // Six Tall Gold-Framed Wall Mirrors lining both sides
  [-4.2, 0, 4.2].forEach((mz) => {
    [-1, 1].forEach((side) => {
      const mGroup = new THREE.Group();
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.1, 1.65), goldMat);
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.85), mirrorMat);
      pane.position.x = -side * 0.08;
      pane.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;
      mGroup.add(frame, pane);
      mGroup.position.set(side * (w / 2 - 0.08), 1.9, mz);
      root.add(mGroup);
    });
  });

  // Velvet Gallery Bench with Silver Focusing Lens Pickup
  const bench = new THREE.Group();
  const cushion = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.24, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x6b1824, roughness: 0.85 }),
  );
  cushion.position.y = 0.56;
  const legs = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.46, 0.52), goldMat);
  legs.position.y = 0.23;
  bench.add(cushion, legs);
  bench.position.set(1.65, 0, 3.4);
  root.add(bench);
  colliders.push({ minX: 0.7, maxX: 2.6, minZ: 2.9, maxZ: 3.9 });

  if (!ctx.collectedItemIds.has('item_l9_lens')) {
    const lens = new THREE.Mesh(
      new THREE.TorusGeometry(0.14, 0.035, 10, 24),
      new THREE.MeshStandardMaterial({
        color: 0xdff5ff,
        emissive: 0x52c8ff,
        emissiveIntensity: 1.1,
        metalness: 0.9,
        roughness: 0.12,
      }),
    );
    lens.rotation.x = Math.PI / 2;
    lens.position.set(1.65, 0.72, 3.4);
    root.add(lens);

    tagInteractable(
      lens,
      {
        id: 'l9_silver_lens',
        label: 'Silver Focusing Lens',
        actionHint: 'Pick Up Focusing Lens',
        type: 'pickup',
        item: {
          id: 'item_l9_lens',
          name: 'Silver Focusing Lens',
          description: 'A precision silver-rimmed optical lens for the Mirror Gallery light pedestal.',
          levelId: 9,
          icon: 'medallion',
        },
      },
      interactables,
    );
  }

  // INTERACTABLE 2: Optics Blueprint Plaque on Left Wall
  const blueprint = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.85, 0.65),
    new THREE.MeshStandardMaterial({ map: textures.parchmentNote, roughness: 0.8 }),
  );
  blueprint.position.set(-w / 2 + 0.1, 1.7, 2.0);
  root.add(blueprint);
  tagInteractable(
    blueprint,
    {
      id: 'l9_optics_blueprint',
      label: 'Gallery Optics Blueprint',
      actionHint: 'Study Reflection Angles',
      type: 'clue',
      clue: {
        id: 'clue_l9_optics',
        title: 'Mirror Reflection Diagram',
        levelId: 9,
        excerpt: '“Mirror I = 45° · Mirror II = 135° · Mirror III = 90°”',
        body: 'Sketched in silver ink across the gallery plan: "Mount the Silver Focusing Lens onto the central optical pedestal and angle the three rotating mirrors to bounce the beam directly into the vault door: Mirror I = 45°, Mirror II = 135°, Mirror III = 90°."',
      },
    },
    interactables,
  );

  // CENTERPIECE: Silver Optical Pedestal + Beam
  const pedestal = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 1.15, 16), goldMat);
  base.position.y = 0.575;
  const emitter = new THREE.Mesh(
    new THREE.SphereGeometry(0.2, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0xc2f2ff,
      emissive: 0x4ad8ff,
      emissiveIntensity: 1.9,
    }),
  );
  emitter.position.y = 1.32;
  pedestal.add(base, emitter);
  pedestal.position.set(0, 0, -2.5);
  root.add(pedestal);
  colliders.push({ minX: -0.55, maxX: 0.55, minZ: -3.05, maxZ: -1.95 });

  const beamMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.04, 4.6, 8),
    new THREE.MeshBasicMaterial({ color: 0x7eeeff, transparent: true, opacity: ctx.alreadySolved ? 0.85 : 0.18 }),
  );
  beamMesh.rotation.x = Math.PI / 2;
  beamMesh.position.set(0, 1.32, -4.8);
  root.add(beamMesh);

  tagInteractable(
    pedestal,
    {
      id: 'l9_optical_pedestal',
      label: 'Silver Optical Pedestal',
      actionHint: 'Align Mirror Angles',
      type: 'puzzle',
      puzzleType: 'mirror_angles',
      requiredItemId: 'item_l9_lens',
    },
    interactables,
  );

  // North Gilded Double Gallery Doors
  const doorL = new THREE.Group();
  doorL.position.set(-1.3, 0, -l / 2 + 0.15);
  const doorR = new THREE.Group();
  doorR.position.set(1.3, 0, -l / 2 + 0.15);
  const doorMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, metalness: 0.4, roughness: 0.42 });

  const panelL = new THREE.Mesh(new THREE.BoxGeometry(1.28, 3.4, 0.14), doorMat);
  panelL.position.set(0.64, 1.7, 0);
  doorL.add(panelL);
  const panelR = new THREE.Mesh(new THREE.BoxGeometry(1.28, 3.4, 0.14), doorMat);
  panelR.position.set(-0.64, 1.7, 0);
  doorR.add(panelR);
  root.add(doorL, doorR);

  const glowExit = new THREE.Mesh(
    new THREE.PlaneGeometry(2.7, 3.5),
    new THREE.MeshBasicMaterial({ color: 0xdcf4ff }),
  );
  glowExit.position.set(0, 1.75, -l / 2 + 0.02);
  root.add(glowExit);

  let doorOpen = ctx.alreadySolved;
  let openAngle = ctx.alreadySolved ? 1.4 : 0;
  doorL.rotation.y = -openAngle;
  doorR.rotation.y = openAngle;

  const dust = createDustParticles(85, { x: w - 0.8, y: h - 0.8, z: l - 1.2 }, 0xffe4b3, 0.04);
  root.add(dust);

  return {
    id: 9,
    root,
    spawnPosition: new THREE.Vector3(0, 1.65, 5.8),
    spawnYaw: 0,
    bounds: { minX: -2.6, maxX: 2.6, minZ: -6.7, maxZ: 6.5 },
    colliders,
    interactables,
    bgHex: 0x120d16,
    fogHex: 0x1b1220,
    fogDensity: 0.038,
    footstepSurface: 'stone',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
    },
    exitTriggerZone: { x: 0, z: -6.5, radius: 1.5 },
    update: (dt, elapsed) => {
      emitter.rotation.y = elapsed * 1.1;
      (beamMesh.material as THREE.MeshBasicMaterial).opacity = doorOpen ? 0.9 : 0.18;
      openAngle = THREE.MathUtils.damp(openAngle, doorOpen ? 1.42 : 0, 2.6, dt);
      doorL.rotation.y = -openAngle;
      doorR.rotation.y = openAngle;
    },
  };
}

/**
 * LEVEL 10 — THE MIDNIGHT OBSERVATORY (Grand Celestial Dome Finale)
 */
export function buildLevel10(ctx: LevelBuildContext): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures, isSoftwareGl } = ctx;

  const radius = 7.4;

  root.add(new THREE.HemisphereLight(0x7ca6e8, 0x1c150c, 0.85));

  const orreryLight = new THREE.PointLight(0xffd27a, 30, 18, 1.3);
  orreryLight.position.set(0, 3.8, -0.6);
  if (!isSoftwareGl) {
    orreryLight.castShadow = true;
    orreryLight.shadow.mapSize.set(512, 512);
  }
  root.add(orreryLight);

  const starLight = new THREE.PointLight(0x5ec6ff, 18, 16, 1.4);
  starLight.position.set(0, 6.2, 0);
  root.add(starLight);

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a448,
    metalness: 0.9,
    roughness: 0.22,
  });
  const wallMat = new THREE.MeshStandardMaterial({
    map: textures.sandstoneBlocks,
    color: 0x2a3345,
    roughness: 0.78,
  });

  // Circular Star-Chart Ceremonial Floor
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(radius + 0.3, 24),
    new THREE.MeshStandardMaterial({
      map: textures.ceremonialFloor,
      color: 0x354057,
      roughness: 0.38,
      metalness: 0.28,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Circular Observatory Drum Wall & Ribbed Star Dome
  const drum = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, 4.2, 24, 1, true),
    new THREE.MeshStandardMaterial({
      map: textures.sandstoneBlocks,
      color: 0x263144,
      roughness: 0.78,
      side: THREE.BackSide,
    }),
  );
  drum.position.y = 2.1;
  root.add(drum);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(radius, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshStandardMaterial({
      color: 0x0b1629,
      emissive: 0x0f2547,
      emissiveIntensity: 0.6,
      roughness: 0.4,
      side: THREE.BackSide,
    }),
  );
  dome.position.y = 4.0;
  root.add(dome);

  // Brass Dome Ribs
  for (let i = 0; i < 6; i++) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(radius - 0.08, 0.08, 8, 32, Math.PI), brassMat);
    rib.position.y = 4.0;
    rib.rotation.y = (i / 6) * Math.PI;
    root.add(rib);
  }

  // CENTERPIECE: Rotating Golden Planetary Orrery
  const orrery = new THREE.Group();
  orrery.position.set(0, 0, -0.8);

  const orreryBase = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 1.15, 16), wallMat);
  orreryBase.position.y = 0.575;
  const sunSphere = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    new THREE.MeshStandardMaterial({
      color: 0xffe494,
      emissive: 0xffb83d,
      emissiveIntensity: 2.2,
    }),
  );
  sunSphere.position.y = 2.6;
  orrery.add(orreryBase, sunSphere);

  const rings: THREE.Group[] = [];
  const ringSpecs: [number, number, number][] = [
    [0.9, 0x9bd6ff, 0.12],
    [1.45, 0xf2c572, 0.16],
    [2.05, 0x76e8ff, 0.14],
  ];
  ringSpecs.forEach(([r, col, pr]) => {
    const rg = new THREE.Group();
    rg.position.y = 2.6;
    const torus = new THREE.Mesh(new THREE.TorusGeometry(r, 0.028, 10, 40), brassMat);
    torus.rotation.x = Math.PI / 2;
    const planet = new THREE.Mesh(
      new THREE.SphereGeometry(pr, 14, 14),
      new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 0.7 }),
    );
    planet.position.set(r, 0, 0);
    rg.add(torus, planet);
    orrery.add(rg);
    rings.push(rg);
  });

  root.add(orrery);
  colliders.push({ minX: -1.0, maxX: 1.0, minZ: -1.8, maxZ: 0.2 });

  tagInteractable(
    orrery,
    {
      id: 'l10_orrery_puzzle',
      label: 'Golden Planetary Orrery',
      actionHint: 'Align Celestial Rings',
      type: 'puzzle',
      puzzleType: 'orrery_alignment',
      requiredItemId: 'item_l10_star_chart',
    },
    interactables,
  );

  // Giant Brass Refractor Telescope on Left Side
  const telescope = new THREE.Group();
  const tripod = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.55, 1.5, 6), brassMat);
  tripod.position.y = 0.75;
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 3.2, 16), brassMat);
  tube.position.set(0, 2.25, -0.3);
  tube.rotation.x = -0.58;
  telescope.add(tripod, tube);
  telescope.position.set(-3.4, 0, -1.2);
  telescope.rotation.y = 0.45;
  root.add(telescope);
  colliders.push({ minX: -4.2, maxX: -2.6, minZ: -2.0, maxZ: -0.4 });

  // INTERACTABLE 1: Telescope Logbook Clue beside Telescope
  const logbook = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.1, 0.42),
    new THREE.MeshStandardMaterial({ map: textures.parchmentNote, roughness: 0.8 }),
  );
  logbook.position.set(-2.5, 0.92, 0.6);
  const logStand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.22, 0.9, 10), brassMat);
  logStand.position.set(-2.5, 0.45, 0.6);
  const logGroup = new THREE.Group();
  logGroup.add(logbook, logStand);
  root.add(logGroup);

  tagInteractable(
    logGroup,
    {
      id: 'l10_logbook',
      label: 'Astronomer Telescope Logbook',
      actionHint: 'Read Planetary Alignment',
      type: 'clue',
      clue: {
        id: 'clue_l10_logbook',
        title: 'Midnight Transit Calculation',
        levelId: 10,
        excerpt: '“Inner = Mercury · Middle = Saturn · Outer = Eclipse”',
        body: 'The final entry dated 1894: "With the Brass Star Chart set upon the orrery console, align the three golden rings to the exact midnight transit: Inner Ring = Mercury, Middle Ring = Saturn, Outer Ring = Eclipse."',
      },
    },
    interactables,
  );

  // INTERACTABLE 2: Brass Star Chart Pickup on Right Astronomer Table
  const table = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.75, 0.92, 16), wallMat);
  table.position.set(3.1, 0.46, 0.8);
  root.add(table);
  colliders.push({ minX: 2.0, maxX: 4.2, minZ: -0.3, maxZ: 1.9 });

  if (!ctx.collectedItemIds.has('item_l10_star_chart')) {
    const chart = new THREE.Mesh(
      new THREE.CylinderGeometry(0.36, 0.36, 0.04, 24),
      new THREE.MeshStandardMaterial({
        color: 0xffd570,
        emissive: 0x805612,
        emissiveIntensity: 0.8,
        metalness: 0.92,
        roughness: 0.2,
      }),
    );
    chart.position.set(3.1, 0.96, 0.8);
    root.add(chart);

    tagInteractable(
      chart,
      {
        id: 'l10_star_chart',
        label: 'Brass Star Chart Disc',
        actionHint: 'Pick Up Star Chart',
        type: 'pickup',
        item: {
          id: 'item_l10_star_chart',
          name: 'Brass Star Chart Disc',
          description: 'An engraved golden celestial disc required to unlock the planetary orrery.',
          levelId: 10,
          icon: 'medallion',
        },
      },
      interactables,
    );
  }

  // North Arched Celestial Exit Doors
  const doorL = new THREE.Group();
  doorL.position.set(-1.35, 0, -radius + 0.4);
  const doorR = new THREE.Group();
  doorR.position.set(1.35, 0, -radius + 0.4);
  const cDoorMat = new THREE.MeshStandardMaterial({
    map: textures.goldenVaultDoor,
    metalness: 0.78,
    roughness: 0.25,
  });

  const pL = new THREE.Mesh(new THREE.BoxGeometry(1.32, 3.6, 0.16), cDoorMat);
  pL.position.set(0.66, 1.8, 0);
  doorL.add(pL);
  const pR = new THREE.Mesh(new THREE.BoxGeometry(1.32, 3.6, 0.16), cDoorMat);
  pR.position.set(-0.66, 1.8, 0);
  doorR.add(pR);
  root.add(doorL, doorR);

  const dawnExit = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 3.7),
    new THREE.MeshBasicMaterial({ color: 0xfff0c4 }),
  );
  dawnExit.position.set(0, 1.85, -radius + 0.18);
  root.add(dawnExit);

  let doorOpen = ctx.alreadySolved;
  let openAngle = ctx.alreadySolved ? 1.4 : 0;
  doorL.rotation.y = -openAngle;
  doorR.rotation.y = openAngle;

  // Starfield sparkles floating beneath dome
  const stars = createDustParticles(140, { x: 12, y: 6.8, z: 12 }, 0xdbeeff, 0.055);
  root.add(stars);

  return {
    id: 10,
    root,
    spawnPosition: new THREE.Vector3(0, 1.65, 5.2),
    spawnYaw: 0,
    bounds: { minX: -5.9, maxX: 5.9, minZ: -6.5, maxZ: 6.0 },
    colliders,
    interactables,
    bgHex: 0x070d1a,
    fogHex: 0x0d182e,
    fogDensity: 0.028,
    footstepSurface: 'stone',
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
    },
    exitTriggerZone: { x: 0, z: -6.2, radius: 1.6 },
    update: (dt) => {
      const mult = doorOpen ? 2.1 : 0.45;
      rings.forEach((rg, i) => {
        rg.rotation.y += dt * mult * (i % 2 === 0 ? 0.55 + i * 0.2 : -0.45);
      });
      openAngle = THREE.MathUtils.damp(openAngle, doorOpen ? 1.42 : 0, 2.2, dt);
      doorL.rotation.y = -openAngle;
      doorR.rotation.y = openAngle;
    },
  };
}
