// The landmarks of The First Bell. Each is one giant thing in one room. They are heavy, and from the village nearly every room is open to the eye somewhere: so what they are made of is noted down here, and drawn only where some of it can be in the picture.
import * as THREE from '../../../vendor/three.module.min.js';
import * as near from './firstbell-near.js'; import * as far from './firstbell-far.js'; import { veil, coarse } from './firstbell-shell.js';
const HEAVY = 1500; // triangles
const light = f => (K, p) => {
  const kept = [], own = Object.create(K); own.add = (m, o) => { kept.push([m, o]); return K.add(m, o); }; own.mesh = (g, m, o) => own.add(new THREE.Mesh(g, m), o); own.many = (g, m, n, put, o) => { const q = K.many(g, m, n, put, o); if (o?.moves && !o.thin) kept.push([q, o]); return q; };
  const api = f(own, p); for (const [root, o] of kept) root.traverse(m => { const g = m.geometry; if (!m.isMesh || !g || m.veiled) return; const n = (g.index ? g.index.count : g.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : 1); if (n < HEAVY) return; m.veiled = true; veil(K, m, { pad: g.wander ?? (o?.moves || root !== m ? 4 : 1), low: g.low ?? (n > 6000 && !m.isInstancedMesh ? coarse(g, g.step ?? .30) : null), at: g.lowAt ?? 62 }); }); return api;
};
export const swing = light(near.swing), ropes = light(near.ropes), village = light(near.village), carousel = light(near.carousel), matches = light(near.matches), globe = light(near.globe), night = light(near.night), cote = light(near.cote);
export const loom = light(far.loom), tea = light(far.tea), nest = light(far.nest), kite = light(far.kite), bell = light(far.bell), morning = light(far.morning);
