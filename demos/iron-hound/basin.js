import {hut,fender,bollard} from './chandlery.js?v=4';
import {weather} from './harbor.js?v=4';
import {spindrift} from './spray.js?v=6';
import {tide,salvage} from './tide.js?v=6';
import * as T from 'three';
import {Reflector} from '../anatomy-studio/vendor/objects/Reflector.js';
import {pi,tau,sin,cos,sides,X,Z,group,part,box,panel,cyl,rod,hose,bake,glow,bitmap,rand,lamp,hex,tube,iron,steel,dark,black,brass} from './forge.js?v=4';

function atmosphere(scene){
 const sky=new T.Mesh(new T.SphereGeometry(160,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{clock:{value:0},day:{value:0},dusk:{value:0},flash:{value:0},sunDir:{value:new T.Vector3()}},
 vertexShader:`varying vec3 viewRay;
 void main(){viewRay=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 viewRay;uniform float clock,day,dusk,flash;uniform vec3 sunDir;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){
  vec2 u=fract(p),i=floor(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 float cloud(vec2 p){
  float f=0.,a=.54;
  for(int i=0;i<6;i++){f+=a*noise(p);a*=.51;p=mat2(1.87,.76,-.76,1.87)*p+4.1;}
  return f;
 }
 void main(){
  vec3 d=normalize(viewRay);float y=max(d.y,0.);
  float sun=length(d-normalize(vec3(.38,.147,-1.)));
  vec3 c=mix(vec3(.523,.521,.589),vec3(.128,.209,.301),smoothstep(-.03,.28,y));
  c=mix(c,vec3(.02,.045,.084),smoothstep(.19,.85,y));
  vec2 uv=d.xz*vec2(1.3,2.4)/(.08+y)+vec2(.023*clock,1.);
  float clouds=cloud(uv+cloud(.7*uv));
  c=mix(c,c*vec3(.29,.337,.416),smoothstep(.4,.77,clouds)*smoothstep(.0,.13,y));
  float veil=smoothstep(.46,.87,clouds);
  c+=vec3(.63,.81,1.)*(.37*exp(-sun*7.)+.11*exp(-sun*35.))*(1.-.6*veil);
  if(sun<.024){
   vec2 lunar=(d.xy-normalize(vec3(.38,.147,-1.)).xy)*48.;
   float maria=cloud(lunar*2.15+1.8)+.18*noise(lunar*24.);
   vec3 disk=vec3(1.,.961,.865)*(.83+.31*smoothstep(.36,.75,maria)-.23*smoothstep(.01,.022,sun));
   c=mix(c,disk,(1.-smoothstep(.020,.0213,sun))*(1.-.78*veil));
  }
  vec2 stars=d.xz/(.28+y)*165.;
  float star=hash(floor(stars));
  c+=vec3(.58,.7,.97)*smoothstep(.993,1.,star)*(1.-smoothstep(.017,.18,length(fract(stars)-.5)))
    *smoothstep(.14,.48,y)*(1.-smoothstep(.28,.52,clouds));
  for(int i=0;i<3;i++){
   float l=float(i);
   float ridge=.009+(cloud(d.xz*(6.+l*3.)+l*7.)+.073*noise(d.xz*274.)-.279)*(.106-l*.027);
   c=mix(c,mix(vec3(.24,.295,.36),vec3(.108,.173,.227),l*.39),1.-smoothstep(ridge-.001,ridge+.001,d.y));
  }
  c=mix(c,vec3(.395,.456,.524),1.-smoothstep(-.018,.036,d.y));
  vec3 daylight=mix(vec3(.86,.89,.93),vec3(.11,.46,.79),smoothstep(0.,.68,y));
  float r=length(d-sunDir);
  vec3 sunset=mix(vec3(1.,.42,.126),vec3(.17,.099,.325),smoothstep(.015,.39,y));
  sunset+=vec3(.95,.54,.126)*exp(-4.*r);
  vec3 hue=mix(daylight,sunset,dusk);
  hue=mix(hue,mix(vec3(.965),vec3(.86,.24,.18),dusk)*(.72+.3*y),smoothstep(.42,.85,clouds));
  hue+=vec3(1.,.81,.48)*(exp(-18.*r)+1.-smoothstep(.025,.029,r));
  c=mix(c,hue,max(day,dusk)*smoothstep(-.04,.025,d.y));
  c+=vec3(.56,.68,.91)*flash*clouds;
  c+=(hash(gl_FragCoord.xy)-.5)/255.;
  gl_FragColor=vec4(pow(max(c,vec3(0)),vec3(2.2)),1.);
  #include <colorspace_fragment>
 }`}));
 sky.renderOrder=-100;scene.add(sky);
 // Linear HDR environment with sunset strip, soft boxes and dark reflected ground.
 const w=512,h=256,data=new Uint16Array(w*h*4);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const a=(x/w-.5)*tau,v=(y/h-.5)*pi,k=Math.max(0,sin(v));
  const strip=(at,width,lo,hi)=>Math.abs(a-at)<width&&v>lo&&v<hi?1:0;
  const rim=7*strip(-1.44,.42,.06,.41)+3.5*strip(2.504,.21,.26,1.04);
  const key=4*strip(.32,.34,.31,1.16)+1.1*strip(1.77,.51,.19,.78);
  const b=v<0?.075+.078*cos(v):.48+.58*k,hot=Math.exp(-Math.abs(v)*10)*.62;
  const rgb=[b*.46+rim*.63+key*.49+hot*.81,b*.61+rim*.92+key*.61+hot*.64,b*.81+rim*1.21+key*.87+hot*.55,1];
  for(let j=0;j<4;j++)data[(y*w+x)*4+j]=T.DataUtils.toHalfFloat(rgb[j]);
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;
 scene.environment=tex;scene.environmentIntensity=.51;
 scene.fog=new T.Fog(0x495768,6,32);
 const hemi=new T.HemisphereLight(0xb9d5ec,0x735644,.35);scene.add(hemi);
 const sun=new T.DirectionalLight(0xb5dfff,6.31);sun.position.set(2.2,3.8,-6.88);scene.add(sun);
 sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-5.8,right:5.8,top:5.8,bottom:-5.8,near:.1,far:22});
 sun.shadow.mapSize.setScalar(2048);sun.shadow.normalBias=.008;sun.shadow.bias=-.00016;sun.shadow.radius=2;
 const key=new T.DirectionalLight(0xfcc6a4,1.44);key.position.set(-4,4,2);scene.add(key);
 const edge=new T.DirectionalLight(0xff8446,2.16);
 edge.position.set(-4,1,-3);scene.add(edge);
 scene.add(sun.target);sky.userData={sun,key,hemi,edge};return sky;
}
function saltCrust(){
 return bitmap(1024,(c,n)=>{
  const img=c.createImageData(n,n),a=img.data;
  const h=new Float32Array(n*n);
  for(let k=4;k<=n;k*=2){
   const f=Float32Array.from({length:k*k},()=>rand()-.5);
   for(let j=0;j<n;j++){
    const v=j*k/n,y=Math.floor(v),b=y*k,d=(y+1)%k*k,t=v-y;
    for(let i=0;i<n;i++){
     const u=i*k/n,x=Math.floor(u),s=u-x,e=(x+1)%k;
     const noise=(f[b+x]*(1-s)+f[b+e]*s)*(1-t)+(f[d+x]*(1-s)+f[d+e]*s)*t;
     h[j*n+i]+=noise*(k<64?.68:1);
    }
   }
  }
  for(let i=0;i<h.length;i++){
   const val=108+71*h[i]+57*Math.exp(-Math.abs(h[i])*21)+rand()*36;
   a.set([val,val,val,255],i*4);
  }
  c.putImageData(img,0,0);
 });
}
// Two independently seeded rain fields in deck coordinates; each expanding
// ring bends the reflection as well as catching a thin specular highlight.
const drops=`
 uniform vec2 precipitation;
 vec3 rings(vec2 p,float salt){
  vec2 id=floor(p);
  vec3 h=fract(vec3(id.xyx+salt)*vec3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+19.19);
  vec3 seed=fract((h.xxy+h.yzz)*h.zyx);
  vec2 q=fract(p)-.5-(seed.xy-.5)*.46;
  float age=fract(precipitation.x*(.79+.47*seed.x)+seed.z);
  float r=length(q);
  float phase=(r-.28*age)*104.;
  float ring=exp(-phase*phase*.037)*(1.-age)*smoothstep(.0,.11,age);
  return vec3(q/max(r,.001)*sin(phase),max(0.,cos(phase)))*ring;
 }
 vec3 rainField(vec2 p){
  float opacity=precipitation.y*(1.-smoothstep(.022,.079,length(fwidth(p))));
  return (rings(p*2.4,37.)+rings(p.yx*3.6,21.).yxz)*opacity;
 }`;
function floor(scene,small,fx){
 const noise=bitmap(1024,(c,n)=>{
  const field=c.createImageData(n,n),a=field.data;
  for(let i=0;i<a.length;i+=4){a[i]=a[i+1]=a[i+2]=rand()*255;a[i+3]=255;}
  c.putImageData(field,0,0);
  for(let i=0;i<11;i++){
   c.globalAlpha=.21;c.drawImage(c.canvas,0,0,Math.floor(n/(2+i*2)),Math.floor(n/(2+i*2)),0,0,n,n);
  }
  for(let i=0;i<7000;i++){
   c.fillStyle=rand()>.5?'#16131c':'#f4ebdf';c.fillRect(rand()*n,rand()*n,rand()**6*102+1,rand()*2);
  }
 });
 const precipitation={value:new T.Vector2()},breaker={value:new T.Vector3()},time={value:0},crust=saltCrust();
 const rock=new T.MeshStandardMaterial({color:0x40393b,metalness:.36,roughness:.52,bumpMap:noise,bumpScale:.043});
 rock.onBeforeCompile=s=>{
  s.uniforms.precipitation=precipitation;s.uniforms.slide=time;s.uniforms.scaleTex={value:crust};
  s.uniforms.pads={value:fx.pads};s.uniforms.scars={value:fx.marks};s.uniforms.breaker=breaker;
  s.vertexShader='uniform vec4 pads[4];\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   for(int i=0;i<4;i++){
    vec2 delta=position.xy-vec2(pads[i].x,-pads[i].y);
    transformed.z-=exp(-dot(delta*vec2(5.,1.5),delta))*(.029*pads[i].z+.05*pads[i].w);
   }
  `);
  s.vertexShader='uniform float slide;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvBumpMapUv=(position.xy-vec2(slide,0.))*.28;');
  s.fragmentShader=drops+'uniform sampler2D scaleTex,scars;uniform vec3 breaker;uniform float slide;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 p=vBumpMapUv/.28;vec2 uv=fract((p+vec2(0.,3.8))/vec2(.312,3.8));
  vec2 gap=min(uv,1.-uv)*vec2(.312,3.8);
  float edge=min(gap.x,gap.y);
  float grit=texture2D(bumpMap,vBumpMapUv).r;
  float dapple=texture2D(scaleTex,p*.47).r;
  float chips=texture2D(scaleTex,p*1.65).r;
  diffuseColor.rgb*=max(.16,1.+(grit-.5)*4.35+(dapple-.5)*1.28+(chips-.5)*.79);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.069,.024),.72*(1.-smoothstep(0.,.086+grit*.053,edge)));
  diffuseColor.rgb+=vec3(.114,.054,.013)*smoothstep(.7,.96,dapple)*chips;
  vec2 wood=vec2(p.x*4.5,p.y*.21);
  float fiber=texture2D(scaleTex,wood).r;
  diffuseColor.rgb*=vec3(1.35,1.02,.8)*(.33+fiber*1.09+.22*sin(317.*p.x+fiber*3.));
  // Countersunk nail pairs set into each end of the timber.
  float pin=length(gap-vec2(.057,.102));
  float aa=clamp(length(fwidth(p)),.001,.032);
  float ironPin=1.-smoothstep(.012-aa*.5,.012+aa*.5,pin);
  diffuseColor.rgb*=.99-.75*(1.-smoothstep(.012,.028+aa,pin));
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.193,.155,.128)*(.5+chips),ironPin);
  vec3 ring=rainField(p);
  diffuseColor.rgb+=ring.z*vec3(.12,.17,.24);
  vec3 scar=texture2D(scars,p/vec2(60.,7.6)+.5).rgb;
  if(scar.b>.56)discard;
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.009)+vec3(.66,.29,.11)*scar.g,scar.r);
  vec2 offset=vec2(p.x+slide,-p.y)-breaker.xy;
  float wave=length(offset*vec2(.43,1.))+.39*chips;
  float foam=(1.-smoothstep(0.,.53,abs(wave-1.82*breaker.z)))*exp(-1.4*breaker.z);
  diffuseColor.rgb+=vec3(.57,.78,.93)*foam*dapple;
  diffuseColor.rgb*=.23+.77*smoothstep(.001,.009,edge);
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.46+1.8*(grit-.5)+1.07*(dapple-.5),.22,.81);');
 };
 const deck=new T.Mesh(new T.PlaneGeometry(122,7.6,976,32),rock);deck.rotation.x=-pi/2;deck.receiveShadow=true;scene.add(deck);
 const shader={...Reflector.ReflectorShader,uniforms:{...Reflector.ReflectorShader.uniforms,precipitation,grain:{value:null},slide:{value:0}},
 vertexShader:Reflector.ReflectorShader.vertexShader.replace('void main() {','varying vec2 pos;void main() {pos=position.xy;'),
 fragmentShader:drops+`uniform sampler2D tDiffuse,grain,holes;uniform float slide;varying vec2 pos;varying vec4 vUv;
 void main(){
  vec2 p=pos-vec2(slide,0.);
  if(texture2D(holes,p/vec2(60.,7.6)+.5).b>.56)discard;
  vec2 m=vec2(texture2D(grain,p*.26).r,texture2D(grain,p*.36).r)-.5;
  float wet=smoothstep(.44,.574,texture2D(grain,p*.157).r);
  vec2 uv=vUv.xy/vUv.w+m*vec2(.044,.162)*(.9-.52*wet);
  vec3 impact=rainField(p);
  uv+=impact.xy*vec2(.022,.038);
  vec3 a=texture2D(tDiffuse,uv).rgb+impact.z*vec3(.18,.23,.31);
  gl_FragColor=vec4(a,(.12+.48*wet)*(1.-smoothstep(6.,15.,abs(pos.x))));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`};
 const reflection=new Reflector(new T.PlaneGeometry(30,7.6),{shader,textureWidth:768,textureHeight:512,multisample:0,clipBias:.0004});
 reflection.material.uniforms.holes={value:fx.marks};
 reflection.material.uniforms.precipitation=precipitation;reflection.material.uniforms.grain.value=noise;reflection.material.uniforms.slide=time;
 reflection.material.transparent=true;reflection.material.depthWrite=false;
 reflection.rotation.x=-pi/2;reflection.position.y=.003;reflection.visible=!small;scene.add(reflection);
 const shade=bitmap(128,(c,n)=>{
  const f=c.createRadialGradient(64,64,0,64,64,64);
  f.addColorStop(0,'#000');f.addColorStop(.38,'#000b');f.addColorStop(1,'#0000');c.fillStyle=f;c.fillRect(0,0,n,n);
 });
 function shadow(x,z,opacity){
  const m=new T.Mesh(new T.PlaneGeometry(x,z),new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false,opacity}));
  m.rotation.x=-pi/2;m.position.y=.008;m.renderOrder=2;scene.add(m);return m;
 }
 const belly=shadow(5.5,2.85,.46),where=new T.Vector3();const feet=Array.from({length:4},()=>shadow(1.41,1,.94));
 return {reflection,update(dist,legs,yaw,a){
  precipitation.value.set(a.t,a.rain);breaker.value.copy(a.breaker);belly.position.x=a.px;belly.position.z=a.pz;
  time.value=dist;belly.rotation.z=yaw;
  feet.forEach((f,i)=>{const p=legs[i].foot.getWorldPosition(where);f.position.x=p.x-.085*cos(yaw);f.position.z=p.z+.085*sin(yaw);f.material.opacity=Math.max(0,.92-p.y*1.87);});
 }};
}
function cabin(g){
 hut(g);
 box(g,steel,0,1.32,0,3.6,3.08,2.54);
 for(let s of sides){
  for(let i=-17;i<=17;i++)box(g,i%5===0?iron:steel,i*.1,1.31,s*1.28,.032,3.08,.052);
  for(let i=-12;i<=12;i++)box(g,iron,s*1.81,1.31,i*.1,.046,3.08,.046);
  box(g,dark,0,1.8,s*1.32,2.67,1.2,.024);
  for(let j=-2;j<=2;j++){

   box(g,iron,.26+j*.513,1.8,s*1.412,.052,1.07,.055);
  }
  for(let y of [1.21,2.4])box(g,brass,0,y,s*1.4,2.75,.066,.123);
  box(g,iron,s*1.79,1.34,0,.114,3.09,2.75);
  box(g,black,s*1.872,1.03,0,.045,2.28,1.036);
  box(g,steel,s*1.902,1,0,.044,2.23,.968);
  cyl(g,iron,s*1.938,1,.376,.059,.088,X);
 }
 box(g,dark,0,2.91,0,3.96,.119,2.94);
 for(let j=-10;j<=10;j++)box(g,steel,.185*j,2.98,0,.052,.055,2.921);
 rod(g,iron,[-1.64,2.8,1.24],[-1.64,2.8,1.977],.032);cyl(g,dark,-1.64,2.717,1.977,.046,.185);
 cyl(g,iron,-1.64,2.613,1.977,.189,.076);cyl(g,0xffffff,-1.64,2.56,1.977,.159,.038,null,hex,lamp);
 glow(g,-1.64,2.512,1.98,1.58,0xff9c31,2.07);
 for(let j=0;j<3;j++)cyl(g,dark,1.59,3.23,.743,.031,1.17+j*.42);
}
function yard(scene){
 const root=group(scene),repeat=24;
 for(let j=-2;j<=2;j++){
  const g=group(root,j*repeat);
  for(let s of sides){
   box(g,iron,0,-.176,s*3.8,24,.444,.125);
   box(g,brass,0,.007,s*3.748,24,.044,.085);
   for(let i=-12;i<12;i++){
    if(i%3===0){
     cyl(g,iron,i,-.83,s*3.64,.179,1.54);
     cyl(g,black,i,-.36,s*3.64,.22,.103);
     rod(g,dark,[i,-.78,s*3.68],[i+1.19,-.06,s*3.68],.079);
    }
    if(i%6===0)fender(g,i,s);
    if((i+12)%12===3&&s===1)bollard(g,i,3.607);
    box(g,dark,i,-.15,s*3.844,.119,.364,.098);
    for(let k=0;k<3;k++)cyl(g,iron,i+k*.331,.002,s*3.604,.029,.017,null,hex);
   }
  }
  }
 const bridge=bake(scene,root,false);
 const station=group(scene);
 for(let j=-2;j<=2;j++){
  const g=group(station,j*repeat+4.75);
  box(g,dark,1.6,-.137,-5.62,5,.258,3.741);
  for(let x of [-.69,3.907])for(let z of [-4,-7.21])cyl(g,iron,x,-.852,z,.142,1.63);
  const sign=group(g,1.69,0,-6.03);cabin(sign);
  for(let j=0;j<2;j++)box(g,iron,1.69,.081+j*.227,-4.142,1.42,.116,.465-j*.219);
  for(let j=0;j<6;j++)cyl(g,brass,-2+j*1.4,.446,-3.76,.029,.97);
  for(let y of [.39,.9])rod(g,brass,[-2,y,-3.76],[5,y,-3.76],.026);
  for(let k of [0,1]){
   const p=group(g,-2.664-k*12,0,-4.58);
   cyl(p,dark,0,2.46,0,.079,5.66);
   box(p,iron,0,4.835,0,.133,.142,1.388);
   box(p,steel,.094,1.96,0,.312,.49,.254);
   for(let s of sides){
    cyl(p,iron,0,5,s*.59,.057,.25);
    hose(p,black,[[0,5,s*.59],[6,4.07,s*.59],[12,5,s*.59]],.014);
   }
  }
  // Channel markers stand on piles, not on the water plane.
  for(let i=0;i<2;i++){
   const x=i*12-7,z=i?18:-18;
   cyl(g,dark,x,-.243,z,.124,2.4);
   cyl(g,brass,x,.78,z,.134,.186);
   cyl(g,0xffffff,x,1.014,z,.072,.137,null,hex,lamp);
   glow(g,x,1.08,z,1.244,0xff5a18,.83);
  }
 }
 const batch=bake(scene,station,false);
 const light=new T.PointLight(0xff842b,58,5);scene.add(light);
 return {cutaway(pos){
  const clear=pos.z> -3.58;
  for(let [mesh] of batch.draws)mesh.visible=clear;
  station.visible=clear;light.visible=clear;
 },move(dist){
  const x=T.MathUtils.euclideanModulo(dist+12,24)-12;
  for(let [mesh] of batch.draws)mesh.position.x=x;
  for(let [mesh] of bridge.draws)mesh.position.x=x;
  station.position.x=x;light.position.set(T.MathUtils.euclideanModulo(dist+16.75,24)-12,2.41,-3.73);
  }
 };
}
export function basin(scene,small){
 const fx=spindrift(scene,small),sky=atmosphere(scene),ground=floor(scene,small,fx),shift=yard(scene);
 const water=tide(scene,small,ground.reflection),props=salvage(scene,fx.hit);
 // Wind-blown rain, tilted across the pier.
 const pos=new Float32Array(1536*6),starts=Float32Array.from({length:pos.length},rand);
 const points=new T.BufferGeometry();points.setAttribute('position',new T.BufferAttribute(pos,3));
 const rain=new T.LineSegments(points,new T.LineBasicMaterial({color:0xb8d9ed,transparent:true,opacity:.115,depthWrite:false}));
 rain.frustumCulled=false;scene.add(rain);
 const climate=weather(scene,sky,rain);
 return {climate,cutaway:shift.cutaway,reflection:ground.reflection,update(a,hound,dt,walk){
  climate.update(dt,a,walk);fx.update(a,hound);
  const {t,dist,yaw}=a;
  sky.material.uniforms.clock.value=t;ground.update(dist,hound.legs,yaw,a);shift.move(dist);
  water(a,props(a,hound));
  for(let i=0;i<pos.length;i+=6){
   const x=T.MathUtils.euclideanModulo(starts[i]*21+t*1.44+dist-a.px,21)-10.5+a.px;
   const y=T.MathUtils.euclideanModulo(starts[i+1]*10-t*(7.8+starts[i+3]*2),10)-.85;
   pos[i]=x;pos[i+1]=y;pos[i+2]=pos[i+5]=starts[i+2]*17-8.5;
   pos[i+3]=x+.018;pos[i+4]=y-.119;
  }
  points.attributes.position.needsUpdate=true;
 }};
}
