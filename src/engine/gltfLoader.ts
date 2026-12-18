import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * Optional GLTF/GLB asset loader with graceful fallback.
 * Allows external optimized .glb/.gltf models placed in /public/models/
 * to be loaded lazily without causing 404 errors when running with the
 * built-in procedural composite models.
 */
export class MansionAssetLoader {
  private loader: GLTFLoader;
  private cache = new Map<string, THREE.Group>();

  constructor() {
    this.loader = new GLTFLoader();
  }

  public async loadOptionalGLB(url: string, fallbackFactory: () => THREE.Group): Promise<THREE.Group> {
    const cached = this.cache.get(url);
    if (cached) {
      return cached.clone(true);
    }
    try {
      const response = await fetch(url, { method: 'HEAD' });
      if (!response.ok) {
        return fallbackFactory();
      }
      const gltf = await this.loader.loadAsync(url);
      this.cache.set(url, gltf.scene);
      return gltf.scene.clone(true);
    } catch {
      return fallbackFactory();
    }
  }

  public clearCache(): void {
    this.cache.clear();
  }
}
