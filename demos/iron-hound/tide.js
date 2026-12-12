import {beats} from './guard.js?v=6';
import * as T from 'three';
import {Reflector} from '../anatomy-studio/vendor/objects/Reflector.js';
import {V,bitmap,rand,tau,cos,sin,group,part,box,cyl,hoop,bake,sides,iron,steel,dark,pewter,black,brass,tube,ball,hex,Z} from './forge.js?v=4';

// Seamless wind chop. Accumulate bands of slope rather than sampling white noise.
function capillaries(){
 return bitmap(512,(c,n)=>{
  const img=c.createImageData(n,n),a=img.data,field=new Float32Array(n*n);
  for(let k=4;k<=128;k*=2){
   const f=Float32Array.from({length:k*k},()=>rand()-.5);
   for(let y=0;y<n;y++){
    const v=y*k/n,j=Math.floor(v),t=v-j,b=j*k,d=(j+1)%k*k;
    for(let x=0;x<n;x++){
     const u=x*k/n,i=Math.floor(u),p=u-i,e=(i+1)%k;
     field[y*n+x]+=((f[b+i]*(1-p)+f[b+e]*p)*(1-t)+(f[d+i]*(1-p)+f[d+e]*p)*t)*6/k;
    }
   }
  }
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x;
   a.set([128+1180*(field[y*n+(x+1)%n]-field[i]),128+1180*(field[((y+1)%n)*n+x]-field[i]),125+130*field[i],255],i*4);
  }
  c.putImageData(img,0,0);
 });
}
export function tide(scene,small,deck){
 const shader={...Reflector.ReflectorShader,name:'Blackwater',
 uniforms:{...Reflector.ReflectorShader.uniforms,breaker:{value:V()},ripple:{value:V()},light:{value:V()},chop:{value:null},clock:{value:0},slide:{value:0},splash:{value:V(0,0,10)},mirror:{value:!small}},
 vertexShader:`
 uniform mat4 textureMatrix;
 uniform float clock,slide;
 uniform vec3 splash,breaker,ripple,light;
 varying vec3 world,slope;
 varying vec4 proj;
 void swell(inout vec3 p,vec2 q,vec2 k,float a,float w){
  float d=dot(q,k)+clock*w;
  p+=a*vec3(-k.x*cos(d),sin(d),-k.y*cos(d));
 }
 void main(){
  vec2 p=vec2(position.x,-position.y),q=p-vec2(slide,0.);
  vec3 w=vec3(0.);
  swell(w,q,vec2(.58,1.44),.092,2.07);
  swell(w,q,vec2(-1.07,1.98),.064,2.72);
  swell(w,q,vec2(2.71,.57),.037,3.12);
  swell(w,q,vec2(-3.2,4.55),.021,4.68);
  swell(w,q,vec2(.85,-6.28),.016,5.37);
  vec2 dv=p-splash.xy;float r=length(dv);
  float wake=(r-2.54*splash.z);
  float front=exp(-wake*wake*2.1)*exp(-1.1*splash.z);
  w.y+=.27*front*sin(wake*9.);
  w.xz-=normalize(dv+.00001)*1.5*front*cos(wake*9.);
  vec2 delta=p-breaker.xy;
  float crest=exp(-.29*delta.x*delta.x-3.*pow(abs(abs(delta.y)-breaker.z*1.8),2.))*exp(-1.3*breaker.z);
  w.y+=.54*crest;
  vec2 off=p-ripple.xy;
  w.y+=.165*ripple.z*exp(-.31*dot(off,off))*sin(9.*length(off)-7.*clock);
  vec3 v=position+vec3(0.,0.,w.y);
  world=(modelMatrix*vec4(v,1.)).xyz;slope=vec3(w.x,1.,w.z);
  proj=textureMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
 }`,
 fragmentShader:`
 uniform sampler2D chop,tDiffuse;
 uniform float clock,slide;
 uniform bool mirror;
 uniform vec3 splash,breaker,ripple,light;
 varying vec3 world,slope;
 varying vec4 proj;
 void main(){
  vec2 q=world.xz-vec2(slide,0.);
  vec3 a=texture2D(chop,q*vec2(.19,.275)+clock*vec2(.016,.045)).rgb;
  vec3 b=texture2D(chop,q.yx*vec2(.633,.31)+clock*vec2(-.063,.013)+a.xy*.013).rgb;
  vec3 c=texture2D(chop,q*vec2(.86,1.6)+clock*vec2(.012,.089)+b.yx*.005).rgb;
  vec2 wind=(a.xy-.5)*.56+(b.yx-.5)*.42+(c.xy-.5)*.285;
  vec3 V=normalize(cameraPosition-world);
  float dist=length(cameraPosition-world);
  vec3 N=normalize(slope+vec3(wind.x,0.,wind.y));
  vec3 R=reflect(-V,N);
  float fres=.048+.952*pow(1.-max(0.,dot(N,V)),4.);
  float edge=abs(world.z)-3.8;
  vec3 deep=mix(vec3(.006,.017,.026),vec3(.017,.078,.086),smoothstep(-.91,-.37,world.y));
  vec3 sky=mix(vec3(.38,.346,.404),vec3(.033,.093,.145),smoothstep(.03,.84,R.y));
  if(mirror){
   vec2 uv=proj.xy/proj.w;
   vec2 refr=uv+(viewMatrix*vec4(N.x,0.,N.z,0.)).xy*.108+vec2(0.,N.z*.155);
   vec2 bounds=smoothstep(vec2(.0),vec2(.084),min(refr,1.-refr));
   vec3 reflected=texture2D(tDiffuse,clamp(refr,.002,.998)).rgb;
   sky=mix(sky,reflected,bounds.x*bounds.y*.83);
  }
  vec3 col=mix(deep,sky,.17+.795*fres);
  col+=light.x*vec3(.025,.095,.14)+light.y*vec3(.26,.067,.015)*fres+light.z*.13;
  col+=vec3(.35,.48,.52)*ripple.z*exp(-.28*dot(world.xz-ripple.xy,world.xz-ripple.xy))*smoothstep(.41,.86,b.z);
  col*=.77+.42*b.z+.18*c.z;
  float glint=pow(clamp(1.1*b.z+.54*(c.z-.5),0.,1.),6.);
  col+=vec3(.126,.18,.24)*glint*(.2+.8*fres)*max(R.y,0.);
  vec3 moon=normalize(vec3(.38,.147,-1.));
  col+=vec3(.92,1.19,1.7)*pow(max(dot(R,moon),0.),340.);
  float dx=mod(slide+16.75,24.)-12.-world.x;
  vec3 L=vec3(dx,2.51-world.y,-3.87-world.z);
  col+=vec3(8.2,2.74,.69)*pow(max(dot(R,normalize(L)),0.),107.)/(1.+dot(L,L)*.086);
  col*=mix(.24,1.,smoothstep(-.03,1.36,edge));
  float r=length(world.xz-splash.xy)+.31*(b.z-.5)+.17*(c.z-.5);
  float froth=((1.-smoothstep(.0,.45,abs(r-splash.z*2.54)))+
    (1.-smoothstep(.12,1.32,r))*.87)*exp(-splash.z);
  // Each 3 m pile splits the wave front into a wake and a turbulent cuff.
  vec2 local=vec2(mod(q.x+1.5,3.)-1.5,edge+.156);
  float radial=length(local)+.18*(b.z-.5)+.09*(a.z-.5);
  float cusp=(1.-smoothstep(.2,.88,radial))*(.57+.43*sin(27.*radial-clock*5.+3.*c.z));
  float cap=smoothstep(.79,1.19,length(slope.xz)+.31*b.z)*smoothstep(-.78,-.49,world.y);
  float lace=smoothstep(.38,.94,c.z*.66+b.z*.49+a.z*.25);
  col+=vec3(.41,.57,.64)*(cusp*.84+cap*.67)*lace;
  float wash=smoothstep(.4,.83,b.z+.43*c.z-.76*abs(edge)+.87*(world.y+.65));
  col+=vec3(.53,.671,.695)*(wash*.46+froth)*smoothstep(.32,.92,a.z+c.z*.54+b.z*.13);
  vec3 horizon=mix(vec3(.141,.17,.214),vec3(.4,.52,.64),light.x);
  horizon=mix(horizon,vec3(.55,.26,.14),light.y*.85);
  col=mix(col,horizon,smoothstep(18.,88.,dist));
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`};
 const geo=new T.PlaneGeometry(2,2,small?204:362,small?204:362);
 const pos=geo.attributes.position;
 const stretch=u=>u*(15+113*u**6);
 for(let i=0;i<pos.count;i++)pos.setXY(i,stretch(pos.getX(i)),stretch(pos.getY(i)));
 const mirror=new Reflector(geo,{shader,textureWidth:850,textureHeight:512,multisample:0,clipBias:.0002});
 const u=mirror.material.uniforms;
 u.chop.value=capillaries();
 mirror.rotation.x=-Math.PI/2;mirror.position.y=-.655;mirror.frustumCulled=false;
 // Never schedule a second mirror pass inside another reflection.
 const reflect=mirror.onBeforeRender;
 mirror.onBeforeRender=function(renderer,scene,camera){
  if(small||camera===deck.camera)return;
  const save=deck.visible;deck.visible=false;
  reflect.call(this,renderer,scene,camera);deck.visible=save;
 };
 scene.add(mirror);
 return (act,wake)=>{u.clock.value=act.t;u.breaker.value.copy(act.breaker);u.ripple.value.copy(act.ripple);u.light.value.set(act.day,act.dusk,act.flash);u.slide.value=act.dist;u.splash.value.copy(wake);};
}

// Cargo with opposed lifting eyes. Local origin is the middle of the bail.
function cargo(scene,round){
 const g=group(scene),hull=group(g),loose=group(hull),red=round?0xb44a15:0x657058;
 if(round){
  cyl(hull,red,0,-.403,0,.294,.514);
  for(let y of [-.611,-.51,-.284,-.18])cyl(y===-.51?loose:hull,y===-.51?pewter:dark,0,y,0,.301,.035);
  for(let j=0;j<10;j++)cyl(hull,iron,.29*cos(j*tau/10),-.399,.29*sin(j*tau/10),.017,.454,null,tube);
  cyl(g,brass,0,-.125,0,.19,.06);
 }else{
  box(hull,red,0,-.398,0,.561,.503,.652);
  for(let s of sides){
   for(let j of sides)box(hull,dark,.262*j,-.408,.311*s,.061,.536,.053);
   for(let y of [-.644,-.157])box(hull,iron,0,y,s*.326,.597,.052,.065);
   for(let i=-2;i<=2;i++)box(i%2?loose:hull,iron,.088*i,-.396,s*.33,.021,.404,.016);
   box(hull,brass,0,-.399,.185*s,.612,.544,.029);
  }
 }
 for(let s of sides){
  cyl(g,iron,0,-.083,s*.246,.033,.178);
  cyl(g,dark,0,0,s*.246,.051,.074,Z);
 }
 cyl(g,pewter,0,0,0,.037,.554,Z);
 const batch=bake(scene,g);
 return {g,damage(f){
  // Keep the bail attached; buckle the container from the top down.
  hull.scale.set(1+f*.16,1-f*(round?.39:.25),1-f*.14);
  hull.position.set(.063*f,-.04*f,.033*f);
  hull.rotation.z=f*(round?.32:-.27);
  loose.rotation.set(.46*f,.23*f,-.34*f);
  loose.position.y=-.046*f;
 },show(b){for(let [m] of batch.draws)m.visible=b;if(b)batch.sync();}};
}
export function salvage(scene,impact){
 const objects=[cargo(scene,true),cargo(scene,false)];
 const release=V(),land=V(),hook=V(),wake=V(0,0,10);
 const spray=new T.BufferGeometry(),drops=new Float32Array(1700*3);
 const seeds=Float32Array.from({length:drops.length},rand);
 spray.setAttribute('position',new T.BufferAttribute(drops,3));
 const sprayTex=bitmap(64,(c,n)=>{
  const f=c.createRadialGradient(32,32,0,32,32,32);
  f.addColorStop(0,'#fff');f.addColorStop(.3,'#fff9');f.addColorStop(1,'#fff0');
  c.fillStyle=f;c.fillRect(0,0,n,n);
 });
 const plume=new T.Points(spray,new T.PointsMaterial({map:sprayTex,color:0xc5e7ea,size:.132,transparent:true,opacity:.68,depthWrite:false}));
 plume.frustumCulled=false;scene.add(plume);
 let crushed=-1,last=0,thrown=false,hit=-10,offset=0,side=1;
 return (a,hound)=>{
  const u=a.age;
  if(last!==a.serial){last=a.serial;thrown=false;}
  const here=a.name==='grab';
  hound.head.hook.getWorldPosition(hook);
  objects.forEach(({g,show,damage},i)=>{
   if(!here||a.choice!==i||u>6.97){show(false);return;}

   const p=g.position;
   g.rotation.set(0,a.yaw,0);
   if(u<2.68){
    p.set(a.bank*(-3.023-a.remaining),.705,0);
    p.lerp(hook,T.MathUtils.smoothstep(u,2.51,2.68));
   }else if(u<5.375){
    p.copy(hook);g.rotation.x=.51*a.shake;g.rotation.z=.25*a.shake;
   }else{
    if(!thrown){release.copy(p);thrown=true;side=1;}
    const d=u-5.375;
    p.copy(release);p.x-=a.bank*.77*d;p.z+=side*4.65*d;p.y+=2.54*d-5.19*d*d;
    g.rotation.x=5*d;g.rotation.z=3*d;
    if(p.y<-.23&&hit<a.t-4){hit=a.t;land.copy(p);offset=a.dist;}
   }
   damage(T.MathUtils.smootherstep(u,3.78,4.18));
   if(u>=3.88&&a.serial!==crushed){
    crushed=a.serial;impact(a,hook,i===1,.61);
   }
   show(p.y> -1.4);
  });
  const age=a.t-hit;
  wake.set(land.x+a.dist-offset,land.z,age);
  if(a.name==='breach'){
   const f=a.fight;
   if(f.u>=beats.sink)wake.set(f.sinkX,f.sinkZ,f.u-beats.sink);
   else if(f.u>=beats.rise)wake.set(0,6.27,a.age-f.events[1].at);
  }
  plume.visible=age<1.67;
  if(plume.visible){
   plume.material.opacity=.82*Math.max(0,1-age*.74);
   plume.material.size=.147+.14*age;
   for(let i=0;i<drops.length;i+=3){
    const r=seeds[i]*tau,d=age*(.48+seeds[i+1]*2.45);
    drops[i]=wake.x+cos(r)*d;drops[i+1]=-.615+age*(2.2+5.2*seeds[i+2])-5.3*age*age;
    drops[i+2]=wake.y+sin(r)*d;
   }
   spray.attributes.position.needsUpdate=true;
  }
  a.splash=hit;
  return wake;
 };
}
