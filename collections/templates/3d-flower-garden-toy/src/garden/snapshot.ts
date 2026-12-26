import * as THREE from 'three';

export async function downloadGardenSnapshot(
  renderer: THREE.WebGLRenderer,
  filename: string,
  render: () => void,
  restore: () => void = render,
): Promise<void> {
  const canvas = renderer.domElement;
  const previousSize = renderer.getSize(new THREE.Vector2());
  const previousPixelRatio = renderer.getPixelRatio();
  const sourceWidth = canvas.width;
  const sourceHeight = canvas.height;
  const scale = Math.min(1, 2048 / Math.max(sourceWidth, sourceHeight));
  const exportWidth = Math.max(1, Math.round(sourceWidth * scale));
  const exportHeight = Math.max(1, Math.round(sourceHeight * scale));

  let blobPromise: Promise<Blob>;
  try {
    renderer.setPixelRatio(1);
    renderer.setSize(exportWidth, exportHeight, false);
    render();
    blobPromise = new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('The browser returned an empty PNG.'));
      }, 'image/png');
    });
  } finally {
    renderer.setPixelRatio(previousPixelRatio);
    renderer.setSize(previousSize.x, previousSize.y, false);
    restore();
  }

  const blob = await blobPromise;
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
