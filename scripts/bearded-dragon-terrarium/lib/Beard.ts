import * as THREE from 'three';

/**
 * The beard of a displaying dragon. Bones under the throat push the skin out and
 * forward into a broad, deep pouch that reaches past the jaws on both sides,
 * and the spines on it, which lie back at rest, stand away from it all round.
 * Worked out in the sculpt's own space (cm), before the bones move the skin.
 */
export const beardChunk = `
uniform float uDisplay;
vec3 beardPuff(vec3 p, float spine){
  // From behind the chin to the front of the chest, deepest below the ear.
  float u = p.x > 9.9 ? (p.x - 9.9) / 1.95 : (9.9 - p.x) / 1.75, along = max(0.0, 1.0 - u * u); along *= along;
  float side = abs(p.z), under = smoothstep(2.62, 1.75, p.y), body = 1.0 - smoothstep(1.75, 2.6, side + max(0.0, 8.7 - p.x) * 1.4);
  float k = along * under * body;
  vec3 q = p + vec3(0.42, 0.0, 0.0) * k;
  // Outward from a line inside the throat: deep below, broad above.
  vec2 out2 = normalize(vec2(p.y - 2.3 - 0.45 * under, p.z * 1.25));
  q.yz += out2 * k * mix(0.98, 1.18, abs(out2.y));
  // The spines of the throat, the corner of the jaw and the neck.
  float bristle = spine * smoothstep(8.0, 8.9, p.x) * (1.0 - smoothstep(11.0, 11.7, p.x)) * (1.0 - smoothstep(2.9, 3.5, p.y)) * body;
  q += vec3(0.24, -0.16 * under, sign(p.z) * 0.34 * smoothstep(0.1, 1.0, side)) * bristle;
  q.yz += out2 * bristle * 0.22;
  return mix(p, q, uDisplay);
}
float beardSpine(vec4 a){ return a.w > 0.5 ? (a.w - 0.55) / 0.45 : 0.0; }
`;

/** Turns a point of the skin (`transformed`) into its place on the pouch. */
export const beardMove = `if (uDisplay > 0.002 && position.x > 7.9 && position.x < 12.0 && abs(position.z) < 2.7) transformed = mix(beardPuff(position, beardSpine(aux)), transformed, aux.z);`;

/** The shadow of the pouch, for as long as there is one. */
export function beardShadow(display: {value: number}) {
  const material = new THREE.MeshDepthMaterial({side: THREE.DoubleSide});
  material.onBeforeCompile = shader => {
    shader.uniforms.uDisplay = display;
    shader.vertexShader = shader.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 aux;${beardChunk}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${beardMove}`);
  };
  material.customProgramCacheKey = () => 'lizard-beard-shadow-v1';
  return material;
}
