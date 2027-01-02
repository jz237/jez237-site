import * as THREE from 'three';

/** How hard it blows (0..1), and the time (s) the gusts go by. Nothing moves while the first is 0. */
export const wind = {value: new THREE.Vector4()};

/**
 * Leaves and twigs give way to the wind: each sways from its root, which stays
 * where it is, by how far up it is (`plantFlex`, the same number by which it
 * yields to the dragon). Gusts run along the case, so that neighbours do not move
 * as one. All of it happens as the plant is drawn. `most`: how far its tips go (m).
 */
export function swaying(material: THREE.Material, most: number) {
  const before = material.onBeforeCompile, key = material.customProgramCacheKey();
  material.onBeforeCompile = (s, r) => {
    before.call(material, s, r); s.uniforms.uWind = wind; s.uniforms.uSway = {value: most};
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float plantFlex; uniform vec4 uWind; uniform float uSway;').replace('#include <project_vertex>', `
if (uWind.x > 0.) {
  vec4 rooted = vec4(transformed, 1.);
#ifdef USE_INSTANCING
  rooted = instanceMatrix * rooted;
#endif
  rooted = modelMatrix * rooted;
  float give = smoothstep(.015, 1., plantFlex) * uSway * uWind.x, t = uWind.y, along = rooted.x * 2.6 - t * 2.1;
  float gust = .45 + .35 * sin(along) + .20 * sin(along * 2.7 + 1.3);
  vec3 blown = vec3(gust + .22 * sin(t * 9.1 + rooted.x * 31. + rooted.z * 17.) * gust, 0., .30 * sin(t * 5.3 + rooted.x * 23.) * gust) * give;
  blown.y = -.35 * abs(blown.x);
  vec3 turned = (inverse(mat3(modelMatrix)) * blown);
#ifdef USE_INSTANCING
  turned = inverse(mat3(instanceMatrix)) * turned;
#endif
  transformed += turned;
}
#include <project_vertex>`);
  };
  material.customProgramCacheKey = () => key + '-sways';
  return material;
}
