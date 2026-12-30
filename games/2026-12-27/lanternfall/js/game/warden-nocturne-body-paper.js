// The paper of the Nocturne: eight printed sheets of music, engraved here once, and what is made of them: her wings and the sheets she loses.
//   sheets(gfx) -> texture (R ink, G tea and age) · PAPER_GLSL: paper(...) paints any place of a sheet, through(...) is the light that comes through it from behind · wings(gfx, U, low) · loose(gfx, U)
// A wing is a fan of seventeen blades, a blade is creased down its middle and carries six sheets that lie one over the other like the scales on a real moth. All four are one draw of 68 blades. Where each blade stands is said by
// a handful of numbers for each wing (uA..uD, see warden-nocturne-body-moth.js, which knows the same sum as WING_GLSL).
import { THREE, rng, TAU } from './warden-kit.js';
export const BLADES = 17, SHEETS = 6, ACROSS = 7.6, ALONG = 12.6; // metres of a wing that one printed sheet covers
const { sin, cos, PI } = Math;
// ---------------------------------------------------------------- engraving
let art = null; // { tex, size }: one for the life of the page
const G_CLEF = [[.35, 2.9], [-.55, 2.6, -.75, 1.2, .35, .95], [1.6, .72, 2.0, -.95, .55, -1.25], [-1.0, -1.45, -2.05, -.3, -1.35, .95], [-.75, 1.95, 1.05, 2.95, .95, 4.45], [.88, 5.55, .10, 5.35, -.05, 4.2], [-.20, 3.0, .55, .3, .85, -2.2], [.95, -3.35, -.55, -3.55, -.75, -2.65]];
export function sheets(gfx) {
  const W = gfx.quality === 'low' ? 1024 : 2048, H = W; if (art?.size === W) return art.tex; art?.tex.dispose(); const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }), r = rng(1607), cw = W / 2, ch = H / 4, k = cw / 1024; g.fillStyle = '#000'; g.fillRect(0, 0, W, H); g.lineCap = 'round'; g.lineJoin = 'round';
  const INK = '#f00', TEA = a => `rgba(0,255,0,${a})`;
  for (let p = 0; p < 8; p++) {
    g.save(); g.beginPath(); g.rect(p % 2 * cw, (p >> 1) * ch, cw, ch); g.clip(); g.translate(p % 2 * cw, (p >> 1) * ch); g.scale(k, k); g.globalCompositeOperation = 'lighter';
    // age: clouds, spots, a ring a cup has left, a run of tea along an edge
    for (let i = 0; i < 26; i++) { const x = r() * 1024, y = r() * 512, R = 50 + r() * 190, q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, TEA(.05 + .10 * r())); q.addColorStop(1, TEA(0)); g.fillStyle = q; g.fillRect(0, 0, 1024, 512); }
    for (let i = 0; i < 90; i++) { g.fillStyle = TEA(.10 + .3 * r()); g.beginPath(); g.arc(r() * 1024, r() * 512, .8 + 3.4 * r() ** 3, 0, TAU); g.fill(); }
    if (p % 3 === 1) { const x = 260 + r() * 500, y = 120 + r() * 260, R = 95 + r() * 50; for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; g.strokeStyle = TEA(.10 + .34 * (.5 + .5 * sin(a * 2 + p)) * (.6 + .4 * r())); g.lineWidth = 3 + 7 * r(); g.beginPath(); g.arc(x, y, R + 2.5 * r(), a, a + .09); g.stroke(); } g.fillStyle = TEA(.08); g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); }
    // staves. Two great ones, three, or three with a small print of words between: never the same page twice
    const S = p === 3 || p === 6 ? 2 : 3, sp = S === 2 ? 25 : 17.5, gap = 512 / S; g.strokeStyle = g.fillStyle = INK;
    for (let s = 0; s < S; s++) {
      const y0 = gap * (s + .5) - sp * 2, x0 = 34, x1 = 992, Y = n => y0 + sp * 4 - n * sp / 2; // n: steps from the lowest line
      g.lineWidth = Math.max(1.9, sp * .11); for (let l = 0; l < 5; l++) { g.beginPath(); g.moveTo(x0, y0 + l * sp); g.lineTo(x1, y0 + l * sp + (r() - .5)); g.stroke(); }
      const bar = (x, w = 2.4) => { g.lineWidth = w; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + sp * 4); g.stroke(); }; bar(x0, 2.2); let x = x0 + sp * 1.6; const clef = (p + s) % 3;
      if (clef === 0) { g.lineWidth = sp * .19; g.beginPath(); G_CLEF.forEach((q, i) => i ? g.bezierCurveTo(x + sp * (.3 + q[0]), y0 + sp * (3 - q[1]), x + sp * (.3 + q[2]), y0 + sp * (3 - q[3]), x + sp * (.3 + q[4]), y0 + sp * (3 - q[5])) : g.moveTo(x + sp * (.3 + .35), y0 + sp * (3 - .15))); g.stroke(); g.beginPath(); g.arc(x - sp * .30, y0 + sp * 5.55, sp * .30, 0, TAU); g.fill(); }
      else if (clef === 1) { g.beginPath(); g.arc(x - sp * .3, y0 + sp, sp * .38, 0, TAU); g.fill(); g.lineWidth = sp * .26; g.beginPath(); g.moveTo(x - sp * .6, y0 + sp * .8); g.bezierCurveTo(x - sp * .3, y0 - sp * .35, x + sp * 1.7, y0 - sp * .1, x + sp * 1.1, y0 + sp * 1.6); g.quadraticCurveTo(x + sp * .5, y0 + sp * 2.7, x - sp * .9, y0 + sp * 3.3); g.stroke(); for (const d of [.5, 1.5]) { g.beginPath(); g.arc(x + sp * 1.85, y0 + sp * d, sp * .17, 0, TAU); g.fill(); } }
      else { g.fillRect(x - sp * .9, y0, sp * .42, sp * 4); g.fillRect(x - sp * .25, y0, sp * .14, sp * 4); g.lineWidth = sp * .26; for (const d of [1, -1]) { g.beginPath(); g.moveTo(x, y0 + sp * 2); g.quadraticCurveTo(x + sp * .4, y0 + sp * (2 - d * .5), x + sp * .55, y0 + sp * (2 - d * .7)); g.bezierCurveTo(x + sp * 1.9, y0 + sp * (2 - d * .5), x + sp * 1.8, y0 + sp * (2 - d * 2.1), x + sp * .3, y0 + sp * (2 - d * 1.8)); g.stroke(); } }
      x += sp * 2.7; const flats = Math.floor(r() * 4); g.lineWidth = sp * .13; for (let i = 0; i < flats; i++) { const y = Y([4, 7, 3, 6][i]); g.beginPath(); g.moveTo(x, y - sp * 1.7); g.lineTo(x, y + sp * .4); g.quadraticCurveTo(x + sp * .9, y - sp * .2, x, y - sp * .4); g.stroke(); x += sp * .85; } x += sp;
      const head = (X, n, open) => { g.save(); g.translate(X, Y(n)); g.rotate(-.36); g.beginPath(); g.ellipse(0, 0, sp * .66, sp * .47, 0, 0, TAU); if (open) { g.lineWidth = sp * .20; g.stroke(); } else g.fill(); g.restore(); g.lineWidth = sp * .12; for (let l = 10; l <= n; l += 2) line(X - sp, Y(l), X + sp, Y(l)); for (let l = -2; l >= n; l -= 2) line(X - sp, Y(l), X + sp, Y(l)); }, line = (a, b, c2, d) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c2, d); g.stroke(); };
      let n = 2 + Math.floor(r() * 6), room = 0; const slurs = []; while (x < x1 - sp * 4) {
        const kind = r(), up = n < 5, d = up ? 1 : -1, st = sp * 3.4;
        if (kind < .52) { const m = 2 + Math.floor(r() * 3), dx = sp * (1.7 + r() * .7), N = []; for (let i = 0; i < m; i++) { N.push(n); n = Math.max(-1, Math.min(9, n + Math.round((r() - .5) * 5))); } if (x + dx * m > x1 - sp) break; const a = Y(N[0]) - d * st, b = Y(N[m - 1]) - d * st, lim = N.reduce((q, v, i) => d > 0 ? Math.min(q, Y(v) - sp * 2.4 - (a + (b - a) * i / (m - 1))) : Math.max(q, Y(v) + sp * 2.4 - (a + (b - a) * i / (m - 1))), 0); N.forEach((v, i) => { const X = x + i * dx; head(X, v); g.lineWidth = sp * .13; line(X + d * sp * .58, Y(v), X + d * sp * .58, a + (b - a) * i / (m - 1) + lim); }); for (let q = 0; q < 1 + (r() > .6); q++) { const e = d * sp * .85 * q, X0 = x + d * sp * .58, X1 = x + (m - 1) * dx + d * sp * .58; g.beginPath(); g.moveTo(X0, a + lim + e); g.lineTo(X1, b + lim + e); g.lineTo(X1, b + lim + e + d * sp * .5); g.lineTo(X0, a + lim + e + d * sp * .5); g.fill(); } if (r() > .45) slurs.push([x, x + (m - 1) * dx, Y(d > 0 ? Math.min(...N) : Math.max(...N)) + d * sp * 1.1, d]); x += dx * m + sp * .6; }
        else if (kind < .88) { const open = r() > .6; head(x, n, open); if (r() > .8) { g.beginPath(); g.arc(x + sp * 1.15, Y(n) - sp * .15, sp * .16, 0, TAU); g.fill(); } g.lineWidth = sp * .13; const X = x + d * sp * .58; line(X, Y(n), X, Y(n) - d * st); if (!open && r() > .5) { g.lineWidth = sp * .22; g.beginPath(); g.moveTo(X, Y(n) - d * st); g.bezierCurveTo(X + sp * .1, Y(n) - d * st * .7, X + sp * 1.3, Y(n) - d * st * .6, X + sp * .7, Y(n) - d * st * .18); g.stroke(); } x += sp * (open ? 3.6 : 2.6); n = Math.max(-1, Math.min(9, n + Math.round((r() - .5) * 6))); }
        else { g.lineWidth = sp * .24; g.beginPath(); g.moveTo(x - sp * .2, y0 + sp * .7); g.lineTo(x + sp * .3, y0 + sp * 1.5); g.quadraticCurveTo(x - sp * .5, y0 + sp * 2, x + sp * .25, y0 + sp * 2.7); g.quadraticCurveTo(x - sp * .7, y0 + sp * 2.6, x - sp * .1, y0 + sp * 3.4); g.stroke(); x += sp * 2.3; }
        room++; if (room % 3 === 2) { bar(x); x += sp * 1.3; }
      } bar(x1 - 5, 5); bar(x1 - 14, 2.2);
      for (const [a, b, y, d] of slurs) { g.beginPath(); g.moveTo(a, y); g.quadraticCurveTo((a + b) / 2, y + d * sp * 1.5, b, y); g.quadraticCurveTo((a + b) / 2, y + d * sp * 1.15, a, y); g.fill(); }
      g.font = `italic bold ${Math.round(sp * 2.1)}px Georgia, 'Times New Roman', serif`; for (let i = 0; i < 3; i++) { const X = 150 + r() * 760; g.fillText(['p', 'f', 'pp', 'mf', 'p', 'f'][Math.floor(r() * 6)], X, y0 + sp * 7.1); } if (r() > .3) { const X = 200 + r() * 500, l = 90 + r() * 160; g.lineWidth = sp * .12; line(X, y0 + sp * 6.4, X + l, y0 + sp * 5.8); line(X, y0 + sp * 6.4, X + l, y0 + sp * 7.0); }
    }
    if (p === 5 || p === 2) { const x = 700, y = 250, R = p === 5 ? 46 : 30; g.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU, q = R * (1 + .16 * sin(a * 5 + 1) + .10 * sin(a * 11)); g.lineTo(x + cos(a) * q, y + sin(a) * q); } g.fill(); for (let i = 0; i < 16; i++) { const a = r() * TAU, q = R * (1.2 + 1.4 * r()); g.beginPath(); g.arc(x + cos(a) * q, y + sin(a) * q, 1.5 + 6 * r() ** 2, 0, TAU); g.fill(); } } // somebody's pen has dripped
    g.restore();
  }
  const D = g.getImageData(0, 0, W, H).data, o = new Uint8Array(W * H * 2); for (let i = 0, j = 0; i < D.length; i += 4) { o[j++] = D[i]; o[j++] = D[i + 1]; } c.width = c.height = 1;
  const t = new THREE.DataTexture(o, W, H, THREE.RGFormat, THREE.UnsignedByteType); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = gfx.quality === 'low' ? 2 : 8; t.unpackAlignment = 1; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; art = { tex: t, size: W }; return t;
}
// ---------------------------------------------------------------- paint
// The numbers all her parts share. uSunA the way to the sun, uSunV how much of it reaches her: breast, then the four wing tips · uLitP her lantern, w how it burns · uShiver a hit runs through her
export const shared = gfx => ({ tSheet: { value: sheets(gfx) }, uSunA: { value: new THREE.Vector3(0, 1, 0) }, uSunK: { value: new THREE.Vector3() }, uSunV: { value: [0, 0, 0, 0, 0] }, uDuskA: { value: new THREE.Vector4(0, 1, -9999, 0) }, uLitP: { value: new THREE.Vector4() }, uShiver: { value: 0 }, uClock: { value: 0 } });
export const SHARED_GLSL = 'uniform mediump sampler2D tSheet; uniform vec3 uSunA,uSunK; uniform float uSunV[5]; uniform vec4 uDuskA,uLitP; uniform float uShiver,uClock;';
export const PAPER_GLSL = /* glsl */`
// what is printed on sheet id at m metres (along, across from its middle)
vec2 printed(float id,vec2 m){float p=mod(id,8.);vec2 u=clamp(vec2(.02+m.x*${(.96 / ALONG).toFixed(5)},.5+m.y*${(1 / ACROSS).toFixed(5)}),.006,.994);u=(u+vec2(mod(p,2.),floor(p*.5)))*vec2(.5,.25);return texture(tSheet,u).rg;}
const vec3 CREAM=vec3(.80,.715,.545),TEAC=vec3(.47,.285,.125),INKC=vec3(.026,.024,.040);
// tone 0..1: how brown · returns the colour. ink comes back in w
vec4 paper(float id,vec2 m,float tone,float wash){vec2 t=printed(id,m);float ink=t.r*.94;vec3 c=mix(CREAM*(.90+.10*h11(id*3.7+1.)),TEAC,sat(tone+t.g*.62));c=mix(c,vec3(.045,.050,.115),wash);return vec4(mix(c,INKC,ink),ink);}
// light from behind: the sun and her own lantern shine through the sheet, less where two or three lie over one another, not at all where there is ink
vec3 through(vec3 P,vec3 N,vec3 V,vec4 c,float layers,float sunV){vec3 g=vec3(1.,.74,.40)*mix(1.,.05,c.w)*(c.rgb+.20)*pow(.62,layers-1.);
 float b=sat(-dot(N,uSunA));vec3 k=uSunK;if(uDuskA.z>-900.){float h=max(P.y-(uDuskA.z+dot(P.xz,uDuskA.xy)*uDuskA.w),0.);k*=mix(vec3(1.),vec3(1.5,.42,.22),exp(-h*.13));}vec3 e=k*g*(b*(.175+.15*pow(sat(dot(-V,uSunA)),4.)))*sunV;
 if(uLitP.w>0.){vec3 l=uLitP.xyz-P;float d2=dot(l,l);l/=sqrt(d2);float s=dot(N,l);e+=vec3(1.,.50,.14)*(g*sat(.22-s)*.80+c.rgb*sat(s)*.10)*uLitP.w*(60./(d2*.22+70.)+.26*exp(-d2*.00050));}return e;}
`;
// ---------------------------------------------------------------- wings
export const WING_GLSL = /* glsl */`
uniform vec4 uA[4],uB[4],uC[4],uD[4]; uniform vec4 uHillG; uniform float uFlut,uBreath,uHide;
vec2 rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(p.x*c-p.y*s,p.x*s+p.y*c);}
float hs(float a){return fract(sin(a*12.9898+4.1)*43758.5453);}
// the height of the sleeping hill over its ground, in her own frame: the same sum as hill() in world/land/string-map.js
float hillH(vec2 p){float t=(12.-p.y)/64.,v=abs(p.x);if(t<=0.||t>=1.)return 0.;float top=30.*(smoothstep(0.,.16,t)*(1.-.62*smoothstep(.2,1.,t)))*(1.-smoothstep(.94,1.,t)*.5),q=1.-v/(24.*(1.-.45*t));return q>0.?top*min(1.,q*4.):0.;}
// one place of a wing. iB: side, blade 0..1, its length, its width · iE: how far out over the ground one is on the sleeping hill after each quarter of the way · iC: -, chance, sheet, number of the wing. r 0..1 along the blade, q metres across, h metres off the sheet
vec3 wingAt(int w,float r01,float q,float h){vec4 A=uA[w],B=uB[w],C=uC[w],D=uD[w];float u=iB.y,L=mix(iB.z,${'57.'},D.z)*C.w,th=mix(B.x,B.y,u),b=A.w*r01,r=r01*L*(1.-b*b*.18);

 vec2 er=vec2(cos(th),sin(th)),et=vec2(-er.y,er.x);vec3 p=vec3(er.x*r+et.x*q,h-L*b*.5*r01,er.y*r+et.y*q);
 float f=mix(A.x,A.z,u);f+=(A.y-A.x)*r01*r01;p.xy=rot(p.xy,f);p.zy=rot(p.zy,B.z);p.xz=rot(p.xz,B.w);
 p+=C.xyz;
 return p;}
float hillY(vec2 e){return uHillG.x+uHillG.y*e.x*iB.x+uHillG.z*e.y+hillH(e)*(1.+.05*uBreath);}
// where a sheet lies while she sleeps: flat on the hill, askew, one over the other, as if they had been thrown there. x, q on the sheet
vec3 asleep(float j,float R,float R2,float x,float q,float h){float th=iC.w<1.5?mix(1.4312,-.5934,iB.y):mix(-.4538,-1.5533,iB.y);vec2 er=vec2(cos(th),sin(th)),et=vec2(-er.y,er.x);
 float r4=(j+.55)/6.*4.,rh=r4<1.?iE.x*r4:r4<2.?mix(iE.x,iE.y,r4-1.):r4<3.?mix(iE.y,iE.z,r4-2.):mix(iE.z,iE.w,r4-3.);vec2 e=er*rh+et*(R-.5)*(4.+rh*.12)+vec2(.5,0.);e.x=abs(e.x);
 float y=hillY(e);vec3 n=normalize(vec3(hillY(e-vec2(.9,0.))-hillY(e+vec2(.9,0.)),1.8,hillY(e-vec2(0.,.9))-hillY(e+vec2(0.,.9))));vec3 T=normalize(vec3(er.x,0.,er.y)-n*dot(n,vec3(er.x,0.,er.y))),S=cross(n,T);float a=(R2-.5)*1.9;vec2 k=rot(vec2(x*(.80+.22*uHillG.w),q*(.95+.40*uHillG.w)),a);
 return vec3(e.x,y,e.y)+T*k.x+S*k.y+n*(.35+R*.9+h*.45+.9*R2*R2*smoothstep(0.,5.,x)*x*.2);}
vec3 leaf(int w,float j,float a,float s,out vec3 o){float R=hs(iC.y*17.+j*3.1),R2=hs(iC.y*29.+j*7.7),N=${SHEETS}.,L=iB.z;vec4 D=uD[w];
 float last=step(N-1.5,j),r0=j/N-.018-.02*R,r1=(j+1.)/N+.055+.025*R2;r1=mix(r1,.955+.045*R2+.03*R,last);if(j<.5)r0=0.;float len=(r1-r0)*L,mid=(r0+r1)*.5*L;
 float wd=min(1.9+mid*${'.118'},8.2)*iB.w*mix(1.,.36,D.z)*(.93+.14*R)*mix(1.,.80,last*step(.6,R2)),ps=(R-.5)*.13*(1.-smoothstep(0.,2.,abs(D.y)));
 o=vec3(a*len,s*wd*.5,wd);
 float x=(a-.5)*len,q=s*wd*.5;vec2 k=rot(vec2(x,q),ps);x=k.x;q=k.y;
 // the crease down the middle, the lap over the next sheet, corners that curl, wind in it, a hit that runs through
 float dr=D.w>0.?smoothstep(0.,1.,D.w*2.1-1.1*fract(R*.6+iB.y*.55+j*.13)):0.;float cr=D.y*(.85+.3*R2),h=-abs(q)*sin(cr)+(.62*a-.18)*(1.+.5*R);q*=cos(cr);h+=a*a*a*(.35+s*s*.9)*(R2-.35)*1.5;float at=mid+x;h+=uFlut*a*a*.42*sin(uClock*(3.2+2.2*R)+R*9.+at*.12+s*1.3)+uShiver*.55*a*sin(at*.9-uClock*31.+R*3.);
 // slack: each sheet hangs from its upper end like washing
 float be=D.x*(.45+.75*R)*(1.+.08*sin(uClock*1.9+R*20.));float al=a*len;h-=sin(be)*al*.62;at-=al*(1.-cos(be))*.8;
 vec3 p=wingAt(w,at/L,q,h);if(dr>0.)p=mix(p,asleep(j,R,R2,x,q,h),dr);p.x*=iB.x;return p;}
`;
export function wingGeometry(far) {
  const nA = far ? 2 : 6, S = far ? [-1, -1e-4, 1e-4, 1] : [-1, -.55, -1e-4, 1e-4, .55, 1], P = [], I = [];
  for (let j = 0; j < SHEETS; j++) { const n = P.length / 3; for (let a = 0; a <= nA; a++) for (const s of S) P.push(j, a / nA, s); const w = S.length; for (let a = 0; a < nA; a++) for (let i = 0; i < w - 1; i++) { if (i === (w >> 1) - 1) continue; const q = n + a * w + i; I.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); } }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Float32Array(P.length).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I); return g;
}
export function wingMaterial(gfx, U, V) {
  return gfx.gMaterial({ name: 'nocturne-wing', side: THREE.DoubleSide, uniforms: { ...U, ...V }, attributes: 'in vec4 iB,iC,iE;', varyings: 'vec4 vM; vec4 vQ; vec3 vF; vec2 vG', uniformsGLSL: SHARED_GLSL + 'uniform float uEdge,uSeam;', vertexHead: WING_GLSL, head: PAPER_GLSL, // vM metres along and across the sheet, how far along and across it 0..1 · vQ sheet, blade, wing, r 0..1 · vF place in the open wing
    vertex: /* glsl */`int wI=int(iC.w+.5);float j=position.x,a=position.y,s=position.z;vec3 o,o1,p=leaf(wI,j,a,s,o),da=leaf(wI,j,a+.06,s,o1)-p,ds=leaf(wI,j,a,s+(s>0.?.05:-.05),o1)-p;if(s<0.)ds=-ds;nrm=normalize(cross(ds,da))*(iB.x);pos=p;
float N=${SHEETS}.,r=(j+a)/N;vM=vec4(o.x,o.y,a,s);vQ=vec4(j,iB.y,iC.w,r);{float th=iC.w<1.5?mix(.52,-.45,iB.y):mix(-.35,-1.29,iB.y),R=min(r,1.02)*iB.z;vF=vec3(cos(th)*R-sin(th)*o.y,sin(th)*R+cos(th)*o.y,uD[wI].w);}vG=vec2(iC.y,o.z);if(uHide>.5)pos=vec3(0.,-9999.,0.);`,
    surface: /* glsl */`
float id=floor(vQ.x+.5)*3.+floor(vG.x*41.)+vQ.z*5.,a=vM.z,x=abs(vM.w),px=max(fwidth(vM.x)+fwidth(vM.y),.01),wd=vG.y; bool last=vQ.x>${SHEETS - 1.5};
// torn: the outer end of every sheet, most of all at the seam of the wing. Fibres show there
float t0=vnoise(vec3(vM.y*1.1,id*3.1,0.))*.7+vnoise(vec3(vM.y*3.7,id*3.1,4.))*.3,t1=vnoise(vec3(vM.x*.9,id*7.3,2.))*.7+vnoise(vec3(vM.x*3.3,id*7.3,6.))*.3;float cut=(1.-a)*wd*1.45-(last?1.75:.42)*t0*t0*1.6,sid=(1.-x)*wd*.5-(last?.9:.34)*t1*t1*smoothstep(0.,.35,a);
if(h11(id*1.7)>.74)cut=min(cut,(1.-a)*9.+(1.-vM.w*sign(h11(id*2.3)-.5))*3.4-1.9-.5*t1); /* a corner is gone */
float rim=min(cut,sid);if(rim<0.)discard;
// where the wing is painted: tea has run out toward its hem in two bands, a cup has stood on it, and somebody has spilt ink
float R=vQ.w,wob=(vnoise(vec3(vF.xy*.10,3.))-.5)*.10+(t0-.5)*.05;bool fore=vQ.z<1.5;float rr=R+wob;float tone=.30*h11(id*5.1)*h11(id*9.7)+.55*smoothstep(.055,.0,abs(rr-.845))+.50*smoothstep(.045,.0,abs(rr-.745))*(.5+.5*sin(vQ.y*40.))+.72*smoothstep(.90,1.,rr)+.40*smoothstep(.26,.04,R)+.34*smoothstep(.04,.0,abs(rr-.36));
vec2 e=vF.xy-(fore?vec2(33.5,1.5):vec2(16.5,-20.5));float er=length(e)*(fore?1.:1.18)+(vnoise(vec3(vF.xy*.35,9.))-.5)*1.1;float ring=smoothstep(.75,.15,abs(er-8.3))*(.55+.45*sin(atan(e.y,e.x)*1.+2.))+.8*smoothstep(.55,.10,abs(length(e-vec2(1.2,.7))-6.3)),disc=smoothstep(6.4,4.9,er);tone=mix(tone,.05,smoothstep(8.,6.8,er)*.8);tone+=ring*.85+disc*.45;float cres=smoothstep(.2,-.35,length(e-vec2(-.9,1.1))-2.35)*smoothstep(1.,1.6,length(e-vec2(-.2,.45))),wash=smoothstep(4.4,3.5,er)*(.86+.14*t0)*(1.-.92*cres);
tone+=.55*smoothstep(.55,.0,rim)+.25*smoothstep(1.6,.2,rim);tone*=1.-.6*vF.z;wash*=1.-.5*vF.z;vec4 c=paper(id,vM.xy,tone,wash);c.rgb*=1.+.14*vF.z;float torn=smoothstep(.10+px,.0,rim)*(last?1.:.6);c.rgb=mix(c.rgb,vec3(.86,.80,.68),torn*.6);
float fib=vnoise(vec3(vM.xy*vec2(2.1,6.),id));c.rgb*=.93+.10*fib;vec3 n=s.normal;if(dot(n,V)<0.)n=-n;
// two sheets over one another let through less: so one sees every one of them against the light
float lap=1.+smoothstep(.10,.0,a-.015)*.9+smoothstep(.76,.80,a)*(last?0.:.9)+smoothstep(.42,.47,x)*.85*smoothstep(.1,.3,R)+smoothstep(.35,.1,R)*1.6;float vis=mix(uSunV[0],uSunV[int(vQ.z+1.5)],smoothstep(.10,.80,R));
c.rgb*=mix(1.,.72,smoothstep(.10,.0,x)*smoothstep(.0,.04,x)*.0+smoothstep(max(.05,px),0.,x*wd*.5)*.55); /* the crease is worn */
s.albedo=c.rgb;s.rough=.90;s.sss=.45;s.normal=n;s.emissive+=through(vPos,n,V,c,lap,vis)*(1.-.85*vF.z);
if(uSeam>0.)s.emissive+=vec3(1.,.60,.20)*uSeam*(smoothstep(.5,.0,rim)*1.4+.10);
if(uEdge>0.&&fore)s.emissive+=vec3(1.,.97,.90)*uEdge*2.6*smoothstep(.10,.02,vQ.y)*smoothstep(.55,.15,(1.-vM.w)*wd*.5);` });
}
// ---------------------------------------------------------------- loose sheets: iP place and size, iR a turn (quaternion), iS sheet, bend, age, -
export function loose(gfx, U, n) {
  const g = new THREE.InstancedBufferGeometry(), P = [], I = []; for (let j = 0; j <= 4; j++) for (let i = 0; i <= 4; i++) P.push(i / 4 - .5, 0, j / 4 - .5); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const q = j * 5 + i; I.push(q, q + 5, q + 1, q + 1, q + 5, q + 6); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.setIndex(I);
  for (const k of ['iP', 'iR', 'iS']) { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); } g.instanceCount = 0;
  const m = new THREE.Mesh(g, gfx.gMaterial({ name: 'nocturne-loose', side: THREE.DoubleSide, uniforms: U, uniformsGLSL: SHARED_GLSL, attributes: 'in vec4 iP,iR,iS;', varyings: 'vec4 vM; vec2 vI', vertexHead: 'vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}', head: PAPER_GLSL,
    vertex: /* glsl */`vec2 e=position.xz*vec2(12.2,7.4);float b=iS.y,z=e.x*b*.16;vec3 p=vec3(e.x*(1.-z*z*.12),e.x*e.x*b*.022+sin(e.y*.5+uClock*3.+iS.x)*.22*abs(b)+e.x*e.y*.012*b,e.y),dn=normalize(vec3(-(e.x*b*.044+e.y*.012*b),1.,-(cos(e.y*.5+uClock*3.+iS.x)*.11*abs(b)+e.x*.012*b)));pos=iP.xyz+qr(iR,p*iP.w);nrm=qr(iR,dn);vM=vec4(e.x+6.1,e.y,position.x+.5,position.z*2.);vI=iS.xz;`,
    surface: /* glsl */`float id=vI.x;float t0=vnoise(vec3(vM.y*1.3,id,0.)),t1=vnoise(vec3(vM.x*1.1,id,3.));float rim=min((.5-abs(vM.z-.5))*12.2-t0*t0*.9,(1.-abs(vM.w))*3.7-t1*t1*.8);if(rim<0.)discard;vec4 c=paper(id,vM.xy,.35*h11(id*3.)+.4*smoothstep(.9,0.,rim),0.);vec3 n=s.normal;if(dot(n,V)<0.)n=-n;s.albedo=c.rgb;s.rough=.9;s.sss=.45;s.normal=n;s.emissive+=through(vPos,n,V,c,1.,uSunV[0]);` })); m.frustumCulled = false; m.visible = false; return m;
}
