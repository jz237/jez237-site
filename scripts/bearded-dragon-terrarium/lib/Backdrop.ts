import * as THREE from 'three';
import {TANK} from './Case';

/** Radius of the sheet's bend in the two rear corners, and its own height (m). */
const BEND = .085, HEIGHT = TANK.h - .06;
/** Half the straight part of the back, one bend, and one side. */
const FLAT = TANK.w / 2 - .010 - BEND, ARC = BEND * Math.PI / 2, SIDE = TANK.d - .010 - BEND;
const CORNER = FLAT + ARC / 2, REACH = FLAT + ARC + SIDE;

/**
 * How the picture goes on round each corner, in widths of the back. It first runs
 * on mirrored, so nothing breaks at the bend, and before the mirroring shows (a
 * second sun, a twin tree) it melts into another stretch of the same desert with
 * the skyline at a like height, a little drawn out: it is only seen at a slant.
 */
const LEFT = {from: .055, to: .115, start: .200, pace: 1 / 1.7}, RIGHT = {from: .012, to: .050, start: .620, pace: 1 / 1.8};

/** Where the sheet stands `s` metres to the right of the middle of the back, and which way it faces. */
export function backdropAt(s: number) {
  const side = Math.sign(s) || 1, a = Math.abs(s), x = TANK.w / 2 - .010, z = -TANK.d / 2 + .004;
  if (a <= FLAT) return {x: s, z, nx: 0, nz: 1};
  if (a >= FLAT + ARC) return {x: side * x, z: z + BEND + a - FLAT - ARC, nx: -side, nz: 0};
  const turn = (a - FLAT) / BEND;
  return {x: side * (FLAT + Math.sin(turn) * BEND), z: z + (1 - Math.cos(turn)) * BEND, nx: -side * Math.sin(turn), nz: Math.cos(turn)};
}

/** Which two places of the picture (0..1 across) are shown there, and how much of the second. */
export function pictureAt(s: number) {
  const across = .5 + s / (2 * CORNER), out = Math.abs(across - .5) - .5;
  if (out <= 0) return {first: across, second: across, blend: 0};
  const {from, to, start, pace} = s < 0 ? LEFT : RIGHT;
  return {first: s < 0 ? out : 1 - out, second: start + (out - from) * pace, blend: THREE.MathUtils.smoothstep(out, from, to)};
}

/** One printed sheet round the back and both sides, instead of three panels that do not meet. */
export function backdrop(picture: THREE.Texture) {
  const N = 240, position: number[] = [], normal: number[] = [], uv: number[] = [], other: number[] = [], index: number[] = [];
  const image = picture.image as {width: number; height: number};
  // Less sky and foreground in a long case, not a stretched landscape.
  const share = Math.min(1, HEIGHT / (2 * CORNER) * image.width / image.height), low = (1 - share) * .55;
  for (let i = 0; i <= N; i++) {
    const s = (i / N * 2 - 1) * REACH, {x, z, nx, nz} = backdropAt(s), {first, second, blend} = pictureAt(s);
    for (const up of [0, 1]) {
      position.push(x, TANK.h / 2 + .007 + (up - .5) * HEIGHT, z); normal.push(nx, 0, nz);
      uv.push(first, low + up * share); other.push(second, blend, up);
    }
    if (i < N) index.push(i * 2, i * 2 + 2, i * 2 + 1, i * 2 + 1, i * 2 + 2, i * 2 + 3);
  }
  const geometry = new THREE.BufferGeometry(); geometry.setIndex(index);
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geometry.setAttribute('aOther', new THREE.Float32BufferAttribute(other, 3));
  const material = new THREE.MeshStandardMaterial({map: picture, roughness: 1, color: 0xe5ded0, shadowSide: THREE.DoubleSide});
  material.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aOther; varying vec3 vOther;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOther = aOther;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOther;').replace('#include <map_fragment>', `
vec3 land = mix(texture2D(map, vMapUv).rgb, texture2D(map, vec2(vOther.x, vMapUv.y)).rgb, vOther.y);
// Printed ink on matt film is duller than the photograph, and what is far away should stay behind the stones.
land = mix(vec3(dot(land, vec3(.2126, .7152, .0722))), land, .80) * .84 + vec3(.040, .036, .031);
land *= mix(.62, 1., smoothstep(0., .16, vOther.z));
diffuseColor.rgb *= land;`);
  };
  material.customProgramCacheKey = () => 'desert-backdrop-v1';
  const mesh = new THREE.Mesh(geometry, material); mesh.name = 'printed-backdrop';
  // The film keeps the lamps' light inside the case.
  mesh.castShadow = mesh.receiveShadow = true;
  return mesh;
}
