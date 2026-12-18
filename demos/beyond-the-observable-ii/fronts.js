// Resolve fine, anisotropic structure on the boundaries of the much larger
// integrated volumes. None of these surfaces are attached to the camera.
import {T,C,U,surface,sphere,over,put,group,beads,gleam,addBlend,tau,sin,cos,rng,smooth} from './matter.js'

export function ionization(w){
 const s=w.scene
 const front=surface(w,`
  vec3 r=normalize(p);
  vec3 d=r*5.1+variant+vec3(.006*sec,0.,.13);
  // Dust shadow downstream of the central cluster, then a curled
  // dissociation front. Carry one silhouette through the inner cavity.
  float cone=dot(normalize(vec3(-.26,.14,.95)),r);
  float warped=fb(d+.77*fb(d*1.48));
  float torn=fb(d*3.1+vec3(warped*2.75,.95*warped,.51*warped));
  vec3 f=d*7.6+vec3(4.3*warped,5.4*torn,1.03);
  float lace=fb(f);
  float mist=n3(f*5.03+.63*lace);
  float micro=n3(f*14.+mist);
  float leaf=.41*warped+.36*torn+.18*lace+.05*mist;
  float hole=(cone-.44)+.13*r.x+.57*(.47-leaf);
  float wind=.24*sin(4.*r.x+1.6*r.y)-.26*r.y+.12*cos(11.*r.y);
  float shape=.43+clamp(.29*wind,-.07,.07);
  float cuts=leaf-shape;
  float aperture=sp(.64,.01,hole+sp(.04,.44,k)*.46-.17);
  float plasma=sp(-.071,.084,cuts);
  float line=abs(cuts+.035+.036*(mist-.5));
  float sparkle=sp(.22,.89,lace*.54+.27*mist+.19*micro);
  float braid=sp(.08,.0,line)*(.18+1.6*sparkle);
  float curl=sp(.29,.0,abs(hole+.47*sp(.03,.44,k)-.13));
  float polar=sp(-.34,.53,r.y+.24*r.z+.27*warped+.47*r.x);
  vec3 cool=mix(vec3(.014,.024,.107),vec3(.047,.38,.48),sparkle);
  vec3 warm=mix(vec3(.14,.013,.041),vec3(.97,.296,.164),sparkle);
  vec3 shade=mix(cool,warm,polar);
  float cloud=(.23+1.8*braid+.34*curl+.32*mist);
  vec3 blue=vec3(.091,.19,.52)*sp(.72,.12,cone)*sp(.08,.29,cuts);
  c=shade*cloud+blue+vec3(.048,.26,.34)*braid;
  float dark=sp(.096,.24,cuts+.024*mist);
  c=mix(c,vec3(.009,.0023,.008)+shade*(.015+.087*mist),dark);
  float trans=sp(.06,.89,distance(cameraPosition,wp));
  float grazing=sp(.17,.74,abs(dot(N,V))+.39*(leaf-.5));
  float reveal=.48+.52*sp(.02,.43,k);
  alpha=trans*reveal*grazing*sat(aperture*(.11+.76*plasma+.51*braid)+.26*curl);
 `,{},{...over,side:T.BackSide},'p*=.875+.28*fb(2.71*p+variant);')
 const outer=put(s,sphere(1,100),front,1,-.3,-7.3)
 outer.scale.set(29.6,19.4,14.1);outer.renderOrder=-2
 const inner=front.clone()
 inner.uniforms=front.uniforms;inner.side=T.FrontSide
 // As the viewer passes through the windward lip its near surface goes
 // away through the periphery, leaving the remote surface behind the stars.
 const lip=put(s,outer.geometry,inner,1,-.3,-7.3)
 lip.scale.copy(outer.scale);lip.renderOrder=4
}

// The erosion fronts are broken by an evaporating disk and a bipolar
// knot train, visible in the second (IR) half of the approach.
export function cocoon(w){
 const s=w.scene,random=rng(1772+w.seed),p=group(s,-8.35,11.68,-8.45)
 p.rotation.set(-.2,.18,.48)
 const halo=gleam(w,p,1.91,0xffbe70,.87,.81)
 const dust=surface(w,`
    vec2 x=p.xy;
    float r=length(x);
    float arm=.5+.5*sin(atan(x.y,x.x)*2.+log(.04+r)*6.-sec*.062);
    float coarse=f2(x*6.+vec2(.84*arm,.17));
    float lane=f2(x*37.+coarse*2.5);
    float filament=sp(.36,.7,.43*coarse+.57*lane);
    vec3 tint1=mix(vec3(.15,.02,.01),vec3(1.,.38,.084),sp(.87,.05,r));
    c=tint1*(.4+filament*.83+arm*.12);
    alpha=sp(1.,.34,r+.07*lane)*sp(.31,.67,k)*sp(.0,.08,r)*(.15+.57*filament+.21*arm);
 `,{},{...over,side:T.DoubleSide,forceSinglePass:true})
 const disk=put(p,new T.PlaneGeometry(2.15,2.15),dust);disk.rotation.x=1.48;disk.renderOrder=1
 const wind=beads(w,p,7850,i=>{
  const side=i%2?1:-1,dist=random(),r=.019+.38*dist**1.8
  const a=random(tau),length=dist*3.48,ring=.56+.35*sin(length*11.)+.09*sin(a*4.+7.*dist)
  return [r*cos(a)*ring+length*.043*sin(7*dist)*side,side*length,r*sin(a)*ring,
   random(.031)+.016,C(i%6?0x67b9ff:0xffca7a).multiplyScalar(.02+random(.13)),dist,a]
 },{mode:1,dynamic:`float wave=.38+.62*sq(.5+.5*cos(att.y*37.-sec*1.1));
 col*=wave*(1.-att.y)*sp(.32,.69,k);a.x+=.032*sin(sec*.31+att.y*13.)*att.y;`})
 const shell=surface(w,`
   vec3 q=normalize(p);
   float t=fb(q*4.+.008*sec);
   float fine=fb(q*21.+t*3.);
   float d=abs(q.y+.38*(t-.5)+.15*(fine-.5));
   float glow=sp(.36,.13,abs(.41-d))*sp(.33,.63,t+.12*fine);
   float opening=sp(.65,.01,d+.19*q.z)*sp(1.,.62,q.z+.15*t);
   c=mix(vec3(.32,.056,.024),vec3(1.,.36,.057),glow)*(.21+.63*fine);
   alpha=opening*sp(.3,.61,k)*(.19+.75*glow);
 `,{},{...over,side:T.BackSide},'p*=.8+.34*fb(p*5.);')
 put(p,sphere(1,54),shell).scale.set(2.9,2.32,2.97)
 w.step((u,t,e)=>{
   const reveal=smooth(.33,.67,u)
   halo.energy.value=(.055+1.05*reveal)*(1.+.086*cos(.71*e))
   disk.rotation.z=e*.023;wind.rotation.y=e*.042
 })
}

// A cooling supernova shock is long in one dimension and almost paper
// thin in the other. Looking along a fold raises the apparent brightness.
export function shock(w,root,type=0){
 const veil=type===0
 for(let j=0;j<(veil?3:2);j++){
  const hue=j===1?C(0xff6241):C(0x49ddff)
  const surf=surface(w,`
   vec2 uv=tc-vec2(.5);
   vec2 x=uv*vec2(4.6,1.6);
   float tide=f2(x*3.+vec2(.001*sec,phase));
   float riptide=f2(x*13.+1.91*tide);
   float fan=f2(vec2(x.x*5.,x.y*22.)+vec2(riptide*.66,tide*4.));
   float fine=f2(vec2(x.x*13.,x.y*171.)+vec2(.28,3.57*riptide)+tide);
   float thread=sp(.39,.73,.41*tide+.26*fan+.33*fine);
   float seam=uv.y+.036*sin(23.*uv.x+phase)-.21*(tide-.5)-.061*(riptide-.5);
   float wave=.54+.46*cos(seam*267.+riptide*6.17+.15*sec);
   float fold=sp(.26,.034,abs(seam))*(.54+thread);
   float hot=sp(.023+fwidth(seam),.002,abs(seam+.042*(fine-.5)));
   vec3 normal1=normalize(cross(dFdx(wp),dFdy(wp)));
   float optical=1.-abs(dot(normal1,V));
   float light=.31+.89*optical*optical+.41*hot;
   float fade=sp(.5,.36,abs(uv.x))*sp(.46,.21,abs(uv.y))*sp(.13,1.4,length(wp-cameraPosition));
   c=tone*(.16+wave*thread+.23*fine)*fold*light+mix(tone,vec3(1.),.27)*hot*(.29+.62*thread)*light;
   alpha=fade*strength;
  `,{tone:U(hue),phase:U(j*1.62),strength:U(veil?.635:.41)},{...addBlend,side:T.DoubleSide,forceSinglePass:true},
  `float x=p.x,z=p.y;
   float bend=3.1*sin(x*.17+z*.21+.34*phase/1.62)+.36*sin(x*.45-z*.62+.09*sec)+.125*sin(z*1.54+x*1.68+.12*sec);
   p=vec3(x,bend+.18*phase+.28*fb(vec3(x*.7,z*.19,phase)),z);`,
   'uniform vec3 tone; uniform float phase,strength;')
  const q=put(root,new T.PlaneGeometry(49,22,146,76),surf,0,0,j*5.5-8.)
  q.frustumCulled=false
  if(veil&&j!==2){
    // The two remote folds share the integrated gas pass at UHD. Keep the
    // nearest threads and all stellar cores at native pixel resolution.
    // Emission adds to radiance but does not increase gas opacity.
    surf.blending=T.CustomBlending;surf.blendSrc=T.SrcAlphaFactor;surf.blendDst=T.OneFactor
    surf.blendSrcAlpha=T.ZeroFactor;surf.blendDstAlpha=T.OneFactor
    ;(w.cloudPass??=[]).push(q)
  }
  if(!veil){q.scale.set(.31,.74,.43);q.rotation.x=1.21;q.position.z=1.18*j}
 }
}
