import * as T from 'three';
import type { Build } from '@/lib/dyno';

// Tool paths, honing, paint chips and oil staining are authored in material
// space. A seeded field keeps the surface stable when the crank is scrubbed.
type Pattern =
  | 'turn'
  | 'hone'
  | 'patina'
  | 'paint'
  | 'casting'
  | 'stain'
  | 'titanium'
  | 'oxide'
  | 'film'
  | 'grain';
function createMaps() {
  // All seven finishes use the same deterministic grain. Compute it once for
  // each texel, without allocating per-channel arrays inside the pixel loop.
  const size = 512;
  const texture = (kind: Pattern) => {
    const map = new T.DataTexture(new Uint8Array(size * size * 4), size, size);
    map.wrapS = kind === 'titanium' ? T.ClampToEdgeWrapping : T.RepeatWrapping;
    map.wrapT = kind === 'turn' ? T.ClampToEdgeWrapping : T.RepeatWrapping;
    map.magFilter = T.LinearFilter;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.anisotropy = 4;
    map.generateMipmaps = true;
    if (kind === 'casting' || kind === 'paint') map.repeat.set(2, 2);
    if (kind === 'stain') map.repeat.set(1.27, 1.27);
    map.needsUpdate = true;
    return map;
  };
  const maps = {
    turn: texture('turn'),
    hone: texture('hone'),
    paint: texture('paint'),
    casting: texture('casting'),
    titanium: texture('titanium'),
    patina: texture('patina'),
    stain: texture('stain'),
    oxide: texture('oxide'),
    film: texture('film'),
    grain: texture('grain'),
  };
  const byte = (x: number) => Math.max(0, Math.min(255, Math.round(x * 255)));
  const put = (map: T.DataTexture, i: number, r: number, g = r, b = r) => {
    const pixels = map.image.data;
    pixels[i * 4] = byte(r);
    pixels[i * 4 + 1] = byte(g);
    pixels[i * 4 + 2] = byte(b);
    pixels[i * 4 + 3] = 255;
  };
  let seed = 1993;
  const noise = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const waves = Array.from({ length: 8 }, (_, i) => {
    const n = 4 << i;
    const grid = new Float32Array(n * n);
    for (let j = 0; j < grid.length; j++) grid[j] = noise() - 0.5;
    return { n, grid };
  });
  const sample = (u: number, v: number, octave: number) => {
    const { n, grid } = waves[octave];
    const x = Math.floor(u * n),
      y = Math.floor(v * n),
      a = u * n - x,
      b = v * n - y;
    const val = (i: number, j: number) => grid[(i % n) + n * (j % n)];
    return (
      ((1 - a) * val(x, y) + a * val(x + 1, y)) * (1 - b) +
      ((1 - a) * val(x, y + 1) + a * val(x + 1, y + 1)) * b
    );
  };
  const tau = Math.PI * 2;
  for (let i = 0; i < size * size; i++) {
    const u = (i % size) / size,
      v = Math.floor(i / size) / size;
    const grain = noise() - 0.5,
      fine = sample(u, v, 5);
    const field =
      sample(u, v, 0) * 0.48 +
      sample(u, v, 1) * 0.26 +
      sample(u, v, 3) * 0.17 +
      fine * 0.13 +
      grain * 0.12;
    let r: number, g: number, b: number;
    {
      const scratch = (x: number) => Math.pow(Math.abs(Math.sin(tau * x)), 11);
      const value =
        0.78 + grain * 0.12 - (scratch(42 * u + 31 * v) + scratch(42 * u - 31 * v)) * 0.19;
      r = value;
      g = value * 1.02;
      b = value * 1.06;
      put(maps.hone, i, r, g, b);
      // Darker oil along the ring reversal line with very fine axial streaks.
      const wipe = 0.17 * (0.5 + sample(u, v * 0.027, 6)) + 0.072 * field;
      const line = Math.exp(-(((v - 0.912 + wipe * 0.028) / 0.026) ** 2));
      put(maps.film, i, 0.46 + wipe - 0.245 * line + 0.094 * fine);
    }
    {
      const ring = Math.sin(v * tau * 93 + 0.18 * grain);
      const tarnish = Math.pow(Math.max(0, (v - 0.46) * 1.85), 4);
      const carbon = T.MathUtils.smoothstep(field + 0.28 * tarnish, 0.22, 0.51) * 0.7;
      r = (0.85 + 0.085 * ring + grain * 0.08) * (1 - carbon);
      g = r * (1 - 0.24 * carbon);
      b = r * (1 - 0.42 * carbon);
      put(maps.turn, i, r, g, b);
    }
    {
      const oxide = T.MathUtils.smoothstep(field, 0.07, 0.29);
      const soot = T.MathUtils.smoothstep(-field, 0.01, 0.36);
      const base = 0.7 + grain * 0.15 - soot * 0.52;
      r = base * (1 - 0.29 * oxide);
      g = base * (1 - 0.76 * oxide);
      b = base * (1 - 0.92 * oxide);
      put(maps.stain, i, r, g, b);
      put(maps.oxide, i, 0.47 * r, 0.327 * g, 0.228 * b);
      const edge = Math.min(u, v * 2, 1 - u, (1 - v) * 2);
      const wear = T.MathUtils.smoothstep(
        field + 0.206 * Math.exp(-edge * 28) + fine * 0.065,
        0.158,
        0.213,
      );
      const paint = 0.32 + 0.15 * field - 0.136 * soot;
      put(
        maps.patina,
        i,
        paint * (1 - wear) + r * 0.78 * wear,
        0.022 * (1 - wear) + g * 0.653 * wear,
        0.013 * (1 - wear) + b * 0.574 * wear,
      );
      put(maps.grain, i, 0.82 + grain * 0.27 + fine * 0.14 + field * 0.32);
    }
    {
      const f = u + 0.022 * Math.sin(v * tau) + 0.028 * field;
      const band = (p: number, w: number) => Math.exp(-Math.pow((f - p) / w, 2));
      const blue = band(0.28, 0.148) * 0.64,
        purple = band(0.15, 0.09) * 0.68;
      const straw = band(0.51, 0.1) + band(0, 0.09) + 0.38 * band(0.88, 0.05);
      const light = 0.89 + grain * 0.09 + 0.035 * Math.sin(u * tau * 112);
      r = light * (1 - 0.68 * blue - 0.09 * purple);
      g = light * (1 - 0.4 * blue - 0.55 * purple - 0.28 * straw);
      b = light * (1 - 0.64 * straw - 0.19 * purple);
      put(maps.titanium, i, r, g, b);
    }
    put(maps.paint, i, 0.58 + grain * 0.34 + 0.25 * field);
    put(maps.casting, i, 0.55 + grain * 0.46 + 0.35 * fine + 0.18 * field);
  }
  return maps;
}

function handlingMarks() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 1024;
  const g = canvas.getContext('2d')!;
  let state = 9127;
  const rand = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296;
  g.fillStyle = '#c7c7c7';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 1880; i++) {
    const x = rand() * 1024,
      y = rand() * 1024;
    const length = 1 + rand() ** 4 * 149,
      angle = rand() ** 2 * 1.75 - 0.19;
    g.strokeStyle = rand() < 0.51 ? 'rgba(42,42,42,.24)' : 'rgba(250,250,250,.49)';
    g.lineWidth = 0.37 + 0.81 * rand();
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + Math.cos(angle) * length, y + Math.sin(angle) * length);
    g.stroke();
  }
  for (let j = 0; j < 3; j++) {
    g.save();
    g.translate(132 + rand() * 790, 124 + rand() * 784);
    g.rotate((rand() - 0.5) * 1.42);
    for (let i = 0; i < 24; i++) {
      const r = 8 + i * 3.19;
      g.lineWidth = 1.5 + 0.71 * rand();
      g.strokeStyle = 'rgba(71,71,71,' + 0.22 * (1 - i / 24) + ')';
      g.beginPath();
      g.ellipse(0, -0.21 * r, r * 0.85, 1.25 * r, 0.085, 0.48 + rand() * 0.24, 5.82 + rand() * 0.4);
      g.stroke();
    }
    g.restore();
  }
  const t = new T.CanvasTexture(canvas);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}

export function finishes() {
  const maps = { ...createMaps(), handling: handlingMarks() };
  const header = new T.MeshPhysicalMaterial({
    color: 0xf9f8ff,
    metalness: 0.88,
    roughness: 0.26,
    clearcoat: 0.25,
    map: maps.titanium,
    bumpMap: maps.titanium,
    bumpScale: 0.0005,
  });
  header.userData.finish = 'pipe';
  header.name = 'Heat-tinted stainless steel';
  header.roughnessMap = maps.handling;
  const liner = new T.MeshPhysicalMaterial({
    color: 0xbac5cf,
    metalness: 0.78,
    roughness: 0.32,
    side: T.DoubleSide,
    clearcoat: 0.88,
    clearcoatRoughness: 0.117,
    clearcoatRoughnessMap: maps.film,
    roughnessMap: maps.film,
    map: maps.hone,
    bumpMap: maps.hone,
    bumpScale: 0.0014,
  });
  liner.name = 'Crosshatched steel with an oil film';
  const journal = new T.MeshPhysicalMaterial({
    color: 0xe4e6e4,
    metalness: 0.96,
    roughness: 0.205,
    roughnessMap: maps.handling,
    clearcoat: 0.6,
    clearcoatRoughness: 0.1,
  });
  journal.name = 'Ground steel journal';
  const forging = new T.MeshPhysicalMaterial({
    color: 0x727579,
    metalness: 0.74,
    roughness: 0.45,
    bumpMap: maps.casting,
    bumpScale: 0.009,
  });
  forging.name = 'Forged steel';
  const surfaces = new Map<T.MeshPhysicalMaterial, T.MeshPhysicalMaterial>();
  let build: Build | undefined;
  return {
    maps,
    header,
    liner,
    journal,
    forging,
    collect(engine: T.Group) {
      engine.traverse((o) => {
        if (!(o instanceof T.Mesh) || !(o.material instanceof T.MeshPhysicalMaterial)) return;
        const m = o.material;
        if (!surfaces.has(m) && m.userData.finish) surfaces.set(m, m.clone());
      });
    },
    update(next: Build) {
      if (next === build) return;
      build = next;
      for (const [m, base] of surfaces) {
        const cover = m.userData.finish === 'cover';
        m.color.copy(base.color);
        m.roughness = base.roughness;
        m.metalness = base.metalness;
        m.clearcoat = base.clearcoat;
        m.map = base.map;
        m.bumpScale = base.bumpScale;
        if (m.userData.finish === 'pipe') {
          if (next === 'patina') {
            m.color.set(0xe6ccb4);
            m.map = maps.oxide;
            m.clearcoat = 0.035;
            m.roughness = 0.76;
            m.metalness = 0.65;
            m.bumpScale = 0.004;
          } else if (next === 'chrome') {
            m.roughness = 0.169;
            m.color.set(0xfafafa);
          }
        } else if (next === 'chrome') {
          m.color.set(cover ? 0xe6ebef : 0xc1cad2);
          m.roughness = cover ? 0.115 : 0.2;
          m.metalness = 0.98;
          m.bumpScale *= 0.1;
          m.clearcoat = 0.52;
        } else if (next === 'patina') {
          m.color.set(cover ? 0xdcc7b7 : m.userData.finish === 'casting' ? 0x7a7269 : 0xaaa49c);
          m.roughness = cover ? 0.57 : 0.73;
          m.metalness = 0.55;
          m.clearcoat = cover ? 0.18 : 0;
          m.map = cover ? maps.patina : maps.stain;
          m.bumpScale = cover ? 0.004 : 0.029;
        } else if (cover && next === 'classic') {
          m.color.set(0x25282d);
          m.roughness = 0.48;
          m.clearcoat = 0.13;
          m.bumpScale = 0.009;
        } else if (cover && next === 'turbo') m.color.set(0x1171b5);
        else if (cover && next === 'roots') m.color.set(0xd64610);
        m.needsUpdate = true;
      }
    },
    dispose() {
      for (const m of surfaces.values()) m.dispose();
      for (const map of Object.values(maps)) map.dispose();
    },
  };
}
