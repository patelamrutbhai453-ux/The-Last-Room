import * as THREE from 'three';
import {
  createChandelier,
  createCrystalCluster,
  createDustParticles,
  tagInteractable,
} from '../props';
import type { BuiltLevel, ColliderBox, LevelBuildContext } from './types';
import type { ClueEntry, InventoryItem, LevelId, PuzzleType } from '../../types/game';

interface ChamberBlueprint {
  id: LevelId;
  width: number;
  length: number;
  height: number;
  bgHex: number;
  fogHex: number;
  fogDensity: number;
  footstepSurface: 'wood' | 'stone' | 'metal';
  wallColor: number;
  floorColor: number;
  floorRoughness: number;
  floorMetalness: number;
  accentHex: number;
  ambientSky: number;
  ambientGround: number;
  ambientIntensity: number;
  theme:
    | 'cellar'
    | 'crypt'
    | 'clockwork'
    | 'apothecary'
    | 'catacombs'
    | 'storm_belfry'
    | 'obsidian_mirrors'
    | 'astral_sanctum'
    | 'shadow_vault'
    | 'midnight_throne';
  pickup: {
    id: string;
    label: string;
    item: InventoryItem;
    clue: ClueEntry;
    pos: [number, number, number];
  };
  clues: {
    id: string;
    label: string;
    actionHint: string;
    clue: ClueEntry;
    pos: [number, number, number];
  }[];
  puzzle: {
    id: string;
    label: string;
    actionHint: string;
    puzzleType: PuzzleType;
    requiredItemId: string;
  };
}

function buildChamberFromBlueprint(
  ctx: LevelBuildContext,
  bp: ChamberBlueprint,
): BuiltLevel {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const colliders: ColliderBox[] = [];
  const { textures, isSoftwareGl } = ctx;

  const w = bp.width;
  const l = bp.length;
  const h = bp.height;
  const halfW = w / 2;
  const halfL = l / 2;

  // Lighting scaled for deeper Hard/Expert atmosphere while keeping clear readability
  root.add(new THREE.HemisphereLight(bp.ambientSky, bp.ambientGround, bp.ambientIntensity));

  const mainSpot = new THREE.SpotLight(bp.accentHex, 28, 19, Math.PI / 2.4, 0.65, 1.35);
  mainSpot.position.set(0, h - 0.3, -1.2);
  mainSpot.target.position.set(0, 0.2, -1.2);
  if (!isSoftwareGl) {
    mainSpot.castShadow = true;
    mainSpot.shadow.mapSize.set(512, 512);
  }
  root.add(mainSpot, mainSpot.target);

  const leftLamp = new THREE.PointLight(bp.accentHex, 10, 9.5, 1.5);
  leftLamp.position.set(-halfW + 1.2, 2.5, 0.8);
  root.add(leftLamp);

  const rightLamp = new THREE.PointLight(bp.ambientSky, 10, 9.5, 1.5);
  rightLamp.position.set(halfW - 1.2, 2.5, -1.4);
  root.add(rightLamp);

  const doorGlow = new THREE.PointLight(bp.accentHex, 12, 8.5, 1.4);
  doorGlow.position.set(0, 2.3, -halfL + 1.2);
  root.add(doorGlow);

  // Floor
  const floorTex =
    bp.footstepSurface === 'wood'
      ? textures.woodPlanks
      : bp.footstepSurface === 'metal'
        ? textures.labConcrete
        : textures.cavernRock;

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(w, l),
    new THREE.MeshStandardMaterial({
      map: floorTex,
      color: bp.floorColor,
      roughness: bp.floorRoughness,
      metalness: bp.floorMetalness,
    }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  root.add(floor);

  // Ceiling
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(w, l),
    new THREE.MeshStandardMaterial({
      map: textures.sandstoneBlocks,
      color: bp.wallColor,
      roughness: 0.9,
    }),
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = h;
  root.add(ceiling);

  // Perimeter walls
  const wallMat = new THREE.MeshStandardMaterial({
    map: bp.theme === 'clockwork' || bp.theme === 'apothecary' ? textures.labConcrete : textures.sandstoneBlocks,
    color: bp.wallColor,
    roughness: 0.78,
    metalness: bp.theme === 'clockwork' ? 0.45 : 0.12,
  });

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(l, h), wallMat);
  leftWall.position.set(-halfW, h / 2, 0);
  leftWall.rotation.y = Math.PI / 2;
  root.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(l, h), wallMat);
  rightWall.position.set(halfW, h / 2, 0);
  rightWall.rotation.y = -Math.PI / 2;
  root.add(rightWall);

  const southWall = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
  southWall.position.set(0, h / 2, halfL);
  southWall.rotation.y = Math.PI;
  root.add(southWall);

  // North wall flanking exit doorway
  const doorW = 2.6;
  const sideW = (w - doorW) / 2;
  const northLeft = new THREE.Mesh(new THREE.PlaneGeometry(sideW, h), wallMat);
  northLeft.position.set(-doorW / 2 - sideW / 2, h / 2, -halfL);
  root.add(northLeft);

  const northRight = new THREE.Mesh(new THREE.PlaneGeometry(sideW, h), wallMat);
  northRight.position.set(doorW / 2 + sideW / 2, h / 2, -halfL);
  root.add(northRight);

  const northHeader = new THREE.Mesh(new THREE.PlaneGeometry(doorW, Math.max(0.8, h - 3.3)), wallMat);
  northHeader.position.set(0, 3.3 + Math.max(0.8, h - 3.3) / 2, -halfL);
  root.add(northHeader);

  // Decorative architectural ribs & pillars
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xd4a259,
    metalness: 0.82,
    roughness: 0.28,
  });
  const darkPillarMat = new THREE.MeshStandardMaterial({
    color: 0x1a1f2c,
    roughness: 0.65,
    metalness: 0.25,
  });

  for (let z = -halfL + 2.2; z <= halfL - 2.2; z += 3.2) {
    const pilL = new THREE.Mesh(new THREE.BoxGeometry(0.45, h, 0.45), darkPillarMat);
    pilL.position.set(-halfW + 0.24, h / 2, z);
    root.add(pilL);

    const pilR = new THREE.Mesh(new THREE.BoxGeometry(0.45, h, 0.45), darkPillarMat);
    pilR.position.set(halfW - 0.24, h / 2, z);
    root.add(pilR);

    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(halfW - 0.2, 0.09, 8, 24, Math.PI),
      brassMat,
    );
    arch.position.set(0, h - 1.6, z);
    root.add(arch);
  }

  // Animated theme-specific 3D centerpiece props
  const animatedMeshes: { mesh: THREE.Object3D; speed: number; axis: 'x' | 'y' | 'z' | 'bob' }[] = [];

  if (bp.theme === 'cellar') {
    const barrelMat = new THREE.MeshStandardMaterial({
      map: textures.mahogany,
      color: 0x6b3a24,
      roughness: 0.72,
    });
    for (const z of [-2.8, 0.2, 3.2]) {
      for (const side of [-1, 1]) {
        const caskX = side * (halfW - 0.78);
        const cask = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.5, 1.12, 16), barrelMat);
        cask.rotation.z = Math.PI / 2;
        cask.position.set(caskX, 0.62, z);
        root.add(cask);
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.03, 6, 18), brassMat);
        hoop.rotation.y = Math.PI / 2;
        hoop.position.copy(cask.position);
        root.add(hoop);
        colliders.push({
          minX: caskX - 0.58,
          maxX: caskX + 0.58,
          minZ: z - 0.54,
          maxZ: z + 0.54,
        });
      }
    }
    const chandelier = createChandelier();
    chandelier.group.position.set(0, h - 0.9, 0.4);
    root.add(chandelier.group);
  } else if (bp.theme === 'crypt') {
    const stoneMat = new THREE.MeshStandardMaterial({
      map: textures.cavernRock,
      color: 0x3b4d52,
      roughness: 0.85,
    });
    for (const side of [-1, 1]) {
      const tombX = side * (halfW - 1.25);
      const tomb = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.95, 2.25), stoneMat);
      tomb.position.set(tombX, 0.48, -0.5);
      root.add(tomb);
      colliders.push({
        minX: tombX - 0.62,
        maxX: tombX + 0.62,
        minZ: tomb.position.z - 1.18,
        maxZ: tomb.position.z + 1.18,
      });
      const crystal = createCrystalCluster(0x3af0d6);
      const cryX = side * (halfW - 1.1);
      crystal.position.set(cryX, 0, 2.35);
      root.add(crystal);
      colliders.push({
        minX: cryX - 0.42,
        maxX: cryX + 0.42,
        minZ: 2.35 - 0.42,
        maxZ: 2.35 + 0.42,
      });
    }
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.85, 0.14, 12, 32),
      new THREE.MeshStandardMaterial({
        color: 0x43ebd8,
        emissive: 0x1aa89c,
        emissiveIntensity: 1.2,
        metalness: 0.6,
        roughness: 0.25,
      }),
    );
    ring.position.set(0, 2.2, -halfL + 0.35);
    root.add(ring);
    animatedMeshes.push({ mesh: ring, speed: 0.35, axis: 'z' });
  } else if (bp.theme === 'clockwork') {
    for (const [x, y, z, r, spd] of [
      [-halfW + 0.22, 2.5, -1.6, 1.35, 0.45],
      [halfW - 0.22, 2.4, -0.8, 1.5, -0.35],
      [0, 3.6, -halfL + 0.35, 1.15, 0.6],
    ] as const) {
      const gear = new THREE.Mesh(new THREE.TorusGeometry(r, 0.14, 8, 18), brassMat);
      gear.position.set(x, y, z);
      if (Math.abs(x) > 1) gear.rotation.y = Math.PI / 2;
      root.add(gear);
      animatedMeshes.push({ mesh: gear, speed: spd, axis: Math.abs(x) > 1 ? 'x' : 'z' });
    }
  } else if (bp.theme === 'apothecary') {
    const colors = [0x34f5c5, 0xc084fc, 0xf59e0b, 0x38bdf8];
    for (let i = 0; i < 8; i++) {
      const side = i < 4 ? -1 : 1;
      const idx = i % 4;
      const flask = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.22, 0.52, 12),
        new THREE.MeshStandardMaterial({
          color: colors[idx],
          emissive: colors[idx],
          emissiveIntensity: 0.75,
          roughness: 0.15,
          transparent: true,
          opacity: 0.85,
        }),
      );
      flask.position.set(side * (halfW - 0.75), 1.35, -2.5 + idx * 1.5);
      root.add(flask);
    }
    const benchW = 0.72;
    const benchLen = 6.0;
    const benchL = new THREE.Mesh(new THREE.BoxGeometry(benchW, 1.05, benchLen), darkPillarMat);
    benchL.position.set(-halfW + 0.42, 0.52, -0.3);
    root.add(benchL);
    colliders.push({
      minX: benchL.position.x - benchW / 2 - 0.04,
      maxX: benchL.position.x + benchW / 2 + 0.04,
      minZ: benchL.position.z - benchLen / 2 - 0.04,
      maxZ: benchL.position.z + benchLen / 2 + 0.04,
    });
    const benchR = new THREE.Mesh(new THREE.BoxGeometry(benchW, 1.05, benchLen), darkPillarMat);
    benchR.position.set(halfW - 0.42, 0.52, -0.3);
    root.add(benchR);
    colliders.push({
      minX: benchR.position.x - benchW / 2 - 0.04,
      maxX: benchR.position.x + benchW / 2 + 0.04,
      minZ: benchR.position.z - benchLen / 2 - 0.04,
      maxZ: benchR.position.z + benchLen / 2 + 0.04,
    });
  } else if (bp.theme === 'catacombs') {
    const basin = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.08, 0.75, 16),
      new THREE.MeshStandardMaterial({ color: 0x1d3847, roughness: 0.45, metalness: 0.35 }),
    );
    basin.position.set(0, 0.38, -0.8);
    root.add(basin);
    colliders.push({ minX: -1.08, maxX: 1.08, minZ: -1.88, maxZ: 0.28 });
    const crystal = createCrystalCluster(0x5fffe0);
    crystal.position.set(0, 0.72, -0.8);
    root.add(crystal);
    animatedMeshes.push({ mesh: crystal, speed: 0.8, axis: 'y' });
  } else if (bp.theme === 'storm_belfry') {
    const bellMat = new THREE.MeshStandardMaterial({
      color: 0xa290cc,
      metalness: 0.85,
      roughness: 0.28,
    });
    for (const [x, scale, spd] of [
      [-1.9, 0.85, 0.9],
      [0, 1.15, 0.65],
      [1.9, 0.85, 1.05],
    ] as const) {
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.65 * scale, 1.25 * scale, 16, 1, true), bellMat);
      bell.position.set(x, h - 1.5, -1.2);
      root.add(bell);
      animatedMeshes.push({ mesh: bell, speed: spd, axis: 'bob' });
    }
  } else if (bp.theme === 'obsidian_mirrors') {
    const mirrorMat = new THREE.MeshStandardMaterial({
      color: 0xa0b9d4,
      metalness: 0.96,
      roughness: 0.08,
    });
    for (const z of [-2.8, 0, 2.6]) {
      for (const side of [-1, 1]) {
        const frame = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 1.45), brassMat);
        frame.position.set(side * (halfW - 0.14), 1.75, z);
        root.add(frame);
        const glass = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.7, 1.2), mirrorMat);
        glass.position.set(side * (halfW - 0.16), 1.75, z);
        root.add(glass);
      }
    }
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xe879f9 });
    const beamSpan = w - 0.55;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, beamSpan, 8), beamMat);
    beam.rotation.z = Math.PI / 2;
    beam.position.set(0, 2.25, -1.2);
    root.add(beam);
    for (const side of [-1, 1]) {
      const emitter = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), brassMat);
      emitter.position.set(side * (beamSpan / 2), 2.25, -1.2);
      root.add(emitter);
    }
  } else if (bp.theme === 'astral_sanctum' || bp.theme === 'midnight_throne') {
    const ringColors =
      bp.theme === 'midnight_throne' ? [0xf3cf85, 0xc084fc, 0x66ecff] : [0xd4a259, 0x818cf8, 0x38bdf8];
    ringColors.forEach((col, idx) => {
      const orreryRing = new THREE.Mesh(
        new THREE.TorusGeometry(1.1 + idx * 0.55, 0.055, 10, 36),
        new THREE.MeshStandardMaterial({
          color: col,
          emissive: col,
          emissiveIntensity: 0.65,
          metalness: 0.85,
          roughness: 0.2,
        }),
      );
      orreryRing.position.set(0, h - 1.7, -1.4);
      orreryRing.rotation.x = Math.PI / 2.6 + idx * 0.35;
      root.add(orreryRing);
      animatedMeshes.push({ mesh: orreryRing, speed: (idx % 2 === 0 ? 1 : -1) * (0.4 + idx * 0.15), axis: 'y' });
    });

    if (bp.theme === 'midnight_throne') {
      const core = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.42, 0),
        new THREE.MeshStandardMaterial({
          color: 0xffe49e,
          emissive: 0xffc65c,
          emissiveIntensity: 1.5,
          metalness: 0.5,
          roughness: 0.2,
        }),
      );
      core.position.set(0, h - 1.7, -1.4);
      root.add(core);
      animatedMeshes.push({ mesh: core, speed: 0.9, axis: 'y' });
    }
  } else if (bp.theme === 'shadow_vault') {
    for (const side of [-1, 1]) {
      const chestX = side * (halfW - 0.85);
      const chest = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.68), darkPillarMat);
      chest.position.set(chestX, 0.36, -0.35);
      root.add(chest);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.08, 0.7), brassMat);
      trim.position.set(chestX, 0.68, -0.35);
      root.add(trim);
      colliders.push({
        minX: chestX - 0.52,
        maxX: chestX + 0.52,
        minZ: -0.35 - 0.38,
        maxZ: -0.35 + 0.38,
      });
    }
  }

  // Exit doorway & sliding dual vault doors
  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xb98b44,
    metalness: 0.8,
    roughness: 0.32,
  });
  const doorMat = new THREE.MeshStandardMaterial({
    map: textures.labConcrete,
    color: bp.theme === 'midnight_throne' ? 0x6c4c24 : 0x262e3d,
    metalness: 0.72,
    roughness: 0.38,
  });

  const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(doorW / 2 - 0.04, 3.25, 0.22), doorMat);
  leftLeaf.position.set(-doorW / 4, 1.625, -halfL + 0.14);
  root.add(leftLeaf);

  const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(doorW / 2 - 0.04, 3.25, 0.22), doorMat);
  rightLeaf.position.set(doorW / 4, 1.625, -halfL + 0.14);
  root.add(rightLeaf);

  // Ornamental doorway frame
  const jambL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.4, 0.32), frameMat);
  jambL.position.set(-doorW / 2 - 0.09, 1.7, -halfL + 0.16);
  root.add(jambL);
  const jambR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.4, 0.32), frameMat);
  jambR.position.set(doorW / 2 + 0.09, 1.7, -halfL + 0.16);
  root.add(jambR);
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.36, 0.22, 0.36), frameMat);
  lintel.position.set(0, 3.4, -halfL + 0.16);
  root.add(lintel);

  // Glowing exit mist backdrop behind door
  const exitMist = new THREE.Mesh(
    new THREE.PlaneGeometry(doorW, 3.25),
    new THREE.MeshBasicMaterial({ color: bp.accentHex, transparent: true, opacity: 0.42 }),
  );
  exitMist.position.set(0, 1.625, -halfL - 0.25);
  root.add(exitMist);

  // Interactive Puzzle Console positioned cleanly beside the right jamb so the exit doorway stays unobstructed
  const consoleX = Math.min(halfW - 1.05, doorW / 2 + 0.68);
  const consoleZ = -halfL + 1.05;
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(consoleX, 0, consoleZ);
  const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 1.12, 14), darkPillarMat);
  pedestal.position.y = 0.56;
  consoleGroup.add(pedestal);
  const dialPlate = new THREE.Mesh(
    new THREE.BoxGeometry(0.58, 0.14, 0.44),
    new THREE.MeshStandardMaterial({
      color: bp.accentHex,
      emissive: bp.accentHex,
      emissiveIntensity: 0.6,
      metalness: 0.65,
      roughness: 0.25,
    }),
  );
  dialPlate.position.set(0, 1.18, 0);
  dialPlate.rotation.x = 0.25;
  consoleGroup.add(dialPlate);

  colliders.push({
    minX: consoleX - 0.42,
    maxX: consoleX + 0.42,
    minZ: consoleZ - 0.42,
    maxZ: consoleZ + 0.42,
  });

  tagInteractable(
    consoleGroup,
    {
      id: bp.puzzle.id,
      label: bp.puzzle.label,
      actionHint: bp.puzzle.actionHint,
      type: 'puzzle',
      puzzleType: bp.puzzle.puzzleType,
      requiredItemId: bp.puzzle.requiredItemId,
    },
    interactables,
  );
  root.add(consoleGroup);

  // Collectible artifact on ornate pedestal (if not yet collected)
  if (!ctx.collectedItemIds.has(bp.pickup.item.id)) {
    const pickupGroup = new THREE.Group();
    pickupGroup.position.set(...bp.pickup.pos);

    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.96, 12), darkPillarMat);
    stand.position.y = 0.48;
    pickupGroup.add(stand);

    const artifact = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshStandardMaterial({
        color: 0xf7d788,
        emissive: bp.accentHex,
        emissiveIntensity: 0.9,
        metalness: 0.85,
        roughness: 0.18,
      }),
    );
    artifact.position.y = 1.18;
    pickupGroup.add(artifact);
    animatedMeshes.push({ mesh: artifact, speed: 1.4, axis: 'y' });

    const pickupCollider: ColliderBox = {
      minX: bp.pickup.pos[0] - 0.38,
      maxX: bp.pickup.pos[0] + 0.38,
      minZ: bp.pickup.pos[2] - 0.38,
      maxZ: bp.pickup.pos[2] + 0.38,
    };
    colliders.push(pickupCollider);
    pickupGroup.userData.colliderRef = pickupCollider;

    tagInteractable(
      pickupGroup,
      {
        id: bp.pickup.id,
        label: bp.pickup.label,
        actionHint: `Collect ${bp.pickup.item.name}`,
        type: 'pickup',
        item: bp.pickup.item,
        clue: bp.pickup.clue,
      },
      interactables,
    );
    root.add(pickupGroup);
  }

  // Clue tablets / plaques placed cleanly around the chamber with solid colliders
  for (const c of bp.clues) {
    const clueGroup = new THREE.Group();
    clueGroup.position.set(...c.pos);

    const lectern = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.05, 0.46), darkPillarMat);
    lectern.position.y = 0.52;
    clueGroup.add(lectern);

    const plaque = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.08, 0.36),
      new THREE.MeshStandardMaterial({
        color: 0xe6d6b5,
        emissive: bp.accentHex,
        emissiveIntensity: 0.25,
        roughness: 0.65,
      }),
    );
    plaque.position.y = 1.08;
    clueGroup.add(plaque);

    colliders.push({
      minX: c.pos[0] - 0.38,
      maxX: c.pos[0] + 0.38,
      minZ: c.pos[2] - 0.28,
      maxZ: c.pos[2] + 0.28,
    });

    tagInteractable(
      clueGroup,
      {
        id: c.id,
        label: c.label,
        actionHint: c.actionHint,
        type: 'clue',
        clue: c.clue,
      },
      interactables,
    );
    root.add(clueGroup);
  }

  // Floating atmospheric dust particles
  const dust = createDustParticles(
    isSoftwareGl ? 65 : 150,
    { x: w - 0.8, y: h - 0.6, z: l - 0.8 },
    bp.accentHex,
  );
  root.add(dust);

  let doorOpen = ctx.alreadySolved;
  let doorSlide = doorOpen ? 1 : 0;

  // Solid closed-door collider removed dynamically when the exit opens
  const doorCollider: ColliderBox = {
    minX: -doorW / 2 - 0.1,
    maxX: doorW / 2 + 0.1,
    minZ: -halfL - 0.2,
    maxZ: -halfL + 0.42,
  };
  if (!doorOpen) {
    colliders.push(doorCollider);
  } else {
    leftLeaf.position.x = -doorW / 4 - 1.18;
    rightLeaf.position.x = doorW / 4 + 1.18;
  }

  return {
    id: bp.id,
    root,
    spawnPosition: new THREE.Vector3(0, 1.65, halfL - 1.65),
    spawnYaw: 0,
    bounds: {
      minX: -halfW + 0.72,
      maxX: halfW - 0.72,
      minZ: -halfL + 0.32,
      maxZ: halfL - 0.72,
    },
    colliders,
    interactables,
    bgHex: bp.bgHex,
    fogHex: bp.fogHex,
    fogDensity: bp.fogDensity,
    footstepSurface: bp.footstepSurface,
    isDoorOpen: () => doorOpen,
    openExitDoor: () => {
      doorOpen = true;
      const dIdx = colliders.indexOf(doorCollider);
      if (dIdx !== -1) {
        colliders.splice(dIdx, 1);
      }
    },
    exitTriggerZone: { x: 0, z: -halfL + 0.85, radius: 1.4 },
    update: (dt, elapsed) => {
      if (doorOpen && doorSlide < 1) {
        doorSlide = Math.min(1, doorSlide + dt * 0.9);
        const ease = 1 - Math.pow(1 - doorSlide, 3);
        leftLeaf.position.x = -doorW / 4 - ease * 1.18;
        rightLeaf.position.x = doorW / 4 + ease * 1.18;
      }
      for (const anim of animatedMeshes) {
        if (anim.axis === 'x') anim.mesh.rotation.x += dt * anim.speed;
        else if (anim.axis === 'y') anim.mesh.rotation.y += dt * anim.speed;
        else if (anim.axis === 'z') anim.mesh.rotation.z += dt * anim.speed;
        else anim.mesh.rotation.z = Math.sin(elapsed * anim.speed) * 0.14;
      }
      if (bp.theme === 'storm_belfry') {
        const flash = Math.sin(elapsed * 2.1) > 0.96 ? 32 : 10;
        rightLamp.intensity = flash;
      } else {
        leftLamp.intensity = 9.5 + Math.sin(elapsed * 2.7) * 1.4;
      }
      dust.rotation.y = elapsed * 0.025;
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════
// HARD TIER CHAMBERS (Levels 11–14) & EXPERT TIER CHAMBERS (Levels 15–20)
// ═══════════════════════════════════════════════════════════════════════

export function buildLevel11(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 11,
    width: 7.4,
    length: 12.6,
    height: 4.5,
    bgHex: 0x11080c,
    fogHex: 0x160a10,
    fogDensity: 0.055,
    footstepSurface: 'stone',
    wallColor: 0x3b2224,
    floorColor: 0x26191a,
    floorRoughness: 0.72,
    floorMetalness: 0.1,
    accentHex: 0xff7b59,
    ambientSky: 0x994a4a,
    ambientGround: 0x1a0c0e,
    ambientIntensity: 0.72,
    theme: 'cellar',
    pickup: {
      id: 'pickup_l11_cellar_key',
      label: 'Iron Cellar Key',
      pos: [1.65, 0, 1.75],
      item: {
        id: 'item_l11_cellar_key',
        name: 'Iron Cellar Key',
        description: 'Heavy forged wine-cellar key tagged with a wax crimson seal.',
        levelId: 11,
        icon: 'key',
      },
      clue: {
        id: 'clue_l11_key_tag',
        title: 'Wax Key Tag',
        levelId: 11,
        excerpt: 'Key engages the Cellar Bulkhead Tumblers.',
        body: 'Stamped onto the iron key bow: "Reserve Bulkhead — Verify both the Sommelier Ledger and Rear Oak Cask before dialing."',
      },
    },
    clues: [
      {
        id: 'clue_l11_ledger',
        label: 'Sommelier Ledger',
        actionHint: 'Read Vintage Ledger',
        pos: [-1.65, 0, 1.65],
        clue: {
          id: 'clue_l11_ledger_entry',
          title: 'Sommelier Reserve Ledger',
          levelId: 11,
          excerpt: 'First two vault digits: 47',
          body: 'Lord Blackwood’s handwritten cellar entry: "Only Cask No. 47 survived the 1894 flood. Begin the bulkhead combination with 47."',
        },
      },
      {
        id: 'clue_l11_cask',
        label: 'Chalk-Marked Oak Cask',
        actionHint: 'Inspect Cask Chalk Marks',
        pos: [-1.65, 0, -1.25],
        clue: {
          id: 'clue_l11_cask_entry',
          title: 'Chalk-Marked Reserve Cask',
          levelId: 11,
          excerpt: 'Final two vault digits: 29 (Full Code: 4729)',
          body: 'Scratched into the dark oak stave beneath a crimson wax drip: "Bottled on Day 29 before midnight. Complete the seal: 4729."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l11_cellar_lock',
      label: 'Cellar Bulkhead Lock',
      actionHint: 'Unlock Cellar Combination',
      puzzleType: 'combination_lock',
      requiredItemId: 'item_l11_cellar_key',
    },
  });
}

export function buildLevel12(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 12,
    width: 8.2,
    length: 13.0,
    height: 4.8,
    bgHex: 0x071014,
    fogHex: 0x0a181e,
    fogDensity: 0.06,
    footstepSurface: 'stone',
    wallColor: 0x243338,
    floorColor: 0x1d2b30,
    floorRoughness: 0.65,
    floorMetalness: 0.18,
    accentHex: 0x3ef0d8,
    ambientSky: 0x4ba6b3,
    ambientGround: 0x0a171c,
    ambientIntensity: 0.68,
    theme: 'crypt',
    pickup: {
      id: 'pickup_l12_crypt_sigil',
      label: 'Obsidian Crypt Sigil',
      pos: [-1.7, 0, 2.75],
      item: {
        id: 'item_l12_crypt_sigil',
        name: 'Obsidian Crypt Sigil',
        description: 'Cold carved volcanic stone sigil humming with crypt resonance.',
        levelId: 12,
        icon: 'crystal',
      },
      clue: {
        id: 'clue_l12_sigil_note',
        title: 'Sigil Engraving',
        levelId: 12,
        excerpt: 'Socket into the Mausoleum Conduit before invoking runes.',
        body: 'Etched across the obsidian rim: "The Warden sleeps beneath four silent oaths. Read the Epitaph Tablet on the eastern tomb."',
      },
    },
    clues: [
      {
        id: 'clue_l12_epitaph',
        label: 'Warden Epitaph Tablet',
        actionHint: 'Read Crypt Epitaph',
        pos: [1.7, 0, 1.7],
        clue: {
          id: 'clue_l12_epitaph_entry',
          title: 'Epitaph of the First Warden',
          levelId: 12,
          excerpt: 'Sequence: Eclipse -> Flame -> Void -> Star',
          body: 'Chiseled in ancient silver inlay: "First came the ECLIPSE that darkened the valley; then the FLAME we lit to endure; then the VOID beneath the cellar; and finally the STAR that leads home."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l12_crypt_conduit',
      label: 'Mausoleum Rune Conduit',
      actionHint: 'Invoke Crypt Runes',
      puzzleType: 'stargate_runes',
      requiredItemId: 'item_l12_crypt_sigil',
    },
  });
}

export function buildLevel13(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 13,
    width: 7.8,
    length: 12.4,
    height: 4.9,
    bgHex: 0x120d08,
    fogHex: 0x1a130b,
    fogDensity: 0.052,
    footstepSurface: 'metal',
    wallColor: 0x382a1a,
    floorColor: 0x241d15,
    floorRoughness: 0.48,
    floorMetalness: 0.45,
    accentHex: 0xf2b95c,
    ambientSky: 0xc2934b,
    ambientGround: 0x1c140c,
    ambientIntensity: 0.72,
    theme: 'clockwork',
    pickup: {
      id: 'pickup_l13_pendulum_weight',
      label: 'Brass Pendulum Weight',
      pos: [-2.2, 0, 1.6],
      item: {
        id: 'item_l13_pendulum_weight',
        name: 'Brass Pendulum Weight',
        description: 'Heavy calibrated brass cylinder forged for the Master Chronometer.',
        levelId: 13,
        icon: 'gear',
      },
      clue: {
        id: 'clue_l13_weight_note',
        title: 'Calibration Tag',
        levelId: 13,
        excerpt: 'Required to engage the Master Chronometer Vault Dial.',
        body: 'Stamped on the weight cap: "Attach to chronometer escapement before rotating hands. Consult the Horologist Cipher Plate."',
      },
    },
    clues: [
      {
        id: 'clue_l13_cipher_plate',
        label: 'Horologist Cipher Plate',
        actionHint: 'Read Cipher Plate',
        pos: [2.2, 0, -1.2],
        clue: {
          id: 'clue_l13_cipher_entry',
          title: 'Horologist Vault Calibration',
          levelId: 13,
          excerpt: 'Set Chronometer Dial to 07:25',
          body: 'Engraved into solid copper: "Count seven bells past midnight and twenty-five minutes toward dawn. Only 07:25 releases the inner gear treasury."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l13_chronometer',
      label: 'Master Chronometer Dial',
      actionHint: 'Calibrate Chronometer',
      puzzleType: 'clock_calibration',
      requiredItemId: 'item_l13_pendulum_weight',
    },
  });
}

export function buildLevel14(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 14,
    width: 8.0,
    length: 12.6,
    height: 4.7,
    bgHex: 0x0b0e14,
    fogHex: 0x10181f,
    fogDensity: 0.056,
    footstepSurface: 'metal',
    wallColor: 0x212936,
    floorColor: 0x172029,
    floorRoughness: 0.42,
    floorMetalness: 0.38,
    accentHex: 0x45f5c6,
    ambientSky: 0x62c4b3,
    ambientGround: 0x12101f,
    ambientIntensity: 0.72,
    theme: 'apothecary',
    pickup: {
      id: 'pickup_l14_amber_phial',
      label: 'Amber Reagent Phial',
      pos: [-1.85, 0, 2.0],
      item: {
        id: 'item_l14_amber_phial',
        name: 'Amber Reagent Phial',
        description: 'Glowing golden-amber distillate essential for stabilizing Hard-tier mixtures.',
        levelId: 14,
        icon: 'vial',
      },
      clue: {
        id: 'clue_l14_phial_label',
        title: 'Phial Batch Label',
        levelId: 14,
        excerpt: 'Insert into the Distillation Manifold before mixing.',
        body: 'Written in violet ink: "Volatile Batch XIV. Read the Formula Scroll pinned across the bench before opening any valve."',
      },
    },
    clues: [
      {
        id: 'clue_l14_formula',
        label: 'Apothecary Formula Scroll',
        actionHint: 'Read Formula Scroll',
        pos: [1.85, 0, -1.2],
        clue: {
          id: 'clue_l14_formula_entry',
          title: 'Volatile Elixir Ratios',
          levelId: 14,
          excerpt: 'Aether 90% · Verdigris 20% · Lumen 60%',
          body: 'Alchemist’s red marginalia: "Drive Aether near peak at 90%, restrain Verdigris to 20% to prevent fracture, and anchor Lumen at 60%."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l14_manifold',
      label: 'Distillation Manifold',
      actionHint: 'Balance Elixir Valves',
      puzzleType: 'lab_reagents',
      requiredItemId: 'item_l14_amber_phial',
    },
  });
}

export function buildLevel15(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 15,
    width: 8.4,
    length: 13.4,
    height: 4.9,
    bgHex: 0x06101a,
    fogHex: 0x0a1c2b,
    fogDensity: 0.062,
    footstepSurface: 'stone',
    wallColor: 0x1d3140,
    floorColor: 0x163847,
    floorRoughness: 0.16,
    floorMetalness: 0.38,
    accentHex: 0x5fffe0,
    ambientSky: 0x56b4d3,
    ambientGround: 0x071521,
    ambientIntensity: 0.65,
    theme: 'catacombs',
    pickup: {
      id: 'pickup_l15_aqua_prism',
      label: 'Aqua Quartz Prism',
      pos: [-2.4, 0, 2.2],
      item: {
        id: 'item_l15_aqua_prism',
        name: 'Aqua Quartz Prism',
        description: 'Faceted water-clear quartz prism that calibrates floodgate pressure.',
        levelId: 15,
        icon: 'crystal',
      },
      clue: {
        id: 'clue_l15_prism_note',
        title: 'Sluice Key Note',
        levelId: 15,
        excerpt: 'Place the Aqua Prism in the Floodgate Console.',
        body: 'Etched onto the copper mount: "Expert Trial I — Check the corroded Engineer Tide Plaque on the east pier."',
      },
    },
    clues: [
      {
        id: 'clue_l15_tide_plaque',
        label: 'Engineer Tide Plaque',
        actionHint: 'Read Tide Plaque',
        pos: [2.4, 0, -1.6],
        clue: {
          id: 'clue_l15_tide_entry',
          title: 'Cistern Floodgate Balance',
          levelId: 15,
          excerpt: 'Sun = 5 · Rain = 2 · Moon = 5',
          body: 'Stamped in tarnished bronze: "When storm water rises beneath the mansion, match Sun and Moon at full counterweight 5, and choke Rain down to 2."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l15_floodgate',
      label: 'Cistern Floodgate Valves',
      actionHint: 'Adjust Pressure Valves',
      puzzleType: 'conservatory_prism',
      requiredItemId: 'item_l15_aqua_prism',
    },
  });
}

export function buildLevel16(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 16,
    width: 7.8,
    length: 12.8,
    height: 6.2,
    bgHex: 0x0b0b1a,
    fogHex: 0x13132b,
    fogDensity: 0.056,
    footstepSurface: 'wood',
    wallColor: 0x26243d,
    floorColor: 0x211d29,
    floorRoughness: 0.72,
    floorMetalness: 0.14,
    accentHex: 0xa78bfa,
    ambientSky: 0x8ea4ff,
    ambientGround: 0x0f0d1c,
    ambientIntensity: 0.64,
    theme: 'storm_belfry',
    pickup: {
      id: 'pickup_l16_iron_clapper',
      label: 'Forged Iron Clapper',
      pos: [2.2, 0, 2.0],
      item: {
        id: 'item_l16_iron_clapper',
        name: 'Forged Iron Clapper',
        description: 'Heavy lightning-charred bell clapper required to sound the spire carillon.',
        levelId: 16,
        icon: 'gear',
      },
      clue: {
        id: 'clue_l16_clapper_note',
        title: 'Spire Bellringer Tag',
        levelId: 16,
        excerpt: 'Fit the Iron Clapper at the Carillon Ropes.',
        body: 'Scratched into the iron shaft: "Consult the rain-soaked Tempest Carillon Manuscript pinned across the spire."',
      },
    },
    clues: [
      {
        id: 'clue_l16_manuscript',
        label: 'Tempest Carillon Manuscript',
        actionHint: 'Read Carillon Order',
        pos: [-2.2, 0, -1.5],
        clue: {
          id: 'clue_l16_manuscript_entry',
          title: 'Tempest Spire Chime Cadence',
          levelId: 16,
          excerpt: 'Sanctus -> Great Bass -> Silver Treble -> Tenor',
          body: 'Ink-smudged choir sheet: "Open the storm with SANCTUS, answer with the thunder of GREAT BASS, pierce the clouds with SILVER TREBLE, and close on TENOR."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l16_carillon',
      label: 'Tempest Spire Carillon',
      actionHint: 'Ring Spire Bells',
      puzzleType: 'belfry_chimes',
      requiredItemId: 'item_l16_iron_clapper',
    },
  });
}

export function buildLevel17(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 17,
    width: 7.4,
    length: 13.6,
    height: 4.8,
    bgHex: 0x0c0814,
    fogHex: 0x140d21,
    fogDensity: 0.058,
    footstepSurface: 'stone',
    wallColor: 0x1d172b,
    floorColor: 0x11121c,
    floorRoughness: 0.14,
    floorMetalness: 0.55,
    accentHex: 0xe879f9,
    ambientSky: 0xb784f5,
    ambientGround: 0x0b0812,
    ambientIntensity: 0.65,
    theme: 'obsidian_mirrors',
    pickup: {
      id: 'pickup_l17_obsidian_lens',
      label: 'Obsidian Focusing Lens',
      pos: [0, 0, 1.8],
      item: {
        id: 'item_l17_obsidian_lens',
        name: 'Obsidian Focusing Lens',
        description: 'Smoked volcanic crystal lens ground to bend nocturnal violet beams.',
        levelId: 17,
        icon: 'crystal',
      },
      clue: {
        id: 'clue_l17_lens_note',
        title: 'Lens Case Inscription',
        levelId: 17,
        excerpt: 'Mount in the Obsidian Refraction Console.',
        body: 'Inscribed inside the velvet box: "Check the Refraction Theorem Plaque along the western obsidian wall."',
      },
    },
    clues: [
      {
        id: 'clue_l17_theorem',
        label: 'Refraction Theorem Plaque',
        actionHint: 'Study Optics Theorem',
        pos: [-2.1, 0, -1.6],
        clue: {
          id: 'clue_l17_theorem_entry',
          title: 'Obsidian Beam Geometry',
          levelId: 17,
          excerpt: 'Mirror I = 135° · Mirror II = 45° · Mirror III = 135°',
          body: 'Engraved geometry diagram: "Deflect Mirror I sharply back at 135°, split across the hall with Mirror II at 45°, and lock Mirror III onto the seal at 135°."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l17_mirrors',
      label: 'Obsidian Mirror Matrix',
      actionHint: 'Align Obsidian Mirrors',
      puzzleType: 'mirror_angles',
      requiredItemId: 'item_l17_obsidian_lens',
    },
  });
}

export function buildLevel18(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 18,
    width: 8.6,
    length: 12.8,
    height: 5.4,
    bgHex: 0x070a18,
    fogHex: 0x0e132b,
    fogDensity: 0.055,
    footstepSurface: 'stone',
    wallColor: 0x1e2242,
    floorColor: 0x14172b,
    floorRoughness: 0.35,
    floorMetalness: 0.32,
    accentHex: 0xc084fc,
    ambientSky: 0x9bb5ff,
    ambientGround: 0x0b0c1c,
    ambientIntensity: 0.66,
    theme: 'astral_sanctum',
    pickup: {
      id: 'pickup_l18_astral_key',
      label: 'Astral Bronze Key',
      pos: [-2.4, 0, 2.2],
      item: {
        id: 'item_l18_astral_key',
        name: 'Astral Bronze Key',
        description: 'Star-engraved bronze key that releases the inverted Zodiac Sanctum wheel.',
        levelId: 18,
        icon: 'key',
      },
      clue: {
        id: 'clue_l18_key_clue',
        title: 'Astrolabe Note',
        levelId: 18,
        excerpt: 'Cross-check both Northern and Southern Star Tablets.',
        body: 'Etched along the key teeth: "Under midnight stars, every beast of the Library trades places."',
      },
    },
    clues: [
      {
        id: 'clue_l18_north_scroll',
        label: 'Northern Star Scroll',
        actionHint: 'Read Northern Tablet',
        pos: [-2.4, 0, -1.8],
        clue: {
          id: 'clue_l18_north_entry',
          title: 'Northern & Eastern Constellations',
          levelId: 18,
          excerpt: 'North = Wolf · East = Serpent',
          body: 'Astral ink glows softly: "Crown the NORTH with the lone WOLF; coil the SERPENT across the EAST horizon."',
        },
      },
      {
        id: 'clue_l18_south_tablet',
        label: 'Southern Constellation Tablet',
        actionHint: 'Read Southern Tablet',
        pos: [2.4, 0, -1.8],
        clue: {
          id: 'clue_l18_south_entry',
          title: 'Southern & Western Constellations',
          levelId: 18,
          excerpt: 'South = Stag · West = Owl',
          body: 'Carved in silver leaf: "Send the crowned STAG to guard the SOUTH, and let the silent OWL watch over the WEST."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l18_zodiac',
      label: 'Inverted Astral Zodiac',
      actionHint: 'Rotate Astral Medallions',
      puzzleType: 'zodiac_vault',
      requiredItemId: 'item_l18_astral_key',
    },
  });
}

export function buildLevel19(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 19,
    width: 6.8,
    length: 13.8,
    height: 4.5,
    bgHex: 0x090a10,
    fogHex: 0x10111a,
    fogDensity: 0.064,
    footstepSurface: 'stone',
    wallColor: 0x211e24,
    floorColor: 0x16151c,
    floorRoughness: 0.45,
    floorMetalness: 0.32,
    accentHex: 0xf5b856,
    ambientSky: 0xba8b47,
    ambientGround: 0x0d0b10,
    ambientIntensity: 0.62,
    theme: 'shadow_vault',
    pickup: {
      id: 'pickup_l19_master_cipher',
      label: 'Master Cipher Key',
      pos: [-1.65, 0, 2.6],
      item: {
        id: 'item_l19_master_cipher',
        name: 'Master Cipher Key',
        description: 'Gilded treasury passkey required to disengage the Shadow Vault tumblers.',
        levelId: 19,
        icon: 'key',
      },
      clue: {
        id: 'clue_l19_key_note',
        title: 'Treasury Passkey Seal',
        levelId: 19,
        excerpt: 'Assemble both split cipher plaques before dialing.',
        body: 'Engraved on the gold bow: "Two plaques guard the Shadow Treasury—left holds the dawn pair, right holds the midnight pair."',
      },
    },
    clues: [
      {
        id: 'clue_l19_left_plaque',
        label: 'Left Brazier Plaque',
        actionHint: 'Read Left Cipher Plaque',
        pos: [-1.65, 0, -2.1],
        clue: {
          id: 'clue_l19_left_entry',
          title: 'Shadow Vault Prefix',
          levelId: 19,
          excerpt: 'First two digits: 93',
          body: 'Scorched brass plate beside the flame: "Nine bells rung in secret, three seals broken in silence. Begin the vault tumblers with 93."',
        },
      },
      {
        id: 'clue_l19_right_ledger',
        label: 'Right Treasury Ledger',
        actionHint: 'Read Treasury Ledger',
        pos: [1.65, 0, -2.1],
        clue: {
          id: 'clue_l19_right_entry',
          title: 'Shadow Vault Suffix',
          levelId: 19,
          excerpt: 'Final two digits: 06 (Full Code: 9306)',
          body: 'Black-ink audit page: "Zero witnesses left in the wing, six grandmaster doors to the throne. Complete the code: 9306."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l19_vault_lock',
      label: 'Armored Shadow Treasury Lock',
      actionHint: 'Crack Shadow Tumblers',
      puzzleType: 'combination_lock',
      requiredItemId: 'item_l19_master_cipher',
    },
  });
}

export function buildLevel20(ctx: LevelBuildContext): BuiltLevel {
  return buildChamberFromBlueprint(ctx, {
    id: 20,
    width: 9.2,
    length: 14.2,
    height: 6.2,
    bgHex: 0x070612,
    fogHex: 0x140f29,
    fogDensity: 0.045,
    footstepSurface: 'stone',
    wallColor: 0x261f3b,
    floorColor: 0x181524,
    floorRoughness: 0.25,
    floorMetalness: 0.45,
    accentHex: 0xf7cf74,
    ambientSky: 0xc8a4ff,
    ambientGround: 0x171024,
    ambientIntensity: 0.78,
    theme: 'midnight_throne',
    pickup: {
      id: 'pickup_l20_sovereign_disc',
      label: 'Sovereign Star Disc',
      pos: [2.6, 0, 1.8],
      item: {
        id: 'item_l20_sovereign_disc',
        name: 'Sovereign Star Disc',
        description: 'Radiant golden astrolabe disc unlocking the Apex Orrery of Blackwood Estate.',
        levelId: 20,
        icon: 'medallion',
      },
      clue: {
        id: 'clue_l20_disc_note',
        title: 'Sovereign Astrolabe Seal',
        levelId: 20,
        excerpt: 'Socket into the Grand Midnight Throne Orrery.',
        body: 'Inscribed around the golden rim: "Read the Final Testament on the left obsidian monolith before aligning the Sovereign Rings."',
      },
    },
    clues: [
      {
        id: 'clue_l20_testament',
        label: 'Final Testament Monolith',
        actionHint: 'Read Final Testament',
        pos: [-2.6, 0, -1.4],
        clue: {
          id: 'clue_l20_testament_entry',
          title: 'Final Testament of Blackwood',
          levelId: 20,
          excerpt: 'Inner = Venus · Middle = Mars · Outer = Comet',
          body: 'Blazing gold script across obsidian stone: "Set the Inner Ring to VENUS for memory restored, the Middle Ring to MARS for courage unbroken, and the Outer Ring to COMET for the midnight cycle shattered."',
        },
      },
    ],
    puzzle: {
      id: 'puzzle_l20_sovereign_orrery',
      label: 'Sovereign Midnight Orrery',
      actionHint: 'Align Sovereign Orrery',
      puzzleType: 'orrery_alignment',
      requiredItemId: 'item_l20_sovereign_disc',
    },
  });
}
