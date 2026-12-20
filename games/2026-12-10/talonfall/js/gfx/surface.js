// Natural surfaces for the two flight modes (v5.5): rock strata, grit, moss or frost on top faces and a bumped
// normal, all worked out in the shader from world position, so instanced scenery needs no textures or UVs.
// Also builds lumpy rock geometry (a displaced icosphere) to replace the faceted twelve-sided blocks.
import * as T from '../../vendor/three.module.min.js?v=21';
import { glowPatch, glowKey } from './glow.js?v=21';

const hash3 = (x, y, z) => { const t = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return t - Math.floor(t); };
function vnoise(x, y, z) {
  const ix = Math.floor(x), iy = Math.floor(y), iz = Math.floor(z), fx = x - ix, fy = y - iy, fz = z - iz;
  const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy), w = fz * fz * (3 - 2 * fz);
  const l = (a, b, t) => a + (b - a) * t;
  const c = (dx, dy, dz) => hash3(ix + dx, iy + dy, iz + dz);
  return l(l(l(c(0, 0, 0), c(1, 0, 0), u), l(c(0, 1, 0), c(1, 1, 0), u), v),
    l(l(c(0, 0, 1), c(1, 0, 1), u), l(c(0, 1, 1), c(1, 1, 1), u), v), w);
}
// A unit rock: an icosphere pushed in and out by three octaves of noise, with a flattened, ledged underside.
export function rockGeometry(detail = 3, seed = 1, flat = 0.25) {
  const g = new T.IcosahedronGeometry(1, detail), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = vnoise(v.x * 1.7 + seed, v.y * 1.7, v.z * 1.7) * 0.55 + vnoise(v.x * 4.1, v.y * 4.1 + seed, v.z * 4.1) * 0.3
      + vnoise(v.x * 9.3, v.y * 9.3, v.z * 9.3 + seed) * 0.15;
    let r = 0.72 + n * 0.55;
    if (v.y < -0.2) r *= 1 - flat * (-v.y - 0.2);
    v.multiplyScalar(r);
    // Terraces: snap height a little towards bands for ledges.
    v.y = v.y * 0.75 + Math.round(v.y * 4) / 4 * 0.25;
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

// Patch a MeshStandardMaterial. kind: 'rock' (strata, moss on top), 'frost' (pale crust on top), 'metal'
// (weathered plates for station hulls), 'leaf' (needle clumps). noise is the shared tiling noise texture.
export function natural(mat, noise, { kind = 'rock', scale = 1, bump = 1, top = 0x3d6b3a, topAmount = 0.8 } = {}) {
  const tc = new T.Color(top);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uNz = { value: noise };
    sh.uniforms.uTop = { value: tc };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vWP; varying vec3 vWN;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        {
          vec4 wp = vec4(transformed, 1.0); vec3 wn = objectNormal;
          #ifdef USE_INSTANCING
            wp = instanceMatrix * wp; wn = mat3(instanceMatrix) * wn;
          #endif
          vWP = (modelMatrix * wp).xyz; vWN = normalize(mat3(modelMatrix) * wn);
        }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWP; varying vec3 vWN; uniform sampler2D uNz; uniform vec3 uTop; float sH = 0.0;
        float sTri(vec3 p, vec3 w) {
          return texture2D(uNz, p.yz).r * w.x + texture2D(uNz, p.xz).r * w.y + texture2D(uNz, p.xy).r * w.z;
        }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 w = abs(normalize(vWN)); w = w * w * w; w /= (w.x + w.y + w.z);
          vec3 p = vWP * ${(0.045 * scale).toFixed(4)};
          float big = sTri(p * 0.35, w), mid = sTri(p * 1.3, w), fine = sTri(p * 5.1, w);
          sH = mid * 0.55 + fine * 0.45;
          float up = normalize(vWN).y;
          ${kind === 'rock' ? `
          float band = fract(vWP.y * 0.22 + big * 2.4 + mid * 0.5);
          diffuseColor.rgb *= 0.7 + 0.45 * big + 0.25 * fine - 0.22 * smoothstep(0.8, 1.0, band);
          diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(1.18, 1.05, 0.9), smoothstep(0.55, 0.8, mid));
          float lid = smoothstep(0.45, 0.8, up + (mid - 0.5) * 0.6) * ${topAmount.toFixed(2)};
          diffuseColor.rgb = mix(diffuseColor.rgb, uTop * (0.75 + 0.5 * fine), lid);
          diffuseColor.rgb *= 1.0 - 0.35 * smoothstep(0.5, 0.15, fine) * (1.0 - lid);` : ''}
          ${kind === 'frost' ? `
          diffuseColor.rgb *= 0.72 + 0.4 * big + 0.2 * fine;
          diffuseColor.rgb = mix(diffuseColor.rgb, uTop, smoothstep(0.2, 0.7, up + (mid - 0.5)) * ${topAmount.toFixed(2)});` : ''}
          ${kind === 'leaf' ? `
          diffuseColor.rgb *= 0.62 + 0.7 * fine * (0.6 + 0.6 * big);
          diffuseColor.rgb = mix(diffuseColor.rgb, uTop, smoothstep(0.55, 0.95, up) * 0.35 * ${topAmount.toFixed(2)});` : ''}
          ${kind === 'metal' ? `
          vec2 pl = (w.y > 0.5 ? vWP.xz : (w.x > w.z ? vWP.zy : vWP.xy)) * 0.25;
          vec2 f = fract(pl); float seam = 1.0 - smoothstep(0.0, 0.04, min(min(f.x, 1.0 - f.x), min(f.y, 1.0 - f.y)));
          diffuseColor.rgb *= (0.82 + 0.3 * texture2D(uNz, floor(pl) * 0.137).r) * (1.0 - 0.45 * seam) * (0.85 + 0.25 * fine);
          sH = sH * 0.3 + (1.0 - seam) * 0.7;` : ''}
        }`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        {
          // Bump from the same height the colour used (screen-space derivatives, as three.js bump maps do).
          vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition);
          vec3 r1 = cross(sy, normal), r2 = cross(normal, sx);
          float det = dot(sx, r1);
          vec3 grad = sign(det) * (dFdx(sH) * r1 + dFdy(sH) * r2) * ${(1.4 * bump).toFixed(3)};
          normal = normalize(abs(det) * normal - grad);
        }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor + (0.5 - sH) * 0.3, 0.05, 1.0);');
    glowPatch(sh);
  };
  mat.customProgramCacheKey = () => `tf-natural-${kind}-${scale}-${bump}-${topAmount}-${glowKey()}`;
  return mat;
}

// Lit windows for city towers: a grid of windows on the side faces, a few dark, a few warm, roofs plain.
export function windows(mat, { lit = 0x9fe6ff, warm = 0xffb45a, size = 1.6, glow = 1.6 } = {}) {
  const a = new T.Color(lit), b = new T.Color(warm);
  mat.onBeforeCompile = (sh) => {
    sh.uniforms.uLitA = { value: a }; sh.uniforms.uLitB = { value: b };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBP; varying vec3 vBN; varying vec3 vBS; varying float vBI;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vBP = position; vBN = normal; vBS = vec3(1.0); vBI = 0.0;
        #ifdef USE_INSTANCING
          vBS = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vBI = fract(sin(dot(instanceMatrix[3].xyz, vec3(12.9898, 78.233, 37.719))) * 43758.5453);
        #endif`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vBP; varying vec3 vBN; varying vec3 vBS; varying float vBI; uniform vec3 uLitA, uLitB; vec3 wLit = vec3(0.0);
        float wHash(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 n = abs(vBN);
          if (n.y < 0.5) {
            vec2 m = (n.x > n.z ? vec2(vBP.z * vBS.z, vBP.y * vBS.y) : vec2(vBP.x * vBS.x, vBP.y * vBS.y)) / ${size.toFixed(2)};
            vec2 id = floor(m), f = fract(m);
            float fw = max(fwidth(m.x), fwidth(m.y));
            float pane = smoothstep(0.12 - fw, 0.12 + fw, f.x) * smoothstep(0.88 + fw, 0.88 - fw, f.x)
                       * smoothstep(0.22 - fw, 0.22 + fw, f.y) * smoothstep(0.82 + fw, 0.82 - fw, f.y);
            float h = wHash(id * vec2(1.0, 1.31) + floor(vBI * 61.0 + 0.5) * vec2(7.0, 3.0)), on = step(0.42, h);
            float far = smoothstep(0.35, 0.9, fw);
            diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.35 * pane), vec3(0.03, 0.05, 0.08), pane * (1.0 - far));
            wLit = mix(uLitA, uLitB, step(0.8, h)) * pane * on * (0.55 + 0.45 * wHash(id.yx)) * ${glow.toFixed(2)};
            wLit = mix(wLit, (uLitA * 0.25 + uLitB * 0.1) * ${glow.toFixed(2)}, far);
            // a lit band at the top of each tower and darker base
            diffuseColor.rgb *= 0.7 + 0.3 * smoothstep(-0.5, -0.1, vBP.y);
          }
        }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += wLit;');
    glowPatch(sh);
  };
  mat.customProgramCacheKey = () => `tf-windows-${size}-${glow}-${glowKey()}`;
  return mat;
}
