// Talonfall 2026 — Deterministic PRNG & Procedural Continuous Terrain Heightfield
// Shared by sim.js (headless deterministic) and render.js (3D terrain mesh & shadows)
import { REGIONS } from './config.js?v=16';

export function mulberry32(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function hash2D(ix, iz, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function valueNoise2D(x, z, seed) {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);
  const a = hash2D(ix, iz, seed);
  const b = hash2D(ix + 1, iz, seed);
  const c = hash2D(ix, iz + 1, seed);
  const d = hash2D(ix + 1, iz + 1, seed);
  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2D(x, z, seed, octaves = 4) {
  let sum = 0;
  let amp = 0.5;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise2D(x * freq, z * freq, seed + i * 97) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.03;
  }
  return sum / norm;
}

// Compute region height (non-repeating procedural elevation + river/valley corridor + terraces)
export function sampleRegionTerrain(region, wx, wz) {
  const seed = region.seed;
  // River/channel meanders smoothly along world Z
  const meander =
    Math.sin(wz * 0.017 + seed * 0.13) * 7.5 +
    Math.cos(wz * 0.0073 + seed * 0.29) * 5.2;
  const distToRiver = Math.abs(wx - meander);
  const halfRiver = region.riverWidth * 0.5;

  // Base multi-octave relief — non-periodic scale factors prevent visible tiling
  const n1 = fbm2D(wx * 0.037, wz * 0.031, seed, 4);
  const n2 = fbm2D(wx * 0.089 + 17.3, wz * 0.079 - 11.7, seed + 503, 3);
  let h = (n1 * 0.72 + n2 * 0.28 - 0.35) * region.relief;

  // Higher flanks outside the playable central corridor (scenic cliffs/ridges on wide displays)
  const flank = Math.max(0, (Math.abs(wx) - 16.5) / 14);
  h += flank * flank * (region.relief * 0.85 + 1.2);

  // Carve channel/river/lagoon
  if (distToRiver < halfRiver + 4.5) {
    const t = Math.max(0, Math.min(1, (distToRiver - halfRiver) / 4.5));
    const smooth = t * t * (3 - 2 * t);
    const bed = region.waterLevel - 0.75;
    h = bed + (h - bed) * smooth;
  }

  // Optional terraced relief (rice terraces, mesa strata, strip mine steps, citadel tiers)
  if (region.terraceSteps > 0 && h > region.waterLevel + 0.15) {
    const step = region.relief / region.terraceSteps;
    const raw = (h - region.waterLevel) / step;
    const stepped = Math.floor(raw) + Math.pow(raw - Math.floor(raw), 3.0);
    h = region.waterLevel + stepped * step;
  }

  return { height: h, riverCenter: meander, isWater: h <= region.waterLevel + 0.02 };
}

// Smoothly blend two adjacent regions across a boundary transition zone (blend ∈ [0, 1])
export function sampleBlendedTerrain(regionA, regionB, blend, wx, wz) {
  const a = sampleRegionTerrain(regionA, wx, wz);
  if (!regionB || blend <= 0.001) return { ...a, waterLevel: regionA.waterLevel };
  const b = sampleRegionTerrain(regionB, wx, wz);
  const s = blend * blend * (3 - 2 * blend);
  const height = a.height + (b.height - a.height) * s;
  const waterLevel = regionA.waterLevel + (regionB.waterLevel - regionA.waterLevel) * s;
  return {
    height,
    waterLevel,
    riverCenter: a.riverCenter + (b.riverCenter - a.riverCenter) * s,
    isWater: height <= waterLevel + 0.02,
  };
}

export function getRegionById(id) {
  const idx = Math.max(0, Math.min(REGIONS.length - 1, (id | 0) - 1));
  return REGIONS[idx];
}
