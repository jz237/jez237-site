// The Kinsong: hold one of the choir in your light and it sings with you for a while. STUB, see arms-far.js for what the flag means.
import * as THREE from '../../vendor/three.module.min.js';
export const heavies = [{ id: 'kinsong', name: 'Kinsong', short: 'KIN', color: new THREE.Color(1, .92, .50), start: 1, max: 3, wait: .5, stub: true }];
export const relics = {};
export function create(kit) { return { kinsong: { ready: () => true, fire: () => false, step() { }, clear() { } } }; }
