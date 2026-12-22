/** Works out the run of muscle fibres (fibreField in fibres.js) away from the page's own thread, so turning the body never waits for it. */
import * as THREE from './vendor/three.module.min.js';
import { fibreField } from './fibres.js?v=b398ed7e95';

self.onmessage = ({ data: { id, position, index, scale, long, thin, tendons } }) => {
  const geometry = new THREE.BufferGeometry(); geometry.setAttribute('position', new THREE.BufferAttribute(position, 3)); geometry.setIndex(new THREE.BufferAttribute(index, 1));
  const done = fibreField(geometry, { geometry, scale: { x: scale }, userData: { axes: { long: new THREE.Vector3(...long), thin: new THREE.Vector3(...thin) } } }, tendons), fibre = done ? geometry.attributes.fibre.array : null;
  self.postMessage({ id, fibre }, fibre ? [fibre.buffer] : []);
};
