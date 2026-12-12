// Talonfall 2026 graphics: shared helpers, procedural noise textures and the particle sprite atlas.
import * as THREE from '../../vendor/three.module.min.js?v=14';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);

const _c = new THREE.Color();
// sRGB hex -> linear rgb triple written into out[o..o+2]
export function hexLin(hex, out, o = 0, mul = 1) {
  _c.set(hex);
  out[o] = _c.r * mul; out[o + 1] = _c.g * mul; out[o + 2] = _c.b * mul;
  return out;
}
export function colLin(hex) { return new THREE.Color(hex); }

// ---------------------------------------------------------------------------------------------
// Tileable noise. Texture A: R = fbm, G = second fbm, B = cell distance (F1), A = cell edge (F2-F1).
// Texture B: RG = gradient of fbm R, BA = gradient of fbm G (used as cheap normal maps).
// ---------------------------------------------------------------------------------------------
export function makeNoiseTextures(size = 256) {
  const rand = rng(90731);
  const octs = [4, 8, 16, 32, 64];
  const lat = () => octs.map((p) => { const a = new Float32Array(p * p); for (let i = 0; i < a.length; i++) a[i] = rand(); return a; });
  const L1 = lat(), L2 = lat();
  const vn = (L, p, u, v) => {
    const x = u * p, y = v * p;
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const x0 = ix % p, x1 = (ix + 1) % p, y0 = iy % p, y1 = (iy + 1) % p;
    const a = L[y0 * p + x0], b = L[y0 * p + x1], c = L[y1 * p + x0], d = L[y1 * p + x1];
    return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
  };
  const fbm = (Ls, u, v) => {
    let s = 0, amp = 0.5, norm = 0;
    for (let i = 0; i < octs.length; i++) { s += vn(Ls[i], octs[i], u, v) * amp; norm += amp; amp *= 0.5; }
    return s / norm;
  };
  const G = 10;
  const pts = new Float32Array(G * G * 2);
  for (let i = 0; i < G * G; i++) { pts[i * 2] = rand(); pts[i * 2 + 1] = rand(); }

  const f1 = new Float32Array(size * size), f2 = new Float32Array(size * size);
  const wF1 = new Float32Array(size * size), wEdge = new Float32Array(size * size);
  let maxF1 = 0, maxEdge = 0;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size, v = y / size, i = y * size + x;
      f1[i] = fbm(L1, u, v); f2[i] = fbm(L2, u, v);
      const gx = u * G, gy = v * G, cx = Math.floor(gx), cy = Math.floor(gy);
      let a = 9, b = 9;
      for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) {
        const nx = cx + ox, ny = cy + oy;
        const wi = (((ny % G) + G) % G) * G + (((nx % G) + G) % G);
        const dx = nx + pts[wi * 2] - gx, dy = ny + pts[wi * 2 + 1] - gy;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
      wF1[i] = a; wEdge[i] = b - a;
      if (a > maxF1) maxF1 = a; if (b - a > maxEdge) maxEdge = b - a;
    }
  }
  // stretch fbm contrast to the full 0..1 range
  const stretch = (arr) => { let lo = 1, hi = 0; for (const v of arr) { if (v < lo) lo = v; if (v > hi) hi = v; } const k = 1 / (hi - lo); for (let i = 0; i < arr.length; i++) arr[i] = (arr[i] - lo) * k; };
  stretch(f1); stretch(f2);

  const A = new Uint8Array(size * size * 4), B = new Uint8Array(size * size * 4);
  const at = (arr, x, y) => arr[(((y % size) + size) % size) * size + (((x % size) + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = y * size + x, o = i * 4;
      A[o] = f1[i] * 255; A[o + 1] = f2[i] * 255;
      A[o + 2] = clamp(wF1[i] / maxF1, 0, 1) * 255; A[o + 3] = clamp(wEdge[i] / maxEdge, 0, 1) * 255;
      const k = 9.0;
      B[o] = clamp(0.5 + (at(f1, x + 1, y) - at(f1, x - 1, y)) * k, 0, 1) * 255;
      B[o + 1] = clamp(0.5 + (at(f1, x, y + 1) - at(f1, x, y - 1)) * k, 0, 1) * 255;
      B[o + 2] = clamp(0.5 + (at(f2, x + 1, y) - at(f2, x - 1, y)) * k, 0, 1) * 255;
      B[o + 3] = clamp(0.5 + (at(f2, x, y + 1) - at(f2, x, y - 1)) * k, 0, 1) * 255;
    }
  }
  const mk = (data) => {
    const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  };
  return { noise: mk(A), grad: mk(B) };
}

// ---------------------------------------------------------------------------------------------
// Sprite atlas (4 x 4 cells). White shapes with alpha; particles tint them.
//  0-3 smoke puffs, 4-5 fire puffs, 6 soft glow, 7 hard spark, 8 thin ring, 9 dust ring,
//  10 star flare, 11 splash, 12 scorch, 13 shard, 14 double ripple, 15 streak
// ---------------------------------------------------------------------------------------------
export function makeSpriteAtlas(cell = 256) {
  const cv = document.createElement('canvas');
  cv.width = cv.height = cell * 4;
  const g = cv.getContext('2d');
  const rand = rng(4417);
  const at = (i) => [(i % 4) * cell, Math.floor(i / 4) * cell];
  const blob = (ox, oy, x, y, r, a) => {
    const gr = g.createRadialGradient(ox + x, oy + y, 0, ox + x, oy + y, r);
    gr.addColorStop(0, `rgba(255,255,255,${a})`);
    gr.addColorStop(0.55, `rgba(255,255,255,${a * 0.45})`);
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(ox + x, oy + y, r, 0, Math.PI * 2); g.fill();
  };
  const clip = (i, fn) => { const [ox, oy] = at(i); g.save(); g.beginPath(); g.rect(ox, oy, cell, cell); g.clip(); fn(ox, oy); g.restore(); };
  const c = cell / 2;

  for (let i = 0; i < 4; i++) clip(i, (ox, oy) => { // smoke: lumpy, soft
    for (let k = 0; k < 26; k++) {
      const a = rand() * Math.PI * 2, d = Math.pow(rand(), 0.7) * cell * 0.24;
      blob(ox, oy, c + Math.cos(a) * d, c + Math.sin(a) * d, cell * (0.12 + rand() * 0.13), 0.16 + rand() * 0.14);
    }
  });
  for (let i = 4; i < 6; i++) clip(i, (ox, oy) => { // fire: tighter with hot core
    for (let k = 0; k < 18; k++) {
      const a = rand() * Math.PI * 2, d = Math.pow(rand(), 0.9) * cell * 0.2;
      blob(ox, oy, c + Math.cos(a) * d, c + Math.sin(a) * d, cell * (0.09 + rand() * 0.11), 0.22 + rand() * 0.2);
    }
    blob(ox, oy, c, c, cell * 0.22, 0.75);
  });
  clip(6, (ox, oy) => { blob(ox, oy, c, c, cell * 0.5, 1.0); });
  clip(7, (ox, oy) => { blob(ox, oy, c, c, cell * 0.2, 1.0); blob(ox, oy, c, c, cell * 0.09, 1.0); });
  const ring = (i, r, w, a) => clip(i, (ox, oy) => {
    for (let k = 0; k < 4; k++) {
      g.strokeStyle = `rgba(255,255,255,${a / (1 + k * 2.2)})`; g.lineWidth = w * (1 + k * 2.4);
      g.beginPath(); g.arc(ox + c, oy + c, r, 0, Math.PI * 2); g.stroke();
    }
  });
  ring(8, cell * 0.42, cell * 0.006, 0.8);
  clip(9, (ox, oy) => { // dust ring: lumpy annulus
    for (let k = 0; k < 44; k++) {
      const a = (k / 44) * Math.PI * 2 + rand() * 0.2, d = cell * (0.3 + rand() * 0.06);
      blob(ox, oy, c + Math.cos(a) * d, c + Math.sin(a) * d, cell * (0.06 + rand() * 0.05), 0.3);
    }
  });
  clip(10, (ox, oy) => { // star flare
    blob(ox, oy, c, c, cell * 0.2, 1.0);
    for (let k = 0; k < 4; k++) {
      g.save(); g.translate(ox + c, oy + c); g.rotate(k * Math.PI / 4);
      const gr = g.createLinearGradient(-c, 0, c, 0);
      gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, `rgba(255,255,255,${k % 2 ? 0.35 : 0.9})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(-c, -cell * (k % 2 ? 0.008 : 0.016), cell, cell * (k % 2 ? 0.016 : 0.032)); g.restore();
    }
  });
  clip(11, (ox, oy) => { // splash: vertical lumpy column
    for (let k = 0; k < 30; k++) blob(ox, oy, c + (rand() - 0.5) * cell * 0.3 * (1 - k / 40), cell * (0.9 - Math.pow(rand(), 0.8) * 0.75), cell * (0.03 + rand() * 0.06), 0.35);
  });
  clip(12, (ox, oy) => { // scorch: dark irregular stain, stored as alpha
    for (let k = 0; k < 60; k++) {
      const a = rand() * Math.PI * 2, d = Math.pow(rand(), 0.6) * cell * 0.3;
      blob(ox, oy, c + Math.cos(a) * d, c + Math.sin(a) * d, cell * (0.05 + rand() * 0.1), 0.3);
    }
    for (let k = 0; k < 14; k++) { // radial streaks
      const a = rand() * Math.PI * 2;
      g.strokeStyle = 'rgba(255,255,255,0.25)'; g.lineWidth = cell * (0.008 + rand() * 0.012);
      g.beginPath(); g.moveTo(ox + c + Math.cos(a) * cell * 0.1, oy + c + Math.sin(a) * cell * 0.1);
      g.lineTo(ox + c + Math.cos(a) * cell * (0.3 + rand() * 0.16), oy + c + Math.sin(a) * cell * (0.3 + rand() * 0.16)); g.stroke();
    }
  });
  clip(13, (ox, oy) => { // shard
    g.fillStyle = 'rgba(255,255,255,1)'; g.beginPath();
    g.moveTo(ox + cell * 0.2, oy + cell * 0.6); g.lineTo(ox + cell * 0.55, oy + cell * 0.18); g.lineTo(ox + cell * 0.82, oy + cell * 0.52); g.lineTo(ox + cell * 0.48, oy + cell * 0.84); g.closePath(); g.fill();
  });
  clip(14, (ox, oy) => {
    for (const [r, a] of [[0.42, 0.7], [0.3, 0.45], [0.18, 0.25]]) {
      g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = cell * 0.02;
      g.beginPath(); g.arc(ox + c, oy + c, cell * r, 0, Math.PI * 2); g.stroke();
    }
  });
  clip(15, (ox, oy) => { // streak: long soft line (used for rain and tracers)
    const gr = g.createLinearGradient(ox, 0, ox + cell, 0);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(ox, oy + cell * 0.2, cell, cell * 0.6);
    g.globalCompositeOperation = 'destination-in';
    const gv = g.createLinearGradient(0, oy, 0, oy + cell);
    gv.addColorStop(0, 'rgba(255,255,255,0)'); gv.addColorStop(0.5, 'rgba(255,255,255,1)'); gv.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gv; g.fillRect(ox, oy, cell, cell);
    g.globalCompositeOperation = 'source-over';
  });

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.NoColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter; tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

export const SPR = { SMOKE: 0, FIRE: 4, GLOW: 6, SPARK: 7, RING: 8, DUSTRING: 9, FLARE: 10, SPLASH: 11, SCORCH: 12, SHARD: 13, RIPPLE: 14, STREAK: 15 };
