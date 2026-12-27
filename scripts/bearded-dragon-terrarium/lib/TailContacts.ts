import * as THREE from 'three';
import {MeshBVH} from 'three-mesh-bvh';
import {TANK} from './Case';
import {MeshQueries} from './MeshQueries';

export interface TailCollision {
  beginStep?(): void;
  overlapsSolid?(point: THREE.Vector3, radius: number): boolean;
  /** Would a point that stays where it is be left alone? False may mean that this is not known without a closer look. */
  clear?(point: THREE.Vector3, radius: number): boolean;
  touchesSolid?: boolean;
  projectPoint(previous: THREE.Vector3, point: THREE.Vector3, radius: number, normal: THREE.Vector3): boolean;
  projectSegment?(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, pinnedA: boolean, na: THREE.Vector3, nb: THREE.Vector3, link?: number): boolean;
}

const CELL = .006;
/** Coarser cells for free space over the whole hardscape, and the distance within which its surface is looked for. */
const ROOM = .008, FAR = .05;
/** How far a link of the tail may move before the faces round it are looked up anew. */
const DRIFT = .003, UNKNOWN = -1;
/** The faces of one solid that a link of the tail may touch while its ends stay within DRIFT of `a` and `b`. */
interface Round {a: THREE.Vector3; b: THREE.Vector3; reach: number; faces: number[]; /** The one that counted for most the last time. */ worst: number;
  /** Per face: how far it was from the link's skin with the ends at `a` and `b`, or, while that is not known, how often it was looked at in vain, counted down from UNKNOWN. */ clear: Float64Array}
/** Remembered distances in the open: a power of two of them, by places this far apart (m). */
const PLACES = 1 << 13, APART = .0015;

/** Static, world-space colliders. Contacts only push out; they never attract a tail to a surface. */
export class TailContacts implements TailCollision {
  touchesSolid = false;
  /** The sand lies this much lower for the tail of an animal that has been lifted. */
  sunk = 0;
  private solids: {source: THREE.Mesh; mesh: MeshQueries; box: THREE.Box3;
    /** Per cell: a face near it, counted from 1 (0 is unvisited), and how far every point in it is known to be from the surface. */
    faces: Int32Array; clearances: Float64Array; nx: number; ny: number}[];
  /** Bounds of every solid: min x, y, z, max x, y, z. */
  private extents: Float64Array;
  /** Room around every point of a coarse cell, clear of all solids; 0 near or inside one, NaN until first asked for. */
  private room: Float32Array;
  private rooms: THREE.Box3;
  private roomsX: number;
  private roomsY: number;
  private centre = new THREE.Vector3();
  private insideChecks = [new THREE.Vector3(0, 1, 0), new THREE.Vector3(.91, .21, .35).normalize(), new THREE.Vector3(-.35, .31, -.89).normalize()];
  private box = new THREE.Box3();
  private surfacePoint = new THREE.Vector3();
  private axisPoint = new THREE.Vector3();
  private direction = new THREE.Vector3();
  private faceNormal = new THREE.Vector3();
  private hitPoint = new THREE.Vector3();
  private hitNormal = new THREE.Vector3();
  private candidate = new THREE.Vector3();
  private bestPoint = new THREE.Vector3();
  private bestNormal = new THREE.Vector3();
  private escapes = Array.from({length: 8}, (_, i) => new THREE.Vector3(Math.cos(i * Math.PI / 4), 0, Math.sin(i * Math.PI / 4))).concat(new THREE.Vector3(0, 1, 0));
  private samplePoint = new THREE.Vector3();
  private sampleBefore = new THREE.Vector3();
  private sampleNormal = new THREE.Vector3();
  private sampleCorrection = new THREE.Vector3();
  private segmentNormal = new THREE.Vector3();

  constructor(meshes: THREE.Mesh[], private floor: (x: number, z: number) => number, private floorCeiling=Infinity) {
    this.solids = meshes.map(mesh => this.fit(mesh));
    this.extents = this.measured();
    this.rooms = this.solids.reduce((all, {box}) => all.union(box), new THREE.Box3()).expandByScalar(FAR);
    const [nx, ny, nz] = this.rooms.isEmpty() ? [0, 0, 0] : this.rooms.getSize(this.axisPoint).toArray().map(size => Math.ceil(size/ROOM)+1);
    this.roomsX = nx; this.roomsY = ny; this.room = new Float32Array(nx*ny*nz).fill(NaN);
  }

  /** A solid as the tail feels it, for `place`. */
  fit(mesh: THREE.Mesh, known = false) {
    mesh.updateMatrixWorld(true);
    const geometry = mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);
    // Something put in later has a tree of its own already: moved along with it, it need not be built again.
    const own = known && mesh.geometry.boundsTree, tree = own ? MeshBVH.deserialize(MeshBVH.serialize(own as MeshBVH), geometry, {setIndex: false}) : new MeshBVH(geometry);
    if (own) tree.refit();
    geometry.computeBoundingBox();
    const box = geometry.boundingBox!.clone();
    const [nx, ny, nz] = box.getSize(this.axisPoint).toArray().map(size => Math.ceil(size/CELL)+1), cells = nx*ny*nz;
    return {source: mesh, mesh: new MeshQueries(tree, geometry), box, faces: new Int32Array(cells), clearances: new Float64Array(cells), nx, ny};
  }
  private measured() {return Float64Array.from(this.solids.flatMap(({box}) => [...box.min.toArray(), ...box.max.toArray()]));}

  /** Something put into the case for a while; it must not move while it is in. */
  place(solid: ReturnType<TailContacts['fit']>) {this.solids.push(solid); this.changed();}
  remove(mesh: THREE.Mesh) {
    const at = this.solids.findIndex(s => s.source === mesh);
    if (at >= 0) {this.solids.splice(at, 1); this.changed();}
  }
  /** What was known of the room round the solids no longer holds. */
  private changed() {this.extents = this.measured(); this.room.fill(NaN); this.rounds = []; this.far.fill(-1);}

  /** Per link of the tail and solid. A tail at rest, or moving slowly, keeps asking about the same few faces. */
  private rounds: (Round | undefined)[][] = [];
  /** Every face of a solid within `reach` of a-b, in the order of its tree, and some more. */
  private round(link: number, solid: number, a: THREE.Vector3, b: THREE.Vector3, reach: number) {
    const own = this.rounds[link] ??= [], known = own[solid], {mesh} = this.solids[solid];
    if (known && known.reach >= reach && known.a.distanceToSquared(a) < DRIFT * DRIFT && known.b.distanceToSquared(b) < DRIFT * DRIFT) return known;
    const wide = reach + DRIFT + 1e-6, {min, max} = this.around;
    min.set(Math.min(a.x, b.x) - wide, Math.min(a.y, b.y) - wide, Math.min(a.z, b.z) - wide); max.set(Math.max(a.x, b.x) + wide, Math.max(a.y, b.y) + wide, Math.max(a.z, b.z) + wide);
    const faces = mesh.facesNear(a, b, wide, this.around).filter(f => !mesh.beyond(f, a, b, wide));
    return own[solid] = {a: a.clone(), b: b.clone(), reach, faces, worst: known?.worst ?? -1, clear: new Float64Array(faces.length).fill(UNKNOWN)};
  }
  private around = new THREE.Box3();

  /**
   * Points outside a solid, and how far its surface was from each: solid, x, y,
   * z, distance. A point beside one of them is no nearer to the surface than
   * that distance less the step between the two. What rests or moves slowly
   * asks about nearly the same points in every step.
   */
  private far = new Float64Array(PLACES * 5).fill(-1);
  private placeOf(solid: number, p: THREE.Vector3) {
    let h = Math.imul(Math.round(p.x / APART), 0x9e3779b1) ^ Math.imul(Math.round(p.y / APART), 0x85ebca6b) ^ Math.imul(Math.round(p.z / APART) + solid * 977, 0xc2b2ae35);
    h ^= h >>> 15; return (h & PLACES - 1) * 5;
  }
  private remember(k: number, solid: number, p: THREE.Vector3, distance: number) {const {far} = this; far[k] = solid; far[k + 1] = p.x; far[k + 2] = p.y; far[k + 3] = p.z; far[k + 4] = distance;}
  /** Is the ball round `p` known to be clear of that solid? */
  private known(k: number, solid: number, p: THREE.Vector3, radius: number) {
    const {far} = this, room = far[k + 4] - radius - 1e-9;
    if (far[k] !== solid || !(room > 0)) return false;
    const x = p.x - far[k + 1], y = p.y - far[k + 2], z = p.z - far[k + 3];
    return x * x + y * y + z * z < room * room;
  }

  beginStep() {this.touchesSolid = false;}

  /** Static plant clearance, excluding the substrate their roots grow from. */
  overlapsSolid(point: THREE.Vector3, radius = .002) {
    const {extents} = this, {x, y, z} = point, reach = radius+1e-9;
    for(let i=0, k=0;i<this.solids.length;i++, k+=6){
      if(x<extents[k]-reach || x>extents[k+3]+reach || y<extents[k+1]-reach || y>extents[k+4]+reach || z<extents[k+2]-reach || z>extents[k+5]+reach)continue;
      const solid=this.solids[i];
      if(solid.box.distanceToPoint(point)>radius)continue;
      // Only whether the surface is within the radius matters, not how far off it is: loading asks this millions of times.
      if(solid.mesh.closestPoint(point,radius+1e-8) && solid.mesh.distance<radius)return true;
      if(solid.box.containsPoint(point) && this.contains(solid.mesh,point))return true;
    }
    return false;
  }

  /** The box around two points, padded. */
  private bound(a: THREE.Vector3, b: THREE.Vector3, by: number) {
    this.box.min.set(Math.min(a.x, b.x) - by, Math.min(a.y, b.y) - by, Math.min(a.z, b.z) - by);
    this.box.max.set(Math.max(a.x, b.x) + by, Math.max(a.y, b.y) + by, Math.max(a.z, b.z) + by);
  }

  /** A lower bound for the distance from `p` to any solid: 0 when unknown. */
  roomAt(p: THREE.Vector3) {
    const {min, max} = this.rooms;
    if (!(p.x >= min.x && p.x <= max.x && p.y >= min.y && p.y <= max.y && p.z >= min.z && p.z <= max.z)) return 0;
    const i = Math.floor((p.x-min.x)/ROOM), j = Math.floor((p.y-min.y)/ROOM), k = Math.floor((p.z-min.z)/ROOM);
    const cell = i + this.roomsX*(j + this.roomsY*k), known = this.room[cell];
    return known === known ? known : this.room[cell] = this.measureRoom(this.centre.set(i+.5, j+.5, k+.5).multiplyScalar(ROOM).add(min));
  }
  private measureRoom(centre: THREE.Vector3) {
    let nearest = FAR;
    for (const {mesh, box} of this.solids) {
      if (box.distanceToPoint(centre) >= nearest) continue;
      if (mesh.closestPoint(centre, box.containsPoint(centre) ? Infinity : nearest)) nearest = Math.min(nearest, mesh.distance);
      if (box.containsPoint(centre) && this.contains(mesh, centre)) return 0;
    }
    // From the centre to a corner, and a little for rounding.
    return Math.max(0, nearest - ROOM*Math.sqrt(.75) - 1e-6);
  }

  private contains(mesh: MeshQueries, point: THREE.Vector3) {
    // A ray grazing a rough bevel can meet a reversed sliver before the entry
    // face. Require agreement from independent directions before ejecting a
    // point from a volume, especially inside an open arch or concave bowl.
    let inside = 0, outside = 0;
    for (const direction of this.insideChecks) {
      if (mesh.raycastFirst(point, direction) && mesh.normalAlong(direction) > .00001) inside++; else outside++;
      if (inside === 2 || outside === 2) break;
    }
    return inside === 2;
  }

  private exitAboveFloor(mesh: MeshQueries, point: THREE.Vector3, margin: number) {
    let shortest = Infinity;
    for (const direction of this.escapes) {
      if (!mesh.raycastFirst(point, direction) || mesh.normalAlong(direction) <= 0) continue;
      mesh.normal(this.hitNormal);
      this.candidate.set(mesh.x, mesh.y, mesh.z).addScaledVector(this.hitNormal, margin);
      // A side exit can sit just beneath uneven sand. Lift that exit onto the
      // floor and verify it is free instead of ejecting to a distant rock top.
      this.candidate.y=Math.max(this.candidate.y,this.floor(this.candidate.x,this.candidate.z)-this.sunk+margin);
      if(this.contains(mesh,this.candidate))continue;
      const distance = point.distanceToSquared(this.candidate);
      if (distance >= shortest) continue;
      shortest = distance; this.bestPoint.copy(this.candidate); this.bestNormal.copy(this.hitNormal);
    }
    return Number.isFinite(shortest);
  }

  clear(point: THREE.Vector3, radius: number) {
    const margin = radius + .0005, {x, y, z} = point;
    if (!(Math.abs(x) <= TANK.w / 2 - .009 - margin && Math.abs(z) <= TANK.d / 2 - .009 - margin && y >= this.floorCeiling + margin)) return false;
    if (this.roomAt(point) >= margin) return true;
    const {extents} = this;
    for (let i = 0, k = 0; i < this.solids.length; i++, k += 6) {
      if (extents[k] > x + margin || extents[k+3] < x - margin || extents[k+1] > y + margin || extents[k+4] < y - margin || extents[k+2] > z + margin || extents[k+5] < z - margin) continue;
      if (!this.known(this.placeOf(i, point), i, point, margin)) return false;
    }
    return true;
  }

  projectPoint(previous: THREE.Vector3, point: THREE.Vector3, radius: number, normal: THREE.Vector3) {
    let contact = false;
    const skin = 0.0005, margin = radius + skin;
    const mx = TANK.w / 2 - 0.009 - margin, mz = TANK.d / 2 - 0.009 - margin;
    if (point.x < -mx) {point.x = -mx; normal.x += 1; contact = true;}
    if (point.x > mx) {point.x = mx; normal.x -= 1; contact = true;}
    if (point.z < -mz) {point.z = -mz; normal.z += 1; contact = true;}
    if (point.z > mz) {point.z = mz; normal.z -= 1; contact = true;}
    if (contact) this.touchesSolid = true; // glass
    // Most samples are clear of every solid: a ball that holds the whole move
    // meets nothing. For the others build their swept bounds once, rebuilding
    // only when a real contact changes the point.
    const room = this.roomAt(point), near = room < margin || room < margin + previous.distanceTo(point);
    if (near) this.bound(previous, point, margin);
    const {extents, box: {min, max}} = this;
    for (let i = near ? 0 : this.solids.length, k = 0; i < this.solids.length; i++, k += 6) {
      if (extents[k] > max.x || extents[k+3] < min.x || extents[k+1] > max.y || extents[k+4] < min.y || extents[k+2] > max.z || extents[k+5] < min.z) continue;
      const solid = this.solids[i];
      // Catch a moving joint before it tunnels through a thin branch or stone face.
      this.direction.subVectors(point, previous);
      const travel = this.direction.length();
      if (travel > 0.00001) {
        this.direction.divideScalar(travel);
        if (solid.mesh.raycastFirst(previous, this.direction, 0, travel) && solid.mesh.normalAlong(this.direction) < -0.00001) {
          solid.mesh.normal(this.hitNormal);
          point.set(solid.mesh.x, solid.mesh.y, solid.mesh.z).addScaledVector(this.hitNormal, margin);
          normal.add(this.hitNormal); contact = true;
          this.touchesSolid = true;
          this.bound(previous, point, margin);
        }
      }
      // Outside a solid's bounds, only surfaces within the contact radius can
      // matter. Do not traverse distant triangles for a thin toe or tail tip.
      // Keep the wider search inside the bounds so deep overlaps still escape.
      const place = this.placeOf(i, point);
      if (this.known(place, i, point, margin)) continue;
      const inBounds=solid.box.containsPoint(point);
      // (A little farther than it matters, so that the answer serves the next question too.)
      let maximum = inBounds ? .08 : Math.min(.08,margin+.002), cell = -1, cellRadius = 0;
      let known = 0;
      if (inBounds) {
        const x=(point.x-solid.box.min.x)/CELL,y=(point.y-solid.box.min.y)/CELL,z=(point.z-solid.box.min.z)/CELL;
        const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
        cell = ix + solid.nx*(iy + solid.ny*iz);
        known = solid.faces[cell];
        // A ball around a proven exterior point cannot cross the surface before
        // its nearest triangle distance. Subtract the farthest cell corner to
        // obtain a conservative clearance for EVERY point in this cell.
        if(known && solid.clearances[cell]>=margin)continue;
        cellRadius=CELL*Math.hypot(.5+Math.abs(x-ix-.5),.5+Math.abs(y-iy-.5),.5+Math.abs(z-iz-.5));
        if (known) {
          // Any real triangle supplies an upper bound on nearest distance.
          // Seed the exact BVH search with a nearby face; never reuse its answer
          // or approximate the contact, including across edges and concavities.
          maximum = Math.min(maximum, solid.mesh.faceDistance(point, known-1)+1e-8);
        }
      }
      if (!solid.mesh.closestPoint(point, maximum)) {if (!inBounds) this.remember(place, i, point, maximum); continue;}
      const {distance, face} = solid.mesh, n = solid.mesh.normal(this.faceNormal);
      this.direction.subVectors(point, this.hitPoint.set(solid.mesh.x, solid.mesh.y, solid.mesh.z));
      let inside = false;
      if (inBounds && this.direction.dot(n) < -0.00001) {
        // At a concave rim the nearest triangle can face away from a point that
        // is still in free air. Confirm volume occupancy before ejecting it.
        inside = this.contains(solid.mesh, point);
      }
      if(cell>=0){
        let clearance=inside ? 0 : Math.max(0,distance-cellRadius);
        // A reversed bevel may have an outward nearest-face normal even for
        // an interior point. Only volume-confirmed exterior cells can bypass
        // future contact queries, regardless of that face's orientation.
        if(clearance>solid.clearances[cell] && this.contains(solid.mesh,point))clearance=0;
        solid.faces[cell]=face+1;solid.clearances[cell]=Math.max(solid.clearances[cell],clearance);
      }
      if (!inside && distance >= margin) {
        // (An answer beyond `maximum` need not be the nearest there is: only that much is certain.)
        const room = Math.min(distance, maximum);
        if (room > margin + 2e-4 && !(inBounds && this.contains(solid.mesh, point))) this.remember(place, i, point, room);
        continue;
      }
      if (!inside && distance > 0.000001) this.direction.divideScalar(distance);
      else this.direction.copy(n);
      const amount = inside ? margin + distance : margin - distance;
      this.candidate.copy(point).addScaledVector(this.direction, amount);
      // A buried rock/log base is not an available exit. Resolve into free space
      // beside it instead of fighting the sand with alternating down/up pushes.
      if (inside && this.candidate.y < this.floorCeiling + margin && this.candidate.y < this.floor(this.candidate.x, this.candidate.z)-this.sunk + margin && this.exitAboveFloor(solid.mesh, point, margin)) {
        point.copy(this.bestPoint); this.direction.copy(this.bestNormal);
      } else point.addScaledVector(this.direction, amount);
      normal.add(this.direction); contact = true;
      this.touchesSolid = true;
      this.bound(previous, point, margin);
    }
    // Noise-based sand height is expensive. Its known upper bound rejects
    // elevated limb/tail samples without changing any possible ground contact.
    if(point.y < this.floorCeiling + margin){
      const ground = this.floor(point.x, point.z)-this.sunk + margin;
      if (point.y < ground) {point.y = ground; normal.y += 1; contact = true;}
    }
    return contact;
  }

  /** How far a link would have to give way to one face, 0 if not at all; its nearest points are left in `mesh`. */
  private depth(mesh: MeshQueries, face: number, a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, pinnedA: boolean, skin: number) {
    const distance = mesh.segmentDistance(face, a, b), t = mesh.along, radius = THREE.MathUtils.lerp(ra, rb, t) + skin;
    if (distance >= radius) return 0;
    const denominator = (pinnedA ? 0 : 1 - t) * (1 - t) + t * t;
    return denominator < 0.04 ? 0 : Math.min(0.025, (radius - distance) / denominator); // the pelvis is kinematic
  }

  /** How far a face is from the skin of a link that lies as when `round` was made, or a little less: in four pieces, each as thick as its thicker end. */
  private clearance(mesh: MeshQueries, face: number, {a, b}: Round, ra: number, rb: number, from: number) {
    let least = Infinity; const {pieceA: p, pieceB: q} = this;
    for (let i = 0; i < 4; i++) {
      const s = from + (1 - from) * i / 4, t = from + (1 - from) * (i + 1) / 4;
      least = Math.min(least, mesh.segmentDistance(face, p.lerpVectors(a, b, s), q.lerpVectors(a, b, t)) - Math.max(ra + (rb - ra) * s, ra + (rb - ra) * t));
    }
    return least;
  }
  private pieceA = new THREE.Vector3(); private pieceB = new THREE.Vector3();

  /** `link`: which part of the tail it is, if it is asked about again and again. */
  projectSegment(a: THREE.Vector3, b: THREE.Vector3, ra: number, rb: number, pinnedA: boolean, na: THREE.Vector3, nb: THREE.Vector3, link = -1) {
    let contact = false;
    const skin = 0.0007, reach = Math.max(ra, rb) + skin;
    if (this.roomAt(this.samplePoint.addVectors(a, b).multiplyScalar(.5)) > a.distanceTo(b)*.5 + reach + 1e-6) return false;
    this.bound(a, b, reach);
    const {extents, box: {min, max}} = this;
    for (let i = 0, k = 0; i < this.solids.length; i++, k += 6) {
      if (extents[k] > max.x || extents[k+3] < min.x || extents[k+1] > max.y || extents[k+4] < min.y || extents[k+2] > max.z || extents[k+5] < min.z) continue;
      const solid = this.solids[i], {mesh} = solid;
      let round = link >= 0 ? this.round(link, i, a, b, reach) : null, faces: readonly number[] = round?.faces ?? mesh.facesNear(a, b, reach, this.box);
      this.direction.subVectors(b, a);
      const length = this.direction.length();
      // The line can only cross a face whose plane its ends lie on both sides of.
      if (length > .00001 && faces.some(f => {const da = mesh.sideOf(f, a), db = mesh.sideOf(f, b); return !(da > 1e-7 && db > 1e-7 || da < -1e-7 && db < -1e-7);})) {
        this.direction.divideScalar(length);
        if (mesh.raycastFirst(a, this.direction, .00001, length) && mesh.normalAlong(this.direction) < -.00001) {
          // A centre line that crosses a wall must exit on one side as a whole;
          // opposing triangle pushes would otherwise stretch it through the wall.
          mesh.normal(this.direction); this.hitPoint.set(mesh.x, mesh.y, mesh.z);
          const da = this.axisPoint.subVectors(a, this.hitPoint).dot(this.direction);
          const db = this.surfacePoint.subVectors(b, this.hitPoint).dot(this.direction);
          const push = Math.min(.025, reach - Math.min(da, db));
          if (!pinnedA) {a.addScaledVector(this.direction, push); na.add(this.direction);}
          b.addScaledVector(this.direction, push); nb.add(this.direction);
          this.bound(a, b, reach);
          contact = this.touchesSolid = true;
          round = link >= 0 ? this.round(link, i, a, b, reach) : null; faces = round?.faces ?? mesh.facesNear(a, b, reach, this.box);
        }
      }
      let deepest = 0, weightA = 0, weightB = 0, worst = -1;
      // How much the face that counted for most the last time counts for now: whatever is certain to count for less needs no closer look.
      const least = round && round.worst >= 0 ? this.depth(mesh, round.worst, a, b, ra, rb, pinnedA, skin) : 0;
      const moved = round ? Math.sqrt(Math.max(round.a.distanceToSquared(a), round.b.distanceToSquared(b))) + 1e-7 : 0, from = pinnedA ? .2 : 0;
      for (let j = 0; j < faces.length; j++) {
        const face = faces[j], spare = Math.max(least, deepest) * (pinnedA ? .04 : .5);
        // A face that was clear of the link by more than the link has moved since is clear still.
        if (round && round.clear[j] + spare > moved) continue;
        // (A contact counts for the link's radius less its distance at most, times 25 where the link hangs on the hips, twice elsewhere.)
        if (mesh.clearOf(face, a, b, ra + skin, rb + skin, from, spare)) continue;
        const correction = this.depth(mesh, face, a, b, ra, rb, pinnedA, skin);
        if (!correction && round && round.clear[j] <= UNKNOWN && --round.clear[j] < UNKNOWN - 2) round.clear[j] = this.clearance(mesh, face, round, ra + skin, rb + skin, from);
        if (correction <= deepest) continue;
        const {distance} = mesh, t = mesh.along;
        this.surfacePoint.set(mesh.x, mesh.y, mesh.z); this.axisPoint.set(mesh.sx, mesh.sy, mesh.sz);
        this.direction.subVectors(this.axisPoint, this.surfacePoint);
        mesh.faceNormal(face, this.faceNormal);
        if (distance > 0.000001) this.direction.divideScalar(distance);
        else this.direction.copy(this.faceNormal);
        if (this.direction.dot(this.faceNormal) < -.00001 && solid.box.containsPoint(this.axisPoint)) {
          if (this.contains(mesh, this.axisPoint)) this.direction.copy(this.faceNormal);
        }
        deepest = correction; worst = face; weightA = pinnedA ? 0 : 1 - t; weightB = t; this.segmentNormal.copy(this.direction);
      }
      if (round) round.worst = worst;
      if (deepest > 0) {
        // One contact manifold correction per solid/pass avoids neighbouring
        // triangles alternately kicking the same capsule in opposite directions.
        a.addScaledVector(this.segmentNormal, deepest * weightA);
        b.addScaledVector(this.segmentNormal, deepest * weightB);
        this.bound(a, b, reach);
        na.addScaledVector(this.segmentNormal, weightA); nb.addScaledVector(this.segmentNormal, weightB);
        contact = this.touchesSolid = true;
      }
    }
    if (contact) for (const t of [.25, .5, .75]) {
      // A bone can cross a narrow rim with both joints outside the solid. A
      // volume sample selects a real escape through the opening in that case.
      this.samplePoint.lerpVectors(a, b, t); this.sampleBefore.copy(this.samplePoint); this.sampleNormal.set(0, 0, 0);
      this.projectPoint(this.sampleBefore, this.samplePoint, THREE.MathUtils.lerp(ra, rb, t), this.sampleNormal);
      this.sampleCorrection.subVectors(this.samplePoint, this.sampleBefore);
      const wa = pinnedA ? 0 : 1 - t, wb = t, denominator = wa * (1 - t) + wb * t;
      this.sampleCorrection.divideScalar(denominator).clampLength(0, .025);
      a.addScaledVector(this.sampleCorrection, wa); b.addScaledVector(this.sampleCorrection, wb);
      na.addScaledVector(this.sampleNormal, wa); nb.addScaledVector(this.sampleNormal, wb);
    }
    return contact;
  }
}
