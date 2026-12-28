// The Glass Sea: how the rock is shaped, what covers it, what grows there. No three.js in this file: the rock worker reads it too.
// Below lie dunes with one sharp edge each, all combed by the same dead wind. The walls are waves: they climb hollow-faced, one over another, and stop just as they break. Overhead the glass ran, and hangs in curtains.
const WX = .86, WZ = .51; // the way the wind blew
export default {
  sculpt: ({ noise, smooth, clamp }, level) => {
    // The sculptor must know floor from ceiling: a coarse grid holds how high each place sits in its own room (-1 floor .. 1 roof), and how large that room is
    const S = 9, o = level.origin, n = [0, 1, 2].map(i => Math.ceil((level.n[i] - 1) * level.vox / S) + 2), X = n[0], XY = n[0] * n[1], tilt = new Float32Array(XY * n[2]), wide = new Float32Array(XY * n[2]), air = level.prims.filter(p => !p.solid && !p.yaw);
    for (let k = 0, q = 0; k < n[2]; k++) for (let j = 0; j < n[1]; j++) for (let i = 0; i < X; i++, q++) {
      const x = o[0] + i * S, y = o[1] + j * S, z = o[2] + k * S; let sw = 1e-9, st = 0, sr = 0;
      for (const p of air) {
        let d, t, r; if (p.k === 'cap' || p.k === 'tub') { const a = p.a, b = p.b, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], h = clamp(((x - a[0]) * bx + (y - a[1]) * by + (z - a[2]) * bz) / (bx * bx + by * by + bz * bz + 1e-6)), dy = y - a[1] - by * h; r = p.ra; d = Math.hypot(x - a[0] - bx * h, dy, z - a[2] - bz * h) - r; t = dy / r; }
        else { const c = p.c, R = p.r, dy = (y - c[1]) / R[1]; r = Math.min(R[0], R[1], R[2]); d = (Math.hypot((x - c[0]) / R[0], dy, (z - c[2]) / R[2]) - 1) * r; t = dy; }
        if (d > 40) continue; const w = Math.exp(-Math.max(d, -12) * .28); sw += w; st += w * clamp(t, -1.4, 1.4); sr += w * r;
      } tilt[q] = st / sw; wide[q] = clamp(sr / sw / 27, .34, 1);
    }
    const at = (F, x, y, z) => { x = (x - o[0]) / S; y = (y - o[1]) / S; z = (z - o[2]) / S; const i = x | 0, j = y | 0, k = z | 0, q = i + X * j + XY * k; x -= i; y -= j; z -= k; const a = F[q] + (F[q + 1] - F[q]) * x, b = F[q + X] + (F[q + X + 1] - F[q + X]) * x, c = F[q + XY] + (F[q + XY + 1] - F[q + XY]) * x, d = F[q + XY + X] + (F[q + XY + X + 1] - F[q + XY + X]) * x, e = a + (b - a) * y; return e + (c + (d - c) * y - e) * z; };
    return (x, y, z, a) => {
      const t = at(tilt, x, y, z), g = at(wide, x, y, z), floor = smooth(.28, .72, -t), roof = smooth(.45, .85, t), wall = 1 - Math.max(floor, roof); let d = 1.6 * noise(x * .03, y * .03, z * .03);
      if (floor > 0) { const side = noise(x * .017 + 9, 4.5, z * .017), u = (x * WX + z * WZ) / 25 + side * .85, f = u - Math.floor(u), h = f < .74 ? Math.pow(f / .74, 1.5) : 1 - smooth(.74, 1, f); d += floor * (2.2 - h * (5.4 + 3 * noise(x * .021 - z * .02, 8.1, z * .021 + x * .02))); }
      if (wall > 0) { const v = y / 14.5 + .75 * noise(x * .019, y * .012, z * .019) + .22 * noise(x * .055, 2, z * .055), f = v - Math.floor(v), h = Math.pow(f, 2.3) * smooth(1, .93, f); d += wall * (1.7 - 6.2 * h + .7 * noise(x * .2, y * .05, z * .2)); }
      if (roof > 0) { const c = Math.abs(noise(x * .034 * WX + z * .034 * WZ + 3, y * .02, z * .013 * WX - x * .013 * WZ)); d += roof * (1.8 - 5.6 * Math.pow(1 - Math.min(1, c * 1.9), 3)); }
      return a * g * d;
    };
  },
  surface: /* glsl */`
 float dry=smoothstep(.26,.60,n.y+(M.r-.5)*.40+(mid-.5)*.28)*(1.-cut),gls=(1.-dry)*(1.-cut); vec2 wind=vec2(.86,.51); cov=max(cov*dry,dry); vec3 warm=mix(uGlow,uGlow2,smoothstep(.50,.66,vnoise(p*.024+31.)));
 if(gls>.01){ // glass: two sheets of flaws sliding at different depths, filaments that carry light along the wave, and crests thin enough to shine through
  float flute=vnoise(vec3(p.x*.62,p.y*.07,p.z*.62)+big*2.); s.normal=normalize(n+N*.55+MN*.55+vec3(vnoise(p*vec3(.9,.12,.9)+3.)-.5,0.,vnoise(p*vec3(.9,.12,.9)+17.)-.5)*.42);
  vec3 rd=refract(-V,s.normal,.70),q1=p+rd*1.5,q2=p+rd*4.6; float nv=sat(dot(V,s.normal)),fr=pow(1.-nv,3.);
  float v2=vnoise(q2*vec3(.20,.13,.20)+9.); vec2 al1=vec2(dot(q1.xz,wind),dot(q1.xz,wind.yx*vec2(-1.,1.)));
  float l1=q1.y*.30+3.4*vnoise(q1*vec3(.040,.055,.040)+4.)+.35*vnoise(q1*.35),i1=floor(l1),e1=abs(fract(l1)-.5),h1=h11(i1*3.7+2.); float f1=smoothstep(.030+.03*h1,.004,e1)*smoothstep(.34,.60,vnoise(vec3(al1*.045,i1*5.3)));
  float l2=q2.y*.17+2.6*vnoise(q2*vec3(.030,.045,.030)+40.),i2=floor(l2),e2=abs(fract(l2)-.5),h2=h11(i2*5.1+7.); float f2=smoothstep(.06,.0,e2)*smoothstep(.40,.65,vnoise(vec3(al1*.03+9.,i2*3.1)));
  float run=pow(.5+.5*sin((al1.x+al1.y*.6)*.11*(h1<.5?-1.:1.)-uTime*(1.1+h1)+i1*2.4),10.),run2=pow(.5+.5*sin(al1.x*.07-uTime*.8+i2*1.7),6.);
  float thin=smoothstep(-2.4,-.3,sdf(p-n*3.4)); vec3 gi=giAt(p+n*3.);
  vec3 body=mix(vec3(.010,.085,.10),vec3(.30,.62,.60),sat(v2*.55+flute*.25+fr*.35+thin*.3-.18)); al=mix(al,body*(.55+.6*A.r),gls*.92); s.rough=mix(s.rough,.05+.10*flute*A.r,gls); s.sss=max(s.sss,.75*gls);
  s.emissive+=gls*(warm*(f1*(.05+2.4*run)+f2*(.03+.7*run2))*(.7+.7*uBeat)+gi*vec3(.20,.62,.60)*(.22+.55*v2+.5*f2)*nv+giAt(p-n*5.)*vec3(.45,1.,.92)*thin*1.1+warm*thin*(.035+.05*uBass)+gi*vec3(.7,1.,.98)*fr*.45); glit=.25;
 }
 if(dry>.01){ // sand: combed by the wind, bright at the crests, and burnt to glass wherever the lightning ran
  vec2 wq=p.xz+vec2(vnoise(p*.30),vnoise(p*.30+7.))*2.6; float ph=dot(wq,wind)*5.2,fade=smoothstep(46.,8.,vDepth); float rip=sin(ph)*.6+sin(ph*2.+1.)*.25; vec3 wd=vec3(wind.x,0.,wind.y);
  vec3 sn=normalize(n*1.25+wd*cos(ph)*.42*fade*smoothstep(.45,.9,n.y)+N*.16+(vec3(h13(floor(p*24.)),.5,h13(floor(p*24.)+5.))-.5)*.10*fade); s.normal=normalize(mix(s.normal,sn,dry));
  vec3 sd=uCover.rgb*(.80+.35*big+.16*rip*fade+.30*smoothstep(.35,.8,M.r)); al=mix(al,sd,dry); s.rough=mix(s.rough,.94,dry); s.sss=mix(s.sss,.22,dry); glit=mix(glit,1.5,dry);
  vec3 lq=vec3(p.x,p.y*.4,p.z)+vec3(vnoise(p*.23)-.5,0.,vnoise(p*.23+5.)-.5)*6.+vec3(vnoise(p*1.1+3.)-.5,0.,vnoise(p*1.1+8.)-.5)*2.6; float c1=abs(vnoise(lq*.085+13.)*2.-1.),c2=abs(vnoise(lq*.24+3.)*2.-1.); float zone=smoothstep(.52,.68,vnoise(p*.034+77.)); float burn=(smoothstep(.040,.008,c1)+smoothstep(.055,.0,c2)*smoothstep(.34,.02,c1)*.8)*zone; burn=sat(burn)*dry;
  if(burn>.01){ float go=pow(.5+.5*sin(c2*9.+dot(p,vec3(.11,.05,.13))-uTime*1.6),8.); al=mix(al,vec3(.05,.13,.13),burn*.85); s.rough=mix(s.rough,.10,burn); s.emissive+=uGlow2*burn*burn*(.05+.95*go)*(.7+.6*uBeat); s.sss=max(s.sss,burn*.6); }
 }
`,
  // stand/lamp/r and the rest as in ../props-scatter.js
  eco: [
    { k: 'fulgurarch', v: 2, m: 'gem', n: 15, s: [11, 24], y: [.45, 1], gap: 30, stand: 'up', r: [0, 0], hp: 20, lamp: 1.1, seat: .02, bright: 1.1 },
    { k: 'breaker', inward: true, v: 3, m: 'gem', n: 30, s: [5, 15], y: [.66, 1], gap: 18, stand: 'up', r: [.26, .62], hp: 13, lamp: 1.1, seat: .05, pow: 1.4, bright: 1.1 },
    { k: 'fulgurtree', v: 3, m: 'gem', n: 62, s: [5, 21], y: [.3, 1], gap: 11, stand: 'up', r: [.05, .5], hp: 10, lamp: 1.05, pow: 1.5, bright: 1.35 },
    { k: 'fulgurroot', v: 3, m: 'gem', n: 66, s: [4, 20], y: [-1, -.4], gap: 9, stand: 'hang', hp: 8, lamp: .9, pow: 1.5, bright: 1.25 },
    { k: 'sheets', v: 2, m: 'ice', n: 60, s: [2.4, 9], y: [-.2, 1], gap: 8, near: .4, stand: 'normal', r: [.16, .7], hp: 7, lamp: .8, pow: 1.6, dim: .7 },
    { k: 'fulgurpipes', v: 2, m: 'gem', n: 90, s: [1.2, 4.6], y: [.2, 1], gap: 4, near: .7, stand: 'up', r: [.2, .4], hp: 6, bright: .7 },
    { k: 'glassdrops', v: 2, m: 'gem', n: 110, s: [1, 3], y: [.1, 1], gap: 2.4, near: .8, stand: 'normal', dim: .5 },
    { k: 'statichair', v: 2, m: 'sea', n: 80, s: [1.4, 5], y: [.3, 1], gap: 4, near: .6, stand: 'up', pow: 1.5, bright: 1.6 }],
  motes: { style: 2, count: 1.1, share: .12, drift: [1.5, .10, .85], sway: 1.2, size: .013, rare: .022, lit: 1.5, color: [1, .92, .74], self: [1, .66, .20], self2: [.25, .95, 1] }
};
