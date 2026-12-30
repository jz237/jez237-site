// What stands outside the Covered House: a garden behind it in the last light (the open window), and the same garden before the front door in the first (the way home). A picture painted on a pane, but far things stay far when one flies past it.
import { THREE } from './covered-near-kit.js';
export const OUTSIDE = /* glsl */`
float ridge(float x,float s,float r){return (vnoise(vec3(x*s,r,1.))-.5)+.5*(vnoise(vec3(x*s*2.3,r,4.))-.5)+.22*(vnoise(vec3(x*s*6.1,r,8.))-.5);}
// d: the way one looks, z out of the house, y up
vec3 garden(vec3 d,float dawn){
 float x=d.x/max(d.z,.05),y=d.y/max(d.z,.05),t=uTime; vec3 hi=mix(vec3(.045,.085,.30),vec3(.24,.32,.46),dawn),mid=mix(vec3(.42,.20,.44),vec3(.62,.55,.58),dawn),lo=mix(vec3(1.25,.46,.16),vec3(1.10,.74,.48),dawn);
 float h=y+.10; vec3 c=mix(lo,mid,smoothstep(.0,.30,h)); c=mix(c,hi,smoothstep(.22,.95,h));
 float cl=vfbm(vec3(x*1.3+t*.006,y*5.2,3.)); c=mix(c,mix(vec3(1.35,.42,.30),vec3(1.1,.82,.72),dawn),smoothstep(.50,.72,cl)*smoothstep(.0,.18,h)*smoothstep(.95,.35,h)*.75);
 // the moon, thin, and the first stars (at dawn the last one)
 vec2 m=vec2(x-.34,y-.62); float mo=smoothstep(.052,.048,length(m))*smoothstep(.046,.052,length(m-vec2(-.022,.012))); c+=vec3(1.5,1.4,1.2)*mo*mix(1.,.3,dawn); vec2 g=vec2(x,y)*17.,i=floor(g); float st=h12(i); vec2 f=fract(g)-.5-(vec2(h12(i+5.),h12(i+9.))-.5)*.7; c+=vec3(1.2,1.2,1.4)*smoothstep(.09,.0,length(f))*step(.86,st)*smoothstep(.35,.75,h)*(.6+.4*sin(t*(1.+st*3.)+st*40.))*mix(1.,.25,dawn);
 // hills, a church among trees with one window lit, the hedge, the lawn with its path
 float r1=.02+.12*ridge(x,1.6,2.); c=mix(c,mix(vec3(.20,.13,.36),vec3(.42,.42,.52),dawn),smoothstep(.004,-.004,y-r1)); float r2=-.05+.13*ridge(x,3.1,11.)+.03*vnoise(vec3(x*26.,2.,2.)); float sp=max(abs(x+.42)-.020*smoothstep(.24,.05,y),y-.24); sp=min(sp,max(abs(x+.39)-.055,y-.075)); c=mix(c,mix(vec3(.075,.055,.18),vec3(.25,.29,.36),dawn),smoothstep(.004,-.004,min(y-r2,sp))); vec2 wd=abs(vec2(x+.385,y-.03))-vec2(.007,.013); c+=vec3(1.6,.85,.30)*smoothstep(.004,-.002,max(wd.x,wd.y))*(1.-dawn);
 for(int k=0;k<2;k++){ float fx=k==0?-.72:.66; vec2 q=vec2(x-fx,y+.12); float tr=max(abs(q.x)-.010-.012*smoothstep(.12,-.1,q.y),abs(q.y)-.17); float lf=length((q-vec2(0.,.27))*vec2(1.,.86))-.17-.07*(vnoise(vec3(q*23.,float(k)*7.+t*.10))-.5)-.10*(vnoise(vec3(q*8.,float(k)*3.))-.5); c=mix(c,mix(vec3(.030,.045,.085),vec3(.10,.15,.13),dawn),smoothstep(.006,-.006,min(tr,lf))); }
 float r3=-.13+.030*(vnoise(vec3(x*34.,5.,2.))-.5)+.02*ridge(x,7.,21.); c=mix(c,mix(vec3(.040,.070,.080),vec3(.10,.19,.12),dawn),smoothstep(.004,-.004,y-r3));
 if(y<-.17){ float z=.17/(-y); float lx=x/max(-y,.05); vec3 grass=mix(vec3(.050,.115,.095),vec3(.20,.34,.17),dawn)*(.75+.5*vnoise(vec3(lx*16.,z*70.,2.))); float path=smoothstep(.34,.30,abs(lx-.25*sin(z*4.))-.0); grass=mix(grass,mix(vec3(.30,.22,.24),vec3(.55,.48,.40),dawn)*(.8+.3*vnoise(vec3(lx*30.,z*90.,5.))),path); c=mix(c,grass,smoothstep(-.17,-.18,y)); vec2 gf=vec2(lx*7.,z*26.),gi=floor(gf); float fl=h12(gi+31.); c=mix(c,mix(vec3(.85,.80,.95),vec3(.95,.75,.35),step(.5,fract(fl*7.))),smoothstep(.16,.08,length(fract(gf)-.5))*step(.80,fl)*(1.-path)*.8); }
 // somebody else's evening: glow-worms over the grass
 for(int k=0;k<4;k++){ float a=float(k)*2.4+t*.13; vec2 q=vec2(x-.8*sin(a+float(k)),y+.16-.05*sin(a*2.3)); c+=vec3(1.1,1.2,.35)*exp(-dot(q,q)*3200.)*(.5+.5*sin(t*1.3+float(k)*2.))*(1.-dawn); }
 return c; }`;
// w by h metres, in the local xy plane, looking out along -z of the landmark. Returns the geometry, the material and its uniforms: uOn (0 dark, 1 there)
export function outside(K, key, { w, h, dawn = 0, on = 0, power = 1 }) {
  const u = { uOn: { value: on }, uIn: { value: new THREE.Vector3() }, uSide: { value: new THREE.Vector3() }, uPw: { value: new THREE.Vector2(dawn, power) } }; const a = K.world(0, 0, 0), b = K.world(0, 0, -1), c = K.world(1, 0, 0); u.uIn.value.subVectors(b, a); u.uSide.value.subVectors(c, a);
  const m = K.mat('outside-' + key, () => K.gfx.gMaterial({ name: 'covered-outside', side: THREE.DoubleSide, uniformsGLSL: 'uniform float uOn;uniform vec3 uIn,uSide;uniform vec2 uPw;', uniforms: u, head: OUTSIDE, surface: /* glsl */`
 vec3 d=-V; d=vec3(dot(d,uSide),d.y,max(dot(d,uIn),.02)); vec3 c=garden(normalize(d+vec3(vObj.xy*.010,0.)),uPw.x); s.albedo=vec3(.02); s.rough=.9; s.emissive=c*uPw.y*uOn;` })); return { m, u, geo: new THREE.PlaneGeometry(w, h) };
}
