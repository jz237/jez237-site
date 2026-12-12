// Impact effects and a bounded history of wreckage. Store debris in plank
// coordinates, never camera coordinates, so it stays behind on a patrol.
import * as T from 'three';
import {V,rand,bitmap,glow,group,box,rod,part,cyl,bake,bevel,cone,iron,brass,pewter,hex,pi,sin,cos,X} from './forge.js?v=4';
import {ramp as s} from './guard.js?v=6';
const wrap=x=>T.MathUtils.euclideanModulo(x+30,60)-30;
const ash=0x262023,oak=0xa36a39;
function splinter(g,x,y,z,w,h,d,tilt,c){
 part(g,bevel,c,x,y,z,w,h,d,[tilt,.08*sin(x*28),.06]);
 for(let i=0;i<5;i++){
  const u=x+w*(rand()-.5);
  rod(g,i%2?0xe2a566:oak,[u,y-.24*d*tilt,z+d*.24],[u+.055*rand(),y-.59*d*tilt+.087*rand(),z+d*(.48+.26*rand())],.026+rand()*.026,cone);
 }
}
function ruin(scene){
 const g=group(scene);
 for(let i=-2;i<=2;i++){
  const x=i*.277,d=.37+rand()*.55;
  splinter(g,x,.01,.06+rand()*.27,.255,.072,d,-.22-rand()*.44,i%2?0x573421:0x774222);
  cyl(g,pewter,x,.053,-.064,.029,.128,[.44,.18,.27],hex);
 }
 for(let i=0;i<12;i++){
  const x=rand()*1.51-.78,z=rand()*1.36-.67;
  box(g,i%3?oak:ash,x,.028,z,.03+.041*rand(),.034,.16+rand()*.31,[.04,rand()*3,.06]);
 }
 // Twisted straps, bolts and lifted board ends.
 for(let i of [-1,1]){
  rod(g,iron,[i*.63,.038,.02],[i*.42,.39,.35],.09,bevel,.041);
  rod(g,brass,[i*.42,.39,.35],[i*.23,.33,.54],.09,bevel,.041);
  cyl(g,pewter,i*.46,.347,.3,.041,.128,X,hex);
 }
 const batch=bake(scene,g,false);
 for(const [m] of batch.draws)m.visible=false;
 return {g,batch,here:false};
}
function jet(scene,small){
 const n=small?930:2200,geo=new T.BufferGeometry(),data=new Float32Array(n*3),seed=Float32Array.from({length:n*4},rand);
 geo.setAttribute('position',new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage));
 const map=bitmap(64,c=>{
  const f=c.createRadialGradient(32,32,0,32,32,32);
  f.addColorStop(0,'#ffffff');f.addColorStop(.36,'#ffffff9a');f.addColorStop(1,'#ffffff00');c.fillStyle=f;c.fillRect(0,0,64,64);
 });
 const mat=new T.PointsMaterial({map,size:.153,opacity:.68,transparent:true,depthWrite:false,color:0xbde8fa});
 // Separate fine ballistic droplets from the soft expanding foam.
 const mix=new T.BufferAttribute(Float32Array.from({length:n},rand),1);
 geo.setAttribute('mist',mix);
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float mist; varying float soft;\n'+shader.vertexShader.replace('gl_PointSize = size;', 'soft=mist;gl_PointSize=size*(.14+.41*mist+1.78*pow(mist,10.));');
  shader.fragmentShader='varying float soft;\n'+shader.fragmentShader.replace('#include <map_particle_fragment>',`
   vec2 uv=gl_PointCoord-.5;
   uv.x*=1.+.94*(1.-soft);
   diffuseColor.a*=texture2D(map,clamp(uv+.5,0.,1.)).a*(1.-.57*soft);
  `);
 };
 const mist=new T.Points(geo,mat);mist.frustumCulled=false;scene.add(mist);
 return a=>{
  const u=a.fight?.u??0,exit=u>17.65,age=u-(exit?17.91:2.97);
  mist.visible=age>=0&&age<2.6;
  if(!mist.visible)return;
  mat.opacity=.82*(1-s(age,1.12,2.21));mat.size=(exit?.188:.146)+.057*age;
  for(let i=0;i<n;i++){
   const j=i*4,q=seed[j]*2*pi,t=age-seed[j+1]*.54;
   const d=1.08+t*(.66+seed[j+2]*2.4);
   data[3*i]=(exit?a.fight.sinkX:-.27)+cos(q)*d;
   data[3*i+1]=t<0?-8:-.62+t*((exit?4.7:3.17)+seed[j+3]*5.98-1.81*mix.array[i]-5.36*t);
   data[3*i+2]=(exit?a.fight.sinkZ:6.4)+sin(q)*d;
  }
  geo.attributes.position.needsUpdate=true;
 };
}
function burst(scene){
 const n=93,geo=new T.BufferGeometry(),pos=new Float32Array(n*6),colors=new Float32Array(n*6);
 const speeds=Float32Array.from({length:n*4},rand);
 for(let i=0;i<n;i++)colors.set([1,.157,.008,1,.73,.27],i*6);
 geo.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('color',new T.BufferAttribute(colors,3));
 const m=new T.LineBasicMaterial({vertexColors:true,blending:T.AdditiveBlending,toneMapped:false,transparent:true,depthWrite:false});
 const sparks=new T.LineSegments(geo,m);sparks.frustumCulled=false;scene.add(sparks);
 const flash=glow(scene,0,0,0,2.3,0xff8c24,1);
 const rubble=new T.InstancedMesh(bevel,new T.MeshStandardMaterial({metalness:.4,roughness:.58}),29);
 scene.add(rubble);rubble.frustumCulled=false;
 const dummy=new T.Object3D(),origin=V();
 let time=-99,wood=false,force=1;
 function emit(t,at,timber=false,size=1){
  time=t;origin.copy(at);wood=timber;force=size;
  for(let i=0;i<rubble.count;i++)rubble.setColorAt(i,new T.Color(wood?(i%2?oak:0xcd905c):(i%3?pewter:brass)));
  rubble.instanceColor.needsUpdate=true;
 }
 function update(t){
  const age=t-time;
  sparks.visible=age<.68;flash.visible=age<.31;rubble.visible=age<1.5;
  if(!rubble.visible)return;
  flash.position.copy(origin);flash.material.opacity=force*(wood?.61:2.37)*Math.exp(-age*14);
  m.opacity=Math.max(0,1-age*1.46);
  for(let i=0;i<n;i++){
   const j=i*4,q=speeds[j]*2*pi,v=(1.28+speeds[j+1]*5.6)*force;
   const y=(speeds[j+2]-.22)*6.46,life=age-speeds[j+3]*.11;
   if(sparks.visible)for(let k=0;k<2;k++){
    const f=Math.max(0,life-(k?0:.045)),l=i*6+k*3;
    pos[l]=origin.x+cos(q)*f*v;
    pos[l+1]=origin.y+(y-8.7*f)*f;
    pos[l+2]=origin.z+sin(q)*f*v;
   }
   if(i>=rubble.count)continue;
   const r=age*v*.48,fx=origin.x+cos(q)*r,fz=origin.z+sin(q)*r;
   const fy=origin.y+age*(.81+Math.abs(y)-6.1*age);
   const bounce=Math.abs(sin(age*15))*.24*Math.max(0,1.2-age);
   dummy.position.set(fx,Math.abs(fz)<3.76&&fy<0?.021+bounce:fy,fz);
   dummy.rotation.set(q+age*11,age*v,age*8);
   const scale=force*(1-s(age,.84,1.49));
   dummy.scale.set(.048*scale,.029*scale,(wood?.34:.129)*scale);
   dummy.updateMatrix();rubble.setMatrixAt(i,dummy.matrix);
  }
  rubble.instanceMatrix.needsUpdate=true;geo.attributes.position.needsUpdate=true;
 }
 return {emit,update};
}
export function wreckage(scene,small,marks){
 const plume=jet(scene,small),bursts=Array.from({length:3},()=>burst(scene));
 const piles=Array.from({length:6},()=>ruin(scene));
 const c=marks.image.getContext('2d'),where=V(),wear=V();
 const flare=new T.PointLight(0xff641a,0,4);scene.add(flare);
 let next=0,slot=0,last=-1,prior=-1,lit=-10;
 function hit(a,at,wood=false,gain=1){
  bursts[next++%bursts.length].emit(a.t,at,wood,gain);
  lit=a.t;flare.position.copy(at);flare.position.x-=.27;
 }
 function tear(a,at){
  const x=wrap(at.x-a.dist),z=at.z;
  // Blue is an actual gap in both the boards and their wet mirror.
  for(let repeat=-1;repeat<=1;repeat++){
   c.save();c.translate((x/60+.5+repeat)*4096,(.5+z/7.6)*512);
   for(let j=-2;j<=2;j++){
    const l=12+rand()*38,v=j*18;
    c.fillStyle='#ff4314';c.fillRect(v-10,-l,20,83);
    c.fillStyle='#ff00ff';c.fillRect(v-8,-l+7,16,54);
    for(let i=0;i<7;i++){
     c.fillStyle=i%3?'#ff0000':'#ff8628';c.fillRect(v+rand()*19-10,-l-rand()*48,1.5,51);
    }
   }
   c.restore();
  }
  marks.needsUpdate=true;
  const old=piles.find(o=>o.here&&Math.abs(wrap(o.x-x))<.83&&Math.abs(o.z-z)<.75);
  const piece=old||piles[slot++%piles.length];
  Object.assign(piece,{x,z:z-.19,here:true,time:a.t});
  hit(a,at,true,1.13);
 }
 function contacts(a,hook,strike,arms){
  if(last!==a.serial){last=a.serial;prior=-1;}
  const f=a.fight;
  for(const {at,id} of f.events){
   if(prior>=at||at>a.age)continue;
   switch(id){
    case 'first':case 'second':tear(a,where.set(f.lead*(id==='first'?1:-1)*(1.44+f.drift),.18,3.23));break;
    case 'miss':tear(a,where.set(-f.side*.24,.16,1.82));break;
    case 'ram':case 'check':case 'uppercut':case 'grind':case 'bite':case 'rip':case 'crush':case 'drag':case 'toss':
     hit(a,where.copy(hook).add(wear.set(-.22,.24,.02)),false,id==='grind'?.53:1.22);
     if(id==='crush')tear(a,where.set(0,.16,3.29));
     break;
    case 'rake':case 'spark':hit(a,strike,false,id==='rake'?1.12:.42);break;
    case 'short':hit(a,arms[0].to,false,.48);break;
    case 'shortHigh':hit(a,hook,false,.45);break;
    case 'drop':hit(a,arms[0].palm.position,false,.47);break;
   }
  }
  prior=a.age;
 }
 function update(a){
  for(const o of piles)if(o.here){
   const x=wrap(o.x+a.dist);
   for(const [m] of o.batch.draws){m.position.set(x,.16*Math.max(0,1-(a.t-o.time)*3),o.z);m.visible=Math.abs(x)<27;}
  }
  for(const burst of bursts)burst.update(a.t);
  flare.intensity=32*Math.exp(-13*(a.t-lit));
  plume(a);
 }
 return {update,contacts,hit};
}
