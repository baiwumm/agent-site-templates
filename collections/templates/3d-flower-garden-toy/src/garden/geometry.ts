import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { palette } from '../content';

export const PLINTH_SCALE = 8.4 / 6.12;
export const DIAL_RADIUS = 6.12 * PLINTH_SCALE;
export const PLANTING_RADIUS = 7.9;
export const PLINTH_OUTER_RADIUS = 7.56 * PLINTH_SCALE;
export const TICK_ANNULUS_Y = -0.06;
export const TABLETOP_Y = -0.95;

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
  const radius = Math.hypot(x, z);
  if (radius <= DIAL_RADIUS) return 0;
  return TICK_ANNULUS_Y * Math.min(1, (radius - DIAL_RADIUS) / (0.14 * PLINTH_SCALE));
}

export function plinthPoint(angle: number, radius: number): { x: number; z: number } {
  return { x: Math.cos(angle) * radius, z: Math.sin(angle) * radius };
}

export function insidePlantingBoundary(x: number, z: number): boolean {
  return Math.hypot(x, z) <= PLANTING_RADIUS;
}

function metalMaterial(color: string, metalness: number, roughness: number, doubleSide = false): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({
    color,
    metalness,
    roughness,
    side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
  });
}

function mergeParts(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const prepared = parts.map((part) => {
    const geometry = part.index ? part.toNonIndexed() : part;
    if (geometry !== part) part.dispose();
    if (!geometry.getAttribute('normal')) geometry.computeVertexNormals();
    if (!geometry.getAttribute('uv')) {
      const count = geometry.getAttribute('position').count;
      geometry.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(count * 2), 2));
    }
    for (const key of Object.keys(geometry.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv') geometry.deleteAttribute(key);
    }
    geometry.morphAttributes = {};
    return geometry;
  });
  const merged = mergeGeometries(prepared, false);
  prepared.forEach((geometry) => geometry.dispose());
  if (!merged) throw new Error('Mechanical geometry merge failed.');
  return merged;
}

function toothedRingShape(teeth: number, rootRadius: number, tipRadius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const pitch = (Math.PI * 2) / teeth;
  const points: THREE.Vector2[] = [];
  for (let tooth = 0; tooth < teeth; tooth += 1) {
    const base = tooth * pitch;
    const fractions: Array<[number, number]> = [
      [0, rootRadius],
      [0.17, tipRadius],
      [0.36, tipRadius],
      [0.53, rootRadius],
      [0.77, rootRadius],
    ];
    for (const [fraction, radius] of fractions) {
      const angle = base + fraction * pitch;
      points.push(new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius));
    }
  }
  shape.moveTo(points[0].x, points[0].y);
  for (let index = 1; index < points.length; index += 1) {
    shape.lineTo(points[index].x, points[index].y);
  }
  shape.closePath();
  return shape;
}

export interface Plinth {
  group: THREE.Group;
  top: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>;
}

export function createPlinth(): Plinth {
  const group = new THREE.Group();
  group.name = 'Brass and walnut turntable plinth';

  const walnutMaterial = new THREE.MeshPhysicalMaterial({
    color: '#3B2A1C',
    roughness: 0.36,
    metalness: 0.08,
    clearcoat: 0.45,
    clearcoatRoughness: 0.28,
    side: THREE.DoubleSide,
  });
  const brassMaterial = metalMaterial(palette.brass, 0.9, 0.27, true);
  const brightBrassMaterial = metalMaterial(palette.brassBright, 0.92, 0.24, true);
  const satinBrassMaterial = metalMaterial('#D4A85C', 0.86, 0.3, true);
  const bluedTickMaterial = metalMaterial('#33506E', 0.65, 0.36, true);
  const darkBronzeMaterial = new THREE.MeshStandardMaterial({
    color: '#503B23',
    metalness: 0.78,
    roughness: 0.36,
  });
  const grooveMaterial = metalMaterial('#1B130C', 0.65, 0.52);

  const walnutProfile = [
    new THREE.Vector2(0, TABLETOP_Y),
    new THREE.Vector2(7.28, TABLETOP_Y),
    new THREE.Vector2(7.48, -0.88),
    new THREE.Vector2(7.54, -0.76),
    new THREE.Vector2(7.54, -0.2),
    new THREE.Vector2(7.46, -0.14),
    new THREE.Vector2(0, -0.14),
  ];
  const walnutDrum = new THREE.Mesh(new THREE.LatheGeometry(walnutProfile, 160), walnutMaterial);
  walnutDrum.name = 'Turned walnut drum';
  walnutDrum.castShadow = true;
  walnutDrum.receiveShadow = true;
  group.add(walnutDrum);

  const waistBandProfile = [
    new THREE.Vector2(7.53, -0.56),
    new THREE.Vector2(7.578, -0.54),
    new THREE.Vector2(7.578, -0.45),
    new THREE.Vector2(7.53, -0.43),
    new THREE.Vector2(7.53, -0.56),
  ];
  const waistBand = new THREE.Mesh(new THREE.LatheGeometry(waistBandProfile, 160), brightBrassMaterial);
  waistBand.castShadow = true;
  group.add(waistBand);

  const upperTrimBead = new THREE.Mesh(new THREE.TorusGeometry(7.53, 0.026, 10, 160), brassMaterial);
  upperTrimBead.rotation.x = Math.PI / 2;
  upperTrimBead.position.y = -0.2;
  group.add(upperTrimBead);

  const footBead = new THREE.Mesh(new THREE.TorusGeometry(7.43, 0.032, 12, 160), brassMaterial);
  footBead.rotation.x = Math.PI / 2;
  footBead.position.y = -0.885;
  footBead.castShadow = true;
  group.add(footBead);

  const localDialRadius = DIAL_RADIUS / PLINTH_SCALE;
  const dialBody = new THREE.Mesh(new THREE.CylinderGeometry(localDialRadius, localDialRadius + 0.04, 0.06, 160), darkBronzeMaterial);
  dialBody.position.y = -0.0306;
  dialBody.receiveShadow = true;
  group.add(dialBody);

  const top = new THREE.Mesh(new THREE.CircleGeometry(localDialRadius, 160).rotateX(-Math.PI / 2), darkBronzeMaterial);
  top.position.y = 0.0004;
  top.name = 'Plantable dark-bronze dial top';
  top.receiveShadow = true;
  group.add(top);

  const dialBezelProfile = [
    new THREE.Vector2(localDialRadius, 0.0004),
    new THREE.Vector2(6.16, -0.004),
    new THREE.Vector2(6.25, TICK_ANNULUS_Y),
    new THREE.Vector2(6.26, -0.075),
  ];
  const dialBezel = new THREE.Mesh(new THREE.LatheGeometry(dialBezelProfile, 160), brassMaterial);
  dialBezel.receiveShadow = true;
  group.add(dialBezel);

  const annulus = new THREE.Mesh(new THREE.RingGeometry(6.25, 7.24, 160, 1).rotateX(-Math.PI / 2), satinBrassMaterial);
  annulus.position.y = TICK_ANNULUS_Y;
  annulus.receiveShadow = true;
  group.add(annulus);

  const outerBezelProfile = [
    new THREE.Vector2(7.22, -0.068),
    new THREE.Vector2(7.24, -0.05),
    new THREE.Vector2(7.28, -0.04),
    new THREE.Vector2(7.48, -0.04),
    new THREE.Vector2(7.54, -0.06),
    new THREE.Vector2(7.57, -0.11),
    new THREE.Vector2(7.54, -0.145),
    new THREE.Vector2(7.22, -0.068),
  ];
  const outerBezel = new THREE.Mesh(new THREE.LatheGeometry(outerBezelProfile, 160), brightBrassMaterial);
  outerBezel.castShadow = true;
  outerBezel.receiveShadow = true;
  group.add(outerBezel);

  const outerGroove = new THREE.Mesh(new THREE.RingGeometry(7.2, 7.235, 160).rotateX(-Math.PI / 2), grooveMaterial);
  outerGroove.position.y = TICK_ANNULUS_Y + 0.001;
  group.add(outerGroove);

  for (const radius of [1.05, 2.15, 3.25, 4.35, 5.45]) {
    const groove = new THREE.Mesh(new THREE.RingGeometry(radius - 0.014, radius + 0.014, 144).rotateX(-Math.PI / 2), grooveMaterial);
    groove.position.y = 0.0012;
    groove.receiveShadow = true;
    group.add(groove);
    const inlay = new THREE.Mesh(new THREE.RingGeometry(radius + 0.022, radius + 0.03, 144).rotateX(-Math.PI / 2), brassMaterial);
    inlay.position.y = 0.0014;
    group.add(inlay);
  }

  for (const [inner, outer] of [[0.52, 0.545], [0.78, 0.802]] as const) {
    const medallionRing = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 96).rotateX(-Math.PI / 2), brassMaterial);
    medallionRing.position.y = 0.0015;
    group.add(medallionRing);
  }

  const dummy = new THREE.Object3D();
  const spokeMaterial = metalMaterial('#77572E', 0.82, 0.36);
  const spokeGeometry = new THREE.PlaneGeometry(0.011, 4.55).rotateX(-Math.PI / 2);
  const spokes = new THREE.InstancedMesh(spokeGeometry, spokeMaterial, 12);
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * 3.33, 0.0011, Math.sin(angle) * 3.33);
    dummy.rotation.set(0, Math.PI / 2 - angle, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    spokes.setMatrixAt(index, dummy.matrix);
  }
  spokes.instanceMatrix.needsUpdate = true;
  group.add(spokes);

  const tickGeometry = new THREE.BoxGeometry(0.036, 0.014, 0.3);
  const ticks = new THREE.InstancedMesh(tickGeometry, bluedTickMaterial, 72);
  ticks.name = '72 radial dial ticks';
  ticks.receiveShadow = true;
  for (let index = 0; index < 72; index += 1) {
    const angle = (index / 72) * Math.PI * 2;
    dummy.position.set(Math.cos(angle) * 6.74, TICK_ANNULUS_Y + 0.006, Math.sin(angle) * 6.74);
    dummy.rotation.set(0, Math.PI / 2 - angle, 0);
    dummy.scale.set(1, 1, index % 5 === 0 ? 1.95 : 1);
    dummy.updateMatrix();
    ticks.setMatrixAt(index, dummy.matrix);
  }
  ticks.instanceMatrix.needsUpdate = true;
  group.add(ticks);

  const screwGeometry = new THREE.LatheGeometry([
    new THREE.Vector2(0, 0.034),
    new THREE.Vector2(0.05, 0.032),
    new THREE.Vector2(0.074, 0.018),
    new THREE.Vector2(0.077, 0),
  ], 24);
  const screws = new THREE.InstancedMesh(screwGeometry, brassMaterial, 12);
  const slotGeometry = new THREE.BoxGeometry(0.1, 0.008, 0.018);
  const slots = new THREE.InstancedMesh(slotGeometry, grooveMaterial, 12);
  screws.castShadow = true;
  for (let index = 0; index < 12; index += 1) {
    const angle = (index / 12) * Math.PI * 2 + Math.PI / 12;
    dummy.position.set(Math.cos(angle) * 7.38, -0.042, Math.sin(angle) * 7.38);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    screws.setMatrixAt(index, dummy.matrix);

    dummy.position.y = -0.01;
    dummy.rotation.set(0, angle * 1.7 + 0.4, 0);
    dummy.updateMatrix();
    slots.setMatrixAt(index, dummy.matrix);
  }
  screws.instanceMatrix.needsUpdate = true;
  slots.instanceMatrix.needsUpdate = true;
  group.add(screws, slots);
  group.scale.set(PLINTH_SCALE, 1, PLINTH_SCALE);

  return { group, top };
}

export function createTabletopDressing(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Workbench inlay rings';
  const brassMaterial = metalMaterial('#8C6A38', 0.88, 0.36);
  for (const radius of [8.65 * PLINTH_SCALE, 9.05 * PLINTH_SCALE]) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius - 0.014, radius + 0.014, 160).rotateX(-Math.PI / 2), brassMaterial);
    ring.position.y = TABLETOP_Y + 0.0015;
    ring.receiveShadow = true;
    group.add(ring);
  }
  return group;
}

export function createStemGeometry(type: number): THREE.BufferGeometry {
  if (type === 0) {
    const rod = new THREE.CylinderGeometry(0.021, 0.032, 1, 12).translate(0, 0.5, 0);
    const baseSocket = new THREE.CylinderGeometry(0.06, 0.078, 0.06, 20).translate(0, 0.03, 0);
    const topCollar = new THREE.CylinderGeometry(0.042, 0.05, 0.06, 16).translate(0, 0.97, 0);
    const bridge = new THREE.BoxGeometry(0.16, 0.026, 0.032).translate(0, 0.9, 0);
    return mergeParts([rod, baseSocket, topCollar, bridge]);
  }
  if (type === 1) {
    const rod = new THREE.CylinderGeometry(0.016, 0.027, 1, 10).translate(0, 0.5, 0);
    const baseSocket = new THREE.CylinderGeometry(0.052, 0.068, 0.055, 16).translate(0, 0.0275, 0);
    const wires: THREE.BufferGeometry[] = [rod, baseSocket];
    for (let side = 0; side < 2; side += 1) {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.38 + side * 0.14, 0),
        new THREE.Vector3(0.075, 0.41 + side * 0.14, 0.012),
        new THREE.Vector3(0.15, 0.48 + side * 0.14, 0.024),
        new THREE.Vector3(0.195, 0.52 + side * 0.14, 0.03),
      ]);
      const wire = new THREE.TubeGeometry(curve, 20, 0.0065, 6, false);
      const loop = new THREE.TorusGeometry(0.034, 0.0055, 6, 22).scale(1, 1.55, 1);
      loop.rotateZ(-0.62);
      loop.rotateY(0.35);
      loop.translate(0.215, 0.55 + side * 0.14, 0.035);
      const combined = mergeParts([wire, loop]);
      if (side === 1) combined.rotateY(Math.PI * 0.96);
      wires.push(combined);
    }
    return mergeParts(wires);
  }
  if (type === 2) {
    const turns = 7;
    const points: THREE.Vector3[] = [];
    const steps = turns * 24;
    for (let index = 0; index <= steps; index += 1) {
      const t = index / steps;
      const angle = t * Math.PI * 2 * turns;
      points.push(new THREE.Vector3(Math.cos(angle) * 0.074, 0.025 + t * 0.95, Math.sin(angle) * 0.074));
    }
    const curve = new THREE.CatmullRomCurve3(points);
    const coil = new THREE.TubeGeometry(curve, 320, 0.0175, 8, false);
    const bottomCollar = new THREE.CylinderGeometry(0.088, 0.098, 0.04, 24).translate(0, 0.02, 0);
    const topCollar = new THREE.CylinderGeometry(0.086, 0.086, 0.036, 24).translate(0, 0.982, 0);
    return mergeParts([coil, bottomCollar, topCollar]);
  }
  const stalk = new THREE.CylinderGeometry(0.016, 0.026, 1, 12).translate(0, 0.5, 0);
  const baseSocket = new THREE.CylinderGeometry(0.054, 0.07, 0.06, 18).translate(0, 0.03, 0);
  const cradle = new THREE.CylinderGeometry(0.046, 0.022, 0.055, 16).translate(0, 0.975, 0);
  return mergeParts([stalk, baseSocket, cradle]);
}

export function createHeadGeometry(type: number): THREE.BufferGeometry {
  if (type === 0) {
    const shape = toothedRingShape(12, 0.255, 0.336);
    shape.holes.push(new THREE.Path().absarc(0, 0, 0.058, 0, Math.PI * 2, true));
    for (let hole = 0; hole < 5; hole += 1) {
      const angle = (hole / 5) * Math.PI * 2 + 0.31;
      const path = new THREE.Path();
      path.absarc(Math.cos(angle) * 0.164, Math.sin(angle) * 0.164, 0.043, 0, Math.PI * 2, true);
      shape.holes.push(path);
    }
    const wheel = new THREE.ExtrudeGeometry(shape, {
      depth: 0.048,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.005,
      bevelSegments: 2,
      curveSegments: 12,
      steps: 1,
    });
    wheel.translate(0, 0, -0.024).rotateX(-Math.PI / 2);
    const hubBoss = new THREE.CylinderGeometry(0.082, 0.098, 0.065, 24).translate(0, -0.038, 0);
    const hubCap = new THREE.CylinderGeometry(0.078, 0.086, 0.026, 24).translate(0, 0.038, 0);
    const setting = new THREE.CylinderGeometry(0.064, 0.078, 0.018, 24).translate(0, 0.056, 0);
    return mergeParts([wheel, hubBoss, hubCap, setting]);
  }
  if (type === 1) {
    const profile = [
      new THREE.Vector2(0.258, 0.0),
      new THREE.Vector2(0.28, 0.014),
      new THREE.Vector2(0.285, 0.03),
      new THREE.Vector2(0.274, 0.05),
      new THREE.Vector2(0.254, 0.09),
      new THREE.Vector2(0.236, 0.145),
      new THREE.Vector2(0.214, 0.202),
      new THREE.Vector2(0.186, 0.256),
      new THREE.Vector2(0.152, 0.3),
      new THREE.Vector2(0.116, 0.332),
      new THREE.Vector2(0.086, 0.35),
      new THREE.Vector2(0.058, 0.358),
      new THREE.Vector2(0.024, 0.36),
      new THREE.Vector2(0, 0.36),
    ];
    const lathe = new THREE.LatheGeometry(profile, 96);
    const position = lathe.getAttribute('position') as THREE.BufferAttribute;
    for (let index = 0; index < position.count; index += 1) {
      const x = position.getX(index);
      const y = position.getY(index);
      const z = position.getZ(index);
      const angle = Math.atan2(z, x);
      const skirtWeight = Math.max(0, Math.min(1, 1 - y / 0.34));
      const flute = 1 + 0.085 * Math.cos(angle * 12) * (0.35 + 0.65 * skirtWeight);
      const lipWeight = Math.max(0, 1 - y / 0.055);
      position.setXYZ(index, x * flute, y + 0.015 * Math.cos(angle * 12) * lipWeight, z * flute);
    }
    lathe.deleteAttribute('normal');
    lathe.deleteAttribute('uv');
    const welded = mergeVertices(lathe, 1e-4);
    lathe.dispose();
    welded.computeVertexNormals();
    return welded;
  }
  if (type === 2) {
    const parts: THREE.BufferGeometry[] = [];
    const hub = new THREE.CylinderGeometry(0.05, 0.056, 0.032, 20).translate(0, 0.008, 0);
    parts.push(hub);
    for (let blade = 0; blade < 5; blade += 1) {
      const paddle = new THREE.SphereGeometry(1, 18, 12);
      paddle.scale(0.126, 0.013, 0.058);
      paddle.rotateX(0.46);
      paddle.translate(0.162, 0.012, 0);
      paddle.rotateY((blade / 5) * Math.PI * 2);
      parts.push(paddle);
    }
    return mergeParts(parts);
  }
  const ringA = new THREE.TorusGeometry(0.3, 0.0125, 12, 80).rotateX(Math.PI / 2 - 0.28);
  const ringB = new THREE.TorusGeometry(0.252, 0.011, 12, 72).rotateY(0.52);
  const ringC = new THREE.TorusGeometry(0.206, 0.0105, 12, 64).rotateX(Math.PI / 3);
  const pinTilt = 0.22;
  const pin = new THREE.CylinderGeometry(0.0075, 0.0075, 0.67, 8).rotateZ(pinTilt);
  const pinTop = new THREE.Vector3(0, 0.335, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), pinTilt);
  const pinBottom = new THREE.Vector3(0, -0.335, 0).applyAxisAngle(new THREE.Vector3(0, 0, 1), pinTilt);
  const capTop = new THREE.SphereGeometry(0.021, 12, 8).translate(pinTop.x, pinTop.y, pinTop.z);
  const capBottom = new THREE.SphereGeometry(0.021, 12, 8).translate(pinBottom.x, pinBottom.y, pinBottom.z);
  return mergeParts([ringA, ringB, ringC, pin, capTop, capBottom]);
}

export function createAccentGeometry(type: number): THREE.BufferGeometry {
  if (type === 0) {
    const jewel = new THREE.SphereGeometry(0.072, 24, 16);
    jewel.scale(1, 0.66, 1);
    return jewel;
  }
  if (type === 1) {
    const hexNut = new THREE.CylinderGeometry(0.03, 0.036, 0.028, 6).translate(0, 0.014, 0);
    const knob = new THREE.SphereGeometry(0.023, 14, 10).scale(1, 0.85, 1).translate(0, 0.038, 0);
    return mergeParts([hexNut, knob]);
  }
  if (type === 2) {
    const hexCap = new THREE.CylinderGeometry(0.034, 0.042, 0.03, 6).translate(0, 0.015, 0);
    const button = new THREE.SphereGeometry(0.024, 14, 10).scale(1, 0.7, 1).translate(0, 0.031, 0);
    return mergeParts([hexCap, button]);
  }
  const cabochon = new THREE.SphereGeometry(0.086, 24, 16);
  cabochon.scale(1, 0.92, 1);
  return cabochon;
}

export function createMicroCogGeometry(): THREE.BufferGeometry {
  const shape = toothedRingShape(6, 0.042, 0.064);
  shape.holes.push(new THREE.Path().absarc(0, 0, 0.015, 0, Math.PI * 2, true));
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.016,
    bevelEnabled: true,
    bevelThickness: 0.0025,
    bevelSize: 0.002,
    bevelSegments: 1,
    curveSegments: 8,
    steps: 1,
  });
  geometry.translate(0, 0, -0.008).rotateX(-Math.PI / 2);
  geometry.translate(0, 0.01, 0);
  return geometry;
}

export function createRivetGeometry(): THREE.BufferGeometry {
  return new THREE.LatheGeometry([
    new THREE.Vector2(0, 0.02),
    new THREE.Vector2(0.016, 0.018),
    new THREE.Vector2(0.025, 0.01),
    new THREE.Vector2(0.027, 0),
  ], 12);
}
