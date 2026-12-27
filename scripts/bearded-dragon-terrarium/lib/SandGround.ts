import * as THREE from 'three';
import {TANK} from './Case';
import {groundHeight, poolDistance} from './Ground';
import {mulberry32} from './Textures';
import type {CellRect} from './SandBed';
import {SandTracks, trackTexel} from './SandTracks';
import {SandSite, drift, type Stand} from './SandSite';
import type {SandUniforms} from './SandMaterial';
import type {Surface} from './Surface';

const CELL = .004, NX = Math.round((TANK.w - .012) / CELL), NZ = Math.round((TANK.d - .012) / CELL);
/** Below the case's bottom rail and tray edge, so the sand has no visible underside. */
const SKIRT = .042;

/** Loose grains stand this far above the firm level that carries the feet, so toes and claws press in instead of hovering. */
export const LOOSE_TOP = .001;

/** The sand as seen: just above where the feet meet it, blown up a little against the glass and banked under the water bowl's rounded foot. */
function shownHeight(x: number, z: number) {
  const bank = 1 - THREE.MathUtils.smoothstep(poolDistance(x, z), 0, .18), level = poolDistance(x, z) < 0 ? .0765 : groundHeight(x, z);
  return level + (.0765 - level) * bank + LOOSE_TOP + drift(Math.min(NX * CELL / 2 - Math.abs(x), NZ * CELL / 2 - Math.abs(z)));
}

/**
 * The visible sand. Its vertices are the Surface's own cells (one in from the
 * edge), so a dug hollow is drawn in exactly the shape the paws and belly meet.
 * A skirt closes it at the glass.
 */
export class SandGround {
  readonly mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  readonly skirt: THREE.Mesh;
  private base: Float32Array;
  private shade: Float32Array;
  private version = 0;
  private pebbles?: {mesh: THREE.InstancedMesh; spots: THREE.Vector3[]};
  /** Ripples, prints and grooves, once the hardscape is known. */
  tracks?: SandTracks;
  private turned?: Float32Array;
  private full: THREE.BufferAttribute;
  private sparse?: THREE.BufferAttribute;

  constructor(material: THREE.MeshStandardMaterial, cut: THREE.Material = material.clone()) {
    const g = new THREE.PlaneGeometry(NX * CELL, NZ * CELL, NX, NZ).rotateX(-Math.PI / 2);
    this.full = g.index!;
    const p = g.attributes.position, random = mulberry32(77);
    this.base = new Float32Array(p.count); this.shade = new Float32Array(p.count);
    for (let k = 0; k < p.count; k++) {
      this.base[k] = shownHeight(p.getX(k), p.getZ(k)); this.shade[k] = .62 + random() * .24;
      p.setY(k, this.base[k]);
    }
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(p.count * 3).fill(1), 3));
    for (const name of ['position', 'normal', 'color']) (g.attributes[name] as THREE.BufferAttribute).setUsage(THREE.DynamicDrawUsage);
    g.computeBoundingSphere(); g.boundingSphere!.radius += .01;
    // The skirt has a material of its own, without marks or the shading of loosened sand.
    this.skirt = new THREE.Mesh(this.skirtGeometry(), cut);
    this.skirt.receiveShadow = this.skirt.castShadow = true;
    material.vertexColors = true;
    this.mesh = new THREE.Mesh(g, material); this.mesh.receiveShadow = true;
    this.normals(0, 0, NX, NZ);
    // Pointer rays test a coarse undug copy: a few millimetres do not matter to them.
    const coarse = new THREE.PlaneGeometry(NX * CELL, NZ * CELL, Math.round(TANK.w / .02), Math.round(TANK.d / .02)).rotateX(-Math.PI / 2), c = coarse.attributes.position;
    for (let k = 0; k < c.count; k++) c.setY(k, shownHeight(c.getX(k), c.getZ(k)));
    const pick = new THREE.Mesh(coarse, material);
    this.mesh.raycast = (ray, hits) => pick.raycast(ray, hits);
  }

  /** Fits the picture to what stands in the sand and opens it to tracks: at most `budget` texels of them. */
  settle(surface: Surface, budget: number, stands: readonly Stand[] = []) {
    const site = new SandSite(surface, stands), p = this.mesh.geometry.attributes.position, w = NX * CELL, d = NZ * CELL;
    for (let k = 0; k < p.count; k++) {this.base[k] += site.bank(p.getX(k), p.getZ(k)); p.setY(k, this.base[k]);}
    p.needsUpdate = true; this.normals(0, 0, NX, NZ);
    const plot = {x0: -w / 2, z0: -d / 2, w, d}, tracks = this.tracks = new SandTracks(plot, trackTexel(plot, budget), (x, z) => site.distance(x, z) > .0035, (x, z) => 1 - Math.min(1, Math.max(0, Math.min(site.distance(x, z), w / 2 - Math.abs(x), d / 2 - Math.abs(z)) - .015) / .05));
    this.turned = surface.sand.loose.slice();
    const uniforms = this.mesh.material.userData.sand as SandUniforms | undefined;
    if (!uniforms) return tracks;
    uniforms.uTracks.value = tracks.texture; uniforms.uSite.value = site.texture;
    uniforms.uTrackMap.value.set(plot.x0, plot.z0, tracks.width, tracks.depth); uniforms.uTrackTexel.value.set(1 / tracks.nx, 1 / tracks.nz);
    uniforms.uSiteMap.value.set(-TANK.w / 2, -TANK.d / 2, site.width, site.depth);
    return tracks;
  }

  /** Off for a slow graphics processor: half the texture reads for the grain. */
  set fine(on: boolean) {
    for (const m of [this.mesh.material, this.skirt.material as THREE.Material]) {const u = m.userData.sand as SandUniforms | undefined; if (u) u.uFine.value = on ? 1 : 0;}
  }

  /** Off for a slow or small display: every second row and column of the same vertices. */
  set dense(on: boolean) {
    const g = this.mesh.geometry;
    if (!on && !this.sparse) {
      const index: number[] = [], n = NX + 1;
      for (let j = 0; j < NZ; j += 2) for (let i = 0; i < NX; i += 2) {
        const a = j * n + i, b = j * n + Math.min(NX, i + 2), c = Math.min(NZ, j + 2) * n + i, d = c + b - a;
        index.push(a, c, b, c, d, b);
      }
      this.sparse = new THREE.BufferAttribute(new Uint32Array(index), 1);
    }
    g.setIndex(on ? this.full : this.sparse!);
  }

  /** Scattered stones that sit on the sand and follow it down. */
  carry(mesh: THREE.InstancedMesh, spots: THREE.Vector3[]) {this.pebbles = {mesh, spots};}

  /** Redraws whatever has been dug since the last picture; one comparison when nothing has. */
  update(surface: Surface) {
    const bed = surface.sand, r = bed.dirty;
    if (bed.version === this.version) return;
    this.version = bed.version;
    if (!r) return;
    bed.clean();
    this.turnOver(surface, r)?.();
    // Mesh vertex (i, j) is surface cell (i + 1, j + 1).
    const i0 = Math.max(0, r.i0 - 1), j0 = Math.max(0, r.j0 - 1), i1 = Math.min(NX, r.i1 - 1), j1 = Math.min(NZ, r.j1 - 1);
    const {position: p, color} = this.mesh.geometry.attributes, n = NX + 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const k = j * n + i, cell = (j + 1) * bed.nx + i + 1, shade = 1 + (this.shade[k] - 1) * bed.loose[cell];
      p.setY(k, this.base[k] + bed.offset[cell]);
      color.setXYZ(k, shade, shade * (1 - .03 * bed.loose[cell]), shade * (1 - .09 * bed.loose[cell])); // damper underneath
    }
    this.normals(Math.max(0, i0 - 1), Math.max(0, j0 - 1), Math.min(NX, i1 + 1), Math.min(NZ, j1 + 1));
    for (const a of [p, color]) this.upload(a as THREE.BufferAttribute, j0, j1);
    const stones = this.pebbles;
    if (!stones) return;
    const m = stones.mesh.instanceMatrix, x0 = bed.x0 + r.i0 * bed.cell, x1 = bed.x0 + r.i1 * bed.cell, z0 = bed.z0 + r.j0 * bed.cell, z1 = bed.z0 + r.j1 * bed.cell;
    stones.spots.forEach((s, i) => {
      if (s.x < x0 || s.x > x1 || s.z < z0 || s.z > z1) return;
      m.array[i * 16 + 13] = s.y + bed.offsetAt(s.x, s.z); m.needsUpdate = true;
    });
  }

  /** What was dug since the last picture, to be wiped clear of prints by calling the result, before others are made there. */
  freshlyDug(surface: Surface) {return surface.sand.dirty && this.turnOver(surface, surface.sand.dirty);}

  /** Freshly dug or heaped sand carries no old prints. */
  private turnOver({sand: bed}: Surface, r: CellRect) {
    const seen = this.turned, tracks = this.tracks;
    if (!seen || !tracks) return null;
    const {nx, cell, x0, z0} = bed, fresh = new Map<number, number>();
    let i0 = Infinity, j0 = Infinity, i1 = -1, j1 = -1;
    for (let j = r.j0; j <= r.j1; j++) for (let i = r.i0; i <= r.i1; i++) {
      const k = j * nx + i, more = bed.loose[k] - seen[k];
      if (more <= .02 && more >= 0) continue; // a little at a time adds up
      seen[k] = bed.loose[k];
      if (more <= 0) continue;
      fresh.set(k, more); i0 = Math.min(i0, i); i1 = Math.max(i1, i); j0 = Math.min(j0, j); j1 = Math.max(j1, j);
    }
    if (i1 < 0) return null;
    return () => tracks.turnOver(x0 + (i0 - 1) * cell, z0 + (j0 - 1) * cell, x0 + (i1 + 1) * cell, z0 + (j1 + 1) * cell, (x, z) => {
      const a = (x - x0) / cell, b = (z - z0) / cell, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, k = j * nx + i, at = (n: number) => fresh.get(n) ?? 0;
      return 1.6 * ((at(k) * (1 - u) + at(k + 1) * u) * (1 - v) + (at(k + nx) * (1 - u) + at(k + nx + 1) * u) * v);
    });
  }

  private upload(a: THREE.BufferAttribute, j0: number, j1: number) {
    a.addUpdateRange(j0 * (NX + 1) * 3, (j1 - j0 + 1) * (NX + 1) * 3); a.needsUpdate = true;
  }

  private normals(i0: number, j0: number, i1: number, j1: number) {
    const {position: p, normal} = this.mesh.geometry.attributes, n = NX + 1;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const a = Math.max(0, i - 1), b = Math.min(NX, i + 1), c = Math.max(0, j - 1), d = Math.min(NZ, j + 1);
      // The lamps stand overhead and flatten a hollow a few millimetres deep, so dug slopes are lit as if steeper.
      const h = (k: number) => p.getY(k) + (p.getY(k) - this.base[k]) * .8;
      const x = (h(j * n + a) - h(j * n + b)) / ((b - a) * CELL), z = (h(c * n + i) - h(d * n + i)) / ((d - c) * CELL), l = Math.hypot(x, 1, z);
      normal.setXYZ(j * n + i, x / l, 1 / l, z / l);
    }
    this.upload(normal as THREE.BufferAttribute, j0, j1);
  }

  /** The cut face of the sand behind each pane; its top edge is never dug. */
  private skirtGeometry() {
    const w = NX * CELL / 2, d = NZ * CELL / 2, position: number[] = [], normal: number[] = [], uv: number[] = [], index: number[] = [];
    for (const [ax, az, bx, bz, count] of [[-w, d, w, d, NX], [w, d, w, -d, NZ], [w, -d, -w, -d, NX], [-w, -d, -w, d, NZ]]) {
      const start = position.length / 3, length = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / length, nz = (bx - ax) / length;
      for (let i = 0; i <= count; i++) {
        const x = ax + (bx - ax) * i / count, z = az + (bz - az) * i / count, y = shownHeight(x, z);
        for (const h of [y, SKIRT]) {
          position.push(x, h, z); normal.push(nx, 0, nz);
          uv.push((length * i / count) / (2 * w), h / (2 * d));
        }
        const k = start + i * 2;
        if (i < count) index.push(k, k + 1, k + 2, k + 2, k + 1, k + 3);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(index);
    return g;
  }
}
