// Default models for moving pieces, loose props, creatures, crystals and the goal. A theme can replace any of
// them: theme.pieces = { mover, prop, actor, crystal, goal }, each (def, kit, mats) -> Object3D | {object, update} | null.
import { THREE, U } from './kit.mjs'; import { uniform } from 'three/tsl';
import { steelie, ink, hopper, mini, glider, gate } from './fx/creatures.mjs'; import { crystal } from './fx/gem.mjs';
import { shapeMesh } from '../sim/shapes.mjs';
import { STRIDE, MODE } from '../sim/sim.mjs';
const wrap = (o) => { if (!o) return null; if (o.isObject3D) return { object: o, update() {} }; if (!o.update) o.update = () => {}; return o; };
export class Pieces {
  constructor(kit, scene, theme, course, mats) {
    this.kit = kit; this.group = new THREE.Group(); scene.add(this.group); const T = theme.pieces || {}, pick = (k, d, base) => wrap((T[k] && T[k](d, kit, mats)) || base(d)), put = (p, pos) => { this.group.add(p.object); if (pos) p.object.position.set(...pos); return p; };
    const shaped = (d) => kit.mesh(kit.geometry(shapeMesh(d.shape)), mats.movers?.[d.mat] || mats[d.mat] || mats.accent), P = kit.plain;
    this.movers = course.movers.map((d) => put(pick('mover', d, shaped), d.pos)); this.props = course.props.map((d) => put(pick('prop', d, shaped), d.pos));
    this.sunLight = scene.children.find((o) => o.isDirectionalLight); const sun = this.sun = uniform(new THREE.Vector3(0.4, 0.85, 0.2)), toys = { steelie, ink, hopper, mini, glider };
    this.actors = course.actors.map((d) => put(pick('actor', d, (a) => (toys[a.kind] || mini)(kit, a, sun))));
    for (const p of [...this.movers, ...this.actors]) p.object.traverse((o) => { o.userData.fade = 0.66; }); // the see-through window never hides them altogether
    this.crystals = course.crystals.map((c) => put(pick('crystal', c, () => crystal(kit, { tint: theme.crystalColor ?? 0x67e6ff, sun })), c));
    this.goal = put(pick('goal', course.goal, (g) => gate(kit, g)), [course.goal.box.x + course.goal.box.w / 2, course.goal.box.y + 0.3, course.goal.box.z + course.goal.box.d / 2]);
    this.course = course; this.q1 = new THREE.Quaternion(); this.q2 = new THREE.Quaternion();
  }
  /** a and b are consecutive simulation frames, f the blend between them. build: assembly progress. */
  update(dt, a, b, f, taken, build) {
    if (this.sunLight) this.sun.value.copy(this.sunLight.position).sub(this.sunLight.target.position).normalize();
    const n = this.course.marbles || 1; let o = 1 + STRIDE * n; const C = this.course, put = (P, defs, kind) => P.forEach((p, i) => {
      const k = o + i * STRIDE, jump = Math.abs(a[k + 1] - b[k + 1]) > 4, g = jump ? 1 : f, O = p.object; O.position.set(a[k] + (b[k] - a[k]) * g, a[k + 1] + (b[k + 1] - a[k + 1]) * g, a[k + 2] + (b[k + 2] - a[k + 2]) * g); O.quaternion.slerpQuaternions(this.q1.fromArray(a, k + 3), this.q2.fromArray(b, k + 3), g);
      const s = b[k + 7], shake = b[k + 8], extra = b[k + 9]; let vis = 1; if (kind === 'mover') { vis = s; if (shake) O.position.x += Math.sin(U.time.value * 60) * 0.05 * shake; } else if (kind === 'actor') vis = s === 0 ? 0 : extra;
      const ord = defs[i].order !== undefined ? (defs[i].order - C.orderRange[0]) / (C.orderRange[1] - C.orderRange[0] || 1) : 1, t = Math.min(1, Math.max(0, (build - ord * 0.85) / 0.3)), e = 1 - (1 - t) ** 3; O.position.y += (1 - e) * 14; if (!p.ownScale) O.scale.setScalar(Math.max(0.0001, (kind === 'mover' ? 0.15 + 0.85 * vis : vis) * e * (kind === 'mover' && vis <= 0.001 ? 0 : 1))); O.visible = vis > 0.001 && t > 0;
      p.update(dt, { mode: s, param: shake, extra, solid: s, shake, build: t });
    });
    put(this.movers, C.movers, 'mover'); o += STRIDE * C.movers.length; put(this.props, C.props, 'prop'); o += STRIDE * C.props.length; put(this.actors, C.actors, 'actor');
    this.crystals.forEach((c, i) => { const v = !taken[i] && build > 1; c.object.visible = v; if (v) { c.object.rotation.y += dt * 1.8; c.object.position.y = C.crystals[i][1] + Math.sin(U.time.value * 2.4 + i) * 0.14; c.update(dt, {}); } }); this.goal.object.visible = build > 0.95; this.goal.update(dt, {});
  }
  dispose() { this.group.removeFromParent(); }
}
