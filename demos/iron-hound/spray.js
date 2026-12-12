import * as T from 'three';
import {V,pi,cos,sin,rand,bitmap} from './forge.js?v=4';
const {euclideanModulo:mod}=T.MathUtils;
function field(scene,count,size,color,soft=true){
 const g=new T.BufferGeometry(),data=new Float32Array(count*3);
 g.setAttribute('position',new T.BufferAttribute(data,3).setUsage(T.DynamicDrawUsage));
 const map=soft?bitmap(64,c=>{
  const f=c.createRadialGradient(32,32,0,32,32,32);f.addColorStop(0,'#fff');f.addColorStop(.46,'#ffffff55');f.addColorStop(1,'#fff0');
  c.fillStyle=f;c.fillRect(0,0,64,64);
 }):null;
 const m=new T.PointsMaterial({size,color,map,transparent:true,depthWrite:false});
 const mesh=new T.Points(g,m);mesh.frustumCulled=false;scene.add(mesh);
 return {m,mesh,data,draw(){g.attributes.position.needsUpdate=true;}};
}
export function spindrift(scene,small){
 const spray=field(scene,small?500:1250,.123,0xb8daed),steam=field(scene,small?112:176,.229,0xd4e7fa),
  drops=field(scene,286,.034,0xeaf4ff),oil=field(scene,22,.029,0xff591f,false),
  chips=field(scene,120,.028,0xde9151,false);
 const seeds=Float32Array.from({length:spray.data.length+900},rand);
 // Each puff expands and fades before the emitter recycles it. The
 // turbulence stays on the plume instead of sliding across the screen.
 const age=new T.BufferAttribute(new Float32Array(steam.data.length/3),1).setUsage(T.DynamicDrawUsage);
 steam.mesh.geometry.setAttribute('life',age);
 steam.m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float life; varying float elapsed;\n'+shader.vertexShader.replace(
   'gl_PointSize = size;', 'elapsed=life;gl_PointSize=size*(.35+life*1.63);');
  shader.fragmentShader='varying float elapsed;\n'+shader.fragmentShader.replace('#include <map_particle_fragment>',`
   vec2 uv=gl_PointCoord-.5;
   uv+=.042*vec2(cos(uv.y*20.+elapsed*11.),sin(uv.x*17.-elapsed*7.));
   float wisps=texture2D(map,uv+.5).a;
   diffuseColor.a*=wisps*smoothstep(0.,.085,elapsed)*(1.-smoothstep(.26,1.,elapsed));
  `);
 };
 const points=[V(),V()],leak=V();
 const fin=new T.Group();scene.add(fin);
 const skin=new T.MeshStandardMaterial({color:0x16282b,metalness:.46,roughness:.24});
 for(let i=0;i<10;i++){
  const piece=new T.Mesh(new T.SphereGeometry(1,16,12),skin);
  piece.position.x=.41*i;piece.position.y=-.057*(i-4)**2;piece.scale.set(.6,.51,.49);fin.add(piece);
  const barb=new T.Mesh(new T.ConeGeometry(.17,.71,7),skin);
  barb.position.copy(piece.position);barb.position.y+=.51;barb.rotation.z=-.52;fin.add(barb);
 }
 const spans=Array.from({length:4},()=>({p:V(),time:-10,air:false}));
 const marks=new T.CanvasTexture(document.createElement('canvas'));
 const c=marks.image.getContext('2d');
 c.canvas.width=4096;c.canvas.height=512;marks.wrapS=T.RepeatWrapping;
 c.fillStyle='#000';c.fillRect(0,0,4096,512);
 const pads=Array.from({length:4},()=>new T.Vector4(0,0,0,0));
 function score(p,yaw){
  c.save();c.translate((p.x/60+.5)*4096,(.5+p.z/7.6)*512);c.rotate(-yaw);
  for(let k=-1;k<=1;k++){
   c.beginPath();c.moveTo(-18,k*15);c.lineTo(-43-rand()*11,k*21+rand()*3);
   c.lineWidth=3;c.strokeStyle='#ee9740';c.stroke();c.lineWidth=1.7;c.strokeStyle='#ff0000';c.stroke();
   for(let j=0;j<7;j++)c.fillStyle='#884c1b',c.fillRect(-22-rand()*26,k*16+rand()*10,rand()*5,1);
  }
  // Grain splits run across the plank from a gouged talon tip.
  c.strokeStyle='#db1808';c.lineWidth=1.15;
  c.beginPath();c.moveTo(-43,0);
  for(let i=1;i<7;i++)c.lineTo(-43+rand()*6-3,i*8);c.stroke();
  c.restore();marks.needsUpdate=true;
 }
 const tmp=V();
 function update(a,h){
  const {t,dist,px}=a;
  h.legs.forEach(({foot},i)=>{
   foot.getWorldPosition(tmp);
   const st=spans[i];
   if(tmp.y>.095)st.air=true;
   if(tmp.y<.028&&st.air){
    st.air=false;st.p.copy(tmp);st.p.x=mod(tmp.x-dist+30,60)-30;st.time=t;score(st.p,a.yaw);
   }
   pads[i].set(tmp.x,tmp.z,1-T.MathUtils.smoothstep(tmp.y,.02,.22),Math.exp(-9*(t-st.time)));
   const age=t-st.time;
   for(let j=i*90;j<(i+1)*90;j+=3){
    chips.data[j]=mod(st.p.x+dist+30,60)-30-.47*cos(a.yaw)+age*(seeds[j]-.5)*2.8;
    chips.data[j+1]=age<.51?.044+age*(.9+seeds[j+1]*1.9-6*age):-4;
    chips.data[j+2]=st.p.z+.47*sin(a.yaw)+age*(seeds[j+2]-.5)*2;
   }
  });
  chips.draw();
  const wave=(t+1.6)%6.8,side=Math.floor((t+1.6)/6.8)%2?1:-1;
  if(!a.breaker||wave<a.breaker.z)a.breaker=V(Math.round((px-dist)/3)*3+dist,side*3.8,wave),a.breakAt=dist;
  a.breaker.x+=dist-a.breakAt;a.breakAt=dist;a.breaker.z=wave;
  spray.mesh.visible=wave<2.2;
  if(spray.mesh.visible){
   spray.m.opacity=(.35+.41*a.rain)*(1-T.MathUtils.smoothstep(wave,.75,2.14));
   for(let j=0;j<spray.data.length;j+=3){
    const f=wave-.7*seeds[j],k=seeds[j+1];
    spray.data[j]=a.breaker.x+(k-.5)*(4.1+2*f);
    spray.data[j+1]=f<0?-3:-.55+f*(3.6+3.25*seeds[j+2]-5.43*f);
    spray.data[j+2]=side*(4.17-f*(.6+2.2*seeds[j+3]));
   }
   spray.draw();
  }
  fin.visible=a.breach>.02;fin.position.set(-5.6+a.age*1.32,-1.56+a.breach*.93+.12*sin(t*3),-6.52);
  fin.rotation.z=.21*sin(a.age*2.5);a.ripple??=V();a.ripple.set(fin.position.x+1.6,fin.position.z,a.breach);
  h.ports.forEach((p,i)=>p.getWorldPosition(points[i]));a.vents=points;
  steam.m.opacity=((.045*a.rain+.04)*a.heat+.16*a.vent)*(1-h.batch.amount);
  steam.m.size=.43+.56*a.vent;
  for(let j=0;j<steam.data.length;j+=3){
   const f=(t*.87+seeds[j])%1,p=points[j%2];
   age.array[j/3]=f;
   steam.data[j]=p.x+f*(.25+seeds[j+1]*.67+.49*a.vent+.136*sin(f*8-t*3));
   steam.data[j+1]=p.y+f*(.67+.97*a.vent)+.14*seeds[j];
   steam.data[j+2]=p.z+(seeds[j+2]-.5)*f*.8;
  }
  age.needsUpdate=true;steam.draw();
  const shedding=a.name==='shake'?a.service:0;
  drops.m.opacity=(.43*a.rain+.37*shedding)*(1-h.batch.amount);oil.mesh.visible=h.batch.amount<.35;
  for(let j=0;j<drops.data.length;j+=3){
   const p=points[j%2],f=(t*1.4+seeds[j])%1;
   drops.data[j]=p.x+(seeds[j+1]-.78)*2.4*cos(a.yaw)+.12*f;
   drops.data[j+1]=p.y-3.61*f*f+shedding*f*1.7;
   drops.data[j+2]=p.z+(j%2?1:-1)*(.21*seeds[j+2]+shedding*2*f);
  }
  drops.draw();
  h.legs[2].lower.localToWorld(leak.set(0,-.07,.138));
  for(let j=0;j<oil.data.length;j+=3){
   const f=(t*1.27+seeds[j]*.33)%1;
   oil.data[j]=leak.x+.158*f;oil.data[j+1]=Math.max(.012,leak.y-3.12*f*f);oil.data[j+2]=leak.z+.058*seeds[j];
  }
  oil.draw();
 }
 return {update,marks,pads};
}
