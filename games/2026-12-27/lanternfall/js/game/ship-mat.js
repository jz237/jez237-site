// Surfaces of the Lantern: enamel, brass, iron, lantern glass, living flame, thruster fire and canopy glass.
import * as THREE from '../../vendor/three.module.min.js';
export const PARTS = 24;
// Every moving piece is one matrix; panes and tails bend by aPart.y (0 at the hinge, 1 at the tip)
const RIG = `uniform mat4 uPart[${PARTS}]; uniform vec4 uFlex[${PARTS}];`, ATTR = 'in vec2 aPart; in vec2 aPan;';
const BEND = `int pi=int(aPart.x+.5); vec4 fx=uFlex[pi]; float fw=aPart.y*aPart.y; pos.y+=fw*(fx.x+fx.z*sin(uTime*(9.+fx.z*60.)+fx.w-aPart.y*5.)); pos.z+=fw*fx.y; pos=(uPart[pi]*vec4(pos,1.)).xyz; nrm=mat3(uPart[pi])*nrm;`;
export function rigUniforms() { return { uPart: { value: Array.from({ length: PARTS }, () => new THREE.Matrix4()) }, uFlex: { value: Array.from({ length: PARTS }, () => new THREE.Vector4()) } }; }
export function hullMaterial(gfx, rig, cockpit = false, tex = null) {
  const u = { ...rig, uHeart: { value: 1 }, uDmg: { value: 0 }, uHit: { value: 0 }, uFill: { value: 0 }, uFrost: { value: 0 }, uHeat: { value: new THREE.Vector4() }, uLampOn: { value: 1 }, uShot: { value: new THREE.Color(1, .7, .3) }, uCharge: { value: new THREE.Vector2() } }; if (cockpit) { u.tDial = { value: tex }; u.uBoost = { value: 1 }; }
  return gfx.gMaterial({
    name: cockpit ? 'cockpit' : 'lantern-hull', defines: { HAS_COLOR: 1, ...(cockpit ? { COCKPIT: 1 } : {}) }, uniforms: u, attributes: ATTR, varyings: 'vec2 vPan; float vPart',
    uniformsGLSL: RIG + 'uniform float uHeart,uDmg,uHit,uFill,uFrost,uLampOn; uniform vec4 uHeat; uniform vec3 uShot; uniform vec2 uCharge;' + (cockpit ? 'uniform sampler2D tDial; uniform float uBoost;' : ''),
    vertex: BEND + ' vPan=aPan; vPart=aPart.x;',
    head: HEATPICK + `float seam(vec2 g,float w){vec2 f=abs(fract(g+.5)-.5),d=max(fwidth(g),1e-5);vec2 l=1.-smoothstep(vec2(w),vec2(w)+d*1.4,f);l*=min(vec2(1.),vec2(w)*2.5/d);return max(l.x,l.y);}`,
    surface: `
int id=int(vCol.r*16.+.5); float edge=vCol.g,ex=vCol.b;
#ifdef COCKPIT
vec3 q=vObj*4.5+ex*3.;
#else
vec3 q=vObj+ex*3.;
#endif
float n2=vfbm(q*3.2+vPart*2.7),hi=vnoise(q*39.),mid=vnoise(q*11.); float detail=sat(1.6-vDepth*.03);
float grime=smoothstep(.42,.75,n2); float ln=seam(vPan,.0045);
vec3 brass=mix(vec3(.90,.60,.235),vec3(.62,.36,.13),grime*.8);
if(id==0){ // cream enamel over brass, crazed with age
 vec3 iv=mix(vec3(.84,.77,.62),vec3(.60,.49,.33),grime*.75); float cr=1.-smoothstep(.0,.035,abs(vnoise(q*23.)-.5)); iv*=1.-cr*.22*detail; iv*=mix(.86,1.,mid);
 float chip=smoothstep(.60,.66,edge*.62+hi*.30+mid*.32-.10+uDmg*.12*n2); s.albedo=mix(iv,brass*1.05,chip); s.metal=chip; s.rough=mix(.17+.30*grime+.1*mid,.30,chip); s.sss=.10*(1.-chip); s.albedo*=1.-ln*.6; s.rough=mix(s.rough,.7,ln*.7);
}else if(id==1||id==6||id==9){ // brass and copper: verdigris in the hollows, bright on the edges
 vec3 m=id==6?mix(vec3(.90,.42,.24),vec3(.38,.15,.09),grime):brass; float pat=smoothstep(.56,.74,n2*.75+mid*.32-edge*.4)*(id==9?0.:.55); s.albedo=mix(m,vec3(.13,.33,.27),pat); s.albedo=mix(s.albedo,vec3(1.,.80,.45),edge*.45*step(.3,hi)); s.metal=1.-pat*.8; s.rough=mix(.20+.24*n2+.10*mid,.12+.1*hi,edge*.7); s.rough=mix(s.rough,.8,pat*.6);
 s.albedo*=1.-ln*.75; s.normal=normalize(s.normal+(vec3(vnoise(q*13.),vnoise(q*13.+9.),vnoise(q*13.+21.))-.5)*.10*detail);
}else if(id==2){ s.albedo=mix(vec3(.060,.056,.058),vec3(.20,.15,.11),smoothstep(.5,.8,edge*.6+hi*.4)); s.metal=.75; s.rough=.38+.3*n2; s.albedo*=1.-ln*.6;
}else if(id==3){ // the great lens: stepped glass rings around a hot point
 float r=length(vObj.xy)*4.2; float st=fract(r*3.3); float ring=smoothstep(0.,.10,st)*(1.-smoothstep(.75,1.,st)); s.albedo=vec3(.5,.42,.3); s.rough=.08; s.emissive=(vec3(1.,.60,.24)*(.10+.90*ring)*exp(-r*.7)*1.5+vec3(1.,.84,.58)*exp(-r*r*7.)*12.+vec3(1.,.5,.15)*.05)*uLampOn*(.35+.65*uHeart); s.normal=normalize(s.normal+normalize(vec3(vObj.xy,0.)+1e-4)*(st-.5)*.8);
}else if(id==4){ float h=pick4(vPart); s.albedo=vec3(.05); s.metal=.6; s.rough=.6; s.emissive=blackbody(.16+h*.62)*(.20+h*2.2)*mix(.6,1.3,mid)*(.35+.65*sat(dot(s.normal,V)));
}else if(id==5){ float bl=.55+.45*sin(uTime*2.2+ex*40.); s.albedo=vec3(.4,.2,.1); s.rough=.1; s.emissive=mix(vec3(1.,.50,.14),uGlow2,step(.72,ex))*(1.2+2.6*bl)*(.25+.75*uHeart);
}else if(id==7){ s.albedo=mix(vec3(.075,.032,.022),vec3(.15,.075,.045),mid*.6+edge*.4)*(1.-ln*.6); s.rough=.62+.2*hi; s.normal=normalize(s.normal+(vec3(hi,vnoise(q*39.+7.),vnoise(q*39.+15.))-.5)*.22); s.sss=.12;
}else if(id==11){ float w=vUv.y*60.; float c=.5+.5*sin(w); s.albedo=mix(vec3(.09,.05,.03),brass,c); s.metal=1.; s.rough=.3; float ch=vPart<1.5?uCharge.x:uCharge.y; s.emissive=uShot*(1.-c)*(.30+ch*7.);
}else if(id==12){ // eye jewels set in the vanes
 float r=length(vUv*2.-1.); float f=pow(1.-sat(dot(s.normal,V)),2.); s.albedo=vec3(.7,.35,.12); s.rough=.06; s.sss=1.; float an=atan(vUv.y-.5,vUv.x-.5); float iris=.55+.45*sin(an*22.+sin(r*14.)*1.5); float pupil=smoothstep(.20,.30,r),rim=smoothstep(.98,.80,r),halo=exp(-pow((r-.36)/.09,2.)); s.albedo*=.4; s.emissive=(mix(vec3(1.,.30,.05),vec3(1.,.62,.20),1.-r)*iris*pupil*rim*.9+vec3(1.,.78,.42)*halo*1.6+mix(uGlow2,vec3(1.,.9,.6),.3)*(1.-smoothstep(.0,.16,r))*3.)*(.10+1.2*uHeart)*(.8+.2*sin(uTime*1.3+ex*9.)+uBeat*.5);
}
#ifdef COCKPIT
else if(id==8){ vec4 t=texture(tDial,vUv); float gl=smoothstep(1.25,.2,length(fract(vUv*2.)-.5)*2.); s.albedo=t.rgb*t.rgb*.9; s.rough=.5; s.emissive=t.rgb*t.rgb*vec3(1.,.80,.55)*(.05+.17*gl)*(.35+.65*uHeart); }
else if(id==10){ vec3 d=normalize(vObj); float el=asin(clamp(d.y,-1.,1.))/PI*180.,az=atan(d.x,-d.z)/PI*180.; float up=smoothstep(-.5,.5,el); vec3 sky=mix(vec3(.86,.74,.52),vec3(.95,.88,.72),sat(el/60.)),gr=mix(vec3(.09,.05,.035),vec3(.03,.02,.025),sat(-el/60.)); vec3 al=mix(gr,sky,up); float e15=abs(fract(el/15.+.5)-.5)*15.,wide=step(abs(fract(az/45.+.5)-.5)*45.,mod(floor(abs(el)/15.+.5),2.)<.5?14.:7.); float k=smoothstep(1.3,.7,e15)*wide*step(6.,abs(el)); float mer=smoothstep(1.3,.6,abs(fract(az/45.+.5)-.5)*45.*cos(el/57.3))*step(abs(el),60.)*.35; al=mix(al,mix(vec3(.8,.62,.35),vec3(.15,.08,.05),up),max(k,mer)); float hz=smoothstep(1.6,.8,abs(el)); al=mix(al,vec3(1.,.45,.12),hz); s.albedo=al*al; s.rough=.35; s.emissive=al*al*vec3(1.,.8,.55)*.16*(.4+.6*uHeart)+vec3(1.,.40,.08)*hz*1.1; }
else if(id==13){ s.albedo=vec3(.6); s.emissive=mix(uGlow2,vec3(1.,.8,.4),.45)*(4.+2.*sin(uTime*5.)); }
if(id==9){ s.albedo=mix(vec3(.55,.09,.03),vec3(1.,.55,.2),.25); s.metal=.2; s.emissive=vec3(1.,.22,.05)*.55; }
else if(id==14){ float on=smoothstep(vPan.x-.02,vPan.x+.10,uBoost); s.albedo=vec3(.35,.2,.1); s.rough=.12; s.emissive=mix(vec3(1.,.42,.10),vec3(1.,.86,.55),vPan.x)*(.06+on*3.2); }
#endif
// scorching, then cracks with the light leaking out
if(uDmg>.01&&id<8&&id!=5){ vec3 dq=q-ex*3.; float sc=vfbm(dq*1.9+vPart*5.1+3.); float k=smoothstep(.80-uDmg*.42,.92-uDmg*.42,sc+.12*hi); s.albedo*=mix(1.,.10,k); s.metal*=1.-k*.6; s.rough=mix(s.rough,.86,k); float cr=abs(vnoise(dq*4.1+vPart*3.)-.5)+.12*abs(hi-.5); float c=(1.-smoothstep(.006,.022,cr))*smoothstep(.72-uDmg*.45,.85-uDmg*.45,sc); s.emissive+=vec3(1.,.40,.10)*c*3.2*uHeart*(.7+.3*sin(uTime*9.+vPart)); s.albedo*=1.-c; }
if(uFrost>.01&&id<8){ float f=smoothstep(.62-uFrost*.3,.8-uFrost*.2,s.normal.y*.32+n2*.7+hi*.12)*uFrost; s.albedo=mix(s.albedo,vec3(.80,.90,1.),f); s.metal*=1.-f; s.rough=mix(s.rough,.55,f); s.sss=max(s.sss,f*.5); }
s.emissive+=vec3(1.,.34,.10)*uHit*pow(1.-sat(dot(s.normal,V)),2.)*1.6; 
#ifdef COCKPIT
{ // the renderer lights near things evenly, so model the form by hand: a key from above, a dark underside, a warm edge from the dials
 vec3 vn=(viewMatrix*vec4(s.normal,0.)).xyz; float k=.10+.62*pow(sat(dot(vn,normalize(vec3(.18,.92,.30)))),1.6)+.30*sat(vn.z)*.5; float g=pow(sat(dot(reflect(-V,s.normal),normalize((vec4(.25,.80,-.55,0.)*viewMatrix).xyz))),18.); if(id!=8&&id!=10&&id!=9)s.albedo*=k*.62; s.albedo+=s.metal*g*vec3(.55,.42,.24); s.emissive+=vec3(1.,.55,.20)*sat(-vn.y*.6+.1)*sat(vn.z+.3)*.010*uHeart*s.metal; }
#endif
s.emissive+=s.albedo*uFill;`
  });
}
// Which petal a nozzle belongs to (parts 5..8)
export const HEATPICK = 'float pick4(float p){int k=int(p+.5)-5;return k==0?uHeat.x:k==1?uHeat.y:k==2?uHeat.z:uHeat.w;}';
export function vaneGlass(gfx, rig, u) {
  return gfx.fxMaterial({
    name: 'vane-glass', defines: { HAS_COLOR: 1 }, uniforms: { ...rig, ...u }, attributes: ATTR, varyings: 'vec2 vPan; float vPart', uniformsGLSL: RIG + 'uniform float uHeart,uDmg,uHit,uBoost;', vertex: BEND + ' vPan=aPan; vPart=aPart.x;',
    fragment: `
vec3 N=normalize(vNrm); if(dot(N,V)<0.)N=-N; float nv=sat(dot(N,V)),f=pow(1.-nv,4.); vec2 p=vUv; // p.x span, p.y chord
float th=vnoise(vec3(p*vec2(5.,3.),vCol.b*9.)); vec3 wob=(vec3(vnoise(vObj*7.),vnoise(vObj*7.+5.),vnoise(vObj*7.+11.))-.5); N=normalize(N+wob*.22);
vec3 vn=(viewMatrix*vec4(N,0.)).xyz; vec3 bg=sceneAt(suv+vn.xy*.022);
vec3 t=mix(vec3(1.,.60,.16),vec3(1.,.34,.10),smoothstep(.05,.5,p.x)); t=mix(t,vec3(.62,.12,.17),smoothstep(.45,.85,p.x)*(.5+.5*p.y)); t=mix(t,vec3(.10,.42,.44),smoothstep(.72,1.02,p.x+(p.y-.5)*.25)*.85);
float ribs=vPart<10.5?6.:5.; float bk=p.y>.35?pow((p.y-.35)/.65,1./2.2):0.; float cell=p.y>.35?floor(p.x/max(bk,.02)*ribs):20.+floor(p.x*3.3); float ch=h11(cell+floor(vPart)*7.); t*=.62+.7*ch; t=mix(t,t.grb*vec3(1.3,.8,1.),step(.86,ch)*.35);
vec3 film=.5+.5*cos(6.283*(vec3(0.,.33,.67)+nv*1.7+th*1.1+p.x*.8)); // thin-film sheen, as on a moth's scales
vec2 g=vec2(p.x*22.+th*2.,p.y*9.+p.x*4.); float veins=1.-smoothstep(.0,.10,abs(fract(g.x)-.5)*.6+abs(fract(g.y+floor(g.x)*.37)-.5)*.35-.02); veins*=.35;
float heart=uHeart*exp(-p.x*2.1)*(1.+.25*uBeat); vec3 gi=giAt(vPos),rf=giAt(vPos+reflect(-V,N)*9.);
vec3 lit=t*(gi*1.1+heart*vec3(1.,.62,.26)*1.05+.02)+t*uBoost*(.25+.9*smoothstep(.3,1.,p.x))*vec3(1.,.7,.45);
lit+=film*(gi*.6+rf*.7+heart*.05)*(.035+.8*f)+rf*f*1.1; lit*=1.-veins*.6;
float A=.58+.25*f+veins*.3; c.rgb=bg*t*1.1*A+lit*(.40+.5*f); c.a=A; c.rgb+=vec3(1.,.3,.1)*uHit*.25;
float cr=1.-smoothstep(.004,.02,abs(vnoise(vObj*3.4+vPart)-.5)); cr*=smoothstep(.35,.75,uDmg); c.rgb+=cr*(gi+.05)*.8;`
  });
}
// The living flame: a little volume marched inside the bell
export function flameMaterial(gfx, u) {
  return gfx.fxMaterial({
    name: 'flame', side: THREE.FrontSide, uniforms: u, uniformsGLSL: 'uniform mat4 uFlameInv; uniform float uHeart,uLife,uRage,uSeed;',
    head: `vec2 fl(vec3 p){ // density, heat. p.y runs up the flame, -1..1
 float h=uHeart*.62+.38; float y=(p.y+.74)/(1.62*h); if(y<0.||y>1.)return vec2(0.); vec3 q=p*vec3(3.4,1.6,3.4)-vec3(0.,uTime*(2.2+uRage),uSeed); float n=vnoise(q)*.62+vnoise(q*2.4+3.)*.38-.5; vec2 s=p.xz+vec2(n,vnoise(q+17.)-.5)*(.04+.62*y*y*(1.+uRage*.6))*h; float r=(1.02*pow(y+.01,.55)*pow(1.-y,1.15)+.015)*h*1.1; float d=length(s)/max(r,.01); float D=smoothstep(0.,.45,1.-d-max(n+.12,0.)*y*2.4); return vec2(D,(1.-d*.8)*(1.-y*.75)); }`,
    fragment: `
vec3 o=(uFlameInv*vec4(uEye,1.)).xyz, p=(uFlameInv*vec4(vPos,1.)).xyz, d=normalize(p-o); float b=dot(p,d),k=b*b-dot(p,p)+1.; float t1=-b+sqrt(max(k,0.)); float st=max(t1,0.)/16.,t=st*ign(gl_FragCoord.xy+uTime*60.); vec3 L=vec3(0.);
for(int i=0;i<16;i++){ vec3 x=p+d*t; t+=st; vec2 D=fl(x); if(D.x<=0.)continue; float T=D.y; vec3 e=mix(vec3(1.,.16,.02),vec3(1.,.52,.12),smoothstep(.1,.5,T)); e=mix(e,vec3(1.,.70,.28)*1.7,smoothstep(.50,.95,T)); e=mix(vec3(.10,.28,1.)*.8,e,smoothstep(-.80,-.42,x.y+uHeart*.12-.12)); L+=e*D.x*(.14+3.*T*T*T)*st; }
float g=exp(-dot(p-d*b,p-d*b)*3.); vec3 halo=mix(vec3(.25,.35,1.),vec3(1.,.42,.12),smoothstep(.05,.35,uHeart))*g*.32; c=vec4((L*9.5*(.35+.85*uHeart)+halo*uHeart)*uLife*(1.+.18*uBeat),0.);`
  });
}
export function bellGlass(gfx, u) {
  return gfx.fxMaterial({
    name: 'bell', uniforms: u, side: THREE.FrontSide, uniformsGLSL: 'uniform float uHeart,uDmg,uLife;',
    fragment: `
vec3 N=normalize(vNrm); float nv=sat(abs(dot(N,V))),f=pow(1.-nv,3.); vec3 rf=giAt(vPos+reflect(-V,N)*8.)+giAt(vPos)*.4; float st=1.-smoothstep(.0,.06,abs(fract(vObj.z*7.+vnoise(vObj*4.)*.3)-.5)); vec3 warm=vec3(1.,.55,.20)*uHeart*uLife;
c.rgb=rf*(.02+.85*f)+warm*(f*.8+.02+st*.03); c.a=f*.30; vec3 H=normalize(V+normalize(vec3(.3,1.,.2))); c.rgb+=pow(sat(dot(N,H)),420.)*(rf*5.+warm*.6);
float cr=(1.-smoothstep(.003,.018,abs(vnoise(vObj*5.2)-.5)))*smoothstep(.3,.7,uDmg); c.rgb+=cr*(rf*1.5+warm*1.4);`
  });
}
// Four jets of fire, one per petal; the vertex shader stretches each with its throttle
export function jetMaterial(gfx, rig, u) {
  return gfx.fxMaterial({
    name: 'jets', side: THREE.FrontSide, uniforms: { ...rig, ...u }, attributes: ATTR, varyings: 'float vT; float vJ', uniformsGLSL: RIG + 'uniform vec4 uHeat; uniform float uHeart,uBoost;', vertexHead: HEATPICK,
    vertex: `float th=pick4(aPart.x); vT=uv.y; vJ=th; float a=uTime*31.+aPart.x*2.; float len=(.10+th*1.55)*(1.+uBoost*.7)*(.93+.07*sin(a)+.05*sin(a*2.3)); pos.xy*=(.55+.6*th)*(1.+.10*sin(a*1.7+uv.y*9.)); pos.z*=len; pos+=vec3(0.,-.115,1.0); int pi=int(aPart.x+.5); pos=(uPart[pi]*vec4(pos,1.)).xyz; nrm=mat3(uPart[pi])*nrm;`,
    fragment: `
float nv=sat(dot(normalize(vNrm),V)); float y=vT; float body=pow(nv,2.4)*pow(1.-y,1.4); float n=vnoise(vec3(vObj.xy*9.,y*5.-uTime*16.)); body*=.65+.7*n; float dm=pow(.5+.5*cos(y*(26.-vJ*8.)),4.)*exp(-y*3.);
vec3 hot=mix(vec3(1.,.72,.36),vec3(.62,.82,1.),uBoost*.65),cool=mix(vec3(1.,.24,.05),vec3(1.,.34,.42),y); vec3 e=mix(cool,hot,sat(pow(nv,3.)*1.5*(1.-y)+dm)); c=vec4(e*body*(.10+dm*1.5+1.5*pow(nv,5.)*pow(1.-y,2.))*(.5+vJ*3.4)*smoothstep(.0,.05,vJ)*(.3+.7*uHeart),0.);`
  });
}
// Soft round glow used for the lens flare on the nose and pilot halos
export function haloMaterial(gfx, u) {
  return gfx.fxMaterial({ name: 'halo', uniforms: { uCol: { value: new THREE.Color(1, .7, .4) }, uAmt: { value: 0 }, uSize: { value: 1 }, ...u }, uniformsGLSL: 'uniform vec3 uCol; uniform float uAmt,uSize;', vertex: 'M[0]=vec4(0.);M[1]=vec4(0.);M[2]=vec4(0.);M[0].x=M[1].y=M[2].z=1.; vec3 rt=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x),u2=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y); pos=(rt*position.x+u2*position.y)*uSize;', fragment: `vec2 p=vUv*2.-1.; float r=length(p); float g=pow(sat(1.-r),3.)*.35+exp(-r*r*60.); float s=exp(-abs(p.y)*70.)*pow(sat(1.-abs(p.x)),3.)*.6; c=vec4(uCol*(g+s)*uAmt*soft(.8),0.);` });
}

// Canopy glass: dust that catches light, droplets, frost, soot, and cracks as the hull fails
export function canopyMaterial(gfx, u) {
  return gfx.fxMaterial({
    name: 'canopy', uniforms: u, uniformsGLSL: 'uniform float uAsp,uWet,uFrost,uSoot,uDust,uFlow,uFlash; uniform vec4 uCrack[4];',
    head: `
vec3 drops(vec2 p,float sc,float amt,float t){ vec2 g=p*vec2(sc,sc*.62); float col=floor(g.x); g.y+=t*(.25+.75*h11(col+sc))+h11(col*3.1)*9.; vec2 id=floor(g),f=fract(g)-.5; float h=h12(id+sc); if(h>amt)return vec3(0.); vec2 o=(vec2(h12(id+7.),h12(id+13.))-.5)*.55; f.x+=sin(g.y*3.+h*9.)*.05; vec2 d=(f-o)*vec2(1.,1.35)/(.62); float r=.10+.26*h12(id+21.); float l=length(d); float m=smoothstep(r,r*.82,l); float tail=smoothstep(r*.55,.0,abs(d.x))*smoothstep(0.,.08,d.y)*smoothstep(.62,.1,d.y)*.35; return vec3(d/r*m+vec2(d.x*6.,0.)*tail,m+tail); }`,
    fragment: `
vec2 p=(vUv*2.-1.)*vec2(uAsp,1.); float rr=length(p*vec2(1./uAsp,1.)); float e=smoothstep(.45,1.30,rr); vec3 n1=sceneAt(suv+vec2(.030,.022)),n2=sceneAt(suv+vec2(-.036,.010)),n3=sceneAt(suv+vec2(.006,-.040)),near=(n1+n2+n3)*.333; near=min(near,vec3(6.));
float sp=vnoise(vec3(p*46.,2.)),sm=vnoise(vec3(p.x*2.2+p.y*1.4,p.y*3.1-p.x*.9,5.)); float wipe=vnoise(vec3((p.x*.8+p.y)*26.,(p.x-p.y)*1.2,8.)); float dust=(smoothstep(.76,.93,sp)*.8+smoothstep(.5,.9,sm)*wipe*.35)*(.12+.88*e)*uDust; c.rgb+=near*dust*.085; c.a+=dust*.02;
vec3 rim=giAt(vPos)*.10; { float m=max(rim.r,max(rim.g,rim.b)),lim=.012+.22*min(max(n1.r,max(n1.g,n1.b)),min(max(n2.r,max(n2.g,n2.b)),max(n3.r,max(n3.g,n3.b)))); /* the darkest of the three, or the bright struts would stand in it twice */ rim*=min(1.,lim/max(m,1e-4)); } c.rgb+=rim*smoothstep(.80,1.35,rr); // the room's light in the rim of the glass, but never more than a fifth of what stands behind it: with the guns going it was a grey veil
if(uSoot>.01){ float s=smoothstep(.30,.95,e*1.1+vfbm(vec3(p*2.4,3.))*.75-.35); s*=.7+.3*vnoise(vec3(p*21.,9.)); c.rgb*=1.-s*.5*uSoot; c.rgb+=near*vec3(.10,.06,.04)*s*uSoot*.5; c.a=mix(c.a,1.,s*uSoot*.42); }
if(uFrost>.01){ vec2 u=abs(p)*vec2(1./uAsp,1.); float b=pow(pow(u.x,5.)+pow(u.y,5.),.2); if(b>.62){ vec2 q=p*7.+vnoise(vec3(p*5.,1.))*1.1; float n=abs(vnoise(vec3(q,2.))-.5)*2.,n2=abs(vnoise(vec3(q.yx*2.9+n*1.5,6.))-.5)*2.; float fern=pow(1.-n,6.)*.6+pow(1.-n2,7.)*.55; float band=smoothstep(.76,1.0,b+(fern-.35)*.24-.10*(1.-uFrost)); float f=sat(band*(.22+.75*fern+.35*smoothstep(.93,1.03,b))*uFrost); float gl=step(.985,h12(floor(p*190.)))*(.5+.5*sin(uTime*3.+p.x*90.)); vec3 ice=(giAt(vPos)*1.0+near*.38+.003)*vec3(.80,.92,1.); c.rgb=mix(c.rgb,ice*1.25,f*.85)+near*gl*band*.35; c.a=mix(c.a,1.,f*.72); } }
if(uWet>.01){ vec3 a=drops(p,4.1,uWet*.34,uTime*(.10+uFlow)),b=drops(p+3.7,8.5,uWet*.40,uTime*.05+uFlow*uTime*.4); vec3 w=a.z>.02?a:b; w.z*=.25+.75*smoothstep(.12,.55,rr); if(w.z>.01){ vec3 s=sceneAt(suv-w.xy*vec2(.030,.05)); float ed=dot(w.xy,w.xy); vec3 gl=giAt(vPos); float sh=pow(sat(dot(normalize(vec3(-w.xy,1.)),normalize(vec3(-.5,.75,.55)))),26.); c.rgb+=(min(s,vec3(8.))*.30+near*.12+gl*(.10+.55*smoothstep(.35,1.,ed)*sat(.6-w.y*.5))+(near*1.8+gl*1.5)*sh)*w.z; c.a=mix(c.a,1.,w.z*(.26+.20*smoothstep(.5,1.,ed)*sat(.5+w.y*.5))); } }
for(int i=0;i<4;i++){ vec4 k=uCrack[i]; if(k.z<=.001)continue; vec2 d=p-k.xy; float r=length(d); if(r>k.z)continue; float a=atan(d.y,d.x)/6.2832+.5,N=9.+floor(h11(k.w)*4.),jit=vnoise(vec3(d*5.,k.w))*.10-.05; float s=(a+jit*r/k.z)*N,id=floor(s); float off=.22+.56*h12(vec2(id,k.w)); float w=abs(fract(s)-off)*r*6.2832/N; float len=k.z*(.35+.65*h12(vec2(id,k.w+3.))); float px=1.5/uRes.y; float ln=smoothstep(px*1.7,0.,w-.0006)*smoothstep(len,len*.7,r); float sid=floor(s-off+1.); for(float j=1.;j<4.;j++){ float R=k.z*(.07+.085*j*j*.62)*(.75+.5*h12(vec2(mod(sid,N),j+k.w)))+(fract(s-off)-.5)*k.z*.07*(h12(vec2(sid,j))-.5)*2.; ln=max(ln,smoothstep(px*1.7,0.,abs(r-R)-.0004)*step(.35,h12(vec2(mod(sid,N)+4.,j*3.+k.w)))); }
 float core=smoothstep(.030,.0,r); vec2 so=(vec2(h12(vec2(sid,k.w)),h12(vec2(sid,k.w+5.)))-.5); float shard=smoothstep(k.z*.42,k.z*.30,r)*.6; vec3 b=sceneAt(suv+so*.022); c.rgb=mix(c.rgb,b,shard); c.a=mix(c.a,1.,shard); vec3 li=near*1.25+giAt(vPos)*.7+vec3(.012); c.rgb+=li*(ln*.85+core*.5*vnoise(vec3(d*90.,2.))); }
c.rgb+=vec3(1.,.5,.2)*uFlash*e*.05;`
  });
}
// Small glass domes over the instruments
export function domeMaterial(gfx) { return gfx.fxMaterial({ name: 'domes', side: THREE.FrontSide, defines: { HAS_COLOR: 1 }, fragment: `vec3 N=normalize(vNrm); float f=pow(1.-sat(dot(N,V)),3.); vec3 g=giAt(vPos+reflect(-V,N)*7.); vec3 vn=(viewMatrix*vec4(N,0.)).xyz; float win=smoothstep(.10,.0,abs(length(vn.xy-vec2(-.16,.34))-.16))*step(vn.x+vn.y*.3,.02); c=vec4(g*(.05+1.2*f)+(g*1.3+.012)*win*.35+vec3(1.,.6,.3)*f*.012,f*.16);` }); }
