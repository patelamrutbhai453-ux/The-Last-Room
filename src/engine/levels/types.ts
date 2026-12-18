import * as THREE from 'three';
import type { LevelId } from '../../types/game';
import type { TexturePack } from '../textures';

export interface ColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface BuiltLevel {
  id: LevelId;
  root: THREE.Group;
  spawnPosition: THREE.Vector3;
  spawnYaw: number;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
  colliders: ColliderBox[];
  interactables: THREE.Object3D[];
  bgHex: number;
  fogHex: number;
  fogDensity: number;
  footstepSurface: 'wood' | 'stone' | 'metal';
  isDoorOpen: () => boolean;
  openExitDoor: () => void;
  exitTriggerZone: { x: number; z: number; radius: number };
  update: (dt: number, elapsed: number) => void;
}

export interface LevelBuildContext {
  textures: TexturePack;
  isSoftwareGl: boolean;
  alreadySolved: boolean;
  collectedItemIds: Set<string>;
}
