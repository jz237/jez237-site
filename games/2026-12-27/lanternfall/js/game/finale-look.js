// How the morning looks: the sky, the light, the mist, and the matter of everything that grows and stands in the valley. The picture goes through the same chain as every hollow
// (G-buffer, light, haze, temporal resolve, bloom, grade); only the four passes that think there is rock all round are swapped for ones that know a sun.
import * as THREE from '../../vendor/three.module.min.js';
import { COMMON, VOLUME, LIGHTS, FULLVERT, flat } from '../render/glsl.js';
import { TAA, FINAL } from '../render/passes.js';
const IN = 'in vec2 vUv; layout(location=0) out vec4 o0;\n';
export const LAND = /* glsl */`
uniform sampler2D tLand,tShade; uniform vec4 uLand,uSw; uniform vec3 uSun,uSunC; uniform float uDay;
vec2 landUV(vec2 p){return (p-uLand.xy)*uLand.zw;}
vec2 land(vec2 p){return texture(tLand,landUV(p)).rg;}
// 1 where the sun reaches: the map holds how high the shadow of everything toward the sun stands here
float sunAt(vec3 p,float soft){vec2 u=landUV(p.xz);if(any(lessThan(u,vec2(.002)))||any(greaterThan(u,vec2(.998))))return 1.;return smoothstep(-soft,.0,p.y-dot(texture(tShade,u),uSw)+.4);}
// where the flowers stand together
float bloomAt(vec2 p){return smoothstep(.50,.66,vnoise(vec3(p*.030,3.))*.72+vnoise(vec3(p*.11,8.))*.28);}
// gusts that walk over the grass
float gust(vec2 p,float t){return vnoise(vec3(p*.030+vec2(.35,.62)*t*.62,t*.08))*.75+vnoise(vec3(p*.11+vec2(.5,.8)*t*1.1,4.))*.25;}
`;
const SKY = /* glsl */`
vec3 air(vec3 d){float up=max(d.y,0.),h=length(d.xz)+1e-4,to=.5+.5*dot(d.xz,uSun.xz)/h/max(length(uSun.xz),.1);float sd=max(dot(d,uSun),0.),near=to*to;
 vec3 rim=mix(mix(vec3(.30,.20,.34),vec3(.95,.34,.16),near),mix(vec3(.62,.52,.68),vec3(1.55,.74,.26),near),uDay),top=mix(vec3(.022,.050,.15),vec3(.085,.285,.78),uDay),belt=mix(vec3(.20,.13,.30),vec3(.56,.40,.50),uDay);
 vec3 k=mix(top,belt,exp(-up*3.4)*.75);k=mix(k,rim,exp(-up*mix(9.,6.,near)));k+=uSunC*(vec3(1.05,.66,.42)*(pow(sd,6.)*.022+pow(sd,40.)*.050)+vec3(1.05,.86,.62)*pow(sd,300.)*.16+pow(sd,1600.)*.30)*mix(.35,1.,uDay);return k;}
float ridge(vec2 a,float f,float s){return vnoise(vec3(a*f,s))*.60+vnoise(vec3(a*f*2.7,s+2.))*.27+vnoise(vec3(a*f*7.3,s+3.))*.13;}
vec3 sky(vec3 d){vec3 k=air(d);float up=max(d.y,0.),sd=max(dot(d,uSun),0.);vec2 a=d.xz/max(length(d.xz),1e-3);
 // the last stars, and the great pale world that Ysmer goes round
 if(d.y>.12){vec3 q=d*90.,i=floor(q);float st=smoothstep(.16,.0,length(fract(q)-.5-(h33(i)-.5)*.6))*step(.965,h13(i));k+=vec3(.8,.9,1.)*st*sat(d.y*2.-.3)*max(0.,.55-uDay)*1.6;}
 {vec3 P=normalize(vec3(-.74,.50,-.62));float c=dot(d,P);if(c>.955){vec3 X=normalize(cross(vec3(.2,1.,.1),P)),Y=cross(P,X);vec2 q=vec2(dot(d,X),dot(d,Y))/.245;float r=dot(q,q);if(r<1.){vec3 n=X*q.x+Y*q.y-P*sqrt(1.-r);float li=smoothstep(-.10,.75,dot(n,normalize(uSun+vec3(0.,.35,.0))));float b=vfbm(vec3(q.y*5.+vnoise(vec3(q*2.6,1.))*1.3,q.x*.7,2.));vec3 w=mix(vec3(.86,.78,.74),vec3(.62,.66,.80),smoothstep(.3,.62,b));w=mix(w,vec3(1.,.92,.82),smoothstep(.55,.75,vfbm(vec3(q*3.,5.))));k=mix(k,k*.80+w*(.04+.72*li),smoothstep(1.,.965,r)*mix(.75,.80,uDay)*smoothstep(.10,.30,d.y));}
 k+=vec3(.5,.55,.7)*exp(-abs(sqrt(r)-1.)*38.)*.05;}}
 // high cloud, lit from underneath
 if(d.y>.015){vec2 q=d.xz/(up+.13);q+=vec2(uTime*.006,uTime*.003);float w=vfbm(vec3(q*.42,7.)),n=vfbm(vec3(q*vec2(.55,1.25)+w*1.7,uTime*.006)),m=vnoise(vec3(q*vec2(2.1,5.2)+w*4.,3.));float c=smoothstep(.43,.68,n+.16*(m-.5))*mix(1.,.30,smoothstep(.94,.985,dot(d,normalize(vec3(-.74,.50,-.62))))),th=smoothstep(.52,.80,n);vec3 lit=mix(mix(vec3(.62,.30,.42),vec3(.92,.66,.64),uDay),mix(vec3(1.7,.50,.22),vec3(2.3,1.12,.52),uDay),pow(sd,2.2)*.85+.10),dk=mix(vec3(.13,.12,.25),vec3(.36,.34,.50),uDay);float f=smoothstep(.02,.16,d.y);k=mix(k,mix(lit,dk,th*(.75-.45*pow(sd,4.))),c*f*.80);k+=lit*.10*smoothstep(.45,.8,m)*(1.-c)*f*smoothstep(.36,.6,w);
 float bar=smoothstep(.55,.72,vnoise(vec3(a*3.2+uTime*.004,d.y*46.)))*smoothstep(.03,.07,d.y)*smoothstep(.22,.10,d.y);k=mix(k,lit*1.1,bar*.45);}
 // the sun, and four lines of hills with mist lying between them
 float edge=smoothstep(.99955,.99972,dot(d,uSun)),bare=1.;vec3 rim=air(normalize(vec3(d.x,.012,d.z)));
 float lim=smoothstep(.99955,.9999,dot(d,uSun));vec3 disc=uSunC*mix(vec3(5.,2.6,1.1),vec3(11.,9.,7.),lim)*edge;for(int i=0;i<4;i++){float f=float(i),y=mix(.046,.004,f/3.)+(ridge(a+f*1.7,3.2+f*1.6,f*5.)-.5)*mix(.050,.040,f/3.);if(i==3)y+=.0045*vnoise(vec3(a*260.,5.));float m=smoothstep(.0011,-.0011,d.y-y);vec3 c=mix(rim*.92,mix(vec3(.040,.055,.105),vec3(.105,.150,.200),uDay),mix(.24,.66,f/3.));c=mix(c,rim*1.04,smoothstep(.012,.055,y-d.y)*.8);k=mix(k,c,m);bare*=1.-m;}
 return k+disc*bare;}
`;
const LIGHT = COMMON + VOLUME + LIGHTS + IN + LAND + /* glsl */`
uniform sampler2D tG0,tG1,tG2,tDepth; uniform mat4 uInvVP; uniform vec3 uEye; uniform vec4 uShip; uniform vec2 uRes; uniform float uFrame,uTime,uAO;` + SKY + /* glsl */`
vec3 wpos(vec2 uv,float z){vec4 h=uInvVP*vec4(vec3(uv,z)*2.-1.,1.);return h.xyz/h.w;}
float D(float a,float nh){float q=nh*nh*(a*a-1.)+1.;return a*a/(PI*q*q+1e-6);}
vec3 brdf(vec3 N,vec3 V,vec3 L,vec3 dif,vec3 f0,float r,float wrap){float nl=dot(N,L),dl=sat((nl+wrap)/((1.+wrap)*(1.+wrap)));if(dl<=0.)return vec3(0.);vec3 H=normalize(V+L);float nh=sat(dot(N,H)),nv=sat(dot(N,V))+1e-3,lh=sat(dot(L,H)),a=r*r,k=a*.5+.02;nl=sat(nl);float vis=.25/((nl*(1.-k)+k)*(nv*(1.-k)+k));vec3 F=f0+(1.-f0)*pow(1.-lh,5.);return dif*dl*.318+F*min(D(max(a,.004),nh)*vis,60.)*nl;}
void main(){vec2 uv=vUv;float z=texture(tDepth,uv).r;vec3 far=wpos(uv,.5),rd=normalize(far-uEye);if(z>=1.){o0=vec4(min(sky(rd),vec3(60.)),1.);return;}
 vec4 a=texture(tG0,uv),b=texture(tG1,uv),c=texture(tG2,uv);float dist=c.a;vec3 P=uEye+rd*dist,N=octD(b.xy),V=-rd;float R=b.z,sss=b.w,M=a.a;vec3 al=a.rgb*a.rgb,dif=al*(1.-M),f0=mix(vec3(.04),al,M);float nv=sat(dot(N,V)),j=fract(ign(gl_FragCoord.xy)+uFrame*.61803);
 // a crown of leaves must not stand in its own shadow: it asks a little nearer to the sun
 bool leaf=R>.965;float sh=sunAt(leaf?P+vec3(0.,1.5,-9.):P,leaf?5.:2.6);
 {vec3 q=uShip.xyz-P;float t=dot(q,uSun);if(t>.8&&t<90.){float r=length(q-uSun*t);sh*=mix(1.,smoothstep(.5,2.1+t*.03,r),smoothstep(90.,30.,t)*uShip.w);}}
 float ao=1.;if(uAO>0.&&dist<140.){float o=0.,rr=clamp(1.5/dist,.004,.10);for(float i=0.;i<uAO;i++){float t=(i+j)/uAO,an=t*17.+j*6.28;vec2 u=uv+vec2(cos(an),sin(an)*uRes.x/uRes.y)*rr*sqrt(t);vec3 q=uEye+normalize(wpos(u,.5)-uEye)*max(texture(tG2,u).a,.01)-P;float l2=dot(q,q);o+=max(0.,dot(q,N)-.03-.004*dist)/(l2+.08)*step(l2,5.);}ao=1./(1.+o*1.9/uAO);}
 vec3 col=c.rgb,E=uSunC;
 vec3 amb=mix(air(normalize(N+vec3(0.,.25,0.))),mix(vec3(.05,.07,.12),vec3(.24,.34,.50),uDay),.45);amb=mix(amb*.45,amb,sat(N.y*.5+.5));col+=dif*amb*ao*1.35;
 col+=E*sh*brdf(N,V,uSun,dif,f0,R,sss*.5);
 // light that comes through leaf and petal, strongest when you look toward the sun
 if(sss>0.){float t=sat(dot(-V,uSun));col+=al*sss*E*sh*(.085+.46*pow(t,4.)+.34*pow(t,30.))*(leaf?.55:1.);col+=al*sss*amb*.25;}
 vec3 rr=reflect(-V,N);vec3 F=f0+(max(vec3(1.-R),f0)-f0)*pow(1.-nv,5.);if(R<.13&&M<.5){rr.y=abs(rr.y);col+=min(sky(rr),vec3(9.))*F;}else col+=air(normalize(mix(rr,N,R*R*.7)))*F*ao*mix(1.,.45,R)*smoothstep(-.6,.2,rr.y+.4);
 ivec2 tl;int n=tileCount(uv,tl);for(int i=0;i<n;i++){Light L=getLight(tileLight(tl,i));vec3 l=L.pos-P;float d2=dot(l,l);if(d2>L.rad*L.rad)continue;l/=max(sqrt(d2),1e-3);col+=L.col*falloff(d2,L.rad)*(brdf(N,V,l,dif,f0,R,sss*.5)+al*sss*.08);}
 {vec3 l=uLampPos.xyz-P;float d2=dot(l,l),d=sqrt(d2);l/=d;float at=falloff(d2,uLampPos.w)*lampCone(l)*(d2+1.)/(d2*.6+130.);if(at>1e-4&&dist>2.2)col+=uLampCol*at*brdf(N,V,l,dif,f0,R,sss*.5);}
 o0=vec4(min(sane(col),vec3(120.)),1.);}`;
const VOL = COMMON + IN + LAND + /* glsl */`
uniform sampler2D tG2; uniform mat4 uInvVP; uniform vec3 uEye; uniform float uFrame,uTime,uSteps;` + SKY + /* glsl */`
void main(){float dist=texture(tG2,vUv).a;vec4 h=uInvVP*vec4(vUv*2.-1.,.5,1.);vec3 rd=normalize(h.xyz/h.w-uEye);float mx=dist<=0.?mix(2300.,1500.,sat(rd.y*4.)):min(dist,2300.),j=fract(ign(gl_FragCoord.xy)+uFrame*.61803);float sd=sat(dot(rd,uSun));vec3 S=vec3(0.);float T=1.,t0=0.,N=uSteps+4.;
 vec3 am=air(normalize(vec3(rd.x,.05,rd.z)))*.62+air(vec3(0.,1.,0.))*.25,lit=uSunC*vec3(1.18,.76,.46)*(.026+.13*pow(sd,5.)+.34*pow(sd,40.));
 for(float i=0.;i<N;i++){float t1=mx*pow((i+1.)/N,2.1),dt=t1-t0,t=t0+dt*j;t0=t1;vec3 p=uEye+rd*t;float g=land(p.xz).r,hh=max(p.y-g,0.);if(p.y>150.&&rd.y>0.)break;
  float n=vnoise(vec3(p.xz*.0085+vec2(uTime*.010,uTime*.016),p.y*.02))*.62+vnoise(vec3(p.xz*.032+vec2(uTime*.03,0.),p.y*.06-uTime*.02))*.38;
  float top=-47.+19.*(n-.45)-p.z*-.0085,low=smoothstep(9.,-9.,p.y-top);
  float d=.00022+.00034*exp(-max(p.y+20.,0.)*.02);d+=low*(.0055+.0085*n)*smoothstep(-190.,-420.,p.z);d+=.0085*exp(-hh*.75)*smoothstep(.44,.70,n)*mix(1.,.55,uDay);
  float s=sunAt(p,7.);float a=exp(-d*dt);S+=T*(1.-a)*(am+lit*s);T*=a;if(T<.02)break;}
 o0=vec4(min(sane(S),vec3(40.)),sane(T));}`;
const GI = COMMON + IN + 'uniform vec3 uSoft;void main(){o0=vec4(uSoft,1.);}';
export function passes(gfx, U) { // U: the morning's own numbers
  const pass = fs => { const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: flat(fs), uniforms: { ...gfx.U, ...U }, depthTest: false, depthWrite: false, blending: THREE.NoBlending }); return m; }; 
  // The two passes that ask where each point was a moment ago learn that the ship travels with the eye; and daylight gets a clearer, richer print
  const again = (m, src) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: FULLVERT, fragmentShader: flat(src), uniforms: { ...m.uniforms, uShip: U.uShip, uMove: U.uMove }, depthTest: false, depthWrite: false, blending: THREE.NoBlending }), carry = (s, name) => s.replace(`vec4 ${name}=uPrevVPn*vec4(h.xyz/h.w,1.);`, `vec3 wp=h.xyz/h.w;if(length(wp-uShip.xyz)<3.3)wp-=uMove;vec4 ${name}=uPrevVPn*vec4(wp,1.);`).replace('void main(){', 'uniform vec4 uShip;uniform vec3 uMove;void main(){');
  return { light: pass(LIGHT), vol: pass(VOL), gi: pass(GI), taa: again(gfx.P.taa, carry(TAA, 'q')), final: again(gfx.P.final, carry(FINAL, 'p').replace('1.38);c=l+(c-l)*1.38', '1.30);c=l+(c-l)*1.62').replace('c*=1.-rr*.85', 'c*=1.-rr*.45').replace('*uBlur;float l', '*uBlur*.5;float l').replace('c=tone(c);', 'c=tone(c);c=mix(c,c*c*(3.-2.*c),.22);')) };
}
export const GLSL_U = 'uniform sampler2D tLand,tShade; uniform vec4 uLand,uSw; uniform vec3 uSun,uSunC; uniform float uDay;';
// the fields of the valley floor: which one a place belongs to (e: how far from its hedge), which way it was ploughed, and what stands on it
const FIELDS = /* glsl */`
vec3 cellOf(vec2 p,out float e){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;vec2 id=vec2(0.);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(x,y),q=h33(vec3(i+o,5.)).xy;float d=length(o+q-f);if(d<a){b=a;a=d;id=i+o;}else b=min(b,d);}e=b-a;return h33(vec3(id,9.));}
vec3 fieldOf(vec2 p,out float e){return cellOf(p*vec2(.0125,.0165)+.3*vec2(vnoise(vec3(p*.01,1.)),0.),e);}
vec2 rowOf(vec3 id){float a=floor(id.x*4.)*.785+.3;return vec2(cos(a),sin(a));}
vec3 cropOf(vec3 id){return id.y<.30?vec3(.50,.38,.10):id.y<.52?vec3(.16,.26,.045):id.y<.70?vec3(.33,.36,.09):id.y<.82?vec3(.17,.115,.070):vec3(.24,.31,.07);}`;
const HEAD = LAND.replace(/uniform[^;]*;/g, ''), G = GLSL_U;
export function matters(gfx, U) {
  const pick = (...k) => Object.fromEntries(k.map(n => [n, U[n]])), base = pick('tLand', 'tShade', 'uLand', 'uSw', 'uSun', 'uSunC', 'uDay'), g = o => gfx.gMaterial({ ...o, uniforms: { ...base, ...o.uniforms }, uniformsGLSL: G + (o.uniformsGLSL || ''), head: HEAD + (o.head || ''), vertexHead: HEAD + (o.vertexHead || '') }), f = o => gfx.fxMaterial({ ...o, uniforms: { ...base, ...o.uniforms }, uniformsGLSL: G + (o.uniformsGLSL || ''), head: HEAD + (o.head || ''), vertexHead: HEAD + (o.vertexHead || '') });
  // ---- the ground: meadow above, a patchwork of small fields below
  const ground = g({ name: 'morn-ground', uniforms: { uHole: U.uHole }, uniformsGLSL: 'uniform sampler2D uHole;', head: FIELDS, surface: /* glsl */`
vec2 p=vPos.xz;float an=atan(p.y,p.x),R=length(p);if(R<17.&&R<texture(uHole,vec2(an/6.2831853+.5,.5)).r)discard;
float e=4.6;float hx=land(p+vec2(e,0.)).r-land(p-vec2(e,0.)).r,hz=land(p+vec2(0.,e)).r-land(p-vec2(0.,e)).r;vec3 n=normalize(vec3(-hx,2.*e,-hz));vec2 L=land(p);float far=smoothstep(30.,260.,vDepth);
float big=vfbm(vec3(p*.018,2.)),sm=vnoise(vec3(p*1.7,1.)),fine=vnoise(vec3(p*6.,2.));vec3 gr=mix(vec3(.085,.170,.026),vec3(.34,.39,.070),smoothstep(.25,.75,big*.8+sm*.25));gr*=.72+.5*fine*(1.-far)+.14*far;
// the wind shows from far off as bands of paler green
float w=gust(p,uTime);gr*=mix(1.,.70+.75*w,sat(L.y));
// fields, each with its own furrows, once the valley floor begins
float fl=smoothstep(-300.,-380.,p.y)*smoothstep(.34,.16,1.-n.y+.02)*smoothstep(8.,-14.,vPos.y);if(fl>.01){float ed;vec3 id=fieldOf(p,ed);float row=sin(dot(p,rowOf(id))*1.9)*smoothstep(420.,80.,vDepth);vec3 crop=cropOf(id);crop*=.88+.16*row+.12*sm;crop=mix(vec3(.045,.075,.020),crop,smoothstep(.02,.07,ed));gr=mix(gr,crop,fl);}
// drifts of poppies
float bl=bloomAt(p)*smoothstep(-330.,-260.,p.y)*sat(L.y*1.4);float dot1=step(.80-.10*far,vnoise(vec3(p*3.3,6.)));gr=mix(gr,vec3(.62,.055,.022),bl*mix(dot1*.85,.30,far));
float bare=smoothstep(.62,.9,1.-n.y+.12*sm)+smoothstep(texture(uHole,vec2(an/6.2831853+.5,.5)).r+2.2,texture(uHole,vec2(an/6.2831853+.5,.5)).r+.2,R+sm*1.2);gr=mix(gr,mix(vec3(.10,.062,.036),vec3(.27,.17,.095),sm),sat(bare));
s.albedo=gr;s.rough=.9;s.sss=mix(.55,.85,far)*(1.-sat(bare));s.normal=normalize(n+vec3(sm-.5,0.,fine-.5)*.35*(1.-far));` });
  // ---- grass and flowers. Every tuft lives in a box that travels with the eye and wraps round, so it is always where it was
  const wrap = /* glsl */`vec2 p0=(aC.xy+aC.zw*.9)*uBox.w;p0+=uBox.z*floor((uBox.xy-p0)/uBox.z+.5);vec2 dd=abs(p0-uBox.xy)/(uBox.z*.5);float edge=1.-smoothstep(.72,1.,max(dd.x,dd.y));vec2 L=land(p0);float R0=length(p0);float ok=smoothstep(12.6,14.5,R0);`;
  const bend = /* glsl */`
vec2 push(vec2 p,float y){vec2 o=vec2(0.);for(int i=0;i<10;i++){vec4 k=uWake[i];if(k.z<=0.)continue;vec2 d=p-k.xy;float r=dot(d,d);o+=normalize(d+1e-4)*k.z*exp(-r/(k.w*k.w));}return o;}`;
  const wake = { uWake: U.uWake };
  const blade = (near) => g({ name: near ? 'morn-grass' : 'morn-grass-far', side: THREE.DoubleSide, attributes: 'in vec4 aC;in vec4 aB;', varyings: 'float vH; float vT; float vG; vec4 vF', uniforms: { ...wake, uBox: new THREE.Vector4() }, uniformsGLSL: 'uniform vec4 uBox;uniform vec4 uWake[10];', vertexHead: FIELDS + bend, vertex: /* glsl */`
${wrap} vF=vec4(0.); // on the fields it stands in rows, as it was sown
if(p0.y<-300.&&edge>0.){float fl=smoothstep(-300.,-380.,p0.y)*smoothstep(8.,-14.,L.x)*smoothstep(.34,.16,length(vec2(land(p0+vec2(5.,0.)).r,land(p0+vec2(0.,5.)).r)-L.x)*.2);if(fl>.01){float ed;vec3 id=fieldOf(p0,ed);fl*=smoothstep(.03,.07,ed);vec2 w=rowOf(id);float u=dot(p0,w)*1.9-1.571;p0+=w*(floor(u/6.2832+.5)*6.2832-u)/1.9*fl*${near ? '.75' : '.90'};vF=vec4(id.y>.70&&id.y<.82?vec3(.11,.22,.05):cropOf(id)*1.15,fl);}}
float a=aC.z*39.+aB.w*6.283,sn=sin(a),cs=cos(a);float hgt=${near ? '1.45' : '1.30'}*(.55+.75*aC.w)*L.y*(.62+.60*vnoise(vec3(p0*.09,4.)))*edge*ok*aB.z;
vec2 b0=p0+vec2(aB.x*cs-aB.y*sn,aB.x*sn+aB.y*cs)*${near ? '1.' : '1.6'};float gy=land(b0).r;float gw=gust(b0,uTime),fl=sin(uTime*(2.2+aC.w*1.4)+aC.z*30.+b0.x*.4);vec2 lean=vec2(.50,.86)*(.10+1.05*gw*gw)+vec2(fl,cos(uTime*1.9+aC.w*20.))*.05*(.4+gw)+vec2(cs,sn)*.22*(aB.w-.3);${near ? 'lean+=push(b0,0.);' : ''}
float y=uv.y,l=length(lean);lean*=min(1.,1.25/max(l,.01));l=min(l,1.25);float up=1.-.30*l*l*y;vec2 sd=vec2(-sn,cs);vec3 e=vec3(uEye.x-b0.x,0.,uEye.z-b0.y);sd=normalize(mix(sd,vec2(e.z,-e.x)/max(length(e),.1),${near ? '.35' : '.85'}));float wd=${near ? '.030' : '.085'}*(1.-y*y*.92)*(.7+.6*aC.w)+length(e)*${near ? '.00045' : '.0007'}*(1.-y*.8);
pos=vec3(b0.x,gy-.05,b0.y)+vec3(lean.x*y*y,up*y,lean.y*y*y)*hgt+vec3(sd.x,0.,sd.y)*position.x*wd*step(.02,hgt);nrm=normalize(vec3(-sd.y*.55-lean.x*.4,1.,sd.x*.55-lean.y*.4));vH=y;vT=aC.w;vG=gw;`,
    surface: /* glsl */`float big=vfbm(vec3(vPos.xz*.018,2.));vec3 a=mix(vec3(.100,.200,.030),vec3(.40,.44,.080),smoothstep(.25,.75,big*.8+.3*vT));a=mix(a,vec3(.52,.42,.16),smoothstep(.72,1.,vH)*smoothstep(.45,.9,vT)*.8);a=mix(a,vF.rgb*(.8+.4*vT),vF.a);a*=mix(.20,1.12,pow(vH,.8))*(.78+.55*vG);s.albedo=a;s.rough=.62;s.sss=1.;s.normal=normalize(mix(s.normal,vec3(0.,1.,0.),.25));` });
  const flower = g({ name: 'morn-flower', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, attributes: 'in vec4 aC;', varyings: 'float vK; float vV', uniforms: { ...wake, uBox: new THREE.Vector4() }, uniformsGLSL: 'uniform vec4 uBox;uniform vec4 uWake[10];', vertexHead: bend, vertex: /* glsl */`
${wrap} float kind=aC.z<.70?0.:aC.z<.86?1.:2.;float bl=bloomAt(p0)*smoothstep(-330.,-250.,p0.y);float keep=step(aC.w,kind<.5?bl*1.1:.16+bl*.22)*step(.25,L.y);float hgt=(1.25+.55*fract(aC.w*17.))*edge*ok*keep*(.55+.55*L.y);float a=aC.z*77.,sn=sin(a),cs=cos(a);float gw=gust(p0,uTime);vec2 lean=vec2(.50,.86)*(.05+.75*gw*gw)+vec2(sin(uTime*2.3+a),cos(uTime*1.9+a))*.07+push(p0,0.)*.8;float y=clamp(position.y,0.,1.);
vec3 fo=vec3(position.x*cs-position.z*sn,position.y,position.x*sn+position.z*cs);float fk=kind<.5?1.25:kind<1.5?.62:.72;fo.xz*=mix(1.,fk*1.25,color.r);if(kind>.5)fo.y=mix(fo.y,1.+(fo.y-1.)*.35,color.r);pos=vec3(p0.x,L.x-.05,p0.y)+(fo+vec3(lean.x*y*y,-.25*dot(lean,lean)*y,lean.y*y*y))*hgt;nrm=normalize(vec3(normal.x*cs-normal.z*sn,normal.y,normal.x*sn+normal.z*cs));vK=kind;vV=fract(aC.w*31.);if(hgt<.05)pos=vec3(0.,-900.,0.);`,
    surface: /* glsl */`float pt=vCol.r,e=vCol.g;vec3 c=vK<.5?mix(vec3(.98,.085,.025),vec3(1.,.21,.04),e*vV):vK<1.5?vec3(.16,.24,.95):vec3(.98,.95,.86);if(vK<.5)c=mix(vec3(.03,.012,.02),c,smoothstep(.16,.34,e));else c=mix(vK<1.5?vec3(.10,.05,.35):vec3(.98,.62,.06),c,smoothstep(.26,.36,e));s.albedo=mix(vec3(.10,.17,.035)*(.4+.6*vUv.y),c,pt);s.sss=mix(.6,1.,pt);s.rough=.55;` });
  // ---- trees: a crown of leaves whose edge is eaten away by noise
  const tree = g({ name: 'morn-tree', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, varyings: 'float vY', vertex: 'float k=vCol.r;pos.x+=sin(uTime*.9+M[3].x*.2+pos.y*.4)*.05*pos.y*.2;vY=pos.y;', surface: /* glsl */`vec3 q=vPos*1.25;float n=vnoise(q*1.3)*.6+vnoise(q*3.1)*.4;float nv=abs(dot(normalize(vNrm),V));if(vCol.r<.5){s.albedo=vec3(.13,.095,.07)*(.6+.8*vnoise(vPos*vec3(6.,1.,6.)));s.rough=.9;}else{if(nv<.62*n*smoothstep(260.,20.,vDepth)+.10*n)discard;float tn=vCol.g;vec3 a=mix(vec3(.050,.105,.022),vec3(.215,.240,.045),smoothstep(.2,.8,n*.7+tn*.45));a=mix(a,vec3(.34,.24,.05),smoothstep(.86,.98,tn)*.8);s.albedo=a*(.50+.75*vCol.b)*(.55+.8*n);s.sss=.85;s.rough=.98;s.normal=normalize(s.normal*(gl_FrontFacing?1.:-1.)+(vec3(n,vnoise(q*2.+7.),vnoise(q*2.+13.))-.5)*1.5);}` });
  // ---- walls, slates, timber, bronze: vCol.r says which, vCol.g how worn, vCol.b a window's own light
  const build = g({ name: 'morn-build', side: THREE.DoubleSide, defines: { HAS_COLOR: 1 }, uniforms: { uRung: U.uRung }, uniformsGLSL: 'uniform vec4 uRung[10];', surface: /* glsl */`int m=int(vCol.r+.5);vec3 q=vPos;float n=vnoise(q*2.1),k=vnoise(q*7.);if(m==0){s.albedo=mix(mix(vec3(.66,.56,.43),vec3(.74,.67,.56),vSeed),vec3(.40,.31,.22),smoothstep(.45,.85,n*.7+vCol.g*.6));s.rough=.88;}else if(m==1){float r=fract(vObj.y*2.6+.2*k);s.albedo=mix(mix(vec3(.30,.125,.075),vec3(.36,.20,.12),vSeed),vec3(.13,.13,.16),step(.62,fract(vSeed*7.)))*(.62+.55*n)*(.72+.4*r);s.rough=.75;}else if(m==2){s.albedo=vec3(.13,.082,.050)*(.6+.7*k);s.rough=.85;}else if(m==3){s.albedo=vec3(.90,.60,.27)*(.7+.4*n);s.metal=1.;s.rough=.28;}else if(m==4){s.albedo=vec3(.05,.04,.05);s.emissive=vec3(1.,.50,.17)*(1.5*step(.30,fract(vSeed*13.+floor(vObj.x*1.3)*.37))*mix(1.,.45,uDay));s.rough=.3;}else{s.albedo=mix(vec3(.42,.39,.36),vec3(.62,.56,.47),n)*(.8+.3*step(.12,fract(vObj.y*.9)));s.rough=.9;}
{vec3 g2=vec3(0.);for(int i=0;i<10;i++){vec4 w=uRung[i];if(w.w>0.){vec3 d=vPos-w.xyz;float r=length(d);g2+=vec3(1.,.72,.36)*w.w*exp(-r*.13);}}s.emissive+=s.albedo*g2*2.6;}` });
  // ---- earth inside the hole, with the light of the freed below it
  const pit = g({ name: 'morn-pit', side: THREE.DoubleSide, surface: 'float n=vfbm(vPos*.7),k=vnoise(vPos*3.);float d=max(-vPos.y,0.);float st=vnoise(vec3(vPos.xz*.25,vPos.y*1.1));s.albedo=mix(vec3(.095,.052,.030),vec3(.27,.165,.090),smoothstep(.35,.7,st*.6+n*.45))*(.45+.8*k)*(.05+.55*exp(-d*.42));s.albedo=mix(s.albedo,vec3(.07,.10,.02),smoothstep(1.3,.1,d+k*1.2));s.rough=.92;s.normal=normalize(s.normal+(vec3(n,k,vnoise(vPos*3.+5.))-.5)*.9);s.emissive=vec3(1.,.46,.13)*1.15*pow(smoothstep(2.5,17.,d),2.4)*(.45+1.1*st*n);' });
  const stream = g({ name: 'morn-water', surface: 'vec2 p=vPos.xz;float t=uTime,f=1./(1.+vDepth*.012);vec3 w=vec3(vnoise(vec3(p*.55+vec2(0.,t*.6),t*.3)),vnoise(vec3(p*.55+9.+vec2(0.,t*.5),t*.3)),0.)-.5;vec3 v=vec3(vnoise(vec3(p*2.2+vec2(0.,t*1.4),t*.6)),vnoise(vec3(p*2.2+5.,t*.6)),0.)-.5;s.normal=normalize(vec3(w.x*.12+v.x*.07,1./f*.5+.5,w.y*.12+v.y*.07));s.albedo=vec3(.010,.018,.018);s.rough=.055;s.metal=0.;' });
  const bird = g({ name: 'morn-bird', side: THREE.DoubleSide, attributes: 'in vec4 aC;', varyings: 'float vW', uniforms: { uFlock: U.uFlock }, uniformsGLSL: 'uniform vec4 uFlock[4];', vertex: /* glsl */`vec4 K=uFlock[int(aC.x*3.999)];float sp=.10+.05*aC.y,t=uTime*(aC.x<.25?.55:sp*2.2)*(aC.z<.5?1.:-1.)+aC.w*6.283,r=K.w*(.35+.8*aC.z);vec3 c=K.xyz+vec3(cos(t)*r,sin(uTime*(.5+aC.y*.4)+aC.w*20.)*K.w*.16+aC.y*K.w*.3,sin(t)*r);float dir=aC.z<.5?1.:-1.;vec3 fw=normalize(vec3(-sin(t),.12*sin(uTime*.5+aC.w*9.),cos(t))*dir),rt=normalize(cross(fw,vec3(0.,1.,0.))),up=cross(rt,fw);float glide=smoothstep(-.2,.5,sin(uTime*(.7+aC.y)+aC.w*30.));float fl=sin(uTime*(15.+aC.y*7.)+aC.w*50.)*glide+.25*(1.-glide);float sz=aC.x<.25?1.15:1.9;pos=c+(rt*position.x+up*(position.y+abs(position.x)*fl*.8)-fw*position.z)*sz;nrm=up;vW=abs(position.x);`, surface: 's.albedo=mix(vec3(.10,.07,.05),vec3(.36,.26,.17),vW);s.rough=.8;s.sss=.5;' });
  // ---- light: the freed ones, on their way out of the hole and over the hills
  const PATH = /* glsl */`
vec3 way(float k,vec4 r){float a=r.y*6.283+k*9.*(r.z<.5?1.:.6),up=smoothstep(0.,.16,k),go=max(0.,k-.09)/.91;float rad=mix(2.5+6.*r.z,14.+70.*r.w,smoothstep(.05,.6,k));vec3 p=vec3(cos(a)*rad*(1.-.5*go),mix(-34.,22.+34.*r.w,sqrt(up)),sin(a)*rad*(1.-.6*go));float z=-pow(go,1.35)*1750.;p.z+=z;p.x+=95.*sin(z*.0044+.6)*smoothstep(-90.,-460.,z)*.9+sin(go*11.+r.y*7.)*18.*go+(r.z-.5)*170.*go*go;p.y+=go*(12.+95.*r.w)+sin(go*17.+r.w*40.)*7.*go;return p;}`;
  const freed = f({ name: 'morn-freed', attributes: 'in vec4 aC;', varyings: 'vec3 vC; float vA', uniforms: { uHues: U.uHues, uFlow: U.uFlow, uRunT: U.uRunT }, uniformsGLSL: 'uniform vec3 uHues[10];uniform float uFlow,uRunT;', vertexHead: PATH, vertex: /* glsl */`float T=34.,b=uRunT/T-aC.x,k=fract(b);vec3 p=way(k,aC),q=way(max(k-.004,0.),aC);float d=distance(p,uEye);vec3 v=p-q;vec3 e=normalize(uEye-p);vec3 ax=normalize(v+1e-4),sd=normalize(cross(ax,e)+1e-5);float sz=.055+.085*fract(aC.w*9.)+d*.0016;float ln=sz*1.15+min(length(v)*.45,1.5)*(1.-smoothstep(150.,600.,d)*.7);pos=p+sd*position.x*sz+ax*position.y*ln;int i=int(fract(aC.w*13.)*9.999);vC=mix(vec3(1.,.55,.17),uHues[i],.40);vA=(b<0.?0.:1.)*smoothstep(0.,.02,k)*smoothstep(1.,.80,k)*step(fract(aC.y*7.3),uFlow)*(.65+.35*sin(uTime*(3.+aC.z*5.)+aC.w*40.))*smoothstep(1.2,5.,d);`, fragment: /* glsl */`vec2 q=vUv*2.-1.;float r=dot(q,q),g=exp(-r*5.5)*smoothstep(1.,.6,r);float core=exp(-(q.x*q.x*42.+q.y*q.y*9.));c=vec4((vC*g*2.2+mix(vC,vec3(1.,.78,.45),.3)*core*11.)*vA,core*.35*vA);` });
  const seeds = f({ name: 'morn-seeds', attributes: 'in vec4 aC;', varyings: 'float vA', vertex: /* glsl */`vec3 b=vec3(70.,26.,70.),C=uEye+vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z)*-26.;vec3 o=mod(aC.xyz*b+vec3(uTime*(.8+aC.w),sin(uTime*.4+aC.w*30.)*1.4,uTime*(1.2+aC.w))-C+b*.5,b)-b*.5+C;float g=land(o.xz).r;float hh=o.y-g;float d=distance(o,uEye);vec3 rt=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x),up=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);float sz=.030+.05*pow(aC.w,4.)+d*.0011;pos=o+(rt*position.x+up*position.y)*sz;vec3 l=normalize(o-uEye);vA=smoothstep(.2,1.,hh)*smoothstep(22.,5.,hh)*smoothstep(1.2,4.,d)*smoothstep(46.,24.,d)*(.10+2.2*pow(max(dot(l,uSun),0.),6.))*sunAt(o,3.);`, fragment: 'float r=length(vUv-.5)*2.;c=vec4(uSunC*.55*vA*exp(-r*r*4.)*smoothstep(1.,.7,r),0.);' });
  // a bell's note, as you would see it if you had been underground that long: a hoop of light going out over the valley
  const hoop = () => f({ name: 'morn-hoop', depthTest: true, uniforms: { uAge: 0, uHue: new THREE.Vector3(1, 1, 1) }, uniformsGLSL: 'uniform float uAge;uniform vec3 uHue;', fragment: 'vec2 q=vUv*2.-1.;float r=length(q);float w=.007+.035*uAge;float k=exp(-pow((r-.93)/w,2.))+.22*exp(-pow((r-.80)/w,2.))+.10*smoothstep(.2,.93,r)*smoothstep(.97,.93,r);k*=smoothstep(1.,.985,r)*mix(.40,1.2,smoothstep(120.,420.,vDepth));float fd=(1.-uAge)*(1.-uAge);c=vec4(mix(uHue,vec3(1.,.8,.5),.35)*k*fd*3.*soft(3.),0.);' });
  // the title: the freed ones write it, and what they have written stays for a while as lit cloud
  const word = f({ name: 'morn-word', attributes: 'in vec4 aR;in float aF;', varyings: 'vec2 vP; vec4 vR; float vF', uniforms: { uPen: U.uPen, uGone: U.uGone, uSeg: U.uSeg, uSegS: U.uSegS }, uniformsGLSL: 'uniform float uPen,uGone;uniform vec4 uSeg[34];uniform vec2 uSegS[34];', vertex: 'pos=vec3(mix(aR.z-22.,aR.w+22.,position.x+.5),position.y*146.,0.);vP=pos.xy;vR=aR;vF=aF;', fragment: /* glsl */`
float n=vnoise(vec3(vP*.075,uTime*.10))*.6+vnoise(vec3(vP*.23,uTime*.18+3.))*.4,n2=vnoise(vec3(vP*.06+9.,uTime*.10));vec2 p=vP+(vec2(n,n2)-.5)*(1.3+34.*uGone);p.x+=uGone*(n2-.2)*26.;float D=1e4,ag=0.,tip=1e4;
for(int i=0;i<9;i++){if(i>=int(vR.y+.5))break;int k=int(vR.x+.5)+i;vec4 g=uSeg[k];vec2 s=uSegS[k];float u=(uPen-s.x)/(s.y-s.x);if(u<=0.)continue;vec2 b=mix(g.xy,g.zw,min(u,1.)),q=p-g.xy,e=b-g.xy;float h=clamp(dot(q,e)/max(dot(e,e),1e-3),0.,1.),d=length(q-e*h);if(d<D){D=d;ag=uPen-mix(s.x,min(s.y,uPen),h);}if(u<1.)tip=length(vP-b);}
float a=1.-smoothstep(0.,1.,uGone*1.6-.6*(1.-n)),hot=exp(-max(ag,0.)*13.),body=smoothstep(4.6+5.*uGone,1.7,D+2.2*(n-.5)),halo=exp(-D*D*.010)*.55+exp(-D*.09)*.25;
vec3 cl=mix(mix(vec3(7.5,5.0,2.7),vec3(6.2,5.2,4.4),n),vec3(11.,6.4,2.5),hot);c=vec4((cl*body+vec3(3.4,1.45,.50)*halo*(.34+hot))*a+vec3(1.,.74,.38)*exp(-tip*tip*.05)*26.,(body*.90+halo*.12)*a);
if(vF>-900.){vec2 q=vP-vec2(vF,-21.);q.y=q.y<0.?q.y*1.0:q.y*.62;float fl=smoothstep(8.4,6.2,length(q)+.8*sin(uTime*7.+vP.y*.3)*step(0.,q.y))*smoothstep(vR.w*0.,.02,uPen-uSegS[int(vR.x+.5)+1].y);c.rgb+=vec3(10.,4.2,1.0)*fl*a;c.a=max(c.a,fl*a);}` });
  return { ground, grass: blade(true), sward: blade(false), flower, tree, build, pit, stream, bird, freed, seeds, hoop, word };
}
