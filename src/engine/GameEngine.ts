import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { SoundEngine } from '../audio/SoundEngine';
import type { CompassGuide, GameSettings, InteractableTarget, LevelId } from '../types/game';
import { buildLevel1, buildLevel2, buildLevel3 } from './levels/levels1To3';
import { buildLevel4, buildLevel5, buildLevel6 } from './levels/levels4To6';
import { buildLevel7, buildLevel8, buildLevel9, buildLevel10 } from './levels/levels7To10';
import {
  buildLevel11,
  buildLevel12,
  buildLevel13,
  buildLevel14,
  buildLevel15,
  buildLevel16,
  buildLevel17,
  buildLevel18,
  buildLevel19,
  buildLevel20,
} from './levels/levels11To20';
import type { BuiltLevel } from './levels/types';
import { createTexturePack, type TexturePack } from './textures';

export interface EngineCallbacks {
  onTargetChange: (target: InteractableTarget | null) => void;
  onInteract: (target: InteractableTarget) => void;
  onReachExit: (levelId: LevelId) => void;
  onPointerLockChange: (locked: boolean) => void;
  onPauseRequested: () => void;
  onCompassUpdate?: (guide: CompassGuide | null) => void;
  onContextLost?: () => void;
}

// Pre-allocated math helpers (zero GC inside animation loop)
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _move = new THREE.Vector3();
const _rayCenter = new THREE.Vector2(0, 0);
const _upAxis = new THREE.Vector3(0, 1, 0);
const _targetWorldPos = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const probeCanvas = document.createElement('canvas');
    const gl = probeCanvas.getContext('webgl2') || probeCanvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function disposeObjectTree(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) {
      mesh.geometry.dispose();
    }
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m.dispose());
    }
  });
}

export class GameEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private premiumLantern: THREE.PointLight;
  private textures: TexturePack;
  private sound: SoundEngine;
  private callbacks: EngineCallbacks;
  private settings: GameSettings;
  private isSoftwareGl: boolean;

  private currentLevel: BuiltLevel | null = null;
  private raycaster = new THREE.Raycaster();
  private hoveredTarget: InteractableTarget | null = null;
  private lastHoveredId: string | null = null;

  // Player kinematics
  private playerPos = new THREE.Vector3(0, 1.65, 6);
  private yaw = 0;
  private pitch = 0;
  private targetYaw = 0;
  private targetPitch = 0;
  private walkBobPhase = 0;
  private stepAccumulator = 0;
  private introTimer = 0;
  private exitTriggered = false;

  // Input state
  private keys = new Set<string>();
  private mobileMoveX = 0;
  private mobileMoveY = 0;
  private isDraggingLook = false;
  private lastDragX = 0;
  private lastDragY = 0;
  private activeTouchId: number | null = null;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchMovedDist = 0;
  private active = false;
  private disposed = false;

  // Loop state
  private frameId = 0;
  private lastTime = 0;
  private elapsed = 0;
  private lastRaycastTime = 0;
  private lastCompassTime = 0;
  private readClueIds = new Set<string>();

  // Bound event listeners for clean removal
  private onResizeBound: () => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onMouseMoveBound: (e: MouseEvent) => void;
  private onMouseDownBound: (e: MouseEvent) => void;
  private onMouseUpBound: () => void;
  private onPointerLockChangeBound: () => void;
  private onTouchStartBound: (e: TouchEvent) => void;
  private onTouchMoveBound: (e: TouchEvent) => void;
  private onTouchEndBound: (e: TouchEvent) => void;
  private onContextLostBound: (e: Event) => void;

  constructor(
    container: HTMLElement,
    sound: SoundEngine,
    settings: GameSettings,
    callbacks: EngineCallbacks,
  ) {
    this.container = container;
    this.sound = sound;
    this.settings = { ...settings };
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b121d);
    this.scene.fog = new THREE.FogExp2(0x101c2c, 0.045);

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);
    const initialFov = w < h ? 76 : 64;
    this.camera = new THREE.PerspectiveCamera(initialFov, w / h, 0.08, 90);
    this.camera.rotation.order = 'YXZ';
    this.premiumLantern = new THREE.PointLight(0xffd894, 0, 12, 1.4);
    this.camera.add(this.premiumLantern);
    this.scene.add(this.camera);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl && settings.quality !== 'low',
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.applyQualitySettings();
    this.renderer.setSize(w, h);
    container.appendChild(this.renderer.domElement);

    // Mandatory Studio Environment Reflection for metallic brass, gears, and glass
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environment = envTex;
    this.scene.environmentIntensity = 0.42;
    pmrem.dispose();

    this.textures = createTexturePack(this.renderer.capabilities.getMaxAnisotropy());
    this.raycaster.far = 4.6;

    // Bind listeners
    this.onResizeBound = () => this.handleResize();
    this.onKeyDownBound = (e) => this.handleKeyDown(e);
    this.onKeyUpBound = (e) => this.handleKeyUp(e);
    this.onMouseMoveBound = (e) => this.handleMouseMove(e);
    this.onMouseDownBound = (e) => this.handleMouseDown(e);
    this.onMouseUpBound = () => {
      this.isDraggingLook = false;
    };
    this.onPointerLockChangeBound = () => {
      const locked = document.pointerLockElement === this.renderer.domElement;
      this.callbacks.onPointerLockChange(locked);
    };
    this.onTouchStartBound = (e) => this.handleTouchStart(e);
    this.onTouchMoveBound = (e) => this.handleTouchMove(e);
    this.onTouchEndBound = (e) => this.handleTouchEnd(e);
    this.onContextLostBound = (e) => {
      e.preventDefault();
      this.callbacks.onContextLost?.();
    };

    window.addEventListener('resize', this.onResizeBound);
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('mousemove', this.onMouseMoveBound);
    window.addEventListener('mouseup', this.onMouseUpBound);
    document.addEventListener('pointerlockchange', this.onPointerLockChangeBound);

    const dom = this.renderer.domElement;
    dom.addEventListener('mousedown', this.onMouseDownBound);
    dom.addEventListener('touchstart', this.onTouchStartBound, { passive: false });
    dom.addEventListener('touchmove', this.onTouchMoveBound, { passive: false });
    dom.addEventListener('touchend', this.onTouchEndBound);
    dom.addEventListener('webglcontextlost', this.onContextLostBound);

    this.lastTime = performance.now();
    this.tick();
  }

  public updateSettings(settings: GameSettings): void {
    this.settings = { ...settings };
    this.applyQualitySettings();
  }

  public setPremiumLanternBoost(enabled: boolean): void {
    this.premiumLantern.intensity = enabled ? 8.5 : 0;
  }

  public setReadClueIds(ids: Iterable<string>): void {
    this.readClueIds = new Set(ids);
  }

  private applyQualitySettings(): void {
    const cap =
      this.isSoftwareGl
        ? 1
        : this.settings.quality === 'low'
          ? 1
          : this.settings.quality === 'medium'
            ? 1.5
            : Math.min(window.devicePixelRatio, 2);
    this.renderer.setPixelRatio(cap);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl && this.settings.quality !== 'low';
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  public setActive(active: boolean): void {
    this.active = active;
    if (!active) {
      this.keys.clear();
      this.mobileMoveX = 0;
      this.mobileMoveY = 0;
      this.isDraggingLook = false;
      this.activeTouchId = null;
      this.touchMovedDist = 0;
      this.releasePointerLock();
    }
  }

  public requestPointerLock(): void {
    try {
      const dom = this.renderer.domElement;
      if (document.pointerLockElement !== dom && dom.requestPointerLock) {
        const result = dom.requestPointerLock() as unknown as Promise<void> | undefined;
        if (result && typeof result.catch === 'function') {
          result.catch(() => {
            // Pointer lock may be blocked in certain browsers; click-drag look still works seamlessly
          });
        }
      }
    } catch {
      // Ignore pointer lock rejection
    }
  }

  public releasePointerLock(): void {
    try {
      if (document.pointerLockElement && document.exitPointerLock) {
        document.exitPointerLock();
      }
    } catch {
      // Ignore
    }
  }

  public setMobileMove(x: number, y: number): void {
    this.mobileMoveX = x;
    this.mobileMoveY = y;
  }

  public triggerInteract(): void {
    if (!this.active) return;
    this.performRaycast(true);
    if (this.hoveredTarget) {
      this.callbacks.onInteract(this.hoveredTarget);
    }
  }

  public removeInteractableById(id: string): void {
    if (!this.currentLevel) return;
    const idx = this.currentLevel.interactables.findIndex(
      (obj) => (obj.userData.interactable as InteractableTarget | undefined)?.id === id,
    );
    if (idx !== -1) {
      const obj = this.currentLevel.interactables[idx];
      const linkedCollider = obj.userData.colliderRef as
        | { minX: number; maxX: number; minZ: number; maxZ: number }
        | undefined;
      if (linkedCollider) {
        const cIdx = this.currentLevel.colliders.indexOf(linkedCollider);
        if (cIdx !== -1) {
          this.currentLevel.colliders.splice(cIdx, 1);
        }
      }
      obj.parent?.remove(obj);
      disposeObjectTree(obj);
      this.currentLevel.interactables.splice(idx, 1);
      if (this.hoveredTarget?.id === id) {
        this.hoveredTarget = null;
        this.lastHoveredId = null;
        this.callbacks.onTargetChange(null);
      }
      this.lastCompassTime = 0;
      this.lastRaycastTime = 0;
    }
  }

  public openCurrentLevelDoor(): void {
    if (!this.currentLevel) return;
    this.currentLevel.openExitDoor();
    this.lastCompassTime = 0;
    this.sound.playDoorOpen();
  }

  public loadLevel(
    levelId: LevelId,
    alreadySolved: boolean,
    collectedItemIds: Set<string>,
  ): void {
    if (this.currentLevel) {
      this.scene.remove(this.currentLevel.root);
      disposeObjectTree(this.currentLevel.root);
      this.currentLevel = null;
    }

    const ctx = {
      textures: this.textures,
      isSoftwareGl: this.isSoftwareGl,
      alreadySolved,
      collectedItemIds,
    };

    const builders: Record<LevelId, (c: typeof ctx) => BuiltLevel> = {
      1: buildLevel1,
      2: buildLevel2,
      3: buildLevel3,
      4: buildLevel4,
      5: buildLevel5,
      6: buildLevel6,
      7: buildLevel7,
      8: buildLevel8,
      9: buildLevel9,
      10: buildLevel10,
      11: buildLevel11,
      12: buildLevel12,
      13: buildLevel13,
      14: buildLevel14,
      15: buildLevel15,
      16: buildLevel16,
      17: buildLevel17,
      18: buildLevel18,
      19: buildLevel19,
      20: buildLevel20,
    };

    const built = builders[levelId](ctx);
    this.currentLevel = built;
    this.scene.add(built.root);
    this.scene.background = new THREE.Color(built.bgHex);
    this.scene.fog = new THREE.FogExp2(built.fogHex, built.fogDensity);

    this.playerPos.copy(built.spawnPosition);
    this.yaw = built.spawnYaw;
    this.targetYaw = built.spawnYaw;
    this.pitch = -0.04;
    this.targetPitch = -0.04;
    this.introTimer = 1.6;
    this.exitTriggered = false;
    this.hoveredTarget = null;
    this.lastHoveredId = null;
    this.lastCompassTime = 0;
    this.lastRaycastTime = 0;
    this.callbacks.onTargetChange(null);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }
  }

  private handleResize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.camera.fov = w < h ? 76 : 64;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (!this.active) return;
    if (e.code === 'Escape') {
      this.callbacks.onPauseRequested();
      return;
    }
    if (e.code === 'KeyE') {
      e.preventDefault();
      this.triggerInteract();
      return;
    }
    this.keys.add(e.code);
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.delete(e.code);
  }

  private handleMouseDown(e: MouseEvent): void {
    if (!this.active || e.button !== 0) return;
    this.sound.unlock();
    if (document.pointerLockElement === this.renderer.domElement) {
      this.triggerInteract();
      return;
    }
    this.isDraggingLook = true;
    this.lastDragX = e.clientX;
    this.lastDragY = e.clientY;
    // Also attempt pointer lock for crisp desktop FPS feel
    this.requestPointerLock();
  }

  private handleMouseMove(e: MouseEvent): void {
    if (!this.active) return;
    const sens = 0.0022 * this.settings.mouseSensitivity;
    if (document.pointerLockElement === this.renderer.domElement) {
      this.targetYaw -= e.movementX * sens;
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch - e.movementY * sens,
        -Math.PI * 0.42,
        Math.PI * 0.42,
      );
    } else if (this.isDraggingLook) {
      const dx = e.clientX - this.lastDragX;
      const dy = e.clientY - this.lastDragY;
      this.lastDragX = e.clientX;
      this.lastDragY = e.clientY;
      this.targetYaw -= dx * sens * 1.45;
      this.targetPitch = THREE.MathUtils.clamp(
        this.targetPitch - dy * sens * 1.45,
        -Math.PI * 0.42,
        Math.PI * 0.42,
      );
    }
  }

  private handleTouchStart(e: TouchEvent): void {
    if (!this.active) return;
    this.sound.unlock();
    if (this.activeTouchId === null && e.changedTouches.length > 0) {
      const t = e.changedTouches[0];
      this.activeTouchId = t.identifier;
      this.touchStartX = t.clientX;
      this.touchStartY = t.clientY;
      this.lastDragX = t.clientX;
      this.lastDragY = t.clientY;
      this.touchMovedDist = 0;
    }
  }

  private handleTouchMove(e: TouchEvent): void {
    if (!this.active || this.activeTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.activeTouchId) {
        e.preventDefault();
        const dx = t.clientX - this.lastDragX;
        const dy = t.clientY - this.lastDragY;
        this.lastDragX = t.clientX;
        this.lastDragY = t.clientY;
        this.touchMovedDist += Math.hypot(dx, dy);

        const sens = 0.0042 * this.settings.mouseSensitivity;
        this.targetYaw -= dx * sens;
        this.targetPitch = THREE.MathUtils.clamp(
          this.targetPitch - dy * sens,
          -Math.PI * 0.42,
          Math.PI * 0.42,
        );
      }
    }
  }

  private handleTouchEnd(e: TouchEvent): void {
    if (this.activeTouchId === null) return;
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      if (t.identifier === this.activeTouchId) {
        // Quick tap on canvas triggers interact if looking at an object or directly tapped an object
        if (this.active && this.touchMovedDist < 14) {
          const rect = this.renderer.domElement.getBoundingClientRect();
          const ndc = new THREE.Vector2(
            ((t.clientX - rect.left) / rect.width) * 2 - 1,
            -((t.clientY - rect.top) / rect.height) * 2 + 1,
          );
          const tapped = this.raycastAt(ndc);
          if (tapped) {
            this.callbacks.onInteract(tapped);
          } else if (this.hoveredTarget) {
            this.callbacks.onInteract(this.hoveredTarget);
          }
        }
        this.activeTouchId = null;
      }
    }
  }

  private raycastAt(ndc: THREE.Vector2): InteractableTarget | null {
    if (!this.currentLevel || this.currentLevel.interactables.length === 0) return null;
    this.raycaster.setFromCamera(ndc, this.camera);
    const hits = this.raycaster.intersectObjects(this.currentLevel.interactables, true);
    if (hits.length === 0) return null;
    const hitObj = hits[0].object;
    const target = hitObj.userData.interactable as InteractableTarget | undefined;
    return target ?? null;
  }

  private performRaycast(force = false): void {
    const now = performance.now();
    if (!force && now - this.lastRaycastTime < 65) return;
    this.lastRaycastTime = now;
    const found = this.raycastAt(_rayCenter);
    const nextId = found ? found.id : null;
    if (nextId !== this.lastHoveredId) {
      this.hoveredTarget = found;
      this.lastHoveredId = nextId;
      this.callbacks.onTargetChange(found);
    }
  }

  private updateCompass(): void {
    if (!this.currentLevel || !this.callbacks.onCompassUpdate) return;
    const now = performance.now();
    if (now - this.lastCompassTime < 85) return;
    this.lastCompassTime = now;

    // Only compute compass when Guided Mode is active (zero overhead in Veteran Mode)
    if (this.settings.playStyle === 'veteran') {
      this.callbacks.onCompassUpdate(null);
      return;
    }

    let targetX = 0;
    let targetZ = 0;
    let targetLabel = '';
    let isExit = false;

    if (this.currentLevel.isDoorOpen()) {
      targetX = this.currentLevel.exitTriggerZone.x;
      targetZ = this.currentLevel.exitTriggerZone.z;
      targetLabel = 'Open Exit Door';
      isExit = true;
    } else {
      // Priority: 1. Uncollected Pickup Artifact -> 2. Unread Clue -> 3. Main Puzzle Mechanism
      let bestObj: THREE.Object3D | null = null;
      let bestLabel = '';
      let bestPriority = 99;
      let bestDistSq = Infinity;

      for (const obj of this.currentLevel.interactables) {
        const meta = obj.userData.interactable as InteractableTarget | undefined;
        if (!meta) continue;

        let priority = 99;
        if (meta.type === 'pickup') {
          priority = 1;
        } else if (meta.type === 'clue' && meta.clue && !this.readClueIds.has(meta.clue.id)) {
          priority = 2;
        } else if (meta.type === 'puzzle') {
          priority = 3;
        } else {
          continue;
        }

        obj.getWorldPosition(_targetWorldPos);
        const dx = _targetWorldPos.x - this.playerPos.x;
        const dz = _targetWorldPos.z - this.playerPos.z;
        const dSq = dx * dx + dz * dz;

        if (priority < bestPriority || (priority === bestPriority && dSq < bestDistSq)) {
          bestPriority = priority;
          bestDistSq = dSq;
          bestObj = obj;
          bestLabel = meta.label;
        }
      }

      if (!bestObj) {
        this.callbacks.onCompassUpdate(null);
        return;
      }

      bestObj.getWorldPosition(_targetWorldPos);
      targetX = _targetWorldPos.x;
      targetZ = _targetWorldPos.z;
      targetLabel = bestLabel;
    }

    const dx = targetX - this.playerPos.x;
    const dz = targetZ - this.playerPos.z;
    const distanceMeters = Math.hypot(dx, dz);
    const forwardDot = dx * -Math.sin(this.yaw) + dz * -Math.cos(this.yaw);
    const rightDot = dx * Math.cos(this.yaw) + dz * -Math.sin(this.yaw);
    const angleDeg = Math.atan2(rightDot, forwardDot) * (180 / Math.PI);

    this.callbacks.onCompassUpdate({
      label: targetLabel,
      angleDeg,
      distanceMeters,
      isExit,
    });
  }

  private updateMovement(dt: number): void {
    if (!this.currentLevel) return;

    // Smooth camera orientation damping
    this.yaw = THREE.MathUtils.damp(this.yaw, this.targetYaw, 18, dt);
    this.pitch = THREE.MathUtils.damp(this.pitch, this.targetPitch, 18, dt);

    // Subtle cinematic intro glide when entering a new room
    let introYOffset = 0;
    if (this.introTimer > 0) {
      this.introTimer = Math.max(0, this.introTimer - dt);
      const t = this.introTimer / 1.6;
      introYOffset = -t * t * 0.22;
    }

    if (this.active) {
      let forwardInput = 0;
      let strafeInput = 0;
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) forwardInput += 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) forwardInput -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) strafeInput += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) strafeInput -= 1;

      forwardInput += this.mobileMoveY;
      strafeInput += this.mobileMoveX;

      const mag = Math.hypot(forwardInput, strafeInput);
      if (mag > 0.02) {
        const clamped = Math.min(1, mag);
        const nf = forwardInput / mag;
        const ns = strafeInput / mag;

        _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
        _right.crossVectors(_forward, _upAxis).normalize();

        const moveSpeed = 3.25 * clamped * dt;
        _move.set(0, 0, 0).addScaledVector(_forward, nf * moveSpeed).addScaledVector(_right, ns * moveSpeed);

        const nextX = THREE.MathUtils.clamp(
          this.playerPos.x + _move.x,
          this.currentLevel.bounds.minX,
          this.currentLevel.bounds.maxX,
        );
        const nextZ = THREE.MathUtils.clamp(
          this.playerPos.z + _move.z,
          this.currentLevel.bounds.minZ,
          this.currentLevel.bounds.maxZ,
        );

        // Slide smoothly around obstacle colliders
        if (!this.collides(nextX, this.playerPos.z)) {
          this.playerPos.x = nextX;
        }
        if (!this.collides(this.playerPos.x, nextZ)) {
          this.playerPos.z = nextZ;
        }

        // Realistic gentle walking head-bob & synchronized footstep audio
        this.walkBobPhase += dt * 9.5 * clamped;
        this.stepAccumulator += dt * clamped;
        if (this.stepAccumulator > 0.48) {
          this.stepAccumulator = 0;
          this.sound.playFootstep(this.currentLevel.footstepSurface);
        }
      } else {
        this.walkBobPhase = THREE.MathUtils.damp(this.walkBobPhase, 0, 8, dt);
      }

      // Check exit trigger zone once door is open
      if (this.currentLevel.isDoorOpen() && !this.exitTriggered) {
        const ez = this.currentLevel.exitTriggerZone;
        const dist = Math.hypot(this.playerPos.x - ez.x, this.playerPos.z - ez.z);
        if (dist < ez.radius) {
          this.exitTriggered = true;
          this.callbacks.onReachExit(this.currentLevel.id);
        }
      }

      this.performRaycast();
      this.updateCompass();
    } else {
      // Gentle atmospheric camera sway while in Menu background preview
      this.yaw = Math.sin(this.elapsed * 0.25) * 0.14;
      this.pitch = -0.03 + Math.sin(this.elapsed * 0.18) * 0.025;
    }

    const bobY = this.active ? Math.sin(this.walkBobPhase) * 0.038 : 0;
    this.camera.position.set(this.playerPos.x, this.playerPos.y + bobY + introYOffset, this.playerPos.z);
    this.camera.rotation.y = this.yaw;
    this.camera.rotation.x = this.pitch;
  }

  private collides(x: number, z: number): boolean {
    if (!this.currentLevel) return false;
    const pad = 0.28;
    for (const c of this.currentLevel.colliders) {
      if (x + pad > c.minX && x - pad < c.maxX && z + pad > c.minZ && z - pad < c.maxZ) {
        return true;
      }
    }
    return false;
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = (): void => {
    if (this.disposed) return;
    const now = performance.now();
    const dt = Math.min(0.1, (now - this.lastTime) / 1000);
    this.lastTime = now;
    this.elapsed += dt;

    this.updateMovement(dt);
    if (this.currentLevel) {
      this.currentLevel.update(dt, this.elapsed);
    }
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.onResizeBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('mousemove', this.onMouseMoveBound);
    window.removeEventListener('mouseup', this.onMouseUpBound);
    document.removeEventListener('pointerlockchange', this.onPointerLockChangeBound);

    const dom = this.renderer.domElement;
    dom.removeEventListener('mousedown', this.onMouseDownBound);
    dom.removeEventListener('touchstart', this.onTouchStartBound);
    dom.removeEventListener('touchmove', this.onTouchMoveBound);
    dom.removeEventListener('touchend', this.onTouchEndBound);
    dom.removeEventListener('webglcontextlost', this.onContextLostBound);

    if (this.currentLevel) {
      this.scene.remove(this.currentLevel.root);
      disposeObjectTree(this.currentLevel.root);
    }
    this.textures.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
    if (dom.parentElement) {
      dom.parentElement.removeChild(dom);
    }
  }
}
