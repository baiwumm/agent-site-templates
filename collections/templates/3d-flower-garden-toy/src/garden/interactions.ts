import * as THREE from 'three';
import { palette } from '../content';
import { heightAt, insidePlantingBoundary } from './geometry';
import type { FlowerType } from './instances';
import type { Garden, PlantResult } from './Garden';

interface PointerRecord {
  x: number;
  y: number;
  movement: number;
  pinch: boolean;
  primary: boolean;
}

interface InteractionCallbacks {
  onPlant: (result: PlantResult) => void;
  onSelect: (type: FlowerType) => void;
}

export class GardenInteractions {
  private readonly pointers = new Map<number, PointerRecord>();
  private readonly abort = new AbortController();
  private readonly cursor = new THREE.Group();
  private readonly outerMaterial: THREE.MeshBasicMaterial;
  private readonly innerMaterial: THREE.MeshBasicMaterial;
  private readonly glowMaterial: THREE.MeshBasicMaterial;
  private readonly dotMaterial: THREE.MeshBasicMaterial;
  private readonly previewDots: THREE.Mesh[] = [];
  private readonly keyboardPoint = new THREE.Vector3(0, heightAt(0, 0), 0);
  private keyboardMode = false;

  constructor(
    private readonly garden: Garden,
    private readonly canvas: HTMLCanvasElement,
    private readonly callbacks: InteractionCallbacks,
  ) {
    this.cursor.name = 'Brass planting reticle';
    this.cursor.visible = false;
    this.glowMaterial = new THREE.MeshBasicMaterial({
      color: palette.brassBright,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.outerMaterial = new THREE.MeshBasicMaterial({
      color: palette.brassBright,
      transparent: true,
      opacity: 0.94,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.innerMaterial = new THREE.MeshBasicMaterial({
      color: palette.copper,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.dotMaterial = new THREE.MeshBasicMaterial({
      color: palette.copper,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const glow = new THREE.Mesh(new THREE.RingGeometry(0.295, 0.39, 64), this.glowMaterial);
    const outer = new THREE.Mesh(new THREE.RingGeometry(0.262, 0.292, 64), this.outerMaterial);
    const inner = new THREE.Mesh(new THREE.RingGeometry(0.218, 0.236, 64), this.innerMaterial);
    for (const ring of [glow, outer, inner]) {
      ring.rotation.x = -Math.PI / 2;
      this.cursor.add(ring);
    }
    inner.position.y = 0.002;
    outer.position.y = 0.003;

    const dotGeometry = new THREE.CircleGeometry(0.034, 14);
    for (let index = 0; index < 6; index += 1) {
      const dot = new THREE.Mesh(dotGeometry, this.dotMaterial);
      dot.rotation.x = -Math.PI / 2;
      dot.position.y = 0.005;
      if (index > 0) {
        const angle = ((index - 1) / 5) * Math.PI * 2;
        dot.position.x = Math.cos(angle) * 0.42;
        dot.position.z = Math.sin(angle) * 0.42;
      }
      this.previewDots.push(dot);
      this.cursor.add(dot);
    }
    this.garden.scene.add(this.cursor);

    const signal = this.abort.signal;
    canvas.addEventListener('pointerdown', this.onPointerDown, { signal });
    canvas.addEventListener('pointermove', this.onPointerMove, { signal });
    canvas.addEventListener('pointerup', this.onPointerUp, { signal });
    canvas.addEventListener('pointercancel', this.onPointerCancel, { signal });
    canvas.addEventListener('pointerleave', this.onPointerLeave, { signal });
    canvas.addEventListener('focus', this.onFocus, { signal });
    canvas.addEventListener('blur', this.onBlur, { signal });
    canvas.addEventListener('keydown', this.onCanvasKeyDown, { signal });
    window.addEventListener('keydown', this.onGlobalKeyDown, { signal });
  }

  private onPointerDown = (event: PointerEvent): void => {
    this.keyboardMode = false;
    this.pointers.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
      movement: 0,
      pinch: this.pointers.size > 0,
      primary: event.button === 0,
    });
    if (this.pointers.size > 1) {
      for (const pointer of this.pointers.values()) pointer.pinch = true;
      this.cursor.visible = false;
    }
  };

  private onPointerMove = (event: PointerEvent): void => {
    const pointer = this.pointers.get(event.pointerId);
    if (pointer) {
      const distance = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y);
      pointer.movement = Math.max(pointer.movement, distance);
      if (this.pointers.size > 1) {
        pointer.pinch = true;
        this.cursor.visible = false;
        return;
      }
    }
    if (event.pointerType === 'mouse' || event.pointerType === 'pen') {
      this.keyboardMode = false;
      this.updateCursor(event.clientX, event.clientY);
    }
  };

  private onPointerUp = (event: PointerEvent): void => {
    const pointer = this.pointers.get(event.pointerId);
    if (!pointer) return;
    const isOnlyPointer = this.pointers.size === 1;
    const distance = Math.max(pointer.movement, Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y));
    const shouldPlant = isOnlyPointer && pointer.primary && !pointer.pinch && distance < 6;
    this.pointers.delete(event.pointerId);
    if (!shouldPlant) return;
    const hit = this.garden.raycastGround(event.clientX, event.clientY);
    const result = hit ? this.garden.plantAt(hit.x, hit.z) : 'invalid';
    this.callbacks.onPlant(result);
    if (hit) this.showCursor(hit);
  };

  private onPointerCancel = (event: PointerEvent): void => {
    this.pointers.delete(event.pointerId);
    if (document.activeElement !== this.canvas) this.cursor.visible = false;
  };

  private onPointerLeave = (): void => {
    if (!this.keyboardMode && document.activeElement !== this.canvas) this.cursor.visible = false;
  };

  private updateCursor(clientX: number, clientY: number): void {
    const hit = this.garden.raycastGround(clientX, clientY);
    if (!hit) {
      this.cursor.visible = false;
      return;
    }
    this.keyboardPoint.copy(hit);
    this.showCursor(hit);
  }

  private showCursor(point: THREE.Vector3): void {
    const valid = this.garden.isValidPlanting(point.x, point.z);
    this.cursor.position.set(point.x, heightAt(point.x, point.z) + 0.014, point.z);
    this.cursor.visible = true;
    const mainColor = valid ? palette.brassBright : palette.signal;
    const subColor = valid ? palette.copper : palette.signal;
    this.outerMaterial.color.set(mainColor);
    this.glowMaterial.color.set(mainColor);
    this.innerMaterial.color.set(subColor);
    this.dotMaterial.color.set(subColor);
    this.outerMaterial.opacity = valid ? 0.94 : 0.55;
    this.innerMaterial.opacity = valid ? 0.92 : 0.45;
    this.glowMaterial.opacity = valid ? 0.2 : 0.1;
    for (const dot of this.previewDots) dot.visible = valid;
  }

  hideCursorForSnapshot(): boolean {
    const wasVisible = this.cursor.visible;
    this.cursor.visible = false;
    return wasVisible;
  }

  restoreCursorAfterSnapshot(wasVisible: boolean): void {
    this.cursor.visible = wasVisible;
  }

  private onFocus = (): void => {
    this.keyboardMode = true;
    if (!this.garden.isValidPlanting(this.keyboardPoint.x, this.keyboardPoint.z)) {
      this.findValidKeyboardPoint();
    }
    this.showCursor(this.keyboardPoint);
  };

  private onBlur = (): void => {
    this.keyboardMode = false;
    this.cursor.visible = false;
  };

  private findValidKeyboardPoint(): void {
    for (let ring = 0; ring < 34; ring += 1) {
      for (let step = 0; step < 32; step += 1) {
        const angle = (step / 32) * Math.PI * 2 + ring * 0.11;
        const radius = ring * 0.24;
        const x = Math.cos(angle) * radius;
        const z = Math.sin(angle) * radius;
        if (this.garden.isValidPlanting(x, z)) {
          this.keyboardPoint.set(x, heightAt(x, z), z);
          return;
        }
      }
    }
  }

  private onCanvasKeyDown = (event: KeyboardEvent): void => {
    if (this.garden.state.helpOpen || this.garden.state.resetOpen) return;
    const moves: Record<string, [number, number]> = {
      ArrowUp: [0, -0.32],
      ArrowDown: [0, 0.32],
      ArrowLeft: [-0.32, 0],
      ArrowRight: [0.32, 0],
    };
    const move = moves[event.key];
    if (move) {
      event.preventDefault();
      this.keyboardMode = true;
      const x = this.keyboardPoint.x + move[0];
      const z = this.keyboardPoint.z + move[1];
      if (insidePlantingBoundary(x, z)) this.keyboardPoint.set(x, heightAt(x, z), z);
      this.showCursor(this.keyboardPoint);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (event.repeat) return;
      this.callbacks.onPlant(this.garden.plantAt(this.keyboardPoint.x, this.keyboardPoint.z));
      this.showCursor(this.keyboardPoint);
    }
  };

  private onGlobalKeyDown = (event: KeyboardEvent): void => {
    if (this.garden.state.helpOpen || this.garden.state.resetOpen || event.altKey || event.ctrlKey || event.metaKey) return;
    const target = event.target;
    if (target instanceof HTMLElement && target.closest('button, input, select, textarea, [role="dialog"], [contenteditable="true"]')) return;
    const index = Number(event.key) - 1;
    if (index >= 0 && index <= 3 && event.key.length === 1) {
      this.callbacks.onSelect(index as FlowerType);
    }
  };

  dispose(): void {
    this.abort.abort();
    this.garden.scene.remove(this.cursor);
    const geometries = new Set<THREE.BufferGeometry>();
    this.cursor.traverse((object) => {
      if (object instanceof THREE.Mesh) geometries.add(object.geometry);
    });
    geometries.forEach((geometry) => geometry.dispose());
    this.outerMaterial.dispose();
    this.innerMaterial.dispose();
    this.glowMaterial.dispose();
    this.dotMaterial.dispose();
  }
}
