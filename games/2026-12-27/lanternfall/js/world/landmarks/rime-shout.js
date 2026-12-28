// The Frozen Shout: somebody called down the crevasse once, and it was cold enough for the sound to stay. Rings of ice stand one behind another round the way through, wider the further it travelled,
// each with its crest curling forward, fine ripples beside it and icicles on its underside. The beat still runs along them; shoot one and it rings.
import { Sculpt, ice, TAU, V, sat, smooth, entrance } from './rime-kit.js';
export function shout(K, p) {
  const { THREE, rnd } = K, N = K.level.nodes[K.zone.id], rings = p.rings || 7, gap = p.gap || 7.2, small = p.small || 9.2, grow = p.grow || 1.7, O = [K.at.x, K.at.y, K.at.z];
  // the way through: in by the first passage, out by the second
  const line = e => (e.a === N.id ? e.pts : [...e.pts].reverse()).map(q => V.sub(q, O)), A = line(N.links[0]), B = N.links[1] ? line(N.links[1]) : A.map(q => V.lerp([0, 0, 0], q, -1)), walk = (P, s) => { for (let i = 1; i < P.length; i++) { const l = V.len(V.sub(P[i], P[i - 1])); if (s <= l) return V.lerp(P[i - 1], P[i], s / l); s -= l; } return P.at(-1); }, way = s => s < 0 ? walk(A, -s) : walk(B, s);
  const S = new Sculpt(THREE), drops = [], hearts = [], first = -(rings - 1) * gap * .5 - 2;
  for (let i = 0; i < rings; i++) {
    const s = first + i * gap, c = way(s), d = V.unit(V.sub(way(s + 7), way(s - 7))), x = V.unit(V.cross(d, [0, 1, 0])), y = V.cross(x, d), R = small + i * grow, w0 = .95 + i * .14, n = 96, w = [], ph = rnd() * 6, br = Array.from({ length: 2 + (i > 3) }, () => [rnd() * TAU, .06 + rnd() * .10]);
    const rad = a => R * (1 + .030 * Math.sin(a * 6 + ph) + .014 * Math.sin(a * 13 + ph * 2)), at = (a, r, z) => V.add(V.add(V.add(c, x, Math.cos(a) * r), y, Math.sin(a) * r), d, z); hearts.push([c, R]);
    // it is broken where another passage goes through, and here and there because it is old
    for (let k = 0; k <= n; k++) { const a = k / n * TAU, q = at(a, rad(a), 0); let g = smooth(7.2, 9.2, K.lane(...q)); for (const [b, l] of br) { const e = Math.abs(((a - b + Math.PI * 3) % TAU) - Math.PI); g *= smooth(l, l + .16, e); } w.push(g); } w[n] = w[0];
    const wide = u => { const f = ((u % 1) + 1) % 1 * n, k = Math.floor(f); return w[k] + (w[(k + 1) % n] - w[k]) * (f - k); }, ring = (r1, k, cols) => S.grid(n * 1.5 | 0, cols, (u, v) => { const a = u * TAU, t = v * TAU, m = w0 * k * wide(u) * (.8 + .3 * Math.sin(a * 5 + ph) + .12 * Math.sin(a * 23)), e = Math.cos(t); return at(a, rad(a) + r1 + m * 1.25 * e, m * (.42 * Math.sin(t) * (1.15 - .5 * e) + .75 * e * e)); }, (u, v) => [.25 + .75 * smooth(.2, .9, Math.cos(v * TAU)), .25 * (1 - wide(u)), i / 8], { skip: u => wide(u) < .03 });
    ring(0, 1, 9); ring(-2.3, .20, 5); ring(2.7, .30, 5); ring(4.3, .15, 4);
    for (let k = 0; k < 26; k++) { const a = rnd() * TAU, m = wide(a / TAU); if (m < .4) continue; const q = at(a, rad(a), .3), l = (.5 + 2.3 * rnd() ** 2) * m * (.7 + i * .12); if (K.lane(q[0], q[1] - l, q[2]) < 6.4) continue; drops.push([q[0], q[1] - w0 * .5 * Math.abs(Math.cos(a)), q[2], l, .10 + l * .055]); }
    for (let k = 0; k < 18; k++) { const u = (k + .5) / 18, a = u * TAU; if (wide(u) > .5 && wide(u - .02) > .3 && wide(u + .02) > .3) K.post(at(a - TAU / 36, rad(a), .3), at(a + TAU / 36, rad(a), .3), w0 * 1.15); }
  }
  const M = ice(K, 'shout', { deep: [.012, .075, .30], pale: [.50, .80, 1], lit: K.look.glow, power: 1.5, frost: .75, scale: .8, uniforms: { uEcho: new THREE.Vector4(0, 1, 0, 0) }, uniformsGLSL: 'uniform vec4 uEcho;', vertex: 'pos+=nrm*sin(vUv.x*150.8)*.55*uEcho.w*exp(-pow(vCol.b*8.-uEcho.z,2.)*1.5);', wave: 'float id=vCol.b*8.; k=.30+2.4*exp(-pow(id-uEcho.x,2.)*2.2)*uEcho.y+3.*uEcho.w*exp(-pow(id-uEcho.z,2.)*1.5);' });
  const uEcho = M.uniforms.uEcho; K.mesh(S.build(), M); const I = new Sculpt(THREE); I.lathe([[0, -1], [.22, -.8], [.42, -.55], [.62, -.25], [1, .06], [.5, .14]], 6, (u, v) => [.15 * (1 - v), v * .35, .4]);
  K.many(I.build(), M, drops.length, (i, o) => { const q = drops[i]; o.position.set(q[0], q[1], q[2]); o.scale.set(q[4], q[3], q[4]); o.rotation.y = i; }, { near: 95 });
  // the heart of it: a light that goes from ring to ring
  const lamp = K.light(0, 0, 0, [.35, .72, 1], .5, 34), at = new THREE.Vector3(), a0 = hearts[0][0], a1 = hearts.at(-1)[0]; K.fill(...a0, K.look.glow, .3); K.fill(...a1, K.look.glow, .3);
  hearts.forEach(([c, R], i) => { if (i % 2) return; for (const s of [1, -1]) K.target(c[0], c[1] + s * R * .96, c[2], 2.6, { hit(n) { uEcho.value.z = i; uEcho.value.w = Math.min(1, uEcho.value.w * .5 + .35 + n * .012); if (wait <= 0) { wait = .35; K.sound('chime-ring', .8, 1.25 - i * .09); K.gfx.wave(K.world(...c), lamp.color, { speed: 40, life: 1.6, strength: .5 }); } } }); }); let wait = 0, x = 0;
  return { update(dt, S) { wait -= dt; const u = uEcho.value; x += dt * 3.6; if (x > rings + 3) x = -2; u.x = x; u.y = .8 + .5 * S.beat; u.w *= Math.exp(-.8 * dt); u.z += dt * .9 * sat(u.w * 4); const k = sat(x / (rings - 1)) * (hearts.length - 1), j = Math.min(hearts.length - 2, Math.floor(k)), c = V.lerp(hearts[j][0], hearts[j + 1][0], k - j); K.world(c[0], c[1] + 4, c[2], at); lamp.pos.copy(at); lamp.power = (x < -1 || x > rings + 1 ? .12 : .42) + 1.2 * u.w; } };
}
