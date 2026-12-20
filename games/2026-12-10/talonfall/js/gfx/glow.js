// Talonfall 2026 graphics (v5.4): things that glow light the scene.
// Enemy shots, the craft's guns and engines, missiles, pick-ups and fires each put a pool of coloured light on the
// deck and on every hull nearby, and a matching glint on anything wet or polished. Real lights would cost a shader
// variant per count and a great deal per pixel; this is one small fixed list of point lights in view space, added
// to every material that takes part (ground, fluid, lattice, scenery, machines) by the same few lines.
import * as THREE from '../../vendor/three.module.min.js?v=20';

let N = 14;
// call once, before the first frame is drawn: the list length is compiled into the shaders
export function setGlowCount(n) { N = n; while (glowU.uGL.value.length < N) { glowU.uGL.value.push(new THREE.Vector4(0, 0, 0, 0.001)); glowU.uGC.value.push(new THREE.Vector3()); } glowU.uGL.value.length = N; glowU.uGC.value.length = N; }
export const glowU = { uGL: { value: [] }, uGC: { value: [] } };       // xyz = position in view space, w = reach; colour
setGlowCount(N);

const head = () => `uniform vec4 uGL[${N}]; uniform vec3 uGC[${N}];`;
const body = () => `
  {
    vec3 gDif = vec3(0.0), gSpc = vec3(0.0);
    vec3 gV = normalize(vViewPosition);
    float gShine = mix(160.0, 10.0, clamp(roughnessFactor * 1.6, 0.0, 1.0)), gGloss = (1.0 - roughnessFactor) * (1.0 - roughnessFactor);
    for (int i = 0; i < ${N}; i++) {
      vec3 gL = uGL[i].xyz + vViewPosition;
      float gD2 = dot(gL, gL);
      float gA = 1.0 - gD2 / (uGL[i].w * uGL[i].w);
      if (gA > 0.0) {
        gL *= inversesqrt(gD2 + 1e-4); gA *= gA;
        gDif += uGC[i] * gA * (max(dot(normal, gL), 0.0) * 0.8 + 0.2);
        gSpc += uGC[i] * gA * pow(max(dot(normal, normalize(gL + gV)), 0.0), gShine);
      }
    }
    // a pale surface is already bright: adding much more only bleaches it and hides the shot that cast the light
    float gPale = 1.0 - 0.8 * smoothstep(0.3, 0.85, dot(diffuseColor.rgb, vec3(0.3333)));
    // (and several fires at once must not add up to a white-out)
    totalEmissiveRadiance += (diffuseColor.rgb * min(gDif, vec3(1.5)) + min(gSpc, vec3(1.2)) * gGloss * 0.9) * gPale;
  }`;
// Add the list to a shader that three is about to compile (call from onBeforeCompile, after any other edits).
export function glowPatch(shader) {
  shader.uniforms.uGL = glowU.uGL; shader.uniforms.uGC = glowU.uGC;
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', '#include <common>\n' + head())
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n' + body());
}
export const glowKey = () => 'g' + N;

// The frame's list. begin() clears it, add() takes a position in the scene's own coordinates, end() fills the rest.
const _v = new THREE.Vector3();
let used = 0, toView = null, gain = 1;
// gain scales every light of the frame: a region of pale, bright surfaces takes far less than a dark one
export function glowBegin(viewFromLocal, k = 1) { used = 0; toView = viewFromLocal; gain = k; }
export function glowAdd(x, y, z, r, g, b, reach) {
  if (used >= N) return false;
  _v.set(x, y, z).applyMatrix4(toView);
  glowU.uGL.value[used].set(_v.x, _v.y, _v.z, reach);
  glowU.uGC.value[used].set(r * gain, g * gain, b * gain);
  used++;
  return true;
}
export function glowEnd() { for (let i = used; i < N; i++) { glowU.uGL.value[i].set(0, 0, 0, 0.001); glowU.uGC.value[i].set(0, 0, 0); } return used; }
