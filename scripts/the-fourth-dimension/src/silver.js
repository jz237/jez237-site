// Bound a planar reflection by its receiver, not by the size of the
// last portal to use the render target. Screen-space distortion is still
// measured in *uncropped* image coordinates. Snap to blocks of texels so
// the grid and its mip levels don't swim with the edge of a joist.
import * as T from 'three';
import { V, Y } from './math.js';
import { windowBounds } from './gates.js';

// Each active edge falls on a 16-pixel boundary, including at the
// fourth mip. Constrain the entire filter footprint, not just its centre.
// This prevents seeing a previous eye through a ripple at a grazing angle.
export const silverSampler = /* glsl */ `
uniform vec4 uMirrorUV;
uniform vec2 uMirrorFill;
vec3 silverAt(vec2 st,float lod){
 float level=clamp(lod,0.,4.);
 vec2 inset=vec2(.501*exp2(ceil(level)))/vec2(textureSize(uMirror,0));
 vec2 dst=clamp(st*uMirrorUV.xy+uMirrorUV.zw,inset,uMirrorFill-inset);
 return textureLod(uMirror,dst,level).rgb;
}
vec3 wetSilver(vec2 st){
 vec2 p=st*(uMirrorUV.xy*vec2(textureSize(uMirror,0)));
 vec2 a=dFdx(p),b=dFdy(p);
 return silverAt(st,.5*log2(max(1.,max(dot(a,a),dot(b,b)))));
}
`;
function extent(cam, y, water, w, h) {
  const vp = new T.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse);
  const a = water ? 3.402 : 94,
    b = water ? 5.108 : 94;
  let left = 1,
    right = -1,
    top = -1,
    bottom = 1;
  // Bracket meniscus and wave height, as well as the slightly proud
  // marble joints. At near-zero clearance, keep the full reflected eye.
  if (Math.abs(cam.position.y - y) < 0.043) return [0, 0, w, h];
  for (const height of [y - 0.024, y, y + 0.024]) {
    const q = windowBounds(
      { corners: [V(-a, height, -b), V(a, height, -b), V(a, height, b), V(-a, height, b)] },
      vp,
      w,
      h
    );
    if (!q) continue;
    left = Math.min(left, q.x0);
    right = Math.max(right, q.x1);
    bottom = Math.min(bottom, q.y0);
    top = Math.max(top, q.y1);
  }
  if (left > right) return null;
  const pad = water ? 0.161 : 0.037;
  const low = (x, n) => Math.max(0, Math.floor(((0.5 + 0.5 * x - pad) * n - 12) / 16) * 16);
  const high = (x, n) => Math.min(n, Math.ceil(((0.5 + 0.5 * x + pad) * n + 12) / 16) * 16);
  return [low(left, w), low(bottom, h), high(right, w), high(top, h)];
}

export function silver(
  g,
  r,
  cam,
  y,
  level,
  sheet,
  width,
  height,
  scale,
  u,
  water = false,
  side = 1,
  lip = 0.001
) {
  const eye = cam.position.clone(),
    f = cam.getWorldDirection(V());
  eye.y = 2 * y - eye.y;
  f.y *= -1;
  const c = new T.PerspectiveCamera();
  c.position.copy(eye);
  c.up.copy(Y).applyQuaternion(cam.quaternion);
  c.up.y *= -1;
  c.lookAt(eye.clone().add(f));
  c.near = cam.near;
  c.far = cam.far;
  c.aspect = cam.aspect;
  c.projectionMatrix.copy(cam.projectionMatrix);
  // Right-handed lookAt reverses horizontal offsets in an asymmetric frustum.
  c.projectionMatrix.elements[8] *= -1;
  c.updateMatrixWorld();
  const w = Math.ceil((width * scale) / 128) * 128,
    h = Math.ceil((height * scale) / 128) * 128;
  const region = extent(c, y, water, w, h);
  if (!region) return null;
  const [x0, y0, x1, y1] = region,
    sw = x1 - x0,
    sh = y1 - y0;
  const target = g.target(sw, sh, true);
  const full = new T.Matrix4().multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse);
  const crop = new T.Matrix4().set(
    w / sw,
    0,
    0,
    (w - x1 - x0) / sw,
    0,
    h / sh,
    0,
    (h - y1 - y0) / sh,
    0,
    0,
    1,
    0,
    0,
    0,
    0,
    1
  );
  c.projectionMatrix.premultiply(crop);
  c.projectionMatrixInverse.copy(c.projectionMatrix).invert();
  const clip = new T.Vector4(0, side, 0, -y * side - lip);
  g.frame(r, c, target, level, null, true, undefined, clip, sheet);
  u.uMirrorVP.value.copy(full);
  u.uMirrorUV.value.set(w / target.width, h / target.height, -x0 / target.width, -y0 / target.height);
  u.uMirrorFill.value.set(sw / target.width, sh / target.height);
  return target;
}
