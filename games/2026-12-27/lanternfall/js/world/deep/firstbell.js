// The First Bell: how the rock is shaped, what covers it, what grows there. No three.js in this file: the rock worker reads it too.
// The night was upholstered. Every wall is padded with deep blue plush, drawn in along its seams and buttoned where three seams meet; the seams are corded in bone and gold, and through the pile somebody has pricked the stars.
// The padding is a lattice of cushions (the points whose three numbers add up to something even), the same few lines here and in the shader below, so that the cord always lies exactly in the crease.
const H = 9, WARP = [2.6, .043, 1.3, .051, .4, .047, 2.1];
export default {
  sculpt: ({ noise }) => {
    const pad = (x, y, z) => { const q = (x + WARP[0] * Math.sin(y * WARP[1] + WARP[2])) / H, r = (y + WARP[0] * Math.sin(z * WARP[3] + WARP[4])) / H, s = (z + WARP[0] * Math.sin(x * WARP[5] + WARP[6])) / H; let i = Math.round(q), j = Math.round(r), k = Math.round(s), a = q - i, b = r - j, c = s - k; if (i + j + k & 1) { const u = Math.abs(a), v = Math.abs(b), w = Math.abs(c); if (u >= v && u >= w) a -= a < 0 ? -1 : 1; else if (v >= w) b -= b < 0 ? -1 : 1; else c -= c < 0 ? -1 : 1; } a = Math.abs(a); b = Math.abs(b); c = Math.abs(c); return Math.max(a + b, b + c, a + c); };
    return (x, y, z, a) => { const d = pad(x, y, z); return a * (1.5 * noise(x * .028, y * .028, z * .028) + 3.5 * (d * d * d - .52)); };
  },
  surface: /* glsl */`
 { vec3 pq=(p+2.6*vec3(sin(p.y*.043+1.3),sin(p.z*.051+.4),sin(p.x*.047+2.1)))/9.,ip=floor(pq+.5),df=pq-ip; if(mod(ip.x+ip.y+ip.z,2.)>.5){vec3 q=abs(df); if(q.x>=q.y&&q.x>=q.z)df.x-=df.x<0.?-1.:1.; else if(q.y>=q.z)df.y-=df.y<0.?-1.:1.; else df.z-=df.z<0.?-1.:1.;}
 vec3 sg=vec3(df.x<0.?-1.:1.,df.y<0.?-1.:1.,df.z<0.?-1.:1.),af=abs(df); float s0=af.x+af.y,s1=af.y+af.z,s2=af.x+af.z,s3=max(s0,max(s1,s2)),s4=max(min(s0,s1),min(max(s0,s1),s2)); vec3 gd=s3==s0?vec3(sg.xy,0.):s3==s1?vec3(0.,sg.yz):vec3(sg.x,0.,sg.z); gd=normalize(gd);
 float flat1=length(gd-n*dot(gd,n)),seam=(1.-s3)*9.*.707/max(flat1,.35),along=dot(p,normalize(cross(n,gd)+1e-4)),px=vDepth*.0011,pile=vnoise(p*.55+big*3.),nv=sat(dot(V,n)),bare=cut;
 // plush: dark down in the pile, bright along its edge, and stroked this way and that by something large and careful
 float stroke=smoothstep(.36,.64,vnoise(vec3(p.x*.16,p.y*.10,p.z*.16)+pile*.7)); vec3 vel=mix(uRockA,uRockB,sat(.12+.55*stroke*A.r+.30*M.r))*(.42+.80*smoothstep(0.,4.2,seam)); vel+=uRockB*pow(1.-nv,2.4)*(.9+.9*stroke); al=mix(vel,al,bare); s.rough=mix(.96,s.rough,bare); s.sss=max(s.sss,.30*(1.-bare)); s.normal=normalize(mix(normalize(n+(s.normal-n)*.34+(A.rgb-.5)*.10),s.normal,bare));
 // old gold leaf, laid on in squares the way gilders do, and rubbed off again by all this time
 float gz=smoothstep(.56,.66,vnoise(p*.052+31.)*.62+.40*cov); if(gz>.01&&bare<.9){ vec3 ax=abs(n); vec2 q=(ax.y>max(ax.x,ax.z)?p.xz:ax.x>ax.z?p.zy:p.xy)/2.3; q+=.10*vec2(vnoise(vec3(q*.6,1.)),vnoise(vec3(q*.6,7.))); vec2 id=floor(q),f=abs(fract(q)-.5); float h=h12(id+3.),tear=.485-.11*vnoise(vec3(q*4.1,h*9.))*(.4+h),e=max(f.x,f.y); float leaf=smoothstep(tear+.012+px,tear,e)*step(h,gz*.82)*smoothstep(.72,.60,vnoise(p*1.9+h*9.)*.6+A.r*.45)*(1.-bare);
  al=mix(al,vec3(1.,.66,.25)*(.62+.5*A.r)*(.85+.3*h),leaf); s.metal=max(s.metal,leaf*.95); s.rough=mix(s.rough,.24+.25*A.r+.12*h,leaf); s.normal=normalize(mix(s.normal,normalize(n+(vec3(h12(id),h12(id+5.),h12(id+9.))-.5)*.16+(M.rgb-.5)*.18),leaf)); }
 // the seam: a cord of bone white wound with gold thread, a running stitch on either side of it, and a button where the seams meet
 float keep=(1.-bare)*smoothstep(78.,30.,vDepth),thin=smoothstep(.0,.25,uCover.a),cw=mix(.13,.25,thin)+px,cord=smoothstep(cw+.05+px,cw,seam)*keep*mix(.42,1.,thin),tw=fract(along*1.15+seam*1.6),round0=sqrt(sat(1.-seam*seam/(cw*cw)));
 if(cord>.01){ float gt=smoothstep(.62,.70,tw)*smoothstep(1.,.92,tw); vec3 cc=mix(vec3(.80,.74,.60)*(.35+.65*sin(tw*3.14)),vec3(1.,.66,.24),gt); al=mix(al,cc*(.45+.6*round0),cord); s.metal=mix(s.metal,gt*.9,cord); s.rough=mix(s.rough,.45,cord); s.normal=normalize(mix(s.normal,normalize(n*(.35+round0)+gd*(1.-round0)*.8),cord*.7)); }
 float st=smoothstep(.075+px,.05+px*.6,abs(seam-1.05))*smoothstep(.0,.06,.30-abs(fract(along*.72)-.5))*keep*smoothstep(60.,30.,vDepth)*mix(.4,1.,thin); al=mix(al,vec3(.95,.72,.36),st*.8);
 float kn=length(vec2((1.-s3),(1.-s4)))*9.*.72,bt=smoothstep(.95,.86,kn)*keep; if(bt>.01){ float rr=kn/.92; al=mix(al,vec3(1.,.70,.30)*(.55+.5*rr),bt); s.metal=mix(s.metal,1.,bt); s.rough=mix(s.rough,.22,bt); s.normal=normalize(mix(s.normal,normalize(n+gd*rr*.7),bt)); s.emissive+=mix(uGlow,vec3(1.),.3)*bt*smoothstep(.42,.12,kn)*(.4+1.6*uBeat); }
 // stars pricked through the plush, each with its own slow twinkle; the large ones have points
 vec3 tu=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),tv=cross(n,tu); float sky0=(1.-bare)*smoothstep(.2,1.1,seam);
 for(float i=0.;i<3.;i++){ float sc=i<.5?6.4:i<1.5?3.1:1.5; if(i>1.5&&vDepth>46.)break; vec3 q=p/sc+i*17.3,c=floor(q),r=h33(c+i*3.7); if(r.x>(i<.5?.50:.42))continue; vec3 d=(fract(q)-.5-(h33(c+9.1)-.5)*.5)*sc; float x=dot(d,tu),y=dot(d,tv),l=length(vec2(x,y)),big0=i<.5?1.:i<1.5?.55:.30,w0=(.045+.075*r.y*r.y)*big0,w1=max(w0,px*.95),tk=.30+.70*pow(.5+.5*sin(uTime*(.5+1.9*r.z)+r.x*60.),2.5);
  float core=smoothstep(w1*1.6,w1*.3,l)*min(1.,w0*w0/(w1*w1)*2.2+.25),ray=i<.5?step(.45,r.y)*exp(-l/(w1*5.))*(smoothstep(w1*.45,0.,abs(x))+smoothstep(w1*.45,0.,abs(y)))*.35:0.; vec3 sc0=mix(vec3(1.,.86,.60),mix(uGlow2,vec3(1.),.45),step(.62,r.z)); s.emissive+=sc0*(core*4.2+ray*2.6)*tk*sky0*(.8+.5*uBeat); }
 glit=.05+.5*bare; }
`,
  // pins with lit pearls, tassels, paper stars on wire, sickle moons, and small white bells that nod
  eco: [
    { k: 'nightpin', v: 3, m: 'gold', n: 74, s: [2.4, 8.5], y: [-.7, 1], gap: 8, stand: 'normal', r: [.05, .85], lamp: .9, pow: 1.5, bright: 1.3, seat: .02 },
    { k: 'tassel', v: 3, m: 'gold', n: 58, s: [4, 14], y: [-1, -.45], gap: 9, stand: 'hang', lamp: .7, pow: 1.5, far: 190 },
    { k: 'paperstar', v: 3, m: 'sea', n: 60, s: [2.4, 7], y: [.1, 1], gap: 7, stand: 'up', lamp: 1, pow: 1.5, bright: 1.2 },
    { k: 'sickle', v: 3, m: 'gem', n: 54, s: [1.8, 6.5], y: [-.8, .9], gap: 8, stand: 'normal', r: [.2, .7], hp: 7, lamp: 1, pow: 1.7, dim: .8 },
    { k: 'nodbells', v: 3, m: 'gold', n: 110, s: [1.2, 3.6], y: [-.1, 1], gap: 2.6, near: .55, stand: 'up', pow: 1.5, bright: 1.2 }],
  // dust of stars, coming down so slowly that it never lands
  motes: { style: 0, count: 1.1, share: .34, drift: [.05, -.16, .04], sway: 1.3, size: .013, rare: .042, lit: 1.3, color: [.86, .88, 1], self: [1, .80, .46], self2: [.62, .56, 1] }
};
