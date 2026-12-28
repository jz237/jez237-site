// Materials for the set dressing. Every one is instanced and reads the same per-instance facts: aI = (damage, glow, hue, spare).
import * as THREE from '../../vendor/three.module.min.js';
const ATTR = 'in vec4 aA,aB,aI;', HUE = 'mix(uGlow,uGlow2,vI.z)';
const GLSL = /* glsl */`
float cellEdge(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(x,y),r=g+vec2(h12(i+g),h12(i+g+31.7))-f;float d=dot(r,r);if(d<a){b=a;a=d;}else b=min(b,d);}return sqrt(b)-sqrt(a);}
float shards(vec3 p,vec3 n){vec3 a=abs(n);vec2 q=a.y>max(a.x,a.z)?p.xz:a.x>a.z?p.zy:p.xy;return cellEdge(q);}`;
// Lets a material of growing things take its two glow colours from the room it stands in: aI.w is 0 for the hollow's own, or the room's number + 1
export function roomed(gfx, m) {
  const R = gfx.roomGlow ||= { a: { value: Array.from({ length: 14 }, () => gfx.U.uGlow.value.clone()) }, b: { value: Array.from({ length: 14 }, () => gfx.U.uGlow2.value.clone()) } }; m.uniforms.uRoomA = R.a; m.uniforms.uRoomB = R.b;
  m.vertexShader = m.vertexShader.replace('void main(){', 'uniform vec3 uRoomA[14],uRoomB[14]; out vec3 vRoomA,vRoomB;\nvoid main(){ {int rm=int(aI.w+.5); vRoomA=uRoomA[rm]; vRoomB=uRoomB[rm];}'); m.fragmentShader = m.fragmentShader.replace('void main(){ vec3 V', 'in vec3 vRoomA,vRoomB;\n#define uGlow vRoomA\n#define uGlow2 vRoomB\nvoid main(){ vec3 V'); return m;
}
// Crystal, ice and volcanic glass: opaque to the renderer, but each pixel looks inside, finds the lit axis of its own crystal and the flaws in front of it.
export function crystalMaterial(gfx, kind) {
  return gfx.gMaterial({
    name: 'crystal-' + kind, defines: { HAS_COLOR: 1, KIND: { gem: 0, ice: 1, glass: 2 }[kind] }, attributes: ATTR, varyings: 'vec4 vI; vec3 vA; vec3 vB; vec3 vX;', uniformsGLSL: 'uniform vec3 uRock,uBody;', uniforms: { uRock: new THREE.Color(.1, .09, .1), uBody: new THREE.Color(1, 1, 1) },
    vertex: 'vA=(M*vec4(aA.xyz,1.)).xyz; vB=(M*vec4(aB.xyz,1.)).xyz; vX=vec3(aA.w*length(M[0].xyz),aB.w,length(M[0].xyz)); vI=aI;', head: GLSL,
    surface: /* glsl */`
vec3 n=s.normal,hue=${HUE},P=vPos; float K=vX.y,size=vX.z,lit=vI.y*(1.-.85*vI.x);
if(K<-.5){ // the stone rind of a geode
 float g=vfbm(P*1.3)+.5*vnoise(P*5.),lin=smoothstep(.7,.8,vCol.g); float fc=mix(1.,shards(P*(9./size),n),lin); vec3 fn=h33(floor(P*(9./size)))-.5; s.albedo=mix(uRock*(.5+.9*g),mix(vec3(.4),hue,.7)*(.10+.35*fc),max(lin,step(.98,vCol.g)*.6)); s.rough=mix(.85,.16,vCol.g); s.normal=normalize(n+(vec3(vnoise(P*3.),vnoise(P*3.+9.),vnoise(P*3.+17.))-.5)*.5*(1.-vCol.g)+fn*.9*lin); s.emissive=hue*lit*pow(vCol.b,2.5)*(.35+.6*uBass)*(1.-.8*smoothstep(.0,.25,fc)*lin);
}else{
 vec3 ax=vB-vA; float L=length(ax); ax/=L; float h=dot(P-vA,ax)/L,R=vX.x;
 // growth lines cut across the prism faces
 float gr=vnoise(vec3(h*L*7./max(R,.05)*.35,vUv.x*9.+K*40.,K*7.))-.5; vec3 N=normalize(n+ax*gr*.16*smoothstep(1.,.7,h));
#if KIND==2
 float arc=length(P-vA-ax*L*(.3+.5*K)-n*R)/R; N=normalize(n+normalize(P-vA-ax*L*.5)*sin(arc*9.+K*20.)*.035+(vnoise(P*2.)-.5)*.10);
#endif
 vec3 rd=refract(-V,N,.66); if(dot(rd,rd)<.1)rd=-V;
 vec3 w0=P-vA; float b=dot(rd,ax),d=dot(rd,w0),e=dot(ax,w0),t=clamp((b*e-d)/max(1.-b*b,.06),0.,R*3.); vec3 q=P+rd*t; float u=dot(q-vA,ax)/L; float dc=length(q-vA-ax*u*L)/R;
 float core=exp(-dc*dc*3.2)*smoothstep(1.02,.25,u)*smoothstep(-.12,.10,u); core*=.7+.6*vnoise(vec3(u*L*1.6/max(R,.1),K*30.,uTime*.12));
 // flaws at three depths slide over each other as you move: this is what sells the depth
 float veil=0.; for(float i=0.;i<3.;i++){vec3 z=(P+rd*R*(.25+.55*i)-vA)/R; float v=vnoise(z*vec3(1.6)+K*50.+i*9.); veil+=smoothstep(.56,.80,v)*(1.-i*.22)*.5; float pl=abs(fract(dot(z,normalize(h33(vec3(K*9.,i,3.))-.5))*.8+K*5.)-.5); veil+=smoothstep(.05,.0,pl)*smoothstep(.45,.7,vnoise(z*1.1+i*3.))*.5;}
 // the far faces, seen through the near one
 vec3 ex=P+rd*R*1.7-vA; ex-=ax*dot(ex,ax); vec3 sx=normalize(cross(ax,abs(ax.y)>.9?vec3(1,0,0):vec3(0,1,0))),sy=cross(sx,ax); float back=h11(floor((atan(dot(ex,sy),dot(ex,sx))/6.28318+.5)*6.)*7.3+K*91.);
 float nv=sat(dot(N,V)),fr=pow(1.-nv,3.),base=smoothstep(.30,.02,h); vec3 amb=giAt(P-n*R*.8+rd*1.5);
#if KIND==0
 vec3 deep=hue*hue*.55+.015; vec3 body=mix(deep,mix(vec3(1.),hue,.45),sat(veil*.6+back*.35+fr*.5)); s.albedo=mix(body*body*uBody*.22,uRock,base*.8); s.rough=.055+.10*sat(gr+.3)+base*.4; s.sss=.55*(1.-base);
 s.emissive=hue*lit*(core*(.55+.8*uBass)*(.45+.9*back)+back*.05+veil*(.05+core*.6))*(1.-base*.5)+mix(hue,vec3(1.),.30)*lit*pow(core,4.)*.75+body*amb*(.12+.45*back+.3*veil)*(1.-base)+mix(hue,vec3(1.),.5)*fr*(amb*.45+lit*.05);
#elif KIND==1
 vec3 deep=vec3(.10,.30,.46); vec3 body=mix(deep,vec3(.78,.92,1.),sat(veil*.75+back*.30+fr*.4)); float fro=smoothstep(.45,.9,n.y+vnoise(P*1.4)-.4)*.9; s.albedo=mix(body*uBody*.55,vec3(.85,.92,.97),max(fro,base*.6)); s.rough=mix(.05+.12*sat(gr+.4),.7,fro); s.sss=.85;
 s.emissive=hue*lit*(core*(1.0+1.0*uBass)+veil*core*.6+back*.05)+mix(hue,vec3(1.),.55)*lit*pow(core,3.)*.6+body*amb*(.55+.6*back+.7*veil)*(1.-fro*.6)+vec3(.7,.9,1.)*fr*amb*.6;
#else
 float edge=1.-smoothstep(0.,.05,min(vUv.x*5.-floor(vUv.x*5.),ceil(vUv.x*5.)-vUv.x*5.)); float leaf=smoothstep(.35,.7,vnoise(P*.9/max(size*.2,.4)+K*30.)+edge*.35-.3*h); float gold=sat(edge*.9*step(h,.97)+0.)*smoothstep(.3,.6,vnoise(P*1.1+7.)); s.albedo=mix(vec3(.016,.015,.021),vec3(1.,.64,.24)*.9,gold); s.metal=gold; s.rough=mix(.045+.05*sat(gr+.4),.20,gold); s.sss=0.;
 s.emissive=hue*lit*(pow(core,2.)*.55*(.4+.6*veil+.8*uBass)+gold*edge*.10)+vec3(.05,.045,.06)*fr*amb*6.; s.albedo=mix(s.albedo,uRock,base*.7);
#endif
 if(vI.x>.01){float c=shards(P*(2.6/max(size*.25,.5)),n); float ck=smoothstep(.10*vI.x+.02,.0,c)*step(.02,vI.x); s.emissive=s.emissive*(1.-ck*.5)+mix(hue,vec3(1.),.6)*ck*(.25+1.6*vI.x*vI.y); s.albedo=mix(s.albedo,vec3(.8),ck*.6); s.rough=mix(s.rough,.5,ck); s.normal=normalize(n+(h33(floor(P*3.))-.5)*.35*vI.x);}else s.normal=N;
}`
  });
}
// Living and feathery things: thin sheets and strands that sway, lean out of the ship's way and brighten when it passes.
export function floraMaterial(gfx, kind, ship) {
  return gfx.gMaterial({
    name: 'flora-' + kind, side: THREE.DoubleSide, defines: { KIND: { sea: 0, frost: 1 }[kind] }, attributes: ATTR, varyings: 'vec4 vI; vec4 vD; vec4 vF;', uniformsGLSL: 'uniform vec4 uShip;', uniforms: { uShip: ship },
    vertex: 'vI=aI; vD=aB; vF=vec4(aA.w,0.,length(M[0].xyz),0.);',
    world: /* glsl */`float fx=aA.w,sz=vF.z; vec3 rt=(M*vec4(aA.xyz,1.)).xyz; float ph=vSeed*17.+aB.x*6.; vec3 sw=vec3(sin(uTime*.55+ph+w.y*.16),.25*sin(uTime*.8+ph),cos(uTime*.47+ph*1.3+w.x*.13))+.35*vec3(sin(uTime*1.7+w.y*.7+ph),0.,cos(uTime*1.5+w.y*.6));
 w.xyz+=sw*fx*sz*(aB.w>.5&&aB.w<1.5?.085:.045); vec3 aw=w.xyz-uShip.xyz; float dd=length(aw),reach=7.+uShip.w*.08; float push=smoothstep(reach,1.5,dd)*fx; aw/=max(dd,.01); vec3 dir=normalize(aw+vec3(0.,.35,0.)); w.xyz+=dir*push*min(4.5,sz*.5); w.xyz=mix(w.xyz,rt+(w.xyz-rt)*.88+vec3(0.,push*sz*.10,0.),push); vF.y=smoothstep(14.,3.,dd);`,
    surface: /* glsl */`
vec3 hue=${HUE},n=s.normal; float lit=vI.y,near=vF.y,K=vD.x;
#if KIND==0
if(vD.w<.5){ // a sheet of lit ribs with lace between them
 float v=vUv.y,x=vUv.x-.5,r=v*vD.y; float lev=v<.30?7.:v<.62?14.:28.; float fr=abs(fract(vUv.x*lev+K+.12*sin(v*13.+K*20.))-.5)*2.,wd=mix(.30,.10,fract(log2(max(v,.02)*3.3)))+.06; float rib=smoothstep(1.-wd,1.-wd*.25,fr); float cr=smoothstep(.74,.95,abs(fract(v*17.+sin(vUv.x*31.+K*9.)*.35)-.5)*2.)*.8; float lace=max(rib,cr);
 float rag=vnoise(vec3(vUv.x*9.,K*31.,v*3.))*.20+.80; float hole=vnoise(vec3(vUv.x*34.,v*15.,K*23.)); if(v>rag||(lace<.30&&v>.22&&hole>mix(.80,.44,v))||abs(x)>.5-.05*vnoise(vec3(v*22.,K*9.,0.)))discard;
 float tip=smoothstep(rag-.13,rag-.01,v),pul=pow(.5+.5*sin(v*9.-uTime*1.5+vSeed*20.),6.); vec3 flesh=mix(mix(hue.zxy,vec3(.35,.10,.22),.55),hue,v*v)*.42; s.albedo=mix(flesh*(.35+.65*v),mix(hue,vec3(.7),.35)*.6,rib*.7+tip*.3); s.rough=.45; s.sss=.9; s.normal=normalize(n+(rib-.5)*V*.2);
 s.emissive=hue*lit*(rib*(.05+.22*pul+.35*near)*smoothstep(.0,.5,v)+tip*(.55+.9*uBeat+1.6*near)+cr*.04+.035*v*v+.05*hole*v);
}else if(vD.w<1.5){ // strand, ending in a bead
 float v=vD.y,bead=smoothstep(.945,.965,v),knot=pow(.5+.5*sin(v*40.+K*6.),10.),pul=pow(.5+.5*sin(v*7.-uTime*1.9+K*20.),10.); s.albedo=mix(vec3(.06,.12,.11),hue*.6,bead); s.rough=.3; s.sss=.9; s.emissive=hue*lit*(bead*(2.2+1.8*uBeat+2.*near)+knot*(.10+.5*pul+.4*near)+pul*.12);
}else if(vD.w<2.5){ s.albedo=vec3(.07,.08,.07)*(.5+vnoise(vPos*4.)); s.rough=.8; }
else{ // cups on stalks
 float v=vD.y,rim=smoothstep(.50,.62,v)*smoothstep(.86,.7,v),inn=smoothstep(.72,.95,v); s.albedo=mix(vec3(.12,.13,.10),mix(hue,vec3(.8),.3)*.6,smoothstep(.3,.6,v)); s.rough=.35; s.sss=.8; float br=.7+.3*sin(uTime*.9+K*20.); float rad=.5+.5*cos(vUv.x*6.2832*8.); inn*=smoothstep(1.02,.86,v)*.4+pow(rad,3.)*.5+smoothstep(.97,1.,v)*.5; s.albedo*=1.-.7*step(.74,v)*(1.-rad); s.emissive=hue*lit*br*(inn*(.55+1.*uBeat+1.8*near)+rim*rad*.25);
}
#else
 // frost: a spine with barbs that carry barbs of their own
 float v=vUv.y,x=(vUv.x-.5)*vD.z*2.2,w0=sin(pow(v,.75)*3.14)*.42+.03; float a=abs(x),y=v*1.0; float spine=smoothstep(.016,.004,a); float t=(y-a*1.15)*13.; float id=floor(t),f=abs(fract(t)-.5)*2.; float len=w0*(.55+.45*h11(id+K*77.+step(0.,x)*13.)); float barb=smoothstep(.55,.80,f)*step(a,len); float t2=(y+a*.6)*46.; float sub=smoothstep(.45,.75,abs(fract(t2)-.5)*2.)*step(a,len*.92)*smoothstep(.15,.45,f); float m=max(spine,max(barb,sub*.8)); if(m<.35||y<.0)discard;
 s.albedo=mix(vec3(.55,.75,.88),vec3(.92,.97,1.),barb); s.rough=.28; s.sss=.9; s.normal=normalize(n+vec3(barb-.5,0.,sub-.5)*.3); s.emissive=hue*lit*(spine*.35+smoothstep(.5,1.,v)*.10+near*.10)+giAt(vPos)*vec3(.3,.45,.55)*.5;
#endif
`
  });
}
// Worked metal and stone: brass ribs, gold arches, cages, chimes, gates. Inlaid light can fill up like a gauge (uFill per instance in aI.x).
export function artifactMaterial(gfx, { base = [.78, .50, .20], patina = [.10, .30, .25], age = .5, stone = [.10, .10, .11], name = 'brass', gauge = false } = {}) {
  return gfx.gMaterial({
    name: 'artifact-' + name, side: THREE.DoubleSide, defines: { HAS_COLOR: 1, ...(gauge ? { GAUGE: 1 } : {}) }, attributes: ATTR, varyings: 'vec4 vI; vec4 vD;', vertex: 'vI=aI; vD=aA;', uniformsGLSL: 'uniform vec3 uBase,uPat,uStone; uniform float uAge;', uniforms: { uBase: new THREE.Color(...base), uPat: new THREE.Color(...patina), uStone: new THREE.Color(...stone), uAge: age },
    surface: /* glsl */`
vec3 hue=${HUE},n=s.normal,P=vPos; float g1=vfbm(P*.9),g2=vnoise(P*6.); float worn=vCol.g,sto=vCol.r,inl=vCol.b;
float dirt=smoothstep(.42,.70,g1+.25*n.y-worn*.28+(g2-.5)*.22+uAge*.35-.18),drip=smoothstep(.55,.75,vnoise(vec3(P.x*2.2,P.y*.25,P.z*2.2)))*uAge;
#ifdef GAUGE
float dust=1.-vI.x; dirt=max(dirt*mix(.45,1.,dust),dust*smoothstep(-.1,.7,n.y+g2*.4)*.95);
#endif
float hammer=vnoise(P*9.)*.6+vnoise(P*21.)*.4; vec3 metal=uBase*(.55+.55*worn+.25*(g2-.5)); s.albedo=mix(metal,uPat*(.6+.8*g2),max(dirt,drip*.6*(1.-worn))); s.metal=1.-max(dirt,drip*.5)*.92; s.rough=mix(mix(.34,.14,worn)+.12*(hammer-.5),.86,dirt); s.normal=normalize(n+(vec3(hammer,vnoise(P*9.+5.),vnoise(P*9.+11.))-.5)*.10);
if(sto>.05){s.albedo=mix(s.albedo,uStone*(.45+1.0*g1)*(.7+.5*g2),sto);s.metal*=1.-sto;s.rough=mix(s.rough,.72+.2*g2,sto);s.normal=normalize(mix(s.normal,normalize(n+(vec3(g2,vnoise(P*5.+7.),vnoise(P*5.+3.))-.5)*.5),sto));}
#ifdef GAUGE
float fill=smoothstep(vI.x+.005,vI.x-.03,vD.x),front=smoothstep(.05,.0,abs(vD.x-vI.x))*step(.01,vI.x)*step(vI.x,.99); float run=.55+.45*sin(vD.x*46.-uTime*6.);
if(inl>.05){s.albedo=mix(s.albedo,vec3(.02),inl);s.metal*=1.-inl;s.rough=mix(s.rough,.12,inl);s.emissive+=mix(hue,vec3(1.),.25)*inl*(fill*(1.2+1.3*run+vI.y*3.5+2.*uBeat)+front*7.+.02);}
#else
if(inl>.05){s.albedo=mix(s.albedo,vec3(.02),inl);s.metal*=1.-inl;s.rough=mix(s.rough,.15,inl);s.emissive+=mix(hue,vec3(1.),.2)*inl*vI.y*(1.3+1.2*uBeat);}
#endif
`
  });
}
// The Kiln: columns, chimneys, dripping slag and coal beds. Heat lives in the joints and comes up through the cracks.
export function hotMaterial(gfx) {
  return gfx.gMaterial({
    name: 'hot', defines: { HAS_COLOR: 1 }, attributes: ATTR, varyings: 'vec4 vI; vec4 vD; vec4 vE;', vertex: 'vI=aI; vD=aB; vE=vec4(pos.y,aA.x,aA.z,length(M[0].xyz));', head: GLSL,
    surface: /* glsl */`
vec3 n=s.normal,P=vPos,hue=${HUE}; float sz=vE.w,g=vfbm(P*.8),f=vnoise(P*4.5),lit=vI.y*(1.-.8*vI.x); vec3 rock=mix(vec3(.030,.028,.032),vec3(.13,.115,.11),sat(g*.9+f*.3-.25)); float heat=0.;
if(vD.w<.5&&vD.z<.01){ // hexagonal columns: horizontal joints, ash caps, and glow from between them
 float top=step(1.5,vUv.y),y=vE.x*sz,j=abs(fract(y*.42/max(.4,sz*.16)+vD.x*7.+.05*vnoise(P*1.2))-.5); float joint=smoothstep(.07,.0,j)*(1.-top)*smoothstep(.35,.6,vnoise(vec3(floor(y*.42/max(.4,sz*.16)+vD.x*7.),vD.x*90.,1.))+.1); float e=abs(fract(vUv.x)-.5)*2.,edge=smoothstep(.90,1.,e);
 rock*=1.-.6*joint; rock=mix(rock,rock*1.9+.02,edge*(.4+.6*f)); rock=mix(rock,vec3(.30,.27,.25),top*smoothstep(.35,.7,g+f*.3)); s.normal=normalize(n+(vec3(f,vnoise(P*4.5+9.),vnoise(P*4.5+4.))-.5)*.35); heat=smoothstep(.34,-.04,vE.x)*(1.-top)*(.30+.7*edge)*(.4+f)+joint*.4*smoothstep(.6,.0,vE.x);
}else{ s.normal=normalize(n+(vec3(f,vnoise(P*4.5+9.),vnoise(P*4.5+4.))-.5)*.7); heat=vCol.r; if(vD.w>1.5){float c=cellEdge(P.xz*1.6),br=.45+.55*sin(uTime*.7+h12(floor(P.xz*1.2))*9.); heat=smoothstep(.0,.35,c)*(.35+.5*f*br)+.10; rock=vec3(.02);} else if(vD.w>.5){float sl=vnoise(vec3(P.x*3.,P.y*.9+uTime*.45,P.z*3.)); heat=max(heat*(.7+.5*sl),smoothstep(.52,.75,sl)*smoothstep(1.,.35,vD.z)*.55); s.rough=.3;} else heat*=.75+.5*vnoise(P*1.5-vec3(0.,uTime*.9,0.));
 heat+=smoothstep(.60,.76,vnoise(P*.9/max(.35,sz*.12)+3.))*smoothstep(.6,.0,vD.z)*step(vD.w,.5)*.45; }
s.albedo=rock; s.rough=.82-.2*f; vec3 bb=blackbody(min(heat*(.75+.25*uBass),1.15)); vec3 cool=vec3(.10,.42,1.)*heat*heat*1.6; s.emissive=mix(bb*2.6,cool*2.2,vI.z*.85)*lit; s.albedo*=1.-.7*sat(heat);`
  });
}
// Hot breath and embers over the vents: a cheap column of light that turns to face you.
export function plumeMaterial(gfx) {
  return gfx.fxMaterial({
    name: 'plume', attributes: 'in vec4 aI;', varyings: 'vec4 vI; vec2 vQ;', vertexHead: '', vertex: 'vI=aI; vQ=position.xy;', world: 'vec3 o=M[3].xyz,up=normalize(M[1].xyz); float H=length(M[1].xyz),W=length(M[0].xyz); up=normalize(up+vec3(0.,.6,0.)); vec3 sd=normalize(cross(up,o-uEye)); w.xyz=o+up*position.y*H+sd*position.x*W*(.35+position.y*.9);',
    fragment: /* glsl */`vec3 hue=mix(vec3(1.,.30,.05),vec3(.08,.40,1.),vI.z); vec2 q=vQ; float n=vfbm(vec3(q.x*2.2,q.y*3.-uTime*.9,vSeed*40.+uTime*.12)),e=1.-abs(q.x)*2.; float a=smoothstep(.0,.9,e)*smoothstep(1.,.15,q.y)*smoothstep(0.,.05,q.y); float f=a*smoothstep(.35,.75,n)*(1.-q.y*.6); vec2 g=vec2(q.x*14.+n*2.,q.y*20.-uTime*2.2); vec2 gi=floor(g),gf=fract(g)-.5; float sp=smoothstep(.16,.0,length(gf-(vec2(h12(gi),h12(gi+9.))-.5)*.6))*step(.90,h12(gi+vSeed*50.)); c=vec4((hue*f*.30+hue*vec3(1.3,1.6,1.6)*sp*a*5.)*vI.y*soft(1.5)*smoothstep(1.,5.,vDepth),0.);`
  });
}
