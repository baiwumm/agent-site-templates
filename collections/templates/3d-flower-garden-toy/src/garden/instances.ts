import * as THREE from 'three';
import { FLOWER_SET } from '../content';
import {
  PLINTH_SCALE,
  TABLETOP_Y,
  TICK_ANNULUS_Y,
  createAccentGeometry,
  createHeadGeometry,
  createMicroCogGeometry,
  createRivetGeometry,
  createStemGeometry,
  heightAt,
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

interface DraftUniforms {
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

const HEAD_SCALE = [1.05, 1.05, 1.1, 1.08] as const;
const BASE_HEIGHT = [0.98, 0.88, 0.8, 0.96] as const;
const scratchMatrix = new THREE.Matrix4();
const scratchPosition = new THREE.Vector3();
const scratchScale = new THREE.Vector3();
const scratchEuler = new THREE.Euler();
const stemQuaternion = new THREE.Quaternion();
const headQuaternion = new THREE.Quaternion();
const yawQuaternion = new THREE.Quaternion();
const tiltQuaternion = new THREE.Quaternion();
const localOffset = new THREE.Vector3();
const headPosition = new THREE.Vector3();
const accentPosition = new THREE.Vector3();
const yAxis = new THREE.Vector3(0, 1, 0);
const xAxis = new THREE.Vector3(1, 0, 0);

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

function applyDraftShader<T extends THREE.MeshStandardMaterial>(material: T, uniforms: DraftUniforms): T {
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
          float windWeight = smoothstep(0.02, 1.45, max(mvPosition.y, 0.0));
          float broadWave = sin(uTime * 1.25 + aPhase + mvPosition.x * 0.28 + mvPosition.z * 0.21);
          float smallWave = sin(uTime * 2.05 + aPhase * 1.71 + mvPosition.z * 0.39);
          float movingLean = uWind * 0.24 * (broadWave * 0.68 + smallWave * 0.32) * windWeight;
          float lean = movingLean * (1.0 - step(0.5, uReducedMotion));
          mvPosition.x += lean * 0.866;
          mvPosition.z += lean * 0.5;
        #endif
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
      `);
  };
  material.customProgramCacheKey = () => 'clockwork-shared-draft-v1';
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
    this.mesh.count = 0;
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
    if (this.mesh.count <= index) this.mesh.count = index + 1;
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
  head: PartPool;
  accent: PartPool;
}

export class FlowerInstances {
  readonly group = new THREE.Group();
  readonly uniforms: DraftUniforms = {
    uTime: { value: 0 },
    uWind: { value: 0.25 },
    uReducedMotion: { value: 0 },
  };
  private readonly pools: TypePools[] = [];
  private readonly nextSlots: number[] = [0, 0, 0, 0];
  private readonly growing = new Set<Clump>();

  constructor() {
    this.group.name = 'Instanced mechanical bloom pools';
    const stemBases = [0, 1, 2, 3].map((type) => createStemGeometry(type));
    const headBases = [0, 1, 2, 3].map((type) => createHeadGeometry(type));
    const accentBases = [0, 1, 2, 3].map((type) => createAccentGeometry(type));

    for (let type = 0; type < 4; type += 1) {
      const spec = FLOWER_SET[type];
      const stemMaterial = applyDraftShader(new THREE.MeshStandardMaterial({
        color: spec.stem,
        metalness: type === 0 ? 0.85 : type === 1 ? 0.9 : type === 2 ? 0.9 : 0.88,
        roughness: type === 3 ? 0.32 : type === 0 ? 0.3 : 0.28,
      }), this.uniforms);
      const headMaterial = type === 1
        ? applyDraftShader(new THREE.MeshPhysicalMaterial({
          color: spec.petal,
          metalness: 0.05,
          roughness: 0.18,
          clearcoat: 0.65,
          clearcoatRoughness: 0.16,
          side: THREE.DoubleSide,
        }), this.uniforms)
        : applyDraftShader(new THREE.MeshStandardMaterial({
          color: spec.petal,
          metalness: type === 0 ? 0.92 : type === 2 ? 0.9 : 0.93,
          roughness: type === 0 ? 0.26 : type === 2 ? 0.27 : 0.24,
        }), this.uniforms);
      const accentMaterial = type === 0
        ? applyDraftShader(new THREE.MeshStandardMaterial({
          color: spec.accent,
          metalness: 0.2,
          roughness: 0.16,
          emissive: '#7A1A10',
          emissiveIntensity: 0.45,
        }), this.uniforms)
        : type === 3
          ? applyDraftShader(new THREE.MeshStandardMaterial({
            color: spec.accent,
            emissive: '#E0913A',
            emissiveIntensity: 0.75,
            metalness: 0.12,
            roughness: 0.2,
          }), this.uniforms)
          : applyDraftShader(new THREE.MeshStandardMaterial({
            color: spec.accent,
            metalness: type === 2 ? 0.94 : 0.92,
            roughness: type === 2 ? 0.22 : 0.25,
          }), this.uniforms);

      const pools: TypePools = {
        stem: new PartPool(stemBases[type], stemMaterial, MAX_FLOWERS_PER_TYPE),
        head: new PartPool(headBases[type], headMaterial, MAX_FLOWERS_PER_TYPE),
        accent: new PartPool(accentBases[type], accentMaterial, MAX_FLOWERS_PER_TYPE),
      };
      this.pools.push(pools);
      this.group.add(pools.stem.mesh, pools.head.mesh, pools.accent.mesh);
    }

    stemBases.forEach((geometry) => geometry.dispose());
    headBases.forEach((geometry) => geometry.dispose());
    accentBases.forEach((geometry) => geometry.dispose());
  }

  addClump(clump: Clump, now: number, animate: boolean, reducedMotion: boolean): void {
    for (const flower of clump.flowers) {
      const slot = this.nextSlots[flower.type];
      if (slot >= MAX_FLOWERS_PER_TYPE) throw new Error('Mechanism instance capacity exceeded.');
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
      pools.head.clear();
      pools.accent.clear();
    }
  }

  setWind(wind: number, reducedMotion: boolean): void {
    this.uniforms.uWind.value = wind / 100;
    this.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
  }

  update(time: number, reducedMotion: boolean): void {
    this.uniforms.uTime.value = reducedMotion ? 0 : time;
    this.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    if (this.growing.size === 0) return;

    for (const clump of this.growing) {
      let complete = true;
      for (const flower of clump.flowers) {
        if ((time - flower.birth) * 1000 < 900) complete = false;
        this.writeFlower(flower, time, reducedMotion);
      }
      if (complete || reducedMotion) this.growing.delete(clump);
    }
  }

  private writeFlower(flower: PlantedFlower, now: number, immediate: boolean): void {
    const pools = this.pools[flower.type];
    const scale = HEAD_SCALE[flower.type];
    const elapsed = immediate ? 2000 : Math.max(0, (now - flower.birth) * 1000);
    const stemGrowth = easeOutCubic(elapsed / 520);
    const headGrowth = easeOutBackCapped((elapsed - 420) / 420);
    const headHeight = flower.height * stemGrowth;
    const base = scratchPosition.set(flower.x, flower.y, flower.z);

    scratchEuler.set(flower.lean * 0.24, flower.yaw, flower.lean * 0.36, 'XYZ');
    stemQuaternion.setFromEuler(scratchEuler);

    const stemWidth = Math.max(0.0001, Math.min(1, stemGrowth * 2));
    scratchScale.set(stemWidth, Math.max(0.0001, headHeight), stemWidth);
    scratchMatrix.compose(base, stemQuaternion, scratchScale);
    pools.stem.mesh.setMatrixAt(flower.slot, scratchMatrix);
    pools.stem.setData(flower.slot, flower, stemGrowth);

    const headScale = Math.max(0.0001, headGrowth * scale);
    let accentLocalY = 0;
    let useHeadQuatForAccent = false;

    if (flower.type === 0) {
      localOffset.set(0, headHeight + 0.05 * headGrowth, 0).applyQuaternion(stemQuaternion).add(base);
      headPosition.copy(localOffset);
      const openTilt = 0.68 + (1 - headGrowth) * 0.5;
      yawQuaternion.setFromAxisAngle(yAxis, flower.yaw);
      tiltQuaternion.setFromAxisAngle(xAxis, openTilt);
      headQuaternion.copy(stemQuaternion).multiply(yawQuaternion).multiply(tiltQuaternion);
      accentLocalY = 0.078 * scale * headGrowth;
      useHeadQuatForAccent = true;
    } else if (flower.type === 1) {
      localOffset.set(0, headHeight + 0.018, 0).applyQuaternion(stemQuaternion).add(base);
      headPosition.copy(localOffset);
      headQuaternion.copy(stemQuaternion);
      accentLocalY = 0.355 * scale * headGrowth;
    } else if (flower.type === 2) {
      localOffset.set(0, headHeight + 0.01, 0).applyQuaternion(stemQuaternion).add(base);
      headPosition.copy(localOffset);
      yawQuaternion.setFromAxisAngle(yAxis, flower.phase);
      headQuaternion.copy(stemQuaternion).multiply(yawQuaternion);
      accentLocalY = 0.022 * scale * headGrowth;
    } else {
      const centerOffset = 0.35 * scale * headGrowth + 0.012;
      localOffset.set(0, headHeight + centerOffset, 0).applyQuaternion(stemQuaternion).add(base);
      headPosition.copy(localOffset);
      yawQuaternion.setFromAxisAngle(yAxis, flower.yaw * 0.5);
      headQuaternion.copy(stemQuaternion).multiply(yawQuaternion);
      accentLocalY = 0;
    }

    scratchScale.setScalar(headScale);
    scratchMatrix.compose(headPosition, headQuaternion, scratchScale);
    pools.head.mesh.setMatrixAt(flower.slot, scratchMatrix);
    pools.head.setData(flower.slot, flower, headGrowth);

    accentPosition.set(0, accentLocalY, 0)
      .applyQuaternion(useHeadQuatForAccent ? headQuaternion : stemQuaternion)
      .add(headPosition);
    scratchScale.setScalar(Math.max(0.0001, headGrowth * scale));
    scratchMatrix.compose(accentPosition, useHeadQuatForAccent ? headQuaternion : stemQuaternion, scratchScale);
    pools.accent.mesh.setMatrixAt(flower.slot, scratchMatrix);
    pools.accent.setData(flower.slot, flower, headGrowth);

    for (const pool of [pools.stem, pools.head, pools.accent]) {
      pool.mesh.instanceMatrix.needsUpdate = true;
      pool.markDataDirty();
    }
  }

  dispose(): void {
    for (const pools of this.pools) {
      pools.stem.dispose();
      pools.head.dispose();
      pools.accent.dispose();
    }
  }
}

export class ScatterInstances {
  readonly group = new THREE.Group();
  readonly cogs: THREE.InstancedMesh;
  readonly rivets: THREE.InstancedMesh;
  private readonly cogCapacity = 102;
  private readonly rivetCapacity = 72;

  constructor() {
    this.group.name = 'Micro-cogs and brass rivet scatter';
    const cogMaterial = new THREE.MeshStandardMaterial({
      color: '#FFFFFF',
      metalness: 0.9,
      roughness: 0.28,
    });
    const rivetMaterial = new THREE.MeshStandardMaterial({
      color: '#D8AE64',
      metalness: 0.94,
      roughness: 0.24,
    });
    this.cogs = new THREE.InstancedMesh(createMicroCogGeometry(), cogMaterial, this.cogCapacity);
    this.rivets = new THREE.InstancedMesh(createRivetGeometry(), rivetMaterial, this.rivetCapacity);
    for (const mesh of [this.cogs, this.rivets]) {
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      this.group.add(mesh);
    }

    const random = mulberry32(88421);
    const dummy = new THREE.Object3D();
    const brass = new THREE.Color('#C89B54');
    const copper = new THREE.Color('#C46F45');
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    const color = new THREE.Color();

    for (let index = 0; index < this.cogCapacity; index += 1) {
      const onBench = index >= 78;
      const bandT = ((index * 0.6180339887) % 1);
      const radius = onBench ? 11.5 + bandT * 3.6 : 8.08 + bandT * 0.18;
      const angle = index * goldenAngle + random() * 0.35;
      const scale = onBench ? 1.7 + random() * 0.8 : 1.25 + random() * 0.6;
      dummy.position.set(Math.cos(angle) * radius, onBench ? TABLETOP_Y : heightAt(Math.cos(angle) * radius, Math.sin(angle) * radius), Math.sin(angle) * radius);
      dummy.rotation.set(0, random() * Math.PI * 2, 0);
      dummy.scale.setScalar(scale);
      dummy.updateMatrix();
      this.cogs.setMatrixAt(index, dummy.matrix);
      color.copy(random() < 0.28 ? copper : brass).offsetHSL(0, 0, (random() - 0.5) * 0.06);
      this.cogs.setColorAt(index, color);
    }
    this.cogs.instanceMatrix.needsUpdate = true;
    if (this.cogs.instanceColor) this.cogs.instanceColor.needsUpdate = true;

    for (let index = 0; index < this.rivetCapacity; index += 1) {
      const radius = (6.3 + ((index * 0.381966) % 1) * 0.05) * PLINTH_SCALE;
      const angle = (index / this.rivetCapacity) * Math.PI * 2 + random() * 0.04;
      dummy.position.set(Math.cos(angle) * radius, TICK_ANNULUS_Y, Math.sin(angle) * radius);
      dummy.rotation.set(0, random() * Math.PI, 0);
      dummy.scale.setScalar(0.9 + random() * 0.35);
      dummy.updateMatrix();
      this.rivets.setMatrixAt(index, dummy.matrix);
    }
    this.rivets.instanceMatrix.needsUpdate = true;
  }

  reduce(): void {
    this.cogs.count = Math.max(24, Math.floor(this.cogs.count * (2 / 3)));
    this.rivets.count = Math.max(16, Math.floor(this.rivets.count * (2 / 3)));
  }

  dispose(): void {
    for (const mesh of [this.cogs, this.rivets]) {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
    }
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
    const angle = index === 0 ? 0 : ((index - 1) / 5) * Math.PI * 2 + (random() - 0.5) * 0.42;
    const radius = index === 0 ? 0 : 0.48 + random() * 0.12;
    const flowerX = x + Math.cos(angle) * radius;
    const flowerZ = z + Math.sin(angle) * radius;
    const height = BASE_HEIGHT[type] + (index === 0 ? 0.14 : -0.04) + random() * 0.26;
    clump.flowers.push({
      type,
      slot: -1,
      x: flowerX,
      y: heightAt(flowerX, flowerZ),
      z: flowerZ,
      height,
      phase: random() * Math.PI * 2,
      yaw: random() * Math.PI * 2,
      lean: (random() - 0.5) * 0.16,
      birth: animate ? now + index * 0.055 : -1000,
    });
  }
  return clump;
}
