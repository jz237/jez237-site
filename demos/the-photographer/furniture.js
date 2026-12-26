// Market Street, June 1946. All dimensions in metres; clocks keep street time.
import * as THREE from 'three';
import {aperture} from './focal.js';
import {stringLine} from './overhead.js';
import { Forge, lighting } from './furniture-casting.js';
import { printShop } from './furniture-press.js';
import { standards, trolleyWire, regulator, escapement } from './furniture-line.js';
import { sidewalk, flock } from './furniture-market.js';
import { florist } from './florist.js';

export function makeFurniture(scene, atlas = printShop()) {
  const street = new THREE.Group();
  street.name = 'Market St. • municipal works';
  const paint = new THREE.MeshPhongMaterial({
    map: atlas.map, vertexColors: true, shininess: 24, specular: 0x191916
  });
  const body = new Forge(atlas), glass = new Forge(atlas);
  const { shade, light, lightUp } = lighting(street, glass);
  const obstacles = [], faces = [];
  function place(x, z, r, yaw, build) {
    obstacles.push({ x, z, r });
    shade(x, z, r);
    if (build) body.at(x, .15, z, yaw, build);
  }
  function cast(name, shadows = true) {
    const mesh = new THREE.Mesh(body.finish(), paint);
    mesh.name = name;
    mesh.castShadow = shadows;
    mesh.receiveShadow = shadows;
    aperture(mesh,7.6);
    street.add(mesh);
  }

  const poles = [3, -13, -29, -45, -61, -77];
  const {lay,hang}=stringLine();
  const aprons=[[19,35,51],[-109,-125,-141]];
  const detail = standards(street, body, paint, poles.concat(...aprons));
  for (const [i, z] of poles.entries()) {
    for (const s of [-1, 1]) {
      place(s * 6.91, z, .228);
      light(s * 6.91, z);
    }
    trolleyWire(body, z, i, lay);
    if (i % 2 || i === poles.length-1) cast('Cross wires • span '+i, false);
  }
  // Continue into the distant blocks. The far wire begins on the
  // surviving shore and the near one is attached to the existing line.
  for(const [i,span] of aprons.entries()){
    for(let j=0;j<span.length;j++){
      const z=span[j];
      for(const s of [-1,1])light(s*6.91,z);
      trolleyWire(body,z,-1,lay,i?(span[j-1]??-96):z+16)
    }
    cast('End spans '+i,false);
    // Let the diminishing tails disappear into the photographic haze.
    const end=span.at(-1);
    const start=end+(i?0:16);
    for(let n=0;n<9;n++){
      const a=start+(i?-1:1)*n*3,d=i?-3:3;
      lay(0x523c31,[0,5.45,a],[0,5.45,a+d],.016*(1-n/8.42))
    }
  }
  hang(street);
  const regulators=[[7.17, -9.75, -.39], [-7.11, -35.62, .32]];
  for (const [x, z, yaw] of regulators) {
    place(x, z, .315, yaw, () => regulator(body, faces, x > 0));
    cast('Street regulator • '+(x > 0 ? 'east' : 'west'));
  }
  sidewalk(body, place, cast, shade);
  const carnations=florist(street);
  const tick = escapement(street, body, paint, faces);
  const peck = flock(street, body, paint, shade);
  const glow = lightUp();
  scene.add(street);

  let age = 0, previous = 0;
  const start = new THREE.Vector3(0, 1.6, 4);
  function update(t, restored = 1, eye = start, field = 61, camera) {
    // Accumulate the revived fraction, not t * restored (which would jump).
    if (t < previous) age = 0;
    age += Math.max(0, t - previous) * restored;
    previous = t;
    detail(eye,field,camera);carnations(eye,field);
    tick(age);
    peck(age, eye);
    glow(eye, restored, camera);
  }
  update(0, 0);
  return { update, obstacles, regulators, get elapsed(){return age} };
}
