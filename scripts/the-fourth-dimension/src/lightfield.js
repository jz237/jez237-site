// Probe locations, inclusive centres. Two JPEG atlases carry six lobes of
// incident diffuse irradiance. See tools/radiance.cpp for the reference bake.
import * as T from 'three';
import { url } from './assets.js';
export const fields = {
  C: [
    [-13.45, -0.14, -15.6],
    [13.45, 18.75, 15.6],
    [62, 44, 72],
  ],
  N: [
    [-16.5, 0, -45],
    [16.5, 26, 41],
    [48, 40, 128],
  ],
  O: [
    [-12, 0, -12],
    [12, 18, 12],
    [40, 32, 40],
  ],
};
export async function lighting(room) {
  const d = fields[room.id];
  if (!d) return;
  const [lo, hi, size] = d,
    [w, h, z] = size;
  let img = new Image();
  img.src = url(room.id + '-light.jpg');
  try {
    await img.decode();
  } catch {
    return;
  }
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const rgba = ctx.getImageData(0, 0, img.width, img.height).data;
  const data = new Uint8Array(w * h * z * 8);
  for (let i = 0; i < 2 * z; i++) {
    const x = (i % 8) * w,
      y = (i >> 3) * h;
    for (let row = 0; row < h; row++) {
      let off = ((row + y) * img.width + x) * 4;
      data.set(rgba.subarray(off, off + w * 4), (i * h + row) * w * 4);
    }
  }
  const tex = new T.Data3DTexture(data, w, h, z * 2);
  tex.format = T.RGBAFormat;
  tex.type = T.UnsignedByteType;
  tex.minFilter = tex.magFilter = T.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  room.u.uField.value = tex;
  room.u.uMapMin.value.fromArray(lo);
  room.u.uMapSize.value.fromArray(hi).sub(room.u.uMapMin.value);
  room.u.uCell.value.set(1 / w, 1 / h, 1 / z);
  room.u.uBaked.value = 1;
}
