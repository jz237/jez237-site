// The inside of the car: modelled in Blender, with the light of the sky, the dials and the phone worked out there and mixed here.
import * as THREE from 'three';
const u = value => ({ value });
export async function loadCabin(base, r) {
  const B = base + 'cabin/', tl = new THREE.TextureLoader(); const [j, b] = await Promise.all([fetch(B + 'set.json').then(q => q.json()), fetch(B + 'set.bin.gz').then(q => new Response(q.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())]); const T = {}, G = {};
  await Promise.all(Object.keys(j.mesh).map(async k => { const t = await tl.loadAsync(`${B}lm_${k}.webp`); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; T[k] = t; }));
  for (const [k, e] of Object.entries(j.mesh)) { const [op, on, ol, oi] = e.off, g = G[k] = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Int16Array(b, op, e.n * 4), 4, true)); const nk = new Int8Array(b, on, e.n * 4), nn = new THREE.InterleavedBuffer(nk, 4); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(nn, 3, 0, true)); g.setAttribute('aK', new THREE.InterleavedBufferAttribute(nn, 1, 3, false)); g.setAttribute('aL', new THREE.BufferAttribute(new Uint16Array(b, ol, e.n * 2), 2, true)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(b, oi, e.i), 1)); g.setAttribute('uv', g.attributes.aL); }
  return { j, T, G };
}
/** One piece. cab: the cabin's own material maker. */
export function piece(D, k, cab, tex) {
  const e = D.j.mesh[k], R = D.j.range[k]; const m = cab({ baked: 1, attr: 'attribute vec2 aL;attribute float aK;', uniforms: { l0: u(D.T[k]), tL: u(tex.leather.diff), tLN: u(tex.leather.nor), tC: u(tex.cloth.diff), tCN: u(tex.cloth.nor) }, uni: 'varying vec2 vL;varying vec3 vO;uniform sampler2D l0,tL,tLN,tC,tCN;', vert: `vL=aL;vO=position*${e.sp.toFixed(6)};vC=vec4(aK,normal);`, side: THREE.DoubleSide,
    surf: `float k=floor(vC.x+.5);vec3 B=texture2D(l0,vec2(vL.x,1.-vL.y)).rgb;B*=B*vec3(${R.map(x => x.toFixed(6)).join(',')});vec3 on=normalize(vC.yzw),an=abs(on),L=vO;vec2 q=an.y>an.x&&an.y>an.z?L.xz:an.x>an.z?L.zy:L.xy;vec3 tt=normalize(cross(vec3(.01,1.,.02),s.n)+1e-4);float sk=clamp(B.r,0.,1.);
 #define TX(T_1,T_2,S_1,S_2) vec3 a=texture2D(T_1,q*S_1).rgb;s.n=tn(T_2,q*S_1,s.n,tt,S_2);float g=dot(a,vec3(.333));
 if(k<.5){TX(tL,tLN,5.2,.75)s.al=vec3(.050,.044,.039)*(.55+1.2*g);s.r=.50;float up=smoothstep(.55,.95,on.y);float du=up*(.3+.7*fbm(L.xz*21.))*smoothstep(.25,.75,fbm(L.xz*5.+3.));float sp=0.;for(int i=0;i<2;i++){vec2 z=L.xz*(i==0?240.:610.);vec2 c=floor(z),h=h22(c);sp+=step(.86,h21(c+7.))*smoothstep(.20,.05,length(fract(z)-.2-.6*h));}s.al=mix(s.al,vec3(.17,.155,.13),du*.14+sp*up*.35);s.r=mix(s.r,.85,du*.45);float pol=smoothstep(.45,.75,fbm(q*7.+1.))*(1.-up);s.r=mix(s.r,.36,pol*.5);}
 else if(k<1.5){TX(tC,tCN,9.,1.)s.al=vec3(.115,.107,.096)*(.45+1.25*g)*(.86+.28*fbm(q*4.));s.r=.93;s.tr=.1;}
 else if(k<2.5){s.al=vec3(.72,.71,.69);s.m=1.;s.r=.13+.16*vn(q*55.)*vn(q*9.)+.10*smoothstep(.5,.8,fbm(q*30.));}
 else if(k<3.5){float g=vn(q*900.)*.5+vn(q*1900.)*.5;s.al=vec3(.028,.028,.030)*(.8+.4*g);s.n=normalize(s.n+(vec3(vn(q*1100.),vn(q.yx*1200.),vn(q*1300.))-.5)*.16);s.r=.46+.12*fbm(q*40.);}
 else if(k<4.5){float g=vn(vec2(L.x*24.,L.y*1700.))*.6+vn(vec2(L.x*70.,L.y*3900.))*.4;s.al=vec3(.50,.49,.465)*(.8+.35*g);s.m=1.;s.r=.27+.16*g;s.n=normalize(s.n+vec3(0.,(g-.5)*.14,0.));}
 else if(k<5.5){float g=vn(q*420.)*.5+vn(q*900.)*.5;s.al=vec3(.034,.032,.031)*(.35+1.3*g);s.r=1.;}
 else if(k<6.5){float g=vn(q*700.);s.al=vec3(.45,.405,.315)*(.92+.12*g)*mix(1.,.80,smoothstep(.45,.75,fbm(q*9.)));s.n=normalize(s.n+(vec3(vn(q*800.),vn(q.yx*800.),vn(q*900.))-.5)*.12);s.r=.55;}
 else if(k<7.5){s.al=vec3(.006);s.r=.07;s.cl=1.;}
 else if(k<8.5){TX(tL,tLN,9.,.9)s.al=vec3(.040,.034,.030)*(.55+1.2*g);float we=smoothstep(.4,.8,fbm(q*11.));s.r=mix(.50,.30,we);}
 else if(k<9.5){s.al=vec3(.40,.34,.24);s.r=.9;}
 else if(k<10.5){s.al=vec3(.72,.70,.62);s.r=.7;s.em=uDash*vec3(1.,.72,.42)*.16;}
 else if(k<11.5){s.al=vec3(.78,.75,.69)*(.95+.06*vn(q*300.));s.r=.9;s.tr=.2;}
 else if(k<12.5){s.al=vec3(.018);s.r=.85;}
 else{s.al=vec3(.17,.155,.145)*(.94+.1*vn(q*600.));s.r=.6;}
 s.ao=sk*.94+.03;s.em+=s.al*(1.-s.m*.6)*(vec3(.050,.062,.085)*sk+uDash*B.g*DK+uPhone*B.b*PK+uLCol*sk*sk*.012);` }); const o = new THREE.Mesh(D.G[k], m); o.scale.setScalar(e.sp); o.frustumCulled = false; const g = new THREE.Group(); g.add(o); return g;
}
/** What is on the phone: a conversation with something that answers faster than you can read. */
export function phoneScreen() {
  const W = 540, H = 1140, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); const R = (a, b, w, h, r, f) => { x.fillStyle = f; x.beginPath(); x.roundRect(a, b, w, h, r); x.fill(); }; let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  R(0, 0, W, H, 0, '#0b0e14'); R(26, 22, 62, 14, 5, '#8d95a3'); for (let i = 0; i < 4; i++) R(W - 128 + i * 11, 36 - 5 - i * 3, 7, 5 + i * 3, 2, '#8d95a3'); R(W - 72, 22, 34, 15, 5, '#8d95a3'); R(0, 62, W, 78, 0, '#121722'); R(26, 80, 42, 42, 21, '#2f6fd6'); R(84, 86, 150, 14, 6, '#c6cedb'); R(84, 110, 92, 9, 4, '#5f6b7e'); R(W - 58, 92, 26, 4, 2, '#8d95a3'); R(W - 58, 101, 26, 4, 2, '#8d95a3'); R(W - 58, 110, 26, 4, 2, '#8d95a3');
  const words = (a, b, w, n, col, lh = 25) => { for (let i = 0; i < n; i++) { let p = a; const end = a + (i === n - 1 ? w * (.35 + .4 * rnd()) : w); while (p < end - 12) { const l = Math.min(16 + rnd() * 62, end - p); R(p, b + i * lh, l, 10, 4, col); p += l + 9; } } }; let y = 168;
  for (const [me, n, w] of [[1, 2, 260], [0, 5, 372], [1, 1, 170], [0, 7, 392], [1, 2, 236]]) { const h = n * 25 + 26, a = me ? W - w - 26 - 34 : 26; if (me) R(a, y, w + 34, h, 24, '#2a62c4'); words(a + (me ? 18 : 4), y + 19, w, n, me ? '#dbe7ff' : '#aab4c4'); y += h + (me ? 22 : 30); }
  for (let i = 0; i < 3; i++) R(30 + i * 17, y + 6, 10, 10, 5, ['#8fa0ba', '#64728a', '#434e62'][i]); R(20, H - 108, W - 40, 62, 31, '#1a202c'); R(44, H - 82, 128, 11, 5, '#4b566a'); R(W - 76, H - 98, 42, 42, 21, '#2a62c4'); R(W / 2 - 70, H - 22, 140, 6, 3, '#59606c'); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 8; return t;
}
