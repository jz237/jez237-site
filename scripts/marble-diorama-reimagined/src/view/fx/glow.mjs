// One invisible light that ties the marbles to the world. On every lit surface it adds, analytically and per pixel:
// a contact shadow under each ball, the coloured caustic that sunlight makes through glass, the glow of galaxies,
// opals and crystals, and short flashes from effects. Being a light, it follows slopes, walls and moving pieces.
import { THREE } from '../kit.mjs';
import { uniform, float, vec3, vec4, positionWorld, normalWorld, diffuseContribution, clamp, smoothstep, dot, length, exp, max, abs, mix, cross, step, If, mx_noise_float } from 'three/tsl';
import { R } from '../marble/optics.mjs';
const v3 = () => uniform(new THREE.Vector3()), v4 = () => uniform(new THREE.Vector4());
export const FLASHES = 3, GEMS = 3, BALLS = 3;
export class GlowLight extends THREE.Light {
  constructor(balls = 1) {
    super(0xffffff, 1); this.isGlowLight = true; this.type = 'GlowLight'; this.sun = v3(); this.sunColor = v3(); this.sun.value.set(0, 1, 0);
    this.balls = Array.from({ length: balls }, () => ({ pos: v4(), quat: v4(), caustic: v4(), glow: v3(), lit: 1 })); this.flash = Array.from({ length: FLASHES }, () => ({ pos: v4(), color: v3(), base: new THREE.Color(), power: 0, decay: 5 })); this.gems = Array.from({ length: GEMS }, () => ({ pos: v3(), color: v3() })); this.next = 0;
  }
  /** Brief coloured light: position [x,y,z], colour, strength, reach in units, decay per second. */
  pop(p, color, power = 3, reach = 3, decay = 5) { const f = this.flash[this.next++ % FLASHES]; f.pos.value.set(p[0], p[1], p[2], reach); f.base.set(color); f.power = power; f.decay = decay; }
  tick(dt) { for (const f of this.flash) { f.power *= Math.exp(-f.decay * dt); if (f.power < 0.004) f.power = 0; f.color.value.set(f.base.r * f.power, f.base.g * f.power, f.base.b * f.power); } }
}
class GlowLightNode extends THREE.AnalyticLightNode {
  static get type() { return 'GlowLightNode'; }
  setup(builder) {
    const { reflectedLight, ambientOcclusion } = builder.context; if (!reflectedLight) return; const L = this.light, P = positionWorld, N = normalWorld, sum = vec3(0).toVar(), S = L.sun;
    for (const b of L.balls) {
      const d = P.sub(b.pos.xyz).toVar(), l = length(d).toVar();
      If(l.lessThan(3.4).and(l.greaterThan(R * 1.012)).and(b.pos.w.greaterThan(0.01)), () => {
        const to = d.div(l).negate(), face = clamp(dot(N, to), 0, 1), on = b.pos.w;
        ambientOcclusion.mulAssign(face.mul(clamp(float(R).div(l), 0, 1).pow(2.2)).mul(0.86).mul(on).oneMinus()); // sky hidden by the ball
        const along = dot(d, S).negate().toVar(), perp = length(d.add(S.mul(along))).toVar(), soft = along.mul(0.05).add(0.02), shade = smoothstep(float(R).add(soft), float(R).sub(soft), perp).mul(step(0, along)).mul(smoothstep(1.7, 0.9, along)).mul(on).toVar();
        reflectedLight.directDiffuse.mulAssign(shade.oneMinus()); reflectedLight.directSpecular.mulAssign(shade.oneMinus()); // exact shadow near the contact, where shadow maps leak
        const spread = abs(along.sub(0.8)).mul(0.42).add(0.075), nl = clamp(dot(N, S), 0, 1), q = b.quat, turned = d.div(l).add(cross(q.xyz.negate(), cross(q.xyz.negate(), d.div(l)).add(d.div(l).mul(q.w))).mul(2)), vary = mx_noise_float(turned.mul(2.3)).mul(0.75).add(0.9);
        const lobe = (w) => { const r = perp.mul(w).div(spread); return exp(r.mul(r).negate()).mul(1.15).add(exp(r.sub(1.9).pow2().mul(-2.2)).mul(0.34)); };
        const beam = vec3(lobe(0.94), lobe(1), lobe(1.1)).mul(float(0.04).div(spread.mul(spread).add(0.008))).add(0.32).mul(shade).mul(vary);
        // the window behind the model gives a second, softer caustic that falls toward the viewer
        const S2 = vec3(S.x.mul(-0.75).sub(0.16), S.y, S.z.mul(-0.75).sub(0.16)).normalize(), a2 = dot(d, S2).negate(), p2 = length(d.add(S2.mul(a2))), w2 = abs(a2.sub(0.8)).mul(0.5).add(0.14), r2 = p2.div(w2), second = exp(r2.mul(r2).negate()).mul(0.8).add(exp(r2.sub(1.8).pow2().mul(-2.5)).mul(0.25)).mul(step(0, a2)).mul(vary);
        const k = b.caustic.w.mul(on), hue = b.caustic.xyz.div(max(max(b.caustic.x, b.caustic.y), b.caustic.z).add(0.001)); reflectedLight.directDiffuse.mulAssign(mix(vec3(1), hue.mul(0.75).add(0.12), clamp(second.mul(0.85).mul(k), 0, 0.8)));
        sum.addAssign(L.sunColor.mul(b.caustic.xyz).mul(beam.mul(nl).mul(b.caustic.w).add(second.mul(b.caustic.w).mul(0.5))).mul(on));
        sum.addAssign(b.glow.mul(face.mul(0.75).add(0.25)).mul(float(R * R).div(l.mul(l).add(0.05))).mul(smoothstep(3.4, 0.6, l)).mul(on));
      });
    }
    for (const f of L.flash) { const d = f.pos.xyz.sub(P), l = length(d); sum.addAssign(f.color.mul(clamp(dot(N, d.div(l.add(0.001))), 0, 1).mul(0.8).add(0.2)).mul(smoothstep(f.pos.w, 0, l).pow(2.2))); }
    for (const g of L.gems) { const d = g.pos.sub(P), l = length(d); sum.addAssign(g.color.mul(clamp(dot(N, d.div(l.add(0.001))), 0, 1)).mul(smoothstep(2.6, 0, l).pow(2.4))); }
    reflectedLight.directDiffuse.addAssign(sum.mul(diffuseContribution).div(Math.PI));
  }
}
GlowLight.registerNode(GlowLightNode);
