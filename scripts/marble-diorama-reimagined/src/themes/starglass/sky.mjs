// Deep space: a nebula painted once into a texture, crisp procedural stars on top, and the light it throws on glass and brass.
import { THREE, U, S, hash33 } from './shared.mjs';
import { Fn, float, vec2, vec3, vec4, color, uv, texture, equirectUV, equirectDirection, normalize, positionLocal, mx_fractal_noise_float, mx_noise_float, mix, smoothstep, abs, dot, exp, length, fract, floor, step, sin, pow, max } from 'three/tsl';

/** Radiance of the nebula in a direction (no stars). */
export const nebula = Fn(([d]) => {
  const w = vec3(mx_fractal_noise_float(d.mul(1.6).add(3.1), 3), mx_fractal_noise_float(d.mul(1.6).add(11.7), 3), mx_fractal_noise_float(d.mul(1.6).add(23.9), 3)).toVar();
  const q = d.add(w.mul(0.55)).toVar(), cloud = mx_fractal_noise_float(q.mul(1.9), 6).mul(0.5).add(0.5).toVar(), wisps = float(1).sub(abs(mx_fractal_noise_float(q.mul(3.4).add(7.7), 5))).pow(5).toVar(), veil = mx_fractal_noise_float(q.mul(1.1).add(41), 4).mul(0.5).add(0.5).toVar();
  const axis = normalize(vec3(0.42, 0.72, -0.55)), lane = dot(d, axis).add(w.x.mul(0.22)).toVar(), milk = exp(lane.mul(lane).mul(-7)).toVar(), dust = smoothstep(0.42, 0.75, mx_fractal_noise_float(d.mul(vec3(4.2)).add(w.mul(1.1)), 5).mul(0.5).add(0.5)).mul(exp(lane.mul(lane).mul(-26)));
  const teal = vec3(0.012, 0.115, 0.175), blue = vec3(0.022, 0.05, 0.2), plum = vec3(0.17, 0.03, 0.2), rose = vec3(0.42, 0.075, 0.17), gold = vec3(0.62, 0.32, 0.11);
  const c = vec3(0.0022, 0.003, 0.0095).toVar(); c.addAssign(mix(blue, teal, smoothstep(0.35, 0.65, veil)).mul(smoothstep(0.42, 0.95, cloud)).mul(1.25)); c.addAssign(mix(plum, rose, smoothstep(0.5, 0.9, veil)).mul(smoothstep(0.5, 0.95, veil.mul(0.6).add(cloud.mul(0.5)))).mul(milk.mul(0.8).add(0.35)).mul(1.1));
  c.addAssign(wisps.mul(smoothstep(0.45, 0.85, cloud)).mul(mix(teal.mul(2.1), rose.mul(1.3), smoothstep(0.4, 0.62, veil))).mul(0.8)); c.addAssign(gold.mul(pow(milk.mul(smoothstep(0.4, 0.86, cloud)), 2)).mul(0.62)); return max(c.mul(float(1).sub(dust.mul(0.85))), 0);
});
/** Crisp stars in a direction, two sizes. */
export const starField = Fn(([d]) => {
  const layer = (s, amount, size, seed) => { const p = d.mul(s), c = floor(p), h = hash33(c.add(seed)), g = hash33(c.add(seed + 57.3)), l = length(fract(p).sub(0.5).sub(h.sub(0.5).mul(0.6))), tint = mix(vec3(0.55, 0.75, 1.25), vec3(1.3, 0.85, 0.5), g.y.mul(g.y)); return tint.mul(step(g.x, amount)).mul(exp(l.mul(l).negate().div(size * size))).mul(g.z.mul(g.z).mul(g.z).mul(2.6).add(0.1)).mul(sin(U.time.mul(g.y.mul(2.5).add(0.6)).add(g.z.mul(40))).mul(0.22).add(0.78)); };
  return layer(70, 0.34, 0.075, 3).add(layer(26, 0.17, 0.05, 19).mul(2.4));
});

let nebulaTex = null; const skyTexNode = texture(new THREE.Texture());
/** What you see looking in a direction. */
export const skyColor = (d, stars = 1) => { const c = skyTexNode.sample(equirectUV(d)).rgb; return stars ? pow(c, vec3(1.18, 1.12, 1.1)).mul(vec3(0.44, 0.46, 0.55)).add(starField(d).mul(stars)) : c; };

export function makeSky(kit) {
  const r = kit.renderer, rt = new THREE.RenderTarget(2048, 1024, { type: THREE.HalfFloatType, depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, wrapS: THREE.RepeatWrapping }); rt.texture.wrapS = THREE.RepeatWrapping; rt.texture.generateMipmaps = false;
  const m = new THREE.NodeMaterial(); m.fragmentNode = vec4(nebula(equirectDirection(uv())), 1); const q = new THREE.QuadMesh(m), was = r.getRenderTarget(), tone = r.toneMapping; r.toneMapping = THREE.NoToneMapping; r.setRenderTarget(rt); q.render(r); r.setRenderTarget(was); r.toneMapping = tone; m.dispose();
  nebulaTex = rt.texture; skyTexNode.value = nebulaTex; kit.disposables.push(rt);
  // image-based light: the nebula, brightened, plus studio lamps that never show in the picture
  const s = new THREE.Scene(), bg = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide }); bg.colorNode = Fn(() => { const d = normalize(positionLocal), sheen = exp(length(d.sub(normalize(vec3(-0.55, 0.62, -0.55)))).pow(2).mul(-5)); return skyColor(d, 0).mul(3.4).add(vec3(0.1, 0.17, 0.32).mul(sheen).mul(1.5)).add(vec3(0.012, 0.016, 0.035)); })(); s.add(new THREE.Mesh(new THREE.SphereGeometry(50, 64, 32), bg));
  const lamp = (dir, w, h, c, p) => { const b = new THREE.MeshBasicNodeMaterial({ side: THREE.DoubleSide }); b.colorNode = color(c).mul(p); const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), b); o.position.set(...dir).normalize().multiplyScalar(30); o.lookAt(0, 0, 0); s.add(o); };
  lamp([-0.2, 1, 0.3], 13, 9, 0xe8f1ff, 9); lamp([1, 0.45, -0.35], 5, 22, 0x7fd0ff, 7); lamp([-0.5, 0.3, 1], 18, 4, 0xffc58a, 8); lamp([0.9, 0.2, 0.8], 8, 12, 0xb793ff, 4.5); lamp([0, -1, 0.1], 26, 26, 0x2a3a8a, 1.1);
  const p = new THREE.PMREMGenerator(r), e = p.fromScene(s, 0.015, 0.1, 100); kit.disposables.push(e);
  return { env: e.texture, background: skyColor(normalize(positionLocal)) };
}
