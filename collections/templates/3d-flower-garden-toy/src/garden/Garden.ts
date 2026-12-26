import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { palette } from '../content';
import {
  TABLETOP_Y,
  createPlinth,
  createTabletopDressing,
  heightAt,
  insidePlantingBoundary,
  mulberry32,
  type Plinth,
} from './geometry';
import {
  FlowerInstances,
  ScatterInstances,
  MAX_CLUMPS,
  createClump,
  type FlowerType,
  type GardenState,
} from './instances';

const STUDY_TARGET = new THREE.Vector3(0, 0.55, 0);
const DEFAULT_WIND = 25;
const MIN_CLUMP_SPACING = 1.25;
const INITIAL_STUDY: ReadonlyArray<{ radius: number; angle: number; type: FlowerType }> = [
  { radius: 2.35, angle: 0.25, type: 3 },
  { radius: 2.35, angle: 1.75, type: 1 },
  { radius: 2.35, angle: 3.35, type: 0 },
  { radius: 2.35, angle: 4.85, type: 2 },
  { radius: 4.65, angle: 0.05, type: 0 },
  { radius: 4.65, angle: 1.28, type: 2 },
  { radius: 4.65, angle: 2.62, type: 1 },
  { radius: 4.65, angle: 3.95, type: 3 },
  { radius: 4.65, angle: 5.35, type: 0 },
  { radius: 6.9, angle: 0.72, type: 1 },
  { radius: 6.9, angle: 1.72, type: 3 },
  { radius: 6.9, angle: 2.78, type: 2 },
  { radius: 6.9, angle: 3.88, type: 0 },
  { radius: 6.9, angle: 4.95, type: 1 },
  { radius: 6.9, angle: 5.88, type: 3 },
];

export type PlantResult = 'planted' | 'invalid' | 'full';

function buildWorkshopEnvironment(renderer: THREE.WebGLRenderer): THREE.WebGLRenderTarget {
  const envScene = new THREE.Scene();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const roomGeometry = new THREE.BoxGeometry(70, 44, 70);
  const roomMaterial = new THREE.MeshBasicMaterial({ color: '#261D16', side: THREE.BackSide });
  geometries.push(roomGeometry);
  materials.push(roomMaterial);
  const room = new THREE.Mesh(roomGeometry, roomMaterial);
  envScene.add(room);

  const addPanel = (width: number, height: number, color: string, intensity: number, position: [number, number, number]): void => {
    const geometry = new THREE.PlaneGeometry(width, height);
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(intensity),
      side: THREE.DoubleSide,
    });
    geometries.push(geometry);
    materials.push(material);
    const panel = new THREE.Mesh(geometry, material);
    panel.position.set(position[0], position[1], position[2]);
    panel.lookAt(0, 0, 0);
    envScene.add(panel);
  };

  addPanel(34, 26, '#FFE2B8', 3.6, [-4, 24, 4]);
  addPanel(30, 16, '#FFD8A0', 3.0, [-22, 12, 16]);
  addPanel(26, 16, '#9CC0E8', 2.8, [22, 11, -16]);
  addPanel(22, 8, '#B8D4F2', 2.2, [20, 8, 14]);
  addPanel(30, 12, '#E3BE78', 2.2, [0, 9, -26]);
  addPanel(18, 10, '#E59A6B', 1.8, [-24, 6, -10]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(envScene, 0.045);
  pmrem.dispose();
  geometries.forEach((geometry) => geometry.dispose());
  materials.forEach((material) => material.dispose());
  return target;
}

export class Garden {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera: THREE.PerspectiveCamera;
  readonly controls: OrbitControls;
  readonly state: GardenState;
  readonly plinth: Plinth;
  readonly flowers: FlowerInstances;
  readonly scatter: ScatterInstances;
  private readonly mobile: boolean;
  private readonly envTarget: THREE.WebGLRenderTarget;
  private readonly espressoColor = new THREE.Color(palette.espresso);
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly resizeObserver: ResizeObserver;
  private readonly motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  private random = mulberry32(41226);
  private nextClumpId = 0;
  private frameId: number | null = null;
  private pixelRatio = 1;
  private visibleFrames = 0;
  private sampleStartedAt = 0;
  private scatterReduced = false;
  private disposed = false;
  private fitDistance = 26;
  private compactLayout = false;
  private mounted = false;

  constructor(readonly canvas: HTMLCanvasElement, state: GardenState) {
    this.state = state;
    const probe = document.createElement('canvas');
    const probeContext = probe.getContext('webgl2');
    if (!probeContext) throw new Error('WebGL 2 is unavailable in this browser.');
    probeContext.getExtension('WEBGL_lose_context')?.loseContext();
    this.mobile = window.matchMedia('(max-width: 900px), (pointer: coarse)').matches;
    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);
    this.scene.background = null;
    this.scene.fog = new THREE.Fog(palette.espresso, 38, 110);

    this.envTarget = buildWorkshopEnvironment(this.renderer);
    this.scene.environment = this.envTarget.texture;
    this.scene.environmentIntensity = 1.05;

    this.camera = new THREE.PerspectiveCamera(38, 1, 0.2, 220);
    this.camera.position.set(11, 15, 18);
    this.camera.lookAt(STUDY_TARGET);
    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.copy(STUDY_TARGET);
    this.controls.enableDamping = !this.motionQuery.matches;
    this.controls.dampingFactor = 0.08;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 60;
    this.controls.minPolarAngle = 0.26;
    this.controls.maxPolarAngle = 1.32;
    this.controls.enablePan = false;
    this.controls.autoRotate = false;
    this.controls.addEventListener('change', this.syncCameraState);

    const hemisphere = new THREE.HemisphereLight('#F5E6CF', '#261B12', 0.65);
    this.scene.add(hemisphere);

    const keyLight = new THREE.SpotLight('#FFD8A0', 3.1, 0, 0.52, 0.62, 0);
    keyLight.position.set(-11, 22, 13);
    keyLight.target.position.set(0, 0, 0);
    keyLight.castShadow = true;
    const shadowSize = this.mobile ? 1024 : 2048;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 5;
    keyLight.shadow.camera.far = 55;
    keyLight.shadow.bias = -0.00025;
    keyLight.shadow.normalBias = 0.025;
    this.scene.add(keyLight, keyLight.target);

    const rimLight = new THREE.DirectionalLight('#9CC0E8', 2.2);
    rimLight.position.set(15, 12, -16);
    this.scene.add(rimLight);

    const fillLight = new THREE.DirectionalLight('#F0C78E', 0.7);
    fillLight.position.set(9, 7, 16);
    this.scene.add(fillLight);

    const tabletop = new THREE.Mesh(
      new THREE.CircleGeometry(115, 96).rotateX(-Math.PI / 2),
      new THREE.MeshStandardMaterial({ color: '#1C1510', roughness: 0.78, metalness: 0.06 }),
    );
    tabletop.position.y = TABLETOP_Y;
    tabletop.receiveShadow = true;
    this.scene.add(tabletop);
    this.scene.add(createTabletopDressing());

    this.plinth = createPlinth();
    this.scene.add(this.plinth.group);

    this.flowers = new FlowerInstances();
    this.scatter = new ScatterInstances();
    this.scene.add(this.flowers.group, this.scatter.group);
    this.flowers.setWind(this.state.wind, this.motionQuery.matches);
    this.seedStudy();

    this.pixelRatio = Math.min(window.devicePixelRatio || 1, this.mobile ? 1.35 : 1.75);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.resizeObserver = new ResizeObserver(this.resize);
    this.resizeObserver.observe(document.documentElement);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
    this.motionQuery.addEventListener('change', this.onMotionChange);
    this.resize();
    this.mounted = true;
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
    const elapsed = now - this.sampleStartedAt;
    if (elapsed < 1600 || this.visibleFrames < 2) return;
    const fps = (this.visibleFrames * 1000) / elapsed;
    this.visibleFrames = 0;
    this.sampleStartedAt = now;
    if (fps >= 45) return;
    if (this.pixelRatio > 0.7) {
      this.pixelRatio = Math.max(0.65, this.pixelRatio - 0.25);
      this.renderer.setPixelRatio(this.pixelRatio);
      this.renderer.setSize(window.innerWidth, window.innerHeight, false);
    }
    if (!this.scatterReduced) {
      this.scatter.reduce();
      this.scatterReduced = true;
    }
  }

  private resize = (): void => {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const compact = width <= 900;
    const previousCompact = this.compactLayout;
    this.compactLayout = compact;

    this.camera.fov = compact ? 50 : 38;
    const stageWidth = compact ? Math.max(200, width - 24) : Math.max(240, width - 358);
    const stageHeight = compact ? Math.max(160, height - 296) : Math.max(240, height - 48);
    const offsetX = compact ? 0 : -155;
    const offsetY = compact ? 78 : 0;
    this.camera.setViewOffset(width, height, offsetX, offsetY, width, height);

    const tanV = Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5));
    const halfExtentX = compact ? 11.3 : 11.85;
    const fitX = (halfExtentX * height) / (tanV * stageWidth);
    const fitY = (7.2 * height) / (tanV * stageHeight);
    this.fitDistance = Math.max(fitX, fitY, 16);

    const fog = this.scene.fog as THREE.Fog;
    fog.near = this.fitDistance * 1.35;
    fog.far = this.fitDistance * 3.4;
    this.controls.minDistance = 12;
    this.controls.maxDistance = Math.max(44, this.fitDistance * 1.9);

    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(width, height, false);

    if (this.mounted && compact !== previousCompact) {
      this.resetCamera();
      this.renderOnce();
    }
  };

  private resetCamera(): void {
    const elevation = this.compactLayout ? 0.72 : 0.62;
    const azimuth = 0.56;
    const horizontal = this.fitDistance * Math.cos(elevation);
    const vertical = this.fitDistance * Math.sin(elevation);
    this.camera.position.set(
      STUDY_TARGET.x + Math.sin(azimuth) * horizontal,
      STUDY_TARGET.y + vertical,
      STUDY_TARGET.z + Math.cos(azimuth) * horizontal,
    );
    this.controls.target.copy(STUDY_TARGET);
    this.camera.lookAt(STUDY_TARGET);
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

  private seedStudy(): void {
    this.random = mulberry32(41226);
    this.nextClumpId = 0;
    this.state.clumps = [];
    this.flowers.reset();
    for (const entry of INITIAL_STUDY) {
      const x = Math.cos(entry.angle) * entry.radius;
      const z = Math.sin(entry.angle) * entry.radius;
      const clump = createClump(this.nextClumpId, entry.type, x, z, this.random, 0, false);
      this.nextClumpId += 1;
      this.state.clumps.push(clump);
      this.flowers.addClump(clump, 0, false, true);
    }
  }

  isValidPlanting(x: number, z: number): boolean {
    return insidePlantingBoundary(x, z) && this.state.clumps.every(
      (clump) => Math.hypot(clump.x - x, clump.z - z) >= MIN_CLUMP_SPACING,
    );
  }

  plantAt(x: number, z: number): PlantResult {
    if (!this.isValidPlanting(x, z)) return 'invalid';
    if (this.state.clumps.length >= MAX_CLUMPS) return 'full';
    const now = performance.now() / 1000;
    const clump = createClump(
      this.nextClumpId,
      this.state.selectedFlower,
      x,
      z,
      this.random,
      now,
      !this.reducedMotion,
    );
    this.nextClumpId += 1;
    this.state.clumps.push(clump);
    this.flowers.addClump(clump, now, !this.reducedMotion, this.reducedMotion);
    return 'planted';
  }

  setWind(wind: number): void {
    this.state.wind = Math.max(0, Math.min(100, Math.round(wind)));
    this.flowers.setWind(this.state.wind, this.reducedMotion);
  }

  reset(): void {
    this.seedStudy();
    this.setWind(DEFAULT_WIND);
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
    const hit = this.raycaster.intersectObject(this.plinth.top, false)[0];
    if (!hit) return null;
    const point = hit.point.clone();
    point.y = heightAt(point.x, point.z);
    return point;
  }

  renderOnce(): void {
    this.renderer.render(this.scene, this.camera);
  }

  renderCaptureFrame(): void {
    const cssWidth = Math.max(1, window.innerWidth);
    const cssHeight = Math.max(1, window.innerHeight);
    const scale = Math.min(1, 2048 / Math.max(cssWidth, cssHeight));
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(Math.max(1, Math.round(cssWidth * scale)), Math.max(1, Math.round(cssHeight * scale)), false);
    this.scene.background = this.espressoColor;
    this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
    this.renderer.render(this.scene, this.camera);
  }

  restoreLiveFrame(): void {
    this.scene.background = null;
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    this.renderer.setPixelRatio(this.pixelRatio);
    this.renderer.setSize(width, height, false);
    this.camera.setViewOffset(
      width,
      height,
      this.compactLayout ? 0 : -155,
      this.compactLayout ? 78 : 0,
      width,
      height,
    );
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
    this.scatter.dispose();
    this.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach((material) => material.dispose());
      }
    });
    this.scene.environment = null;
    this.envTarget.dispose();
    this.renderer.dispose();
  }
}
