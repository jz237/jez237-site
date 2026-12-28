// Landmarks any hollow may use. `bell` is the worked example: read it before you write your own.
// No imports of three here: K.THREE is the same one. Everything is in metres from K.at; K.size grows with the room.
export function bell(K, p) {
  const { THREE, size } = K, R = 9 * size * (p.wide ?? 1), H = R * 1.55, V2 = (x, y) => new THREE.Vector2(x, y), gold = p.color || K.look.glow2;
  // The profile of a bell, outside then inside, turned on its axis; it hangs from the origin of `swing`
  const out = [[.0, 0], [.30, -.02], [.42, -.10], [.50, -.30], [.56, -.62], [.68, -.92], [.92, -1.22], [1, -1.32], [.96, -1.36], [.84, -1.24], [.60, -.92], [.48, -.60], [.42, -.30], [.30, -.12], [0, -.10]].map(([r, y]) => V2(r * R, y * R));
  const swing = new THREE.Group(), metal = K.metal(p.metal || [.62, .40, .19], p.patina || [.07, .24, .20], { age: .55 }), body = new THREE.Mesh(new THREE.LatheGeometry(out, 40), metal); swing.add(body);
  // two raised bands of light round the skirt, and the clapper: a lantern on a rod
  const lit = K.glow(gold, 2.4, 'bell' + K.zone.id); for (const [r, y, t] of [[.70, -.93, .020], [.95, -1.235, .026]]) { const m = new THREE.Mesh(new THREE.TorusGeometry(r * R, t * R, 6, 40), lit); m.rotation.x = Math.PI / 2; m.position.y = y * R; swing.add(m); }
  const clap = new THREE.Group(), rod = new THREE.Mesh(new THREE.CylinderGeometry(.03 * R, .03 * R, 1.1 * R, 8), metal), heart = new THREE.Mesh(new THREE.IcosahedronGeometry(.19 * R, 1), lit); rod.position.y = -.55 * R; heart.position.y = -1.16 * R; clap.add(rod, heart); swing.add(clap); K.add(swing);
  // four chains up to the roof, wherever that is: one instanced draw, only close by
  const roof = K.roof(0, 0, 0), link = R * .30, n = Math.max(2, Math.ceil(roof / link)); K.many(new THREE.TorusGeometry(link * .5, link * .13, 5, 10), metal, n, (i, o) => { o.position.y = i * link * .78 + link * .3; o.rotation.y = i % 2 * Math.PI / 2; o.scale.set(.7, 1, 1); });
  // solid where it looks solid: the crown and the skirt. Its middle stays open: fly up inside it
  K.post([0, 0, 0], [0, -.55 * R, 0], .42 * R, .5 * R); K.ring(0, -1.12 * R, 0, .84 * R, .16 * R); K.ring(0, -.8 * R, 0, .62 * R, .12 * R); const lamp = K.light(0, -1.2 * R, 0, gold, .5, 30 + R); K.fill(0, -1.5 * R, 0, gold, .35);
  let a = 0, v = 0, ring = 0, wait = 0; // a pendulum: it answers a shot, and the music keeps it from ever standing quite still
  K.target(0, -.75 * R, 0, R * .8, { hit(amount, point) { v += Math.min(.5, .1 + amount * .01) * (point && point.x > K.at.x ? -1 : 1); ring = 1; if (wait <= 0) { wait = .5; K.sound('chime-ring', .8, 6 / Math.max(4, R)); K.gfx.wave(K.world(0, -R, 0), lamp.color, { speed: 38, life: 2, strength: .55 }); } } });
  return { update(dt, S) { wait -= dt; ring *= Math.exp(-.9 * dt); v += (-a * 1.1 - v * .16 + (S.beat - .4) * .012) * dt; a += v * dt; if (a > .45 || a < -.45) { a = Math.sign(a) * .45; v *= -.3; } swing.rotation.z = a; clap.rotation.z = -a * 1.7; lamp.power = .45 + .35 * S.beat + 1.8 * ring; lit.uniforms.uK.value.y = .7 + 2.2 * ring; } };
}
