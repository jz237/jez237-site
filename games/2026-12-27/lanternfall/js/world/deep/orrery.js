// The Orrery: a clock the size of a hill, with rock grown over it. No three.js in this file: the rock worker reads it too.
// The great dial room. The worker opens it as a sphere round the machine, and game/twists/gears.js builds the machine to the same numbers.
// c: heart of the machine · o, R: centre height and radius of the open ball · lo, hi: its floor and roof · big: the hollow itself, not a Fathom of it
export function hallOf(level) {
  const L = level.prims.filter(p => p.k === 'ell' && p.blend === 9 && !p.solid), d = L.find(p => p.r[1] === 17 && p.r[0] > 60); if (d) return { c: [d.c[0], d.c[1] - 22, d.c[2]], o: d.c[1] - 22, R: 62, lo: d.c[1] - 58, hi: d.c[1] + 34, big: true };
  const h = L[2]; return h && h.r[0] > 27 && h.r[0] < 48 ? { c: [h.c[0], h.c[1] - 13, h.c[2]], o: h.c[1] - 5, R: 31, lo: h.c[1] - 27, hi: h.c[1] + 22, big: false } : null;
}
export default {
  // Every room is a wheel cut in stone: ratchet teeth round its rim, turned steps up its walls. The ways between are racks.
  sculpt: ({ noise, smooth }, level) => {
    const H = hallOf(level), rooms = level.prims.filter(p => p.k === 'ell' && p.blend === 9 && !p.solid && !(H?.big && p.r[1] === 17)).map(p => ({ x: p.c[0], y: p.c[1], z: p.c[2], rx: 1 / p.r[0], ry: 1 / p.r[1], rz: 1 / p.r[2], n: p.r[0] > 40 ? 36 : p.r[0] > 24 ? 24 : 12 })); if (H) rooms.push({ x: H.c[0], y: H.o, z: H.c[2], rx: 1 / H.R, ry: 1 / H.R, rz: 1 / H.R, n: H.big ? 40 : 24, hall: true });
    return (x, y, z, a) => {
      let k = 2.3, b = null; for (let i = 0; i < rooms.length; i++) { const q = rooms[i], dx = (x - q.x) * q.rx, dy = (y - q.y) * q.ry, dz = (z - q.z) * q.rz, d = (dx * dx + dy * dy + dz * dz) * (q.hall ? .92 : 1); if (d < k) { k = d; b = q; } }
      let v = 1.7 * noise(x * .03, y * .03, z * .03) + .45 * noise(x * .19, y * .19, z * .19) - .2; const w = b ? 1 - smooth(1.5, 2.25, k) : 0;
      if (w > 0) {
        const dx = x - b.x, dz = z - b.z, q = Math.hypot(dx * b.rx, dz * b.rz), u = Math.atan2(dz, dx) * b.n / 6.28318 + 200, f = u - Math.floor(u), tooth = smooth(0, .16, f) * (1 - f) * 1.32 - .5, h = (y + 300) / 6.4, g = h - Math.floor(h), step = smooth(0, .22, g) * (1 - .55 * g) - .55;
        v += w * (b.hall ? 5.2 * (tooth + .24) * smooth(.62, .85, q) + 2.6 * step : 3.3 * tooth * smooth(.5, .85, q) + 3.0 * step);
      }
      if (w < 1) { const h = (x * .64 + z * .74 + y * .22 + 900) / 8.4, g = h - Math.floor(h); v += (1 - w) * (2.5 * (smooth(0, .15, g) * (1 - g) * 1.3 - .5)); }
      if (H) { const dx = x - H.c[0], dy = y - H.o, dz = z - H.c[2], q = Math.min(H.R - Math.sqrt(dx * dx + dy * dy + dz * dz), y - H.lo, H.hi - y) + v; if (q > -2) v += 27 * smooth(-1.6, 1.8, q); }
      return a * v;
    };
  },
  surface: /* glsl */`
 // engraved and inlaid: graduated lines run round the walls, clock faces are let into the flats. Worn through in places, and grown over in others
 float flat0=max(w.x,max(w.y,w.z)),keep=smoothstep(.34,.60,vnoise(p*.085+31.)+(A.r-.5)*.22)*(1.-cut)*(1.-.85*cov)*smoothstep(95.,40.,vDepth); vec3 ax=abs(n); vec2 q=ax.y>max(ax.x,ax.z)?p.xz:ax.x>ax.z?p.zy:p.xy; vec3 tu=ax.y>max(ax.x,ax.z)?vec3(1,0,0):ax.x>ax.z?vec3(0,0,1):vec3(1,0,0),tv=ax.y>max(ax.x,ax.z)?vec3(0,0,1):vec3(0,1,0);
 float ink=0.,ray=0.,face0=0.,fine=smoothstep(46.,16.,vDepth),side0=smoothstep(.72,.45,ax.y),e0=.03+vDepth*.0016; vec3 gr=vec3(0.);
 if(cut<.9&&cov<.98&&vDepth<100.){
  float yb=p.y+(big-.5)*2.2,bd=(fract(yb/6.4+.18)-.5)*6.4,ln=smoothstep(.055+e0,.055,abs(bd)); float tk=abs(fract(q.x/.8)-.5)*.8,tk5=abs(fract(q.x/4.)-.5)*4.;
  float marks=smoothstep(.018+e0,.018,.4-tk)*step(.0,bd)*step(bd,.40)*fine+smoothstep(.03+e0,.03,2.-tk5)*step(.0,bd)*step(bd,1.1); ink=max(ln,marks)*side0*keep; gr+=vec3(0.,sign(bd),0.)*smoothstep(.34,.1,abs(bd))*side0; ray=keep*ln*side0*pow(.5+.5*sin(q.x*.16-uTime*1.1+floor(yb/6.4)*2.),18.);
  // the faces
  vec2 c=floor(q/21.); vec3 r3=h33(vec3(c+(ax.y>max(ax.x,ax.z)?0.:ax.x>ax.z?40.:80.),floor(dot(p,step(vec3(flat0-1e-4),w))/34.)+3.)); float R0=5.+4.8*r3.z; vec2 o=(c+.5)*21.+(r3.xy-.5)*(20.5-2.*R0),dl=q-o; float dr=length(dl);
  if(fract(r3.x*7.+r3.y*3.)>.45&&dr<R0*1.05){ float an=atan(dl.y,dl.x)/6.28318,fl=smoothstep(.62,.80,flat0),m60=abs(fract(an*60.)-.5)/60.*6.28318*dr,m12=abs(fract(an*12.)-.5)/12.*6.28318*dr,wd=.03+e0; face0=1.-smoothstep(.50,.66,vnoise(p*.21+7.)+(A.r-.5)*.3);
   float ring=smoothstep(.085+e0,.085,abs(dr-R0*1.01))+smoothstep(.02+e0,.02,abs(dr-R0*.965))+smoothstep(.02+e0,.02,abs(dr-R0*.80))+smoothstep(.045+e0,.045,abs(dr-R0*.42))+smoothstep(.02+e0,.02,abs(dr-R0*.36)); float h12b=.5/12.*6.28318*dr-m12,h60=.5/60.*6.28318*dr-m60; float hw=.03+.42*max(0.,dr/R0-.52); ring+=smoothstep(hw+e0,hw,h12b)*step(R0*.52,dr)*step(dr,R0*.76)+smoothstep(.018+e0,.018,h60)*step(R0*.83,dr)*step(dr,R0*.93)*fine+smoothstep(.02+e0,.02,abs(dr*cos((fract(an*12.)-.5)/12.*6.28318)-R0*.30))*step(dr,R0*.36);
   float tm=floor(uTime*1.2)+smoothstep(0.,.25,fract(uTime*1.2)),hd=abs(fract(an-tm/60.*sign(r3.z-.5)+r3.x)-.5); ray=mix(ray,smoothstep(.012,.0,hd)*step(dr,R0*.8)*.7+smoothstep(.10,.0,hd)*smoothstep(.10+e0,.10,abs(dr-R0))*1.4,fl); ink=mix(ink,sat(ring),fl*step(dr,R0*1.03)); ray*=mix(1.,face0,fl); al*=1.-.45*fl*face0*step(dr,R0); s.rough=mix(s.rough,.38,fl*face0*step(dr,R0)*.7); ring*=face0; gr=mix(gr,(tu*dl.x+tv*dl.y)/max(dr,.1)*sign(dr-R0)*smoothstep(.5,.1,abs(dr-R0)),fl); }
  float on0=(1.-cut)*(1.-.85*cov)*smoothstep(100.,50.,vDepth); ink*=on0; ray*=on0; float worn0=.55+.45*A.r,ink0=on0*max(keep,face0); s.normal=normalize(s.normal+gr*.55*ink0*fine); al=mix(al,vec3(1.,.66,.26)*worn0,ink*.92); s.metal=max(s.metal,ink*.95); s.rough=mix(s.rough,.26,ink); s.emissive+=mix(uGlow,uGlow2,.92)*ray*(.35+1.1*uBeat);
 }
 // blasted open, it is ore all the way through
 s.metal=max(s.metal,cut*(.55+.4*A.b)); s.rough=mix(s.rough,.24+.2*A.r,cut); glit=.22+.5*cut;
`,
  eco: [
    { k: 'escapewheel', v: 2, m: 'brass', n: 26, s: [8, 19], y: [-.75, .8], gap: 27, stand: 'normal', r: [.10, .42], seat: .10, lamp: .8 },
    { k: 'astrolabe', v: 2, m: 'gold', n: 30, s: [6, 13], y: [.45, 1], gap: 22, stand: 'up', r: [.13, .8], lamp: 1, seat: .03 },
    { k: 'pallets', v: 3, m: 'iron', n: 60, s: [3.5, 11], y: [-.6, .65], gap: 9, stand: 'normal', r: [.20, .62], pow: 1.6, lamp: .7 },
    { k: 'plumbs', v: 3, m: 'brass', n: 62, s: [5, 20], y: [-1, -.5], gap: 8, stand: 'hang', lamp: 1.1, pow: 1.5, far: 190 },
    { k: 'pilot', v: 2, m: 'gold', n: 74, s: [1.8, 4.6], y: [-.2, 1], gap: 8, stand: 'normal', lamp: 1.5, pow: 1.4 },
    { k: 'mainspring', v: 3, m: 'gold', n: 120, s: [1.1, 4.4], y: [-.4, 1], gap: 3, near: .75, stand: 'normal', pow: 1.6 },
    { k: 'arbors', v: 3, m: 'brass', n: 130, s: [.8, 3], y: [-.7, 1], gap: 2.2, near: .9, stand: 'normal', pow: 1.5 },
    { k: 'druse', v: 2, m: 'gem', n: 80, s: [.9, 3.4], y: [-1, 1], gap: 2.4, near: .8, stand: 'normal', dim: .7, pow: 1.6 }],
  // brass filings turning over in the light, and here and there a spark from a pilot flame
  motes: { style: 4, count: 1.15, share: .17, drift: [.05, -.09, .03], sway: 1.5, size: .017, rare: .034, lit: 1.7, color: [1, .82, .54], self: [1, .55, .14], self2: [.14, .62, 1] }
};
