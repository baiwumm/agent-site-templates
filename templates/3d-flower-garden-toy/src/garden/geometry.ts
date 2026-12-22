import * as THREE from 'three';
import { palette } from '../content';

export const ISLAND_RADIUS_X = 7;
export const ISLAND_RADIUS_Z = 5;
export const ISLAND_DEPTH = 0.75;

export function mulberry32(seed: number): () => number {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let result = value;
    result = Math.imul(result ^ (result >>> 15), result | 1);
    result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
    return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
  };
}

export function heightAt(x: number, z: number): number {
  return (
    Math.sin(x * 0.48) * Math.cos(z * 0.42) * 0.105 +
    Math.sin(x * 0.82 + z * 0.55) * 0.045
  );
}

export function boundaryFactor(angle: number): number {
  const beanIndent = Math.exp(-Math.pow(Math.atan2(Math.sin(angle + 0.25), Math.cos(angle + 0.25)) / 0.55, 2));
  return (
    1 +
    Math.sin(angle * 5 + 0.7) * 0.026 +
    Math.cos(angle * 9 - 0.4) * 0.016 -
    beanIndent * 0.12 +
    Math.cos(angle - 0.8) * 0.035
  );
}

export function islandPoint(angle: number, radius = 1): { x: number; z: number } {
  const edge = boundaryFactor(angle) * radius;
  return {
    x: Math.cos(angle) * ISLAND_RADIUS_X * edge,
    z: Math.sin(angle) * ISLAND_RADIUS_Z * edge,
  };
}

export function normalizedIslandRadius(x: number, z: number): number {
  const angle = Math.atan2(z / ISLAND_RADIUS_Z, x / ISLAND_RADIUS_X);
  const radial = Math.hypot(x / ISLAND_RADIUS_X, z / ISLAND_RADIUS_Z);
  return radial / boundaryFactor(angle);
}

export function insidePlantingBoundary(x: number, z: number): boolean {
  return normalizedIslandRadius(x, z) <= 0.8;
}

function meadowColor(x: number, z: number): THREE.Color {
  const base = new THREE.Color(palette.meadow);
  const variation = Math.sin(x * 1.73 + z * 0.81) * 0.025 + Math.cos(z * 2.1 - x * 0.37) * 0.018;
  base.offsetHSL(0, -0.025, variation);
  return base;
}

function createTopGeometry(): THREE.BufferGeometry {
  const segments = 128;
  const rings = 22;
  const positions: number[] = [0, heightAt(0, 0), 0];
  const colors: number[] = [];
  const centerColor = meadowColor(0, 0);
  colors.push(centerColor.r, centerColor.g, centerColor.b);
  const indices: number[] = [];

  for (let ring = 1; ring <= rings; ring += 1) {
    const radial = ring / rings;
    for (let segment = 0; segment < segments; segment += 1) {
      const angle = (segment / segments) * Math.PI * 2;
      const { x, z } = islandPoint(angle, radial);
      positions.push(x, heightAt(x, z), z);
      const color = meadowColor(x, z);
      colors.push(color.r, color.g, color.b);
    }
  }

  for (let segment = 0; segment < segments; segment += 1) {
    const current = 1 + segment;
    const next = 1 + ((segment + 1) % segments);
    indices.push(0, next, current);
  }

  for (let ring = 1; ring < rings; ring += 1) {
    const innerStart = 1 + (ring - 1) * segments;
    const outerStart = 1 + ring * segments;
    for (let segment = 0; segment < segments; segment += 1) {
      const nextSegment = (segment + 1) % segments;
      const a = innerStart + segment;
      const b = outerStart + segment;
      const c = innerStart + nextSegment;
      const d = outerStart + nextSegment;
      indices.push(a, d, b, a, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function createSideBand(top: number, bottom: number): THREE.BufferGeometry {
  const segments = 128;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let segment = 0; segment < segments; segment += 1) {
    const angleA = (segment / segments) * Math.PI * 2;
    const angleB = ((segment + 1) / segments) * Math.PI * 2;
    const a = islandPoint(angleA);
    const b = islandPoint(angleB);
    const base = positions.length / 3;
    positions.push(
      a.x, heightAt(a.x, a.z) - top, a.z,
      a.x, heightAt(a.x, a.z) - bottom, a.z,
      b.x, heightAt(b.x, b.z) - top, b.z,
      b.x, heightAt(b.x, b.z) - bottom, b.z,
    );
    indices.push(base, base + 2, base + 1, base + 2, base + 3, base + 1);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export interface Island {
  group: THREE.Group;
  top: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
}

export function createIsland(): Island {
  const group = new THREE.Group();
  group.name = 'Asymmetric meadow island';
  const topMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.96,
    metalness: 0,
  });
  const top = new THREE.Mesh(createTopGeometry(), topMaterial);
  top.name = 'Plantable grass top';
  top.receiveShadow = true;
  group.add(top);

  const bands = [
    { top: 0, bottom: 0.22, color: palette.soil },
    { top: 0.22, bottom: 0.31, color: '#674C39' },
    { top: 0.31, bottom: 0.51, color: palette.soil },
    { top: 0.51, bottom: 0.6, color: '#70513B' },
    { top: 0.6, bottom: ISLAND_DEPTH, color: '#816047' },
  ];
  for (const band of bands) {
    const material = new THREE.MeshStandardMaterial({
      color: band.color,
      roughness: 1,
      flatShading: true,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(createSideBand(band.top, band.bottom), material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
  }

  return { group, top };
}

export function createStemGeometry(): THREE.BufferGeometry {
  return new THREE.CylinderGeometry(0.019, 0.032, 1, 6, 1).translate(0, 0.5, 0);
}

export function createPetalGeometry(length: number, width: number, pointed = false): THREE.BufferGeometry {
  const rows = 7;
  const columns = 3;
  const positions: number[] = [];
  const indices: number[] = [];

  for (let row = 0; row < rows; row += 1) {
    const t = row / (rows - 1);
    const silhouette = Math.pow(Math.sin(Math.PI * t), pointed ? 0.9 : 0.62);
    for (let column = 0; column < columns; column += 1) {
      const side = column - 1;
      const x = t * length;
      const y = Math.sin(Math.PI * t) * 0.035 + t * t * 0.022 + (column === 1 ? 0.012 : 0);
      const z = side * width * silhouette;
      positions.push(x, y, z);
    }
  }

  for (let row = 0; row < rows - 1; row += 1) {
    for (let column = 0; column < columns - 1; column += 1) {
      const a = row * columns + column;
      const b = a + 1;
      const c = a + columns;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function createLeafGeometry(): THREE.BufferGeometry {
  return createPetalGeometry(0.31, 0.072, true);
}

export function createBellGeometry(): THREE.BufferGeometry {
  const profile = [
    new THREE.Vector2(0.042, 0.025),
    new THREE.Vector2(0.065, -0.025),
    new THREE.Vector2(0.09, -0.12),
    new THREE.Vector2(0.125, -0.225),
    new THREE.Vector2(0.14, -0.255),
    new THREE.Vector2(0.125, -0.275),
  ];
  const geometry = new THREE.LatheGeometry(profile, 10);
  const position = geometry.getAttribute('position') as THREE.BufferAttribute;
  for (let index = 0; index < position.count; index += 1) {
    const y = position.getY(index);
    if (y < -0.24) {
      const angle = Math.atan2(position.getZ(index), position.getX(index));
      position.setY(index, y + Math.sin(angle * 5) * 0.014);
    }
  }
  position.needsUpdate = true;
  geometry.computeVertexNormals();
  return geometry;
}

export function createCenterGeometry(): THREE.BufferGeometry {
  return new THREE.SphereGeometry(0.105, 10, 6);
}

export function createGrassGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute([
    -0.026, 0, 0,
    0.026, 0, 0,
    -0.016, 0.18, 0.012,
    0.016, 0.18, 0.012,
    0, 0.34, 0.038,
  ], 3));
  geometry.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  geometry.computeVertexNormals();
  return geometry;
}

export function createStones(): THREE.Group {
  const group = new THREE.Group();
  const placements = [
    { angle: 0.38, radius: 0.94, scale: [0.42, 0.28, 0.34] },
    { angle: 2.12, radius: 0.95, scale: [0.3, 0.2, 0.4] },
    { angle: 3.76, radius: 0.94, scale: [0.46, 0.25, 0.32] },
    { angle: 5.34, radius: 0.93, scale: [0.28, 0.18, 0.25] },
  ];
  placements.forEach((placement, index) => {
    const { x, z } = islandPoint(placement.angle, placement.radius);
    const geometry = new THREE.DodecahedronGeometry(1, 0);
    const material = new THREE.MeshStandardMaterial({
      color: index % 2 === 0 ? '#9BA895' : '#A8B3A1',
      roughness: 1,
      flatShading: true,
    });
    const stone = new THREE.Mesh(geometry, material);
    stone.position.set(x, heightAt(x, z) + placement.scale[1] * 0.35, z);
    stone.scale.set(placement.scale[0], placement.scale[1], placement.scale[2]);
    stone.rotation.set(index * 0.23, index * 1.17, index * 0.11);
    stone.castShadow = true;
    stone.receiveShadow = true;
    group.add(stone);
  });
  return group;
}
