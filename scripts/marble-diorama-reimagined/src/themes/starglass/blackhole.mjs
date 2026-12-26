// A black hole you can look into: light is bent around the horizon inside a unit sphere, through a swirling accretion disc.
import { THREE, U } from './shared.mjs';
import { skyColor } from './sky.mjs';
import { Fn, If, Loop, Break, float, vec2, vec3, vec4, int, positionLocal, cameraPosition, modelWorldMatrix, modelWorldMatrixInverse, normalize, length, dot, cross, mix, smoothstep, exp, abs, mx_noise_float, atan, sin, cos, pow, max, clamp, transformDirection, varying } from 'three/tsl';

/** steps: quality of the bend. rs: horizon radius, r0..r1: accretion disc, all relative to the unit sphere. */
export function blackHoleMaterial(kit, { steps = 44, rs = 0.17, r0 = 0.36, r1 = 0.94, inner = [2.6, 2.1, 1.5], mid = [1.9, 0.62, 0.16], outer = [0.5, 0.08, 0.62], spin = 1, power = 1 } = {}) {
  const m = new THREE.MeshBasicNodeMaterial(); kit.disposables.push(m); const eye = varying(modelWorldMatrixInverse.mul(vec4(cameraPosition, 1)).xyz);
  m.colorNode = Fn(() => {
    const p = positionLocal.toVar(), v = normalize(p.sub(eye)).toVar(), h = cross(p, v), h2 = dot(h, h).toVar(), col = vec3(0).toVar(), keep = float(1).toVar(), dead = float(0).toVar(), mist = vec3(0).toVar(), hitA = vec4(0).toVar(), hitB = vec4(0).toVar(), hits = float(0).toVar(), dt = 2.35 / steps;
    Loop({ start: int(0), end: int(steps), type: 'int' }, () => {
      const r = length(p).toVar(); If(r.lessThan(rs), () => { dead.assign(1); Break(); }); If(r.greaterThan(1.02), () => { Break(); });
      const s = float(dt).mul(clamp(r.mul(1.5), 0.35, 1.15)).toVar(); v.addAssign(p.mul(h2.mul(-1.5 * rs).div(pow(r, 5))).mul(smoothstep(1, 0.72, r)).mul(s)); const q = p.add(normalize(v).mul(s)).toVar();
      // remember where the ray pierces the disc; the first two hits are shaded once, after the march
      If(p.y.mul(q.y).lessThan(0), () => { const x = mix(p, q, p.y.div(p.y.sub(q.y))).toVar(), d = length(x.xz); If(d.greaterThan(r0).and(d.lessThan(r1)).and(hits.lessThan(1.5)), () => { const e = vec4(x.x, x.z, dot(normalize(vec3(x.z, 0, x.x.negate())), normalize(v)), 1); If(hits.lessThan(0.5), () => { hitA.assign(e); }).Else(() => { hitB.assign(e); }); hits.addAssign(1); }); });
      mist.addAssign(vec3(...mid).mul(exp(abs(q.y).mul(-16))).mul(smoothstep(r0 * 0.9, r0 * 1.5, r)).mul(smoothstep(1, 0.5, r)).mul(0.03 * power * 44 / steps)); p.assign(q); v.assign(normalize(v));
    });
    const disc = (e) => {
      const d = length(e.xy).max(0.01).toVar(), k = d.sub(r0).div(r1 - r0).toVar(), a = atan(e.y, e.x).add(U.time.mul(spin).mul(float(0.55).div(pow(d, 1.5)))).add(d.mul(7)).toVar(), u = vec2(cos(a), sin(a)), n = mx_noise_float(vec3(u.mul(2.2), d.mul(15))).mul(0.5).add(mx_noise_float(vec3(u.mul(4.6), d.mul(38).add(3))).mul(0.32)).add(0.55), dens = smoothstep(0, 0.1, k).mul(smoothstep(1, 0.35, k)).mul(smoothstep(0.12, 0.95, n).mul(1.1).add(0.12)).mul(e.w).toVar();
      const c = mix(vec3(...inner), mix(vec3(...mid), vec3(...outer), smoothstep(0.3, 0.95, k)), smoothstep(0, 0.42, k)), dop = pow(e.z.mul(0.42 * Math.sign(spin)).add(1), 2.2); col.addAssign(c.mul(dens).mul(dop).mul(keep).mul(1.35 * power)); keep.mulAssign(float(1).sub(dens.mul(0.8).min(0.92)));
    };
    disc(hitA); disc(hitB); const out = skyColor(normalize(modelWorldMatrix.mul(vec4(v, 0)).xyz), 1); return col.add(mist.mul(float(1).sub(dead))).add(out.mul(keep).mul(float(1).sub(dead)));
  })(); return m;
}
export const holeMesh = (geo, m, r, pos, tilt = [0, 0]) => { const o = new THREE.Mesh(geo, m); o.scale.setScalar(r); o.position.set(...pos); o.rotation.set(tilt[0], 0, tilt[1]); return o; };
