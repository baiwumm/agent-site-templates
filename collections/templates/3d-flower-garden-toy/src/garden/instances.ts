import * as THREE from 'three';
import { FLOWER_SET, palette } from '../content';
import {
  createBellGeometry,
  createCenterGeometry,
  createGrassGeometry,
  createLeafGeometry,
  createPetalGeometry,
  createStemGeometry,
  heightAt,
  islandPoint,
  mulberry32,
} from './geometry';

export const MAX_CLUMPS = 120;
export const FLOWERS_PER_CLUMP = 6;
export const MAX_FLOWERS_PER_TYPE = MAX_CLUMPS * FLOWERS_PER_CLUMP;

export type FlowerType = 0 | 1 | 2 | 3;

export interface PlantedFlower {
  type: FlowerType;
  slot: number;
  x: number;
  y: number;
  z: number;
  height: number;
  phase: number;
  yaw: number;
  lean: number;
  birth: number;
}

export interface Clump {
  id: number;
  type: FlowerType;
  x: number;
  z: number;
  flowers: PlantedFlower[];
}

export interface GardenState {
  selectedFlower: FlowerType;
  wind: number;
  clumps: Clump[];
  camera: {
    position: [number, number, number];
    target: [number, number, number];
  };
  helpOpen: boolean;
  resetOpen: boolean;
  toast: { message: string; id: number } | null;
}

interface WindUniforms {
  uTime: { value: number };
  uWind: { value: number };
  uReducedMotion: { value: number };
}

interface InstanceAttributes {
  birth: THREE.InstancedBufferAttribute;
  phase: THREE.InstancedBufferAttribute;
  height: THREE.InstancedBufferAttribute;
  growth: THREE.InstancedBufferAttribute;
}

const petalCounts = [10, 6, 5, 8] as const;
const scratchMatrix = new THREE.Matrix4();
const scratchPosition = new THREE.Vector3();
const scratchScale = new THREE.Vector3();
const scratchEuler = new THREE.Euler();
const stemQuaternion = new THREE.Quaternion();
const yawQuaternion = new THREE.Quaternion();
const tiltQuaternion = new THREE.Quaternion();
const partQuaternion = new THREE.Quaternion();
const localOffset = new THREE.Vector3();
const headOffset = new THREE.Vector3();
const bellOffset = new THREE.Vector3();
const yAxis = new THREE.Vector3(0, 1, 0);
const zAxis = new THREE.Vector3(0, 0, 1);
const hiddenMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function easeOutCubic(value: number): number {
  return 1 - Math.pow(1 - clamp01(value), 3);
}

function easeOutBackCapped(value: number): number {
  const t = clamp01(value);
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return Math.min(1, 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2));
}

function createWindMaterial(
  color: string,
  uniforms: WindUniforms,
  doubleSide = false,
): THREE.MeshStandardMaterial {
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.88,
    metalness: 0,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = uniforms.uTime;
    shader.uniforms.uWind = uniforms.uWind;
    shader.uniforms.uReducedMotion = uniforms.uReducedMotion;
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `
        #include <common>
        uniform float uTime;
        uniform float uWind;
        uniform float uReducedMotion;
        attribute float aBirth;
        attribute float aPhase;
        attribute float aHeight;
        attribute float aGrowth;
      `)
      .replace('#include <project_vertex>', `
        vec4 mvPosition = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          mvPosition = instanceMatrix * mvPosition;
          float windWeight = smoothstep(0.015, 1.15, max(mvPosition.y, 0.0));
          float broadWave = sin(uTime * 1.35 + aPhase + mvPosition.x * 0.31 + mvPosition.z * 0.23);
          float smallWave = sin(uTime * 2.15 + aPhase * 1.71 + mvPosition.z * 0.43);
          float movingLean = uWind * 0.32 * (broadWave * 0.68 + smallWave * 0.32) * windWeight;
          float restingLean = uWind * 0.14 * windWeight;
          float lean = mix(movingLean, restingLean, step(0.5, uReducedMotion));
          mvPosition.x += lean * 0.866;
          mvPosition.z += lean * 0.5;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
      `);
  };
  material.customProgramCacheKey = () => 'garden-shared-wind-v1';
  return material;
}

class PartPool {
  readonly mesh: THREE.InstancedMesh;
  readonly attributes: InstanceAttributes;

  constructor(
    baseGeometry: THREE.BufferGeometry,
    material: THREE.Material,
    readonly capacity: number,
  ) {
    const geometry = baseGeometry.clone();
    this.attributes = {
      birth: new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
      phase: new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
      height: new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
      growth: new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
    };
    geometry.setAttribute('aBirth', this.attributes.birth);
    geometry.setAttribute('aPhase', this.attributes.phase);
    geometry.setAttribute('aHeight', this.attributes.height);
    geometry.setAttribute('aGrowth', this.attributes.growth);
    this.mesh = new THREE.InstancedMesh(geometry, material, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.clear();
  }

  clear(): void {
    for (let index = 0; index < this.capacity; index += 1) {
      this.mesh.setMatrixAt(index, hiddenMatrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    for (const attribute of Object.values(this.attributes)) {
      attribute.array.fill(0);
      attribute.needsUpdate = true;
    }
  }

  setData(index: number, flower: PlantedFlower, growth: number): void {
    this.attributes.birth.setX(index, flower.birth);
    this.attributes.phase.setX(index, flower.phase);
    this.attributes.height.setX(index, flower.height);
    this.attributes.growth.setX(index, growth);
  }

  markDataDirty(): void {
    for (const attribute of Object.values(this.attributes)) attribute.needsUpdate = true;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

interface TypePools {
  stem: PartPool;
  leaf: PartPool;
  petal: PartPool;
  center: PartPool;
}

export class FlowerInstances {
  readonly group = new THREE.Group();
  readonly uniforms: WindUniforms = {
    uTime: { value: 0 },
    uWind: { value: 0.35 },
    uReducedMotion: { value: 0 },
  };
  private readonly pools: TypePools[] = [];
  private readonly nextSlots: number[] = [0, 0, 0, 0];
  private readonly growing = new Set<Clump>();

  constructor() {
    this.group.name = 'Instanced botanical pools';
    const stemBase = createStemGeometry();
    const leafBase = createLeafGeometry();
    const centerBase = createCenterGeometry();
    const petalBases = [
      createPetalGeometry(0.36, 0.055),
      createPetalGeometry(0.42, 0.15),
      createBellGeometry(),
      createPetalGeometry(0.36, 0.105, true),
    ];

    for (let type = 0; type < 4; type += 1) {
      const spec = FLOWER_SET[type];
      const pools: TypePools = {
        stem: new PartPool(
          stemBase,
          createWindMaterial(palette.moss, this.uniforms),
          MAX_FLOWERS_PER_TYPE,
        ),
        leaf: new PartPool(
          leafBase,
          createWindMaterial(type % 2 === 0 ? '#668A55' : '#5F8054', this.uniforms, true),
          MAX_FLOWERS_PER_TYPE * 2,
        ),
        petal: new PartPool(
          petalBases[type],
          createWindMaterial(spec.petal, this.uniforms, true),
          MAX_FLOWERS_PER_TYPE * petalCounts[type],
        ),
        center: new PartPool(
          centerBase,
          createWindMaterial(spec.center, this.uniforms),
          MAX_FLOWERS_PER_TYPE,
        ),
      };
      this.pools.push(pools);
      this.group.add(pools.stem.mesh, pools.leaf.mesh, pools.petal.mesh, pools.center.mesh);
    }

    stemBase.dispose();
    leafBase.dispose();
    centerBase.dispose();
    petalBases.forEach((geometry) => geometry.dispose());
  }

  addClump(clump: Clump, now: number, animate: boolean, reducedMotion: boolean): void {
    for (const flower of clump.flowers) {
      const slot = this.nextSlots[flower.type];
      if (slot >= MAX_FLOWERS_PER_TYPE) throw new Error('Flower instance capacity exceeded.');
      flower.slot = slot;
      this.nextSlots[flower.type] += 1;
      if (!animate) flower.birth = -1000;
      this.writeFlower(flower, now, reducedMotion || !animate);
    }
    if (animate && !reducedMotion) this.growing.add(clump);
  }

  reset(): void {
    this.growing.clear();
    this.nextSlots.fill(0);
    for (const pools of this.pools) {
      pools.stem.clear();
      pools.leaf.clear();
      pools.petal.clear();
      pools.center.clear();
    }
  }

  setWind(wind: number, reducedMotion: boolean): void {
    this.uniforms.uWind.value = wind / 100;
    this.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
  }

  update(time: number, reducedMotion: boolean): void {
    this.uniforms.uTime.value = time;
    this.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    if (this.growing.size === 0) return;

    for (const clump of this.growing) {
      let complete = true;
      for (const flower of clump.flowers) {
        if ((time - flower.birth) * 1000 < 840) complete = false;
        this.writeFlower(flower, time, reducedMotion);
      }
      if (complete || reducedMotion) this.growing.delete(clump);
    }
  }

  private writeFlower(flower: PlantedFlower, now: number, immediate: boolean): void {
    const pools = this.pools[flower.type];
    const elapsed = immediate ? 1000 : Math.max(0, (now - flower.birth) * 1000);
    const stemGrowth = easeOutCubic(elapsed / 480);
    const petalGrowth = easeOutBackCapped((elapsed - 480) / 360);
    const headHeight = flower.height * stemGrowth;
    const base = scratchPosition.set(flower.x, flower.y, flower.z);

    scratchEuler.set(flower.lean * 0.3, flower.yaw, flower.lean * 0.5, 'XYZ');
    stemQuaternion.setFromEuler(scratchEuler);

    scratchScale.set(Math.min(1, stemGrowth * 2), Math.max(0.0001, headHeight), Math.min(1, stemGrowth * 2));
    scratchMatrix.compose(base, stemQuaternion, scratchScale);
    pools.stem.mesh.setMatrixAt(flower.slot, scratchMatrix);

    for (let leaf = 0; leaf < 2; leaf += 1) {
      const fraction = leaf === 0 ? 0.34 : 0.57;
      localOffset.set(0, headHeight * fraction, 0).applyQuaternion(stemQuaternion).add(base);
      yawQuaternion.setFromAxisAngle(yAxis, flower.yaw + leaf * Math.PI * 0.92 + 0.45);
      tiltQuaternion.setFromAxisAngle(zAxis, leaf === 0 ? 0.24 : -0.06);
      partQuaternion.copy(stemQuaternion).multiply(yawQuaternion).multiply(tiltQuaternion);
      scratchScale.setScalar(stemGrowth);
      scratchMatrix.compose(localOffset, partQuaternion, scratchScale);
      const index = flower.slot * 2 + leaf;
      pools.leaf.mesh.setMatrixAt(index, scratchMatrix);
      pools.leaf.setData(index, flower, stemGrowth);
    }

    localOffset.set(0, headHeight, 0).applyQuaternion(stemQuaternion).add(base);
    const headPosition = headOffset.copy(localOffset);
    const petalCount = petalCounts[flower.type];
    for (let petal = 0; petal < petalCount; petal += 1) {
      const angle = (petal / petalCount) * Math.PI * 2 + flower.yaw * 0.35;
      const petalPosition = scratchPosition.copy(headPosition);
      let openTilt = 0;

      if (flower.type === 2) {
        const bellPosition = bellOffset.set(
          Math.cos(angle) * 0.13,
          -0.02 - (petal % 2) * 0.055,
          Math.sin(angle) * 0.13,
        ).applyQuaternion(stemQuaternion);
        petalPosition.add(bellPosition);
        openTilt = 0.08 + (1 - petalGrowth) * 0.5;
      } else {
        openTilt = flower.type === 1
          ? 0.8 + (1 - petalGrowth) * 0.62
          : (flower.type === 0 ? 0.06 : 0.015) + (1 - petalGrowth) * 1.1;
      }

      yawQuaternion.setFromAxisAngle(yAxis, -angle);
      tiltQuaternion.setFromAxisAngle(zAxis, openTilt);
      partQuaternion.copy(stemQuaternion).multiply(yawQuaternion).multiply(tiltQuaternion);
      scratchScale.setScalar(Math.max(0.0001, petalGrowth));
      scratchMatrix.compose(petalPosition, partQuaternion, scratchScale);
      const index = flower.slot * petalCount + petal;
      pools.petal.mesh.setMatrixAt(index, scratchMatrix);
      pools.petal.setData(index, flower, petalGrowth);
    }

    const centerPosition = scratchPosition.copy(headPosition);
    if (flower.type === 1) {
      localOffset.set(0, 0.08 * petalGrowth, 0).applyQuaternion(stemQuaternion);
      centerPosition.add(localOffset);
    } else if (flower.type !== 2) {
      localOffset.set(0, 0.035 * petalGrowth, 0).applyQuaternion(stemQuaternion);
      centerPosition.add(localOffset);
    }
    const centerScale = flower.type === 2 ? 0.55 : 1;
    scratchScale.set(
      Math.max(0.0001, petalGrowth * centerScale),
      Math.max(0.0001, petalGrowth * (flower.type === 2 ? 0.7 : 0.48)),
      Math.max(0.0001, petalGrowth * centerScale),
    );
    scratchMatrix.compose(centerPosition, stemQuaternion, scratchScale);
    pools.center.mesh.setMatrixAt(flower.slot, scratchMatrix);

    pools.stem.setData(flower.slot, flower, stemGrowth);
    pools.center.setData(flower.slot, flower, petalGrowth);
    pools.stem.mesh.instanceMatrix.needsUpdate = true;
    pools.leaf.mesh.instanceMatrix.needsUpdate = true;
    pools.petal.mesh.instanceMatrix.needsUpdate = true;
    pools.center.mesh.instanceMatrix.needsUpdate = true;
    pools.stem.markDataDirty();
    pools.leaf.markDataDirty();
    pools.petal.markDataDirty();
    pools.center.markDataDirty();
  }

  dispose(): void {
    for (const pools of this.pools) {
      pools.stem.dispose();
      pools.leaf.dispose();
      pools.petal.dispose();
      pools.center.dispose();
    }
  }
}

export class GrassInstances {
  readonly mesh: THREE.InstancedMesh;
  private readonly desktopCount = 1800;
  private readonly mobileCount = 900;
  private visibleCount: number;

  constructor(mobile: boolean, uniforms: WindUniforms) {
    const geometry = createGrassGeometry();
    const capacity = this.desktopCount;
    const attributes: InstanceAttributes = {
      birth: new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
      phase: new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
      height: new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
      growth: new THREE.InstancedBufferAttribute(new Float32Array(capacity), 1),
    };
    geometry.setAttribute('aBirth', attributes.birth);
    geometry.setAttribute('aPhase', attributes.phase);
    geometry.setAttribute('aHeight', attributes.height);
    geometry.setAttribute('aGrowth', attributes.growth);
    const material = createWindMaterial('#FFFFFF', uniforms, true);
    this.mesh = new THREE.InstancedMesh(geometry, material, capacity);
    this.mesh.name = 'Shared-wind grass blades';
    this.mesh.frustumCulled = false;
    this.mesh.receiveShadow = true;
    this.visibleCount = mobile ? this.mobileCount : this.desktopCount;
    this.mesh.count = this.visibleCount;

    const random = mulberry32(91207);
    const dummy = new THREE.Object3D();
    const baseColor = new THREE.Color('#759B60');
    for (let index = 0; index < capacity; index += 1) {
      const angle = random() * Math.PI * 2;
      const radius = Math.sqrt(random()) * 0.96;
      const { x, z } = islandPoint(angle, radius);
      const height = 0.65 + random() * 0.75;
      dummy.position.set(x, heightAt(x, z) + 0.006, z);
      dummy.rotation.set(0, random() * Math.PI * 2, 0);
      dummy.scale.set(0.75 + random() * 0.55, height, 0.75 + random() * 0.55);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(index, dummy.matrix);
      attributes.birth.setX(index, -1000);
      attributes.phase.setX(index, random() * Math.PI * 2);
      attributes.height.setX(index, height * 0.34);
      attributes.growth.setX(index, 1);
      const color = baseColor.clone().offsetHSL((random() - 0.5) * 0.025, 0, (random() - 0.5) * 0.075);
      this.mesh.setColorAt(index, color);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    for (const attribute of Object.values(attributes)) attribute.needsUpdate = true;
  }

  reduce(): void {
    this.visibleCount = Math.max(1, Math.floor(this.visibleCount * (2 / 3)));
    this.mesh.count = this.visibleCount;
  }

  dispose(): void {
    this.mesh.geometry.dispose();
    (this.mesh.material as THREE.Material).dispose();
  }
}

export function createClump(
  id: number,
  type: FlowerType,
  x: number,
  z: number,
  random: () => number,
  now: number,
  animate: boolean,
): Clump {
  const clump: Clump = { id, type, x, z, flowers: [] };
  for (let index = 0; index < FLOWERS_PER_CLUMP; index += 1) {
    const angle = index === 0 ? 0 : ((index - 1) / 5) * Math.PI * 2 + (random() - 0.5) * 0.48;
    const radius = index === 0 ? 0 : 0.32 + random() * 0.16;
    const flowerX = x + Math.cos(angle) * radius;
    const flowerZ = z + Math.sin(angle) * radius;
    clump.flowers.push({
      type,
      slot: -1,
      x: flowerX,
      y: heightAt(flowerX, flowerZ),
      z: flowerZ,
      height: 0.65 + random() * 0.55,
      phase: random() * Math.PI * 2,
      yaw: random() * Math.PI * 2,
      lean: (random() - 0.5) * 0.2,
      birth: animate ? now + index * 0.055 : -1000,
    });
  }
  return clump;
}
