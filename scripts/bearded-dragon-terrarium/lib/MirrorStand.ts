import * as THREE from 'three';
import type {LizardBrain} from './LizardBrain';
import {SurfaceKind} from './Surface';
import {BASK} from './Ground';
import {GREENS, GREENS_OPEN, HIDE, WATER, WATER_OPEN} from './Layout';
import {Rival, ROOMY, type Glass} from './Rival';

/** The pane (m), its thickness with the board behind it, and the wooden foot it stands in. */
export const PANE = {w: .24, h: .18, thick: .010, low: .006};
export const FOOT = {w: .232, h: .014, front: .024, back: .034, sunk: .004};
/** Open sand where it may stand. */
const ROOM = {x0: -.45, x1: .40, z0: .05, z1: .46};
/** Nearer than this (m) to its edge no body walks, and up to the second it would rather not. */
const KEEP = .052, SHUN = .13;

export interface Standing extends Glass {y: number}

/** Foot and pane in one closed piece, for feet, tail and eyes; the pane's face lies at z = 0. */
function solid() {
  const {thick, low, h} = PANE, top = low + h, s = new THREE.Shape();
  for (const [i, [z, y]] of ([[FOOT.front, -.012], [FOOT.front, FOOT.h - FOOT.sunk], [0, FOOT.h - FOOT.sunk], [0, top], [-thick, top], [-thick, FOOT.h - FOOT.sunk], [-FOOT.back, FOOT.h - FOOT.sunk], [-FOOT.back, -.012]] as const).entries())
    if (i) s.lineTo(z, y); else s.moveTo(z, y);
  const g = new THREE.ExtrudeGeometry(s, {depth: PANE.w, bevelEnabled: false, steps: 6});
  // (Drawn in z and y, and drawn out along x.)
  return g.translate(0, 0, -PANE.w / 2).applyMatrix4(new THREE.Matrix4().makeBasis(new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, 1, 0), new THREE.Vector3(-1, 0, 0)));
}

/**
 * The mirror as a thing in the case: where there is room for it, solid while it
 * stands, on the walking map, and what the dragon sees in it. (How it looks is
 * in Mirror.ts.)
 */
export class MirrorStand {
  at: Standing | null = null;
  private mesh: THREE.Mesh | null = null;

  constructor(readonly brain: LizardBrain) {}

  /** Metres from a point to the edge of what stands on the sand there; 0 over it. */
  private gap(at: Glass, x: number, z: number) {
    const s = Math.sin(at.yaw), c = Math.cos(at.yaw), dx = x - at.x, dz = z - at.z;
    const along = Math.abs(dx * c - dz * s) - PANE.w / 2, ahead = dx * s + dz * c;
    return Math.hypot(Math.max(0, along), Math.max(0, ahead - FOOT.front, -FOOT.back - ahead));
  }

  /**
   * A place for it: near `wish`, or else where the dragon can come and look; so
   * turned that the dragon can see into it and, if that can be had, `viewer` too.
   */
  choose(wish: {x: number; z: number} | null, viewer: {x: number; z: number}): Standing | null {
    const {rig, nav, surface, insects} = this.brain, I = rig.inputs, body = [rig.snout, ...rig.spinePoints()];
    const tail = Array.from({length: 11}, (_, i) => rig.tailPoint(i)), crickets = insects.available?.() ?? [];
    let best: Standing | null = null, least = Infinity;
    const turned = (yaw: number, to: {x: number; z: number}, from: {x: number; z: number}) => {
      const a = Math.atan2(to.x - from.x, to.z - from.z) - yaw; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a)));
    };
    const spots: [number, number][] = [];
    if (wish) for (const r of [0, .035, .07, .11, .15, .19]) for (let k = 0; k < (r ? 10 : 1); k++) spots.push([wish.x + r * Math.cos(k * Math.PI / 5), wish.z + r * Math.sin(k * Math.PI / 5)]);
    else for (let x = -.36; x <= .34; x += .07) for (let z = .06; z <= .30; z += .06) spots.push([x, z]);
    for (const [sx, sz] of spots) {
      const x = THREE.MathUtils.clamp(sx, ROOM.x0, ROOM.x1), z = THREE.MathUtils.clamp(sz, ROOM.z0, ROOM.z1), from = {x, z};
      if (wish && Math.hypot(x - wish.x, z - wish.z) > .22) continue;
      for (let k = 0; k < 24; k++) {
        const yaw = k * Math.PI / 12 - Math.PI, s = Math.sin(yaw), c = Math.cos(yaw);
        const seen = turned(yaw, I, from), shown = turned(yaw, viewer, from), far = Math.hypot(I.x - x, I.z - z);
        // (The dragon walks up to it anyway; the visitor stays where they are, and would else look at its edge.)
        let cost = 1.1 * Math.max(0, seen - .8) + 1.5 * Math.max(0, shown - .8) + (seen > 1.45 ? 1 : 0) + (shown > 1.45 ? 1 : 0);
        cost += wish ? 7 * Math.hypot(x - wish.x, z - wish.z) : .8 * Math.abs(far - .50) + .25 * Math.abs(x);
        if (cost >= least) continue;
        const at: Standing = {x, z, yaw, y: 0, width: PANE.w, bottom: 0, top: 0};
        // Not on the animal, nor so close that it could not turn away.
        if (body.some(p => this.gap(at, p.x, p.z) < .085) || rig.pawPlaces.some(p => this.gap(at, p.x, p.z) < .04)
          || tail.some(p => this.gap(at, p.x, p.z) < .02) || crickets.some(p => this.gap(at, p.pos.x, p.pos.z) < ((p as {body?: {r?: number}}).body?.r ?? .006) + .008)) continue;
        // Level sand under the whole foot.
        let low = Infinity, high = -Infinity, sand = true;
        for (const u of [-.5, -.25, 0, .25, .5]) for (const v of [-FOOT.back, 0, FOOT.front]) {
          const px = x + c * u * PANE.w + s * v, pz = z - s * u * PANE.w + c * v, h = surface.heightAt(px, pz);
          sand &&= surface.kindAt(px, pz) === SurfaceKind.Ground && surface.topAt(px, pz) - h < .01; low = Math.min(low, h); high = Math.max(high, h);
        }
        if (!sand || high - low > .009) continue;
        // Room before it to stand, facing it and broadside.
        const free = (out: number, side: number) => nav.reachable(x + s * out + c * side, z + c * out - s * side);
        if (!([[.17, 0], [.20, .10], [.20, -.10]] as const).every(([out, side]) => free(out, side))) continue;
        // It likes to look from farther off, but makes do with less; without any place to stand it would never come.
        if (![0, .06, -.06].some(side => free(ROOMY, side))) continue;
        if (!free(.29, 0)) {cost += .5; if (cost >= least) continue;}
        at.y = (low + high) / 2; at.bottom = at.y + PANE.low; at.top = at.bottom + PANE.h;
        if (!surface.visibleFrom(rig.snout, new THREE.Vector3(x + s * .01, at.y + .1, z + c * .01))) {cost += .8; if (cost >= least) continue;}
        least = cost; best = at;
      }
    }
    return best;
  }

  /** Stands it near `wish` (see choose), from wherever it was; null, and nothing changes, if there is no room. */
  bring(wish: {x: number; z: number} | null, viewer: {x: number; z: number}): Standing | null {
    const was = this.at;
    this.lift();
    const at = this.choose(wish, viewer);
    if (at && this.put(at)) return at;
    if (was) this.put(was, true);
    return null;
  }

  /** Stands it there; false if it would cut the dragon off from something. (`again`: where it stood a moment ago.) */
  put(at: Standing, again = false): boolean {
    const {surface, nav, rig} = this.brain, I = rig.inputs;
    this.lift();
    const ways = () => [[I.x, I.z], [BASK.x, BASK.z], [HIDE.x, HIDE.z + .28], [GREENS.x + .19 * GREENS_OPEN, GREENS.z], [WATER.x + .20 * WATER_OPEN, WATER.z]]
      .map(([x, z]) => {const p = nav.nearestWalkable(x, z, nav.mainRegion); return !!p && Math.hypot(p[0] - x, p[1] - z) < .09;});
    const before = ways(), s = Math.abs(Math.sin(at.yaw)), c = Math.abs(Math.cos(at.yaw)), rx = c * PANE.w / 2 + s * .04 + SHUN, rz = s * PANE.w / 2 + c * .04 + SHUN;
    nav.reserve(this, {x0: at.x - rx, x1: at.x + rx, z0: at.z - rz, z1: at.z + rz}, (x, z, was) => {
      const d = this.gap(at, x, z);
      return d < KEEP ? Infinity : d < SHUN ? was + 5 * (1 - (d - KEEP) / (SHUN - KEEP)) : undefined;
    });
    if (ways().some((w, i) => before[i] && !w)) {nav.release(this); return false;}
    const mesh = this.mesh = new THREE.Mesh(solid(), new THREE.MeshBasicMaterial());
    mesh.position.set(at.x, at.y, at.z); mesh.rotation.y = at.yaw; surface.place(mesh, SurfaceKind.Rock);
    this.at = at;
    if (this.brain.rival) {if (!again) this.brain.rival.move(at);} else this.brain.rival = new Rival(at);
    return true;
  }

  private lift() {
    if (!this.mesh) return;
    this.brain.surface.remove(this.mesh); this.brain.nav.release(this); this.mesh.geometry.dispose(); this.mesh = null; this.at = null;
  }
  /** Out of the case. The dragon's excitement dies down in its own time (see step). */
  take() {this.lift(); this.brain.rival?.move(null);}
  /** Once a step: true while there is still something of all this going on. */
  step() {
    if (this.brain.rival?.over) this.brain.rival = null;
    return !!this.mesh || !!this.brain.rival;
  }
}
