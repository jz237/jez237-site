import * as THREE from 'three';
import type {GroundQuery} from './LizardRig';
import {TANK} from './Case';
import {footTransfer,transferEase} from './FootTransfer';

export interface Foothold {point: THREE.Vector3; normal: THREE.Vector3; top: number; /** Nothing between the soles stands proud of a straight, walkable line. */ even?: boolean}

/** What the ground says about one place: whether a sole fits there and the way to it is clear, for whichever shoulder. */
interface Place {y: number; fits: boolean; normal: THREE.Vector3; top: number; even: boolean; touched: boolean}
/** The places already looked at in one search: `key` is all that their answers depend on. */
interface Known {key: number[]; footprint: THREE.Vector3[]; places: Map<number, Place>}
const WALL = new THREE.Vector3(), PAD = new THREE.Vector3(), PADOUT = new THREE.Vector3(), PADN = new THREE.Vector3();

/** A foot commits to a real, reachable patch before leaving its previous patch. */
export class Footholds {
  constructor(private ground: GroundQuery) {}

  support(x: number, z: number, ceiling: number) {
    const out = {y: 0, normal: new THREE.Vector3()};
    if (this.ground.supportAt) return this.ground.supportAt(x, z, ceiling, out);
    out.y = this.ground.heightAt(x, z); this.ground.normalAt(x, z, out.normal); return out;
  }

  /**
   * An animal at rest that would like to shift a paw and finds no better place
   * looks for one again and again. Only its shoulder has moved a hair by then:
   * what was found out about the ground still holds, and is not found out again.
   */
  private recent: Known[] = [];
  private known(key: number[], footprint: THREE.Vector3[]): Known['places'] | null {
    if (this.ground.version === undefined) return null;
    key.push(this.ground.version);
    let at = this.recent.findIndex(k => k.footprint === footprint && k.key.every((v, i) => v === key[i]));
    const k = at < 0 ? {key, footprint, places: new Map<number, Place>()} : this.recent.splice(at, 1)[0];
    this.recent.unshift(k); if (this.recent.length > 8) this.recent.pop();
    return k.places;
  }

  find(...args:Parameters<Footholds['search']>):Foothold|null {
    const search=this.search(...args);let result=search.next();
    while(!result.done)result=search.next();return result.value;
  }

  /** Cooperative search: each yield bounds a candidate's work. The caller can
   * retain planted contacts and continue the search on the next physics tick. */
  *search(wanted: THREE.Vector3, shoulder: THREE.Vector3, reach: number, heading: number,
    side: number, from?: THREE.Vector3, footprint: THREE.Vector3[] = [], fromHeading=heading, maximumHeight=Infinity, footHeading=heading, usable?:(hold:Foothold)=>boolean, maximumLift=.025, sweepCeiling=.055, lift=.012, inward=.009): Generator<void,Foothold|null,unknown> {
    const f = new THREE.Vector3(Math.cos(heading), 0, -Math.sin(heading));
    const right = new THREE.Vector3(-f.z, 0, f.x);
    let best: Foothold | null = null, score = Infinity;
    const contacts = this.ground.tailContacts, tell = () => [wanted.x, wanted.z, heading, reach, fromHeading, footHeading, from ? from.x : NaN, from ? from.y : NaN, from ? from.z : NaN, maximumLift, sweepCeiling, lift].map(v => v !== v ? 1e9 : v);
    let places = this.known(tell(), footprint), version = this.ground.version;
    // Prefer the intended step, then nearby patches. Never invent a contact in air.
    for (const radius of [0, .008, .016, .024, .032, .040, .048, .056, .064, .072]) {
      // Horizontal distance alone is a lower bound on the score. Once it
      // exceeds the best patch, no expensive toe/corridor cast can improve it.
      if(best && radius*radius>score+1e-12)break;
      for (let i = 0; i < (radius ? 24 : 1); i++) {
        yield;
        const angle = i * Math.PI / 12;
        const x = wanted.x + radius * Math.cos(angle), z = wanted.z + radius * Math.sin(angle);
        const support = this.support(x, z, shoulder.y + .035);
        if(support.y>maximumHeight)continue;
        const point = new THREE.Vector3(x, support.y, z);
        const s = point.distanceToSquared(wanted) + Math.abs(point.y - wanted.y) * .006;
        if(s>=score)continue;
        const ankle = point.clone().addScaledVector(support.normal, .0075);
        const extension=ankle.distanceTo(shoulder);
        if (extension > reach * .92 || extension < reach * .31 || support.normal.y < .48) continue;
        if (point.clone().sub(shoulder).dot(right) * side < inward) continue;
        const id = Math.round(radius * 1000) * 32 + i;
        // (A search may be spread over several steps, and the sand be dug meanwhile.)
        if (version !== this.ground.version) {version = this.ground.version; places = this.known(tell(), footprint);}
        let place = places?.get(id);
        if (!place || place.y !== support.y) {
          const before = contacts?.touchesSolid; if (contacts) contacts.touchesSolid = false;
          place = this.look(point, support.y, right, reach, footprint, from, fromHeading, footHeading, maximumLift, sweepCeiling, lift);
          if (contacts) {place.touched = !!contacts.touchesSolid; contacts.touchesSolid = before;}
          places?.set(id, place);
        }
        if (contacts && place.touched) contacts.touchesSolid = true;
        if (!place.fits) continue;
        const {top, even} = place, normal = place.normal.clone();
        const hold={point,normal,top,even};
        if (s < score && (!usable||usable(hold))) {score = s; best = hold;}
      }
      if (best && radius >= .016) break;
    }
    // Prefer a low, clear stride. If none exists, a toe may need to lift over
    // a rock corner even when both soles are on sand. Size that lift to this
    // limb; the rig still checks reach and collision throughout the transfer.
    const higherLift=Math.min(.045,reach*.65);
    if(!best && from && maximumLift<higherLift)return yield* this.search(wanted,shoulder,reach,heading,side,from,footprint,fromHeading,maximumHeight,footHeading,usable,higherLift,sweepCeiling,lift,inward);
    if(!best && from && sweepCeiling>.018&&this.ground.tailContacts){
      const c=Math.cos(fromHeading),s=Math.sin(fromHeading);
      const beneathRoof=[new THREE.Vector3(),...footprint].some(offset=>{
        const x=from.x+c*offset.x+s*offset.z,z=from.z-s*offset.x+c*offset.z;
        const low=this.support(x,z,from.y+.018).y,high=this.support(x,z,from.y+.055).y;
        if(high-low<.025||low>from.y+.004)return false;
        const p=new THREE.Vector3(x,from.y+.0015,z),q=p.clone();
        this.ground.tailContacts!.projectPoint(p,q,.001,new THREE.Vector3());
        return p.distanceTo(q)<.002;
      });
      if(beneathRoof)return yield* this.search(wanted,shoulder,reach,heading,side,from,footprint,fromHeading,maximumHeight,footHeading,usable,higherLift,.018,lift,inward);
    }
    return best;
  }

  /** Is there room for the sole at `point`, and a clear way to it from where the foot stands? */
  private look(point: THREE.Vector3, y: number, right: THREE.Vector3, reach: number, footprint: THREE.Vector3[], from: THREE.Vector3 | undefined, fromHeading: number, footHeading: number, maximumLift: number, sweepCeiling: number, lift: number): Place {
    const no: Place = {y, fits: false, normal: WALL, top: 0, even: false, touched: false}, {x, z} = point;
    const {tailContacts: contacts} = this.ground, height = (x: number, z: number, ceiling: number) => this.support(x, z, ceiling).y;
    // Fit a small sole patch. An edge or a near-vertical face is not a flat foothold.
    const e = .007, l = height(x - e, z, y + .012), r = height(x + e, z, y + .012), b = height(x, z - e, y + .012), t = height(x, z + e, y + .012);
    if (Math.max(l, r, b, t) - Math.min(l, r, b, t) > .016) return no;
    const normal = new THREE.Vector3(l - r, 2 * e, b - t).normalize();
    if (normal.y < .55) return no;
    const blocked = () => {contacts!.projectPoint(PAD, PADOUT.copy(PAD), .001, PADN.set(0, 0, 0)); return PAD.distanceTo(PADOUT) > .002;};
    const fx = Math.cos(footHeading), fz = -Math.sin(footHeading);
    for (const offset of footprint) {
      const dx = fx * offset.x + -fz * offset.z, dz = fz * offset.x + fx * offset.z;
      if (Math.abs(x + dx) > TANK.w / 2 - .014 || Math.abs(z + dz) > TANK.d / 2 - .014) return no;
      const plane = point.y - (normal.x * dx + normal.z * dz) / normal.y;
      if (height(x + dx, z + dz, Math.max(plane, point.y) + .025) > plane + .002) return no;
      if (contacts) {PAD.set(x + dx, plane + .0015, z + dz); if (blocked()) return no;}
    }
    let top = point.y, even = false;
    if (from) {
      // Reach from the shoulder is the limit; a previously tucked foot can
      // descend farther than a fixed riser threshold while the body stays put.
      if (Math.abs(point.y - from.y) > reach * 1.15) return no;
      // Sweep the entire sole-width corridor, not only three centre samples:
      // as far as the first thing that stands too high to be lifted over.
      const n = Math.max(2, Math.ceil(from.distanceTo(point) / .005)), ceiling = Math.max(from.y, point.y) + sweepCeiling, most = Math.max(from.y, point.y) + maximumLift;
      const fromUp = this.support(from.x, from.z, from.y + .012).normal.clone();
      const at = (k: number) => PAD.copy(from).lerp(point, k);
      let proud = 0;
      for (let j = 0; j <= n; j++) for (const lateral of [-.008, 0, .008]) {
        const p = at(j / n).addScaledVector(right, lateral);
        top = Math.max(top, height(p.x, p.z, ceiling)); if (top > most) return no;
      }
      const turn = Math.atan2(Math.sin(footHeading - fromHeading), Math.cos(footHeading - fromHeading));
      for (let j = 0; j <= n; j++) {
        const p = at(j / n), yaw = fromHeading + turn * j / n, c = Math.cos(yaw), s = Math.sin(yaw);
        for (const offset of footprint) {
          const dx = c * offset.x + s * offset.z, dz = -s * offset.x + c * offset.z, h = height(p.x + dx, p.z + dz, ceiling);
          top = Math.max(top, h); if (top > most) return no;
          const k = j / n, nx = fromUp.x + (normal.x - fromUp.x) * k, ny = fromUp.y + (normal.y - fromUp.y) * k, nz = fromUp.z + (normal.z - fromUp.z) * k;
          proud = Math.max(proud, h - (p.y - (nx * dx + nz * dz) / Math.max(.4, ny)));
        }
      }
      even = proud < .005 && Math.abs(point.y - from.y) <= Math.hypot(point.x - from.x, point.z - from.z) * .8 + .004;
      if (sweepCeiling < .055) {
        // A ledge above an already planted toe is a roof, not necessarily
        // a riser to climb. Validate a low withdrawal against solid meshes
        // before accepting a support below that roof. A wall still rejects
        // the complete toe fan throughout its actual raised transfer.
        if (!contacts) return no;
        for (let j = 0; j <= Math.max(12, n * 2); j++) {
          const phase = j / Math.max(12, n * 2), p = footTransfer(from, point, top, phase, lift), k = transferEase(phase);
          const yaw = fromHeading + turn * k, c = Math.cos(yaw), s = Math.sin(yaw), up = fromUp.clone().lerp(normal, k).normalize();
          for (const offset of [new THREE.Vector3(), ...footprint]) {
            const dx = c * offset.x + s * offset.z, dz = -s * offset.x + c * offset.z;
            PAD.set(p.x + dx, p.y - (up.x * dx + up.z * dz) / Math.max(.4, up.y) + .0015, p.z + dz); if (blocked()) return no;
          }
        }
      }
    }
    return {y, fits: true, normal, top, even, touched: false};
  }
}
