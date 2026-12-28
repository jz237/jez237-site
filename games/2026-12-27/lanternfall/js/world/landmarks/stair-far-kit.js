// What the second half of The Mirror Stair is built with: the modeller of the Glass Sea, one surface for everything somebody once made by hand, and a few habits.
import { THREE, Mold, TAU, V3, mix, clamp, smooth, col, quiet, corner, place, spline, HEAD } from './shatter-kit.js';
import { outside } from '../zones.js';
export { THREE, Mold, TAU, V3, mix, clamp, smooth, col, quiet, corner, place, spline, HEAD, outside };
export const bell = (x, w) => Math.exp(-((x / w) ** 2)), damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// How deep the ship is in this room: metres outside it (negative inside)
export const shipOut = K => { const p = K.G.player.pos; return outside(K.zone, p.x, p.y, p.z); };
// The chime of this room, if it is a chime's: { state, charge }
export const chimeOf = K => K.G.director?.chimes?.find?.(c => c.node === K.zone.id) || null;
// Everything made by hand. vCol.x: 0 the metal, 1 the second metal, 2 lacquer or enamel, 3 light, 4 cloth or cord; vCol.y: how worn or raised it is (1 = a rubbed edge, 0 = a groove full of dirt); vCol.z: free, a seed for lacquer and light
// a, b: metal and its tarnish; c: second metal; d: lacquer; e: light; k: [roughness, tarnish 0..1, grain in 1/m, how bright the light burns]. extra: GLSL after it, with kind, wear, P and n in scope
export const works = (K, key, { a = [.80, .82, .88], b = [.07, .06, .10], c = [.95, .66, .28], d = [.05, .02, .09], e = [1, .8, .5], k = [.22, .45, 1, 2], extra = '', head = '', uniforms = {}, uniformsGLSL = '', vertex = '', attributes = '', varyings = '' } = {}) => K.mat('works-' + key, () => K.gfx.gMaterial({ name: 'stair-works', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes, varyings, uniformsGLSL: 'uniform vec3 uA,uB,uC,uD,uE;uniform vec4 uK,uOn;' + uniformsGLSL, uniforms: { uA: col(a), uB: col(b), uC: col(c), uD: col(d), uE: col(e), uK: new THREE.Vector4(...k), uOn: new THREE.Vector4(1, 0, 0, 0), ...uniforms }, vertex, head: HEAD + head, surface: /* glsl */`
vec3 P=vObj*uK.z,n=s.normal;float kind=vCol.x,wear=vCol.y,nv=sat(dot(n,V)),fr=pow(1.-nv,4.),nearby=smoothstep(55.,10.,vDepth),g=vfbm(P*.55+vSeed*7.),f=vnoise(P*3.3),h=vnoise(P*13.);
if(kind<1.5){vec3 m0=kind<.5?uA:uC;float dirt=smoothstep(.30,.74,g*.8+(f-.5)*.25+uK.y*.55+.34-wear*.72);s.albedo=mix(m0*(.72+.4*wear+.18*(f-.5)),uB*(.6+.9*g),dirt);s.metal=1.-dirt*.90;s.rough=mix(uK.x+.12*(h-.5)*nearby+.10*(1.-wear),.80,dirt);s.normal=normalize(n+grit(P*6.)*.10*nearby+grit(P*1.7)*.05);vec3 rr=reflect(-V,s.normal);float sky=rr.y+.22*(vnoise(rr*2.6+vPos*.12)-.5),stu=.16+1.5*smoothstep(.02,.34,sky)*smoothstep(1.15,.55,sky)+.55*smoothstep(-.25,-.75,sky)+.9*pow(sat(sky),9.);vec3 en=env(vPos,s.normal,V);s.albedo*=mix(1.,mix(.42,1.,sat(stu)),1.-dirt);s.emissive=s.albedo*en*(1.-dirt*.8)*(.62*stu+.55*fr);}
else if(kind<2.5){float ch=smoothstep(.84,.88,vfbm(P*1.5+3.)+.22*wear+.08*h);s.albedo=mix(uD*(.75+.45*g),uB*.8+.03,ch);s.rough=mix(.13,.7,ch);s.normal=normalize(n+grit(P*2.)*.05);s.emissive=env(vPos,s.normal,V)*(.035+.6*fr)*(1.-ch);}
else if(kind<3.5){float e=.55+.45*nv;s.albedo=uE*.2;s.rough=.3;s.emissive=mix(uE,vec3(1.),.25*nv)*e*uK.w*uOn.x*(.8+.4*uBeat);}
else{float w=sin(P.y*26.+P.x*9.)*.5+.5;s.albedo=uD*(.6+.7*w*nearby+.3*g);s.rough=.9;s.sss=.3;s.normal=normalize(n+vec3(w-.5,.5-w,0.)*.4*nearby);}
${extra}` }));
// A turned form for a Mold: [[radius, height], ...] from below; c(v, i) the three numbers of a ring. dent(a, y) scales the radius
export const turn = (M, prof, n = 32, c = () => [0, .6, 0], { m = null, dent = null, a0 = 0, a1 = TAU } = {}) => { const k = prof.length - 1, T = V3(), full = a1 - a0 > 6.28; return M.grid(n, k, (u, v, o) => { const [r, y] = prof[Math.round(v * k)], a = -(a0 + u * (a1 - a0)), q = r * (dent ? dent(-a, y) : 1); o.set(Math.cos(a) * q, y, Math.sin(a) * q); if (m) o.copy(T.copy(o).applyMatrix4(m)); }, (u, v) => c(v, Math.round(v * k)), { wrap: full }); };
// A profile with its sharp edges kept sharp: every corner is given twice, a hair apart
export const crisp = (prof, e = .012) => { const o = []; prof.forEach((p, i) => { const a = prof[i - 1], b = prof[i + 1], w = (q, t) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [p[0] + (q[0] - p[0]) * Math.min(.4, t / l), p[1] + (q[1] - p[1]) * Math.min(.4, t / l)]; }; if (a) o.push(w(a, e)); if (!a || !b) o.push(p); if (b) o.push(w(b, e)); }); return o; };
