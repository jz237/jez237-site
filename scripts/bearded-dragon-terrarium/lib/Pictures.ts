import * as THREE from 'three';

/** Safari before 17 has faults with bitmaps as textures (three.js's own loaders avoid them there too). */
const faulty = () => /Version\/(\d|1[0-6])\.[.\d]* (?!Chrome).*Safari\//.test(navigator.userAgent);

/** The picture decoded, and already upside down as WebGL wants it, away from the page's own thread. */
async function decoded(blob: Blob, most: number) {
  if (typeof createImageBitmap === 'undefined' || faulty()) return;
  const as: ImageBitmapOptions = {imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none'};
  try {
    const all = await createImageBitmap(blob, as), {width, height} = all, k = most / Math.max(width, height);
    if (k >= 1) return all;
    // (The large one is upside down already.)
    const less = await createImageBitmap(all, {...as, imageOrientation: 'none', resizeWidth: Math.round(width * k), resizeHeight: Math.round(height * k), resizeQuality: 'high'});
    all.close(); return less;
  }
  catch {return;} // an older browser does not know these options
}

const element = (blob: Blob) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image); image.onerror = () => reject(new Error('A picture cannot be shown'));
  image.src = URL.createObjectURL(blob);
});

/**
 * Loads a picture into a texture. three.js's TextureLoader leaves the decoding to
 * the first drawing, which then stands still for it. A while after the graphics
 * card has the large decoded copy, the small file takes its place here: only a
 * card that loses its memory asks for it again. `most`: no larger than this (px),
 * where the browser can make it smaller.
 */
export async function loadPicture(url: string, texture = new THREE.Texture(), most = Infinity) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: ${response.status}`);
  // Not response.blob(): Chromium rejects that for a preloaded file which is still arriving.
  const blob = new Blob([await response.arrayBuffer()], {type: response.headers.get('content-type') ?? ''}), bitmap = await decoded(blob, most);
  texture.image = bitmap ?? await element(blob);
  if (bitmap) texture.onUpdate = () => {
    texture.onUpdate = null;
    setTimeout(() => void element(blob).then(image => {texture.image = image; bitmap.close();}, () => {}), 3000);
  };
  texture.needsUpdate = true;
  return texture;
}
