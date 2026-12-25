import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { palette } from '../content';
import {
  createIsland,
  createStones,
  insidePlantingBoundary,
  mulberry32,
  type Island,
} from './geometry';
import {
  FlowerInstances,
  GrassInstances,
  MAX_CLUMPS,
  createClump,
  type FlowerType,
  type GardenState,
} from './instances';

const INITIAL_TARGET = new THREE.Vector3(0, 0.7, 0);
const INITIAL_POSITION = new THREE.Vector3(10, 8.5, 12);
const INITIAL_CLUMPS = 18;

export type PlantResult = 'planted' | 'invalid' | 'full';

export class Garden {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly state: GardenState;
  readonly island: Island;
  readonly flowers: FlowerInstances;
  readonly grass: GrassInstances;
  private readonly mobile: boolean;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly resizeObserver: ResizeObserver;
  private readonly motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  private random = mulberry32(1207);
  private nextClumpId = 0;
  private frameId: number | null = null;
  private pixelRatio = 1;
  private visibleFrames = 0;
  private sampleStartedAt = 0;
  private grassReduced = false;
  private disposed = false;

  constructor(readonly canvas: HTMLCanvasElement, state: GardenState) {
    this.state = state;
    this.mobile = window.matchMedia('(max-width: 700px), (pointer: coarse)').matches;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(palette.sky);
    this.scene.background = new THREE.Color(palette.sky);
    this.scene.fog = new THREE.Fog(palette.sky, 28, 65);

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
    this.camera.position.copy(INITIAL_POSITION);
    this.camera.lookAt(INITIAL_TARGET);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.copy(INITIAL_TARGET);
    this.controls.enableDamping = !this.motionQuery.matches;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 10;
    this.controls.maxDistance = 25;
    this.controls.minPolarAngle = 0.45;
    this.controls.maxPolarAngle = 1.25;
    this.controls.enablePan = false;
    this.controls.autoRotate = false;
    this.controls.addEventListener('change', this.syncCameraState);

    const hemisphere = new THREE.HemisphereLight('#FFFDF4', '#526C59', 1.85);
    this.scene.add(hemisphere);
    const sunlight = new THREE.DirectionalLight('#FFE1AC', 3.1);
    sunlight.position.set(-7, 12, 8);
    sunlight.castShadow = true;
    const shadowSize = this.mobile ? 1024 : 2048;
    sunlight.shadow.mapSize.set(shadowSize, shadowSize);
    sunlight.shadow.camera.left = -10;
    sunlight.shadow.camera.right = 10;
    sunlight.shadow.camera.top = 9;
    sunlight.shadow.camera.bottom = -9;
    sunlight.shadow.camera.near = 0.5;
    sunlight.shadow.camera.far = 35;
    sunlight.shadow.bias = -0.00035;
    sunlight.shadow.normalBias = 0.025;
    this.scene.add(sunlight);

    this.island = createIsland();
    this.scene.add(this.island.group);
    this.scene.add(createStones());
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(90, 90),
      new THREE.MeshStandardMaterial({ color: '#D4E4DA', roughness: 1, metalness: 0 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -1.05;
    ground.receiveShadow = true;
    this.scene.add(ground);

    this.flowers = new FlowerInstances();
    this.grass = new GrassInstances(this.mobile, this.flowers.uniforms);
    this.scene.add(this.flowers.group, this.grass.mesh);
    this.flowers.setWind(this.state.wind, this.motionQuery.matches);
    this.seedMeadow();

    this.pixelRatio = Math.min(window.devicePixelRatio || 1, this.mobile ? 1.35 : 1.75);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(document.documentElement);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.motionQuery.addEventListener('change', this.onMotionChange);
    this.resize();
    this.resetCamera();
    this.renderOnce();
  }

  get reducedMotion(): boolean {
    return this.motionQuery.matches;
  }

  start(): void {
    if (this.frameId !== null || document.hidden || this.disposed) return;
    this.sampleStartedAt = performance.now();
    this.frameId = requestAnimationFrame(this.animate);
  }

  private animate = (now: number): void => {
    this.frameId = null;
    if (document.hidden || this.disposed) return;
    this.controls.update();
    this.flowers.update(now / 1000, this.reducedMotion);
    this.renderer.render(this.scene, this.camera);
    this.measureQuality(now);
    this.frameId = requestAnimationFrame(this.animate);
  };

  private measureQuality(now: number): void {
    this.visibleFrames += 1;
    if (this.visibleFrames < 120) return;
    const elapsed = now - this.sampleStartedAt;
    if (elapsed <= 0) return;
    const fps = (this.visibleFrames * 1000) / elapsed;
    this.visibleFrames = 0;
    this.sampleStartedAt = now;
    if (fps >= 45) return;
    if (this.pixelRatio > 1) {
      this.pixelRatio = Math.max(1, this.pixelRatio - 0.25);
      this.renderer.setPixelRatio(this.pixelRatio);
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    }
    if (!this.grassReduced) {
      this.grass.reduce();
      this.grassReduced = true;
    }
  }

  private resize = (): void => {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    this.camera.aspect = width / height;
    this.camera.zoom = this.camera.aspect < 0.72 ? Math.max(0.54, this.camera.aspect / 0.84) : 1;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height, false);
  };

  private resetCamera(): void {
    const aspect = Math.max(0.4, window.innerWidth / Math.max(1, window.innerHeight));
    const distanceFactor = aspect < 0.9 ? Math.min(1.43, 0.9 / aspect) : 1;
    const offset = INITIAL_POSITION.clone().sub(INITIAL_TARGET).multiplyScalar(distanceFactor);
    if (offset.length() > 25) offset.setLength(25);
    this.camera.position.copy(INITIAL_TARGET).add(offset);
    this.controls.target.copy(INITIAL_TARGET);
    this.camera.lookAt(INITIAL_TARGET);
    const damping = this.controls.enableDamping;
    this.controls.enableDamping = false;
    this.controls.update();
    this.controls.enableDamping = damping && !this.reducedMotion;
    this.controls.saveState();
    this.syncCameraState();
  }

  private syncCameraState = (): void => {
    this.state.camera.position = [this.camera.position.x, this.camera.position.y, this.camera.position.z];
    this.state.camera.target = [this.controls.target.x, this.controls.target.y, this.controls.target.z];
  };

  private seedMeadow(): void {
    this.random = mulberry32(1207);
    this.nextClumpId = 0;
    this.state.clumps = [];
    this.flowers.reset();
    let attempts = 0;
    while (this.state.clumps.length < INITIAL_CLUMPS && attempts < 4000) {
      attempts += 1;
      const x = (this.random() * 2 - 1) * 6.1;
      const z = (this.random() * 2 - 1) * 4.2;
      if (!insidePlantingBoundary(x, z)) continue;
      if (this.state.clumps.some((clump) => Math.hypot(clump.x - x, clump.z - z) < 0.95)) continue;
      const type = this.nextClumpId % 4 as FlowerType;
      const clump = createClump(this.nextClumpId, type, x, z, this.random, 0, false);
      this.nextClumpId += 1;
      this.state.clumps.push(clump);
      this.flowers.addClump(clump, 0, false, true);
    }
  }

  isValidPlanting(x: number, z: number): boolean {
    return insidePlantingBoundary(x, z) && this.state.clumps.every(
      (clump) => Math.hypot(clump.x - x, clump.z - z) >= 0.42,
    );
  }

  plantAt(x: number, z: number): PlantResult {
    if (!this.isValidPlanting(x, z)) return 'invalid';
    if (this.state.clumps.length >= MAX_CLUMPS) return 'full';
    const clump = createClump(
      this.nextClumpId,
      this.state.selectedFlower,
      x,
      z,
      this.random,
      performance.now() / 1000,
      true,
    );
    this.nextClumpId += 1;
    this.state.clumps.push(clump);
    this.flowers.addClump(clump, performance.now() / 1000, true, this.reducedMotion);
    return 'planted';
  }

  setWind(wind: number): void {
    this.state.wind = Math.max(0, Math.min(100, Math.round(wind)));
    this.flowers.setWind(this.state.wind, this.reducedMotion);
  }

  reset(): void {
    this.seedMeadow();
    this.setWind(35);
    this.state.selectedFlower = 0;
    this.resetCamera();
    this.flowers.update(performance.now() / 1000, true);
    this.renderOnce();
  }

  raycastGround(clientX: number, clientY: number): THREE.Vector3 | null {
    const bounds = this.canvas.getBoundingClientRect();
    this.pointer.set(
      ((clientX - bounds.left) / bounds.width) * 2 - 1,
      -((clientY - bounds.top) / bounds.height) * 2 + 1,
    );
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hit = this.raycaster.intersectObject(this.island.top, false)[0];
    return hit ? hit.point.clone() : null;
  }

  renderOnce(): void {
    this.renderer.render(this.scene, this.camera);
  }

  private onVisibilityChange = (): void => {
    if (document.hidden) {
      if (this.frameId !== null) cancelAnimationFrame(this.frameId);
      this.frameId = null;
    } else {
      this.visibleFrames = 0;
      this.start();
    }
  };

  private onMotionChange = (): void => {
    this.controls.enableDamping = !this.reducedMotion;
    this.flowers.setWind(this.state.wind, this.reducedMotion);
    if (this.reducedMotion) this.flowers.update(performance.now() / 1000, true);
    this.renderOnce();
  };

  dispose(): void {
    this.disposed = true;
    if (this.frameId !== null) cancelAnimationFrame(this.frameId);
    this.resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
    this.motionQuery.removeEventListener('change', this.onMotionChange);
    this.controls.removeEventListener('change', this.syncCameraState);
    this.controls.dispose();
    this.flowers.dispose();
    this.grass.dispose();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    this.renderer.dispose();
  }
}
