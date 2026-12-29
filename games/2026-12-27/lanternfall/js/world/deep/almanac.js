// The Almanac (biome 10): how the rock is shaped, what covers it, what grows there. No three.js in this file: the rock worker reads it too.
// A valley under an open sky, inside a moon. Hillsides stepped by ploughs that never were, chalk showing where the grass has slipped, and between the rooms sunken lanes walled in dry stone, with the light coming down through leaves.
// One sun stands over the whole of it. Its light is worked out here and written into the stone itself, with the shadow of the stone (sdf) and of slow clouds, for the lamps of a cave could never look like a morning.
//
// THE YEAR, for whoever dresses a room or turns it: what the rock and the air are in each season (rows of `look` and `air` as in a dress). The shader reads the time of year from the colour of the cover alone:
// all three channels over .8 is snow, green is grass, red as strong as green is stubble and straw, red twice the green is fallen leaves. So a row that is lerped from one season to the next carries the whole hillside with it.
export const YEAR = {
  winter: { look: { rockA: [.13, .16, .22], rockB: [.56, .60, .66], rockC: [.30, .34, .42], cover: [.84, .89, .96, .94], glow: [.50, .74, 1], glow2: [1, .70, .30], mats: ['pale', 'snow', 'strata'] }, air: { fog: [.095, .135, .200], fogDensity: .0011, haze: .25, amb: [.125, .160, .235], tint: [.99, 1, 1.03], exposure: 2.5 } },
  spring: { look: { rockA: [.14, .14, .09], rockB: [.60, .59, .50], rockC: [.33, .37, .20], cover: [.150, .255, .060, .94], glow: [.66, .95, .40], glow2: [1, .70, .80], mats: ['pale', 'moss', 'strata'] }, air: { fog: [.085, .150, .200], fogDensity: .0010, haze: .25, amb: [.095, .125, .160], tint: [1, 1.01, 1], exposure: 2.4 } },
  summer: { look: { rockA: [.18, .14, .075], rockB: [.64, .57, .41], rockC: [.46, .34, .14], cover: [.60, .50, .19, .92], glow: [1, .76, .24], glow2: [.40, .80, 1], mats: ['pale', 'gold', 'strata'] }, air: { fog: [.085, .150, .230], fogDensity: .0011, haze: .25, amb: [.095, .118, .160], tint: [1.02, 1, .98], exposure: 2.4 } },
  autumn: { look: { rockA: [.13, .095, .080], rockB: [.54, .47, .38], rockC: [.36, .21, .11], cover: [.36, .150, .048, .92], glow: [1, .50, .16], glow2: [.70, .46, 1], mats: ['pale', 'ash', 'strata'] }, air: { fog: [.125, .115, .165], fogDensity: .0013, haze: .25, amb: [.115, .108, .145], tint: [1.03, .99, .97], exposure: 2.4 } }
};
// The time of year and the sun, for the rock here and for the landmarks (landmarks/almanac-near-kit.js). w4: how much of winter, spring, summer, autumn there is. The sun stands lower in the cold half of the year
export const SUN_GLSL = /* glsl */`
vec3 almL(vec4 w4){return normalize(vec3(-.52,dot(w4,vec4(.34,.60,.74,.42)),.44));}
vec3 almSun(vec4 w4){return vec3(1.10,.88,.68)*w4.x+vec3(1.32,1.20,.92)*w4.y+vec3(1.40,1.20,.80)*w4.z+vec3(1.34,.96,.56)*w4.w;}
vec3 almSky(vec4 w4){return vec3(.30,.46,.80)*w4.x+vec3(.28,.48,.70)*w4.y+vec3(.24,.44,.78)*w4.z+vec3(.38,.36,.62)*w4.w;}`;
export default {
  // broad downs, and lynchets: every wall is stepped in long level treads a few metres apart, that wander up and down with the hill
  sculpt: ({ noise }) => (x, y, z, a) => { const n = noise(x * .021, y * .024, z * .021), m = noise(x * .058 + 9, y * .05, z * .058), t = (y + 5.5 * n + 1.6 * m) / 7.6, f = t - Math.floor(t), s = f < .74 ? f / .74 : (1 - f) / .26; return a * (2.3 * n + .9 * m + 2.5 * (s * s * (3 - 2 * s) - .5)); },
  surface: /* glsl */`
 vec4 w4; { float lo=min(uCover.r,min(uCover.g,uCover.b)),q=uCover.r/max(uCover.g,.01); w4.x=smoothstep(.45,.80,lo); w4.w=(1.-w4.x)*smoothstep(1.45,2.1,q); w4.z=(1.-w4.x-w4.w)*smoothstep(.72,1.05,q); w4.y=max(0.,1.-w4.x-w4.z-w4.w); }

#if ROOMS==1
 float lane=sat(1.-(zBand-3.)*.5);
#else
 float lane=0.;
#endif
 { vec3 mid=p+n*6.5; lane=max(lane,smoothstep(4.,1.,sdf(mid+n*6.5))*smoothstep(4.,1.,sdf(mid+vec3(0.,9.5,0.)))*smoothstep(4.,1.,sdf(mid-vec3(0.,9.5,0.)))); }; // a passage begins where the other wall is near
 float near1=smoothstep(64.,22.,vDepth),near2=smoothstep(30.,9.,vDepth),ny=abs(n.y),steep=smoothstep(.72,.42,ny)*(1.-cut); vec3 nn=s.normal;
 // chalk: white, soft, rained on, with a line of black flints every few metres
 { float rain=vnoise(vec3(p.x*1.3,p.y*.10,p.z*1.3)+big*4.); al=mix(al,al*vec3(.80,.84,.90)*(.70+.5*rain),steep*.55); float fy=(p.y+(big-.5)*7.+(mid-.5)*1.4)/4.7,fr=abs(fract(fy)-.5)*4.7; vec3 fq=vec3(p.x,p.y*1.6,p.z)*1.35,fi=floor(fq),fh=h33(fi); float fd=length((fract(fq)-.5-(fh-.5)*.4)*vec3(1.,1.3,1.)); float fl=smoothstep(.34+.10*fh.y,.24,fd)*step(fh.x,.62)*smoothstep(.62,.30,fr)*steep*(1.-cov)*(1.-lane)*near1; al=mix(al,vec3(.045,.050,.062)*(1.+1.4*smoothstep(.22,.05,fd)*fh.z),fl); s.rough=mix(s.rough,.30,fl); }
 // dry stone: courses of flat stones, each cut, tilted and weathered by itself, with moss in the gaps and a row set on edge now and then. All of the lanes, and here and there a stretch that holds up a field
 float dry=steep*(1.-cov)*max(lane,smoothstep(.56,.60,vnoise(vec3(p.x*.047,p.y*.032,p.z*.047)+13.))); if(dry>.01){
  float ax=step(abs(n.z),abs(n.x)),u=mix(p.x,p.z,ax),y0=p.y+.22*sin(u*.31)+.10*sin(u*.83+1.); float row=floor(y0/.62),kind=h11(row*3.1+7.),hh=.62; vec2 q=vec2(u/mix(.62,1.55,step(.16,kind))+h11(row)*9.,fract(y0/.62)); float id=floor(q.x),j0=.5+(h12(vec2(id,row))-.5)*.62,fx=fract(q.x); float c0=fx<j0?id*2.:id*2.+1.; float wl=fx<j0?min(fx+ (1.-(.5+(h12(vec2(id-1.,row))-.5)*.62)),j0-fx):min(fx-j0,1.-fx+(.5+(h12(vec2(id+1.,row))-.5)*.62)); c0=fx<j0?id:id+1.;
  float r0=h12(vec2(c0,row)+3.),r1=h12(vec2(c0,row)+41.),wx=wl*mix(.62,1.55,step(.16,kind)),wy=min(q.y,1.-q.y)*hh,e=min(wx,wy)+(A.r-.5)*.07; float px=vDepth*.0012,st=smoothstep(.015,.075+px,e),rn=smoothstep(.0,.20,e); vec3 sc=mix(uRockB*vec3(.80,.78,.74),mix(uRockC*1.15,uRockB*.62,r1),step(.42,r0))*(.55+.75*r1)*(.62+.6*A.r); sc=mix(sc,sc*vec3(.62,.74,.46),smoothstep(.55,.75,vnoise(p*.9+r0*3.)));
  al=mix(al,mix(mix(uRockA*.22,uCover.rgb*.22,.5),sc*(.55+.5*rn),st),dry*near1+dry*(1.-near1)*.75*st); vec3 tv=vec3(1.-ax,0.,ax); nn=normalize(mix(nn,normalize(n+tv*((r0-.5)*.42)+vec3(0.,(r1-.5)*.40+(q.y>.5?1.:-1.)*(1.-smoothstep(.0,.12,wy))*.7,0.)+(A.rgb-.5)*.35),dry*near1*.92)); s.rough=mix(s.rough,.86,dry); }
 // what lies on the ground: snow in long ripples, grass with flowers in it, mown rows, or leaf upon leaf
 if(cov>.02){ vec3 g=uCover.rgb; float tu=vnoise(p*.85+3.),bl=near1>.01?vnoise(vec3(p.x*7.,p.y*3.,p.z*7.)):.5,bl2=near2>.01?vnoise(vec3(p.x*23.,p.y*6.,p.z*23.)):.5; vec3 c=vec3(0.),bn=vec3(0.);
  if(w4.x>.01){ float rp=.5+.5*sin((p.x*.8+p.z*1.3)*1.5+vnoise(p*.35)*7.); c+=w4.x*g*(.90+.10*rp)*mix(vec3(.80,.88,1.),vec3(1.),smoothstep(.25,.7,tu)); bn+=w4.x*vec3(cos((p.x*.8+p.z*1.3)*1.5+vnoise(p*.35)*7.)*.10,0.,.08*(tu-.5)); glit=max(glit,1.1*w4.x*cov); }
  if(w4.y>.01){ vec3 gr=g*(.50+.62*bl+.35*(bl2-.5))*mix(vec3(.72,.94,.80),vec3(1.30,1.10,.72),smoothstep(.30,.72,tu)); if(near1>.01){vec3 fq=p*1.55,fi=floor(fq),fr=h33(fi+5.),d=fract(fq)-.5-(fr-.5)*.55; float patch0=smoothstep(.50,.62,vnoise(p*.11+7.)),l=length(d.xz),pet=smoothstep(.20,.15,l*(1.+.22*sin(atan(d.z,d.x)*5.)))*step(1.-.55*patch0,fr.x)*smoothstep(.3,.6,n.y); vec3 fc=fr.y<.5?vec3(.90,.88,.80):fr.y<.8?vec3(.95,.78,.20):vec3(.42,.46,.95); gr=mix(gr,mix(fc,vec3(.95,.70,.10),smoothstep(.07,.05,l)),pet*near1);} c+=w4.y*gr; bn+=w4.y*(vec3(bl,.5,vnoise(p*7.+9.))-.5)*.75*near1; }
  if(w4.z>.01){ float ro=dot(p.xz,vec2(.80,.60))+.8*(tu-.5),rw=.5+.5*sin(ro*3.1),sw=step(.5,fract(ro*.062+.1)); c+=w4.z*mix(g*(.52+.52*bl)*(.78+.30*rw),g*vec3(.86,.94,.70)*(.60+.5*bl),smoothstep(.62,.74,vnoise(p*.05+2.)))*(.92+.14*sw)*(1.+.4*(bl2-.5)); bn+=w4.z*vec3(.80,0.,.60)*cos(ro*3.1)*.28*near1+w4.z*(vec3(bl2,.5,bl)-.5)*.5*near1; }
  if(w4.w>.01){ vec3 lc=mix(g,vec3(.34,.225,.075),smoothstep(.42,.70,vnoise(p*.21+5.)))*(.55+.5*tu+.45*bl); lc=mix(lc,vec3(.115,.135,.045)*(.6+.8*bl),smoothstep(.60,.72,vnoise(p*.33+21.))*.8); if(near1>.01) for(float i=0.;i<2.;i++){ vec2 q=(i<.5?p.xz:p.zx+vec2(4.7,p.y))*(i<.5?1.25:1.7)+i*9.,k=floor(q); vec3 r=h33(vec3(k,i*7.)); vec2 d=fract(q)-.5-(r.xy-.5)*.4; float t=r.z*6.283; d=vec2(cos(t)*d.x-sin(t)*d.y,sin(t)*d.x+cos(t)*d.y); float lf=smoothstep(.04,.0,length(d*vec2(1.,2.0))-.40+.05*sin(atan(d.y,d.x)*7.)); vec3 k0=r.x<.30?vec3(.70,.36,.055):r.x<.55?vec3(.60,.17,.035):r.x<.75?vec3(.44,.085,.035):r.x<.9?vec3(.72,.50,.10):vec3(.24,.11,.05); lc=mix(lc,k0*(.75+.5*r.y)*(1.-.35*smoothstep(.03,.0,abs(d.y))),lf*near1*.95); bn+=w4.w*lf*near1*(vec3(r.x,.5,r.y)-.5)*.35; } c+=w4.w*lc; }
  al=mix(al,c,cov*smoothstep(.0,.35,cov)); nn=normalize(nn+bn*cov); s.sss=max(s.sss,cov*(.25+.35*w4.x)); s.rough=mix(s.rough,.95,cov); }
 s.normal=nn;
 // the sun, the shadow of the hill, and clouds that take their time
 { vec3 L=normalize(vec3(-.52,dot(w4,vec4(.34,.60,.74,.42)),.44)); float nl=dot(nn,L),sh=1.,t0=.8; if(nl>.0){for(int i=0;i<7;i++){float h=sdf(p+n*.7+L*t0);sh=min(sh,.55+3.2*h/t0);t0+=clamp(h,1.1,3.2);} sh=smoothstep(0.,1.,sat(sh));}
  float cl=smoothstep(.36,.62,vnoise(vec3(p.x*.030+uTime*.016,uTime*.006,p.z*.030))); float leafy=smoothstep(.50,.66,vnoise(vec3(p.x*.52+sin(uTime*.6)*.16,p.y*.30,p.z*.52+cos(uTime*.47)*.16))*.62+vnoise(p*1.5+uTime*.05)*.38); float lit=mix(sh*(.42+.58*cl),(.35+.65*leafy)*leafy*smoothstep(-.2,.7,n.y+.35),lane);
  vec3 sc=vec3(1.10,.88,.68)*w4.x+vec3(1.32,1.20,.92)*w4.y+vec3(1.40,1.20,.80)*w4.z+vec3(1.34,.96,.56)*w4.w,sk=vec3(.30,.46,.80)*w4.x+vec3(.28,.48,.70)*w4.y+vec3(.24,.44,.78)*w4.z+vec3(.38,.36,.62)*w4.w; s.emissive+=al*(sc*sat(nl*.88+.12)*lit*mix(.92,1.15,lane)+sk*(.5+.5*nn.y)*.20*(1.-.5*lane)); s.emissive+=al*sc*cov*.10*pow(1.-sat(dot(nn,V)),3.)*lit; }
`,
  // paper lantern fruit on bent stems, honesty with its silver moons, and bramble ropes in the lanes
  eco: [
    { k: 'physalis', v: 3, m: 'sea', n: 60, s: [1.8, 5.5], y: [-.2, .9], gap: 11, stand: 'up', lamp: .5, pow: 1.5, bright: .8 },
    { k: 'honesty', v: 3, m: 'sea', n: 70, s: [1.6, 4.6], y: [.35, 1], gap: 6, stand: 'up', pow: 1.5, dim: .6 },
    { k: 'bramble', v: 2, m: 'sea', n: 70, s: [3, 10], y: [-1, -.2], gap: 9, stand: 'hang', pow: 1.5, dim: .5 }],
  // seeds and chaff on a breath of air
  motes: { style: 0, count: .8, share: .20, drift: [.22, .04, .10], sway: 1.5, size: .016, rare: .034, lit: 1.0, color: [1, .97, .88], self: [.24, .20, .10], self2: [.16, .20, .24] }
};
