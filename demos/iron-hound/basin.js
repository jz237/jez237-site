import * as T from 'three';
import {Reflector} from '../anatomy-studio/vendor/objects/Reflector.js';
import {pi,tau,sin,cos,sides,X,Z,group,part,box,panel,cyl,rod,hose,bake,glow,bitmap,rand,lamp,hex,tube,iron,steel,dark,black,brass} from './forge.js';

function atmosphere(scene){
 const sky=new T.Mesh(new T.SphereGeometry(160,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{clock:{value:0}},
 vertexShader:`varying vec3 viewRay;
 void main(){viewRay=position-cameraPosition;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 viewRay;uniform float clock;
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
  float sun=length(d-normalize(vec3(-.13,.093,-1.)));
  vec3 c=mix(vec3(.947,.693,.657),vec3(.45,.445,.657),smoothstep(-.03,.28,y));
  c=mix(c,vec3(.084,.144,.25),smoothstep(.19,.85,y));
  vec2 uv=d.xz*vec2(1.3,2.4)/(.08+y)+vec2(.007*clock,1.);
  float clouds=cloud(uv+cloud(.7*uv));
  c=mix(c,c*vec3(.54,.554,.68),smoothstep(.4,.77,clouds)*smoothstep(.0,.13,y));
  c+=vec3(1.,.574,.217)*(.61*exp(-sun*6.)+.83*(1.-smoothstep(.018,.022,sun)));
  for(int i=0;i<3;i++){
   float l=float(i);
   float ridge=.009+(cloud(d.xz*(6.+l*3.)+l*7.)+.073*noise(d.xz*274.)-.279)*(.106-l*.027);
   c=mix(c,mix(vec3(.66,.503,.548),vec3(.32,.291,.379),l*.39),1.-smoothstep(ridge-.001,ridge+.001,d.y));
  }
  c=mix(c,vec3(.591,.491,.537),1.-smoothstep(-.018,.036,d.y));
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
  const rgb=[b*.81+rim+key*.68+hot,b*.85+rim*.64+key*.82+hot*.56,b*1.05+rim*.32+key+hot*.34,1];
  for(let j=0;j<4;j++)data[(y*w+x)*4+j]=T.DataUtils.toHalfFloat(rgb[j]);
 }
 const tex=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType);
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;
 scene.environment=tex;scene.environmentIntensity=.51;
 scene.fog=new T.Fog(0x947b85,6,32);
 scene.add(new T.HemisphereLight(0xffeae2,0xc09793,.47));
 const sun=new T.DirectionalLight(0xffd7a7,4.37);sun.position.set(3.5,5,-5.85);scene.add(sun);
 sun.castShadow=true;
 Object.assign(sun.shadow.camera,{left:-5.8,right:5.8,top:5.8,bottom:-5.8,near:.1,far:22});
 sun.shadow.mapSize.setScalar(2048);sun.shadow.normalBias=.008;sun.shadow.bias=-.00016;sun.shadow.radius=2;
 const key=new T.DirectionalLight(0xc5deff,1.29);key.position.set(-4,4,2);scene.add(key);
 return sky;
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
function floor(scene,small){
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
 const time={value:0},crust=saltCrust();
 const rock=new T.MeshStandardMaterial({color:0x675a5b,metalness:.36,roughness:.52,bumpMap:noise,bumpScale:.043});
 rock.onBeforeCompile=s=>{
  s.uniforms.slide=time;s.uniforms.scaleTex={value:crust};
  s.vertexShader='uniform float slide;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvBumpMapUv=(position.xy-vec2(slide,0.))*.28;');
  s.fragmentShader='uniform sampler2D scaleTex;\n'+s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 p=vBumpMapUv/.28;vec2 uv=fract((p+vec2(0.,3.))/vec2(2.,3.));
  vec2 gap=min(uv,1.-uv)*vec2(2.,3.);
  float edge=min(gap.x,gap.y);
  float grit=texture2D(bumpMap,vBumpMapUv).r;
  float dapple=texture2D(scaleTex,p*.47).r;
  float chips=texture2D(scaleTex,p*1.65).r;
  diffuseColor.rgb*=max(.16,1.+(grit-.5)*4.35+(dapple-.5)*1.28+(chips-.5)*.79);
  diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.069,.024),.72*(1.-smoothstep(0.,.086+grit*.053,edge)));
  diffuseColor.rgb+=vec3(.114,.054,.013)*smoothstep(.7,.96,dapple)*chips;
  diffuseColor.rgb*=.23+.77*smoothstep(.001,.009,edge);
  `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(.46+1.8*(grit-.5)+1.07*(dapple-.5),.22,.81);');
 };
 const deck=new T.Mesh(new T.PlaneGeometry(122,6),rock);deck.rotation.x=-pi/2;deck.receiveShadow=true;scene.add(deck);
 const desert=rock.clone();desert.color.set(0x64545a);desert.metalness=.03;desert.roughness=.87;
 desert.bumpMap=crust.clone();desert.bumpMap.repeat.set(31,73);desert.bumpMap.needsUpdate=true;
 desert.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  vec2 p=vBumpMapUv;
  float dirt=texture2D(bumpMap,p).r;
  float flats=texture2D(bumpMap,p*vec2(.08,.52)).r;
  float ridge=texture2D(bumpMap,p*vec2(.063,.19)+.12*flats).r;
  diffuseColor.rgb*=clamp(.76+1.75*(dirt-.5)+1.97*(flats-.5)+1.2*(ridge-.5),.1,2.);
  diffuseColor.rgb+=vec3(.054,.051,.05)*smoothstep(.49,.62,flats+.15*(dirt-.5));
  `);
 };
 const salt=new T.Mesh(new T.PlaneGeometry(223,223),desert);salt.rotation.x=-pi/2;salt.position.y=-.34;salt.receiveShadow=true;scene.add(salt);
 const shader={...Reflector.ReflectorShader,uniforms:{...Reflector.ReflectorShader.uniforms,grain:{value:null},slide:{value:0}},
 vertexShader:Reflector.ReflectorShader.vertexShader.replace('void main() {','varying vec2 pos;void main() {pos=position.xy;'),
 fragmentShader:`uniform sampler2D tDiffuse,grain;uniform float slide;varying vec2 pos;varying vec4 vUv;
 void main(){
  vec2 p=pos-vec2(slide,0.);
  vec2 m=vec2(texture2D(grain,p*.26).r,texture2D(grain,p*.36).r)-.5;
  float wet=smoothstep(.44,.574,texture2D(grain,p*.157).r);
  vec2 uv=vUv.xy/vUv.w+m*vec2(.044,.162)*(.9-.52*wet);
  vec3 a=texture2D(tDiffuse,uv).rgb;
  gl_FragColor=vec4(a,(.08+.31*wet)*(1.-smoothstep(6.,15.,abs(pos.x))));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`};
 const reflection=new Reflector(new T.PlaneGeometry(30,6),{shader,textureWidth:768,textureHeight:512,multisample:0,clipBias:.0004});
 reflection.material.uniforms.grain.value=noise;reflection.material.uniforms.slide=time;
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
 shadow(5.5,2.85,.46);const feet=Array.from({length:4},()=>shadow(1.41,1,.94));
 return {reflection,update(dist,legs){
  time.value=dist%500;salt.material.bumpMap.offset.x=-dist*31/223;
  feet.forEach((f,i)=>{const p=legs[i].foot.position;f.position.x=p.x-.085;f.position.z=p.z;f.material.opacity=.92-p.y*1.87;});
 }};
}
function cabin(g){
 box(g,steel,0,1.32,0,3.6,3.08,2.54);
 for(let s of sides){
  for(let i=-17;i<=17;i++)box(g,i%5===0?iron:steel,i*.1,1.31,s*1.28,.032,3.08,.052);
  for(let i=-12;i<=12;i++)box(g,iron,s*1.81,1.31,i*.1,.046,3.08,.046);
  box(g,dark,0,1.8,s*1.33,2.67,1.2,.09);
  for(let j=-2;j<=2;j++){
   box(g,j===1?0xc87a42:0x464251,j*.513,1.8,s*1.38,.477,1.07,.03);
   box(g,iron,.26+j*.513,1.8,s*1.412,.052,1.07,.055);
  }
  for(let y of [1.21,2.4])box(g,brass,0,y,s*1.4,2.75,.066,.123);
  box(g,iron,s*1.79,1.34,0,.14,3.09,2.75);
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
   box(g,iron,0,-.176,s*3,24,.339,.125);
   box(g,brass,0,.007,s*2.948,24,.044,.085);
   for(let i=-12;i<12;i++){
    box(g,dark,i,-.15,s*3.044,.119,.364,.098);
    for(let k=0;k<3;k++)cyl(g,iron,i+k*.331,.002,s*2.804,.029,.017,null,hex);
   }
  }
  }
 const basalt=new T.DodecahedronGeometry(1),stone=new T.MeshStandardMaterial({roughness:.99,flatShading:true});
 for(let i=0;i<503;i++){
  const s=rand()>.5?1:-1,x=rand()*24-12,z=s*(3.17+rand()**2*10),r=.018+rand()**4*.194;
  const a=rand()>.5?0x524650:0x897575,rot=[rand()*.47,rand()*pi,rand()*.56];
  for(let j=-1;j<=1;j++)part(root,basalt,a,x+j*24,-.345,z,1.53*r,.576*r,r*.76,rot,stone);
 }
 const bridge=bake(scene,root,false);
 const station=group(scene);
 for(let j=-2;j<=2;j++){
  const g=group(station,j*repeat+4.75);
  const sign=group(g,1.69,0,-5.81);cabin(sign);
  for(let j=0;j<2;j++)box(g,iron,1.69,.081+j*.227,-3.62,1.42,.116,.465-j*.219);
  for(let j=0;j<6;j++)cyl(g,brass,-2+j*1.4,.446,-2.976,.029,.97);
  for(let y of [.39,.9])rod(g,brass,[-2,y,-2.976],[5,y,-2.976],.026);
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
  for(let i=0;i<7;i++){
   const x=rand()*24-12,z=25+rand()*17,h=rand()*2.7+1;
   cyl(g,iron,x,h*.5-.34,z,.82,h);
   for(let j=0;j<3;j++)cyl(g,black,x,h*j/3,z,.859,.073);
  }
 }
 const batch=bake(scene,station,false);
 const light=new T.PointLight(0xff912f,31,4);scene.add(light);
 return {cutaway(pos){
  const clear=pos.z> -2.88;
  for(let [mesh] of batch.draws)mesh.visible=clear;
  station.visible=clear;light.visible=clear;
 },move(dist){
  const x=(dist+12)%24-12;
  for(let [mesh] of batch.draws)mesh.position.x=x;
  for(let [mesh] of bridge.draws)mesh.position.x=x;
  station.position.x=x;light.position.set((dist+16.75)%24-12,2.41,-3.73);
  }
 };
}
export function basin(scene,small){
 const sky=atmosphere(scene),ground=floor(scene,small),shift=yard(scene);
 const pos=new Float32Array(660*3);
 for(let i=0;i<pos.length;i+=3){pos[i]=rand()*20-10;pos[i+1]=rand()**3*3;pos[i+2]=rand()*16-8;}
 const points=new T.BufferGeometry();points.setAttribute('position',new T.BufferAttribute(pos,3));
 const dust=new T.Points(points,new T.PointsMaterial({size:.014,color:0xffd69d,transparent:true,opacity:.56,depthWrite:false}));scene.add(dust);
 return {cutaway:shift.cutaway,reflection:ground.reflection,update(t,dist,legs){
  sky.material.uniforms.clock.value=t;ground.update(dist,legs);shift.move(dist);
  for(let i=0;i<pos.length;i+=3)pos[i]=((i*1.337+t*.6+dist)%20)-10;
  points.attributes.position.needsUpdate=true;dust.position.y=.079*sin(t*2);
 }};
}
