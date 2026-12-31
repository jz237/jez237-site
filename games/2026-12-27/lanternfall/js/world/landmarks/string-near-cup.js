// The rain cup: a bowl turned from ebony, as wide as a square in a town, full to a hand below its rim with rain that nobody drinks. The water is the evening once more: it asks the sky's own function (render/outdoors-sky.js) for what stands over it, the rim of the bowl and the instrument cut into that, and it trembles when somebody comes low.
// Bounds: (-86, 2..11.1, 222) r 27.6; the water at y 8.3, r 21.2. drop(x, z, k): a drop falls into it there · level: the height of the water
import { THREE, M, put, counted, offer, V, TAU, clamp, lerp, smooth, hash, Cut, EBONY, PEARL, NONE } from './string-kit.js'; import { fine, lathe } from './string-near-fine.js'; import { AIR, SKY } from '../../render/outdoors-sky.js';
export const LEVEL = 8.3; const X = -M.CUP.x, Z = M.CUP.z, T = M.CUP.top, RISE = 6, inside = r => M.cup(r) + .28, SHORE = (() => { let r = 10; while (inside(r) < LEVEL && r < 25) r += .02; return r; })();
// what the sky function reads
const LENT = ['uSunD', 'uSunC', 'uTop', 'uBelt', 'uRim', 'uRimS', 'uBack', 'uShade', 'uAirK', 'uWorld', 'uWorldX', 'uWorldY', 'uWorldL', 'uGlobeK', 'tHigh', 'tGlobe'];
const FACE = /* glsl */`
 vec2 q=vPos.xz-vec2(${X.toFixed(1)},${Z.toFixed(1)});float r=length(q),px=length(fwidth(vPos.xz))+1e-4;vec3 V0=normalize(uEye-vPos);
 // it never lies quite still: the breath of the evening, and rings that run out from whoever comes low
 float soft=smoothstep(1.2,.15,px);vec2 b=vec2(vnoise(vec3(q*.42,uTime*.22)),vnoise(vec3(q*.42+31.,uTime*.22)))-.5;b+=(vec2(vnoise(vec3(q*1.7+5.,uTime*.55)),vnoise(vec3(q*1.7+47.,uTime*.55)))-.5)*.5;vec2 g=b*(.0045+.075*uStirred);
 for(int i=0;i<${RISE};i++){vec4 w=uRise[i];if(w.w<=0.)continue;vec2 o=q-w.xy;float l=length(o)+1e-3,t=uTime-w.z,f=l-t*3.1,wd=.55+t*.16;if(abs(f)>wd*3.)continue;g+=o/l*cos(f*(5.2/(1.+t*.22)))*exp(-f*f/(wd*wd))*w.w*exp(-t*.75)/(1.+l*.10)*soft;}
 vec3 n=normalize(vec3(-g.x,1.,-g.y)),R=reflect(-V0,n);R.y=abs(R.y)+.002;R=normalize(R);float c=sat(dot(n,V0)),F=.16+.84*pow(1.-c,2.6);
 vec3 k=skyG(R,dFdx(R)*1.2,dFdy(R)*1.2,uTime);k=min(k,vec3(3.2,2.7,2.3));
 // the bowl's own wall stands in the picture near the far shore
 {vec2 d=R.xz;float a=dot(d,d)+1e-6,h=dot(q,d),t=(-h+sqrt(max(h*h-a*(r*r-${(24.4 ** 2).toFixed(1)}),0.)))/a,y=${LEVEL.toFixed(2)}+R.y*t;float in1=smoothstep(${(T + .85).toFixed(2)},${(T + .55).toFixed(2)},y);k=mix(k,vec3(.030,.017,.015)+uSunC*.0035*smoothstep(${LEVEL.toFixed(2)},${T.toFixed(2)},y),in1);}
#ifndef TIER_LOW
 // and so does the instrument, where it rises over the rim
 {float t=24.;for(int i=0;i<26;i++){vec3 p=vPos+R*t;float d=sdf(p);if(d<.12+t*.004){vec2 e=vec2(.8,0.);vec3 m=normalize(vec3(sdf(p+e.xyy),sdf(p+e.yxy),sdf(p+e.yyx))-d+1e-4);float gr=.3+.4*vnoise(p*vec3(.30,.30,.06)),l2=max(dot(m,uSunD),0.)*smoothstep(-2.,4.,p.y);k=mix(k,mix(vec3(.30,.115,.045),vec3(.52,.27,.11),gr)*(uSunC*l2*.22+uBelt*(.35+.3*m.y)),smoothstep(230.,150.,t));break;}t+=clamp(d*.92,.5,30.);if(t>230.)break;}}
#endif
 // below the light: black wood, and near the shore one sees it through the water
 float depth=${LEVEL.toFixed(2)}-(${T.toFixed(1)}-6.*(1.-pow(min(r/24.2,1.),2.6))+.28);vec3 under=mix(vec3(.050,.030,.024),vec3(.006,.008,.012),smoothstep(0.,2.4,depth))*(.5+uSunC.r*.05);
 s.emissive=mix(under,k,F);s.emissive+=vec3(1.,.8,.55)*uSunC.r*.012*smoothstep(.16+px,.02,depth)*(.4+.6*vnoise(vec3(q*3.,1.)));
 s.albedo=vec3(0.);s.rough=1.;s.metal=0.;s.normal=vec3(0.,1.,0.);s.sss=0.;`;
export const cup = counted('string-near cup', [2, 4200], (K, o) => {
  const low = K.gfx.quality === 'low', cut = new Cut(), n = low ? 48 : 88, E = (w = .4, d = .2, l = -1.38) => [EBONY, w, d, l], IN = [EBONY, .55, .1, NONE], P = [PEARL, 0, 0, NONE];
  // where something struck the rim once: a big bite toward the evening, small ones here and there
  const bite = (a, r) => { const q = smooth(24.4, 27.2, r) + smooth(24.6, 24.2, r) * .3, at = (c, w, k) => { let d = Math.abs(((a - c + Math.PI * 3) % TAU) - Math.PI); return k * smooth(w, w * .35, d) * (1 + .25 * Math.sin(a * 60)); }; return clamp(at(2.45, .13, 1.6) + at(4.1, .06, .8) + at(5.6, .045, .7) + at(.7, .05, .9) + at(3.2, .03, .5)) * q; };
  const ring = (r, y, k) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, c = bite(a, r), q = r - c * .7, p = [X + Math.cos(a) * q, y - c * 1.15, Z + Math.sin(a) * q]; p.g = [r * 1.7, a * 26, 0, 99]; if (c > .35) p.k = [EBONY, 1, 0, -1.5]; return p; });
  const L = [[24.9, -1.6, E(.2)], [25.6, .6, E(.2)], [26.1, 2.2, E()], [26.75, 2.7, E(.6)], [26.95, 3.3, E(.7)], [26.6, 3.9, E()], [26.75, 6.2, E(.2)], [27.05, 7.5, E()], [27.1, 7.55, P], [27.14, 8.05, P], [27.1, 8.1, E(.6)], [27.45, 9.1, E(.7)], [27.5, 9.9, E(.9)], [27.15, 10.7, E(1)], [26.3, 11.0, E(1, .1, -1.32)], [25.2, 10.85, E(.9)], [24.5, 10.3, E(.6)], ...[24.0, 23.3, 22.6, 21.9, 21.2, 20].map(r => [r, inside(r), IN])];
  for (let i = 0; i < L.length - 1;) { let j = i + 1; while (j < L.length - 1 && L[j][2][0] === L[i][2][0]) j++; cut.strip(L.slice(i, j + 1).map(([r, y, k]) => { const R = ring(r, y); for (const p of R) p.k ||= k[0] === L[i][2][0] ? k : L[i][2]; return R; }), L[i][2], { loop: true }); i = j; }
  put(K, cut.build(), fine(K), { keep: true });
  // the water
  const S = K.G.open.passes.U, rise = Array.from({ length: RISE }, () => new THREE.Vector4(0, 0, 0, 0)), U = { uRise: { value: rise }, uStirred: { value: 0 } }; for (const k of LENT) U[k] = { value: k[0] === 't' ? null : S[k]?.value ?? null }; // the pictures of the sky are not ours: they are only lent, below
  const lend = () => { for (const k of LENT) if (S[k]) W[k].value = S[k].value; }, m = K.mat(low ? 'water-low' : 'water', () => K.gfx.gMaterial({ name: 'string-water', defines: low ? { TIER_LOW: 1 } : {}, uniforms: U, uniformsGLSL: 'uniform vec4 uRise[' + RISE + ']; uniform float uStirred;' + AIR + SKY, surface: FACE })), W = m.uniforms, seg = low ? 40 : 72, rows = [], g = new THREE.CircleGeometry(SHORE + .15, seg).rotateX(-Math.PI / 2).translate(X, LEVEL, Z); put(K, g, m, { keep: true }); lend();
  let at = 0, t = 0, was = V(), calm = 0; const R = W.uRise.value, drop = (x, z, k) => { const w = R[at++ % RISE]; w.set(x - X, z - Z, K.gfx.time, k); }, off = offer(K, o.use, { drop, level: LEVEL, radius: SHORE });
  return { update(dt) { lend(); // the hour may have handed over new ones
      const P = K.G.player, p = P?.pos; if (!p) return; const d = Math.hypot(p.x - X, p.z - Z), h = p.y - LEVEL, close = smooth(17, 2.5, h) * smooth(SHORE + 7, SHORE - 2, d) * (h > 0 ? 1 : 0), v = P.vel?.length?.() ?? 0; W.uStirred.value += (close * (.35 + .65 * clamp(v / 16)) - W.uStirred.value) * Math.min(1, dt * 2.2);
      if ((t -= dt) <= 0) { if (close > .12 && d < SHORE - .5) { drop(p.x, p.z, .05 + .16 * close * (.4 + .6 * clamp(v / 18))); t = .34; } else if ((calm -= .34) <= 0) { calm = 5 + 5 * hash(at, 3); const a = hash(at, 1) * TAU, r = SHORE * .85 * Math.sqrt(hash(at, 2)); drop(X + Math.cos(a) * r, Z + Math.sin(a) * r, .085); if (d < 60 && K.G.state === 'play') K.G.audio?.play?.('water-drip', { pos: was.set(X, LEVEL, Z), gain: .35, rate: .8 }); t = .34; } else t = .34; } },
    dispose: off };
});
