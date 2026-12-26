import * as T from 'three';
import {paint} from './batch.js';
import {random} from './grain.js';

// Two little steel rapid-transit cars on the outside track. The opposite
// traffic is on the roadway. From the first lamp the panes are 1–4 px wide.
function coach(g,n){
 const rand=random(2617+n),fill=(ink,...box)=>{g.fillStyle=ink;g.fillRect(...box)};
 g.save();g.translate(n*560,0);
 fill('#2b2c2b',16,96,523,12);
 for(let i of [128,423]){
  fill('#251f1a',i-49,103,98,12);
  for(let j of [-33,33]){
   g.fillStyle='#322924';g.beginPath();g.arc(i+j,111,11,0,Math.PI*2);g.fill();
   fill('#756754',i+j-4,108,8,7)
  }
 }
 for(let x=81;x<532;x+=75)fill('#594d3f',x,6,39,10);
 fill('#232320',17,11,525,92);
 fill('#675544',26,9,509,11);fill('#b39c72',23,10,516,4);
 fill('#6c4030',19,68,521,32);fill('#ba8653',19,68,521,4);
 fill('#d4a967',18,23,521,4);
 for(let i=0;i<2;i++){
  const start=82+221*i;
  for(let j=0;j<6;j++){
   const x=start+27*j;
   fill('#6e665b',x-2,30,26,36);
   fill(rand()<.23?'#848074':'#e9cd8e',x,32,22,31);
   const h=10+rand()*14;
   if(rand()>.32){
    fill('#403834',x+4,63-h,11,h);
    fill('#403834',x+1,72-h,17,h-10)
   }
  }
 }
 for(let x of [35,256,477]){
  fill('#714431',x-2,22,50,77);
  for(let j=0;j<=24;j+=24){
   fill('#a17b51',x+j,25,22,71);fill('#5a4a35',x+j+2,29,18,64);
   fill('#d7ae74',x+j+4,31,14,30)
  }
 }
 fill('#33251c',n?2:529,87,27,6);
 fill(n?'#fff4bc':'#bd321c',n?533:9,36,17,12);
 fill('#ae8852',33,95,489,2);
 g.restore()
}
function avenue(g){
 g.save();g.translate(4,128);
 g.fillStyle='#938674';g.fillRect(8,10,173,89);
 g.fillStyle='#d6bd86';g.fillRect(6,12,171,82);
 g.fillStyle='#97492d';g.fillRect(8,56,168,16);
 g.fillStyle='#733d2d';g.fillRect(182,24,58,69);g.fillRect(240,54,43,42);
 g.fillStyle='#dcc495';g.fillRect(205,29,28,26);
 g.fillStyle='#362e26';g.fillRect(12,96,270,9);
 g.translate(312,0);g.fillStyle='#272d2d';
 g.fillRect(5,52,303,55);g.fillRect(71,15,151,40);
 g.beginPath();g.moveTo(29,68);g.lineTo(74,15);g.lineTo(216,15);g.lineTo(270,62);g.fill();
 g.fillStyle='#aa915f';g.fillRect(6,66,293,6);
 g.fillStyle='#f3daaa';g.fillRect(6,69,23,16);
 for(const x of [76,151])g.fillRect(x,25,49,25);
 g.restore();
 for(const x of [61,219,388,556]){
  g.fillStyle='#1d201d';g.beginPath();g.arc(x,229,24,0,2*Math.PI);g.fill();
  g.fillStyle='#8d7860';g.fillRect(x-7,222,14,14)
 }
}
export function bridgeLine(scene,project,height){
 const map=paint(1120,256,g=>{coach(g,0);coach(g,1);avenue(g)});
 const corners=[],indices=[];
 for(const [a,b,c,d] of [[0,0,560,128],[560,0,1120,128],[0,128,304,256],[316,128,630,256]]){
  const x=corners.length/2;
  corners.push(a/1120,1-d/256,c/1120,1-d/256,c/1120,1-b/256,a/1120,1-b/256);
  indices.push(x,x+1,x+2,x,x+2,x+3)
 }
 const geo=new T.BufferGeometry(),pos=new T.Float32BufferAttribute(new Float32Array(48),3);
 const dye=new T.Float32BufferAttribute(new Float32Array(64),4);
 geo.setAttribute('uv',new T.Float32BufferAttribute(corners,2));geo.setAttribute('position',pos);
 geo.setAttribute('color',dye);geo.setIndex(indices);
 // Clipped to these bounds without reading the updated buffer back.
 geo.boundingSphere=new T.Sphere(new T.Vector3(7,23,124),43);
 const metal=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,vertexColors:true,fog:false});
 metal.customProgramCacheKey=()=>'morningRun';
 metal.onBeforeCompile=s=>{
  s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
   outgoingLight=mix(outgoingLight,vec3(.82,.74,.626),.163);
   #include <opaque_fragment>`)
 };
 const pair=new T.Mesh(geo,metal);
 pair.name='The Bridge Line';pair.renderOrder=-9;scene.add(pair);

 function put(i,x,w,h){
  const alpha=ramp(x,441,493)*(1-ramp(x,1077,1124));
  for(let k=0;k<4;k++){
   const u=x+(k===1||k===2?.5:-.5)*w;
   pos.setXYZ(i*4+k,...project(u,height(u)+.71-(k>1?h:0),-.216));
   dye.setXYZW(i*4+k,1,1,1,alpha)
  }
 }
 const ramp=T.MathUtils.smoothstep;
 let tracks=0,road=0;
 const step=(dt,heals)=>{
  if(dt===0||!heals[3]&&!heals[4])return;
  tracks+=dt*heals[4];road+=dt*heals[3];
  refresh()
 };
 function refresh(){
  const x=(366+tracks*24.6)%1106+352;
  put(0,x,33.41,7.758);put(1,x+33.36,33.41,7.758);
  put(2,(596+road*18.3)%886+386,11.1,4.4);
  put(3,1175-((226+road*19.4)%813),8.55,3.412);
  pos.needsUpdate=dye.needsUpdate=true
 }
 refresh();
 return step
}
