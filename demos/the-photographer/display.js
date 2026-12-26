import * as T from 'three';
import {basic,texture} from './batch.js';
import {silkSurface} from './silk.js';
let atlas;
export const displayAtlas=()=>atlas??=texture('scene/displays.webp',false,4);
export const rect=i=>[i%4*.25+4/1536,.75-Math.floor(i/4)*.25+4/1248,376/1536,304/1248];

function layered(low,crop){
 const image=basic(low);
 image.onBeforeCompile=s=>{
  s.uniforms.cell={value:crop};
  s.vertexShader='varying vec2 angle;\n'+s.vertexShader
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    vec3 toward=normalize(cameraPosition-position);
    angle=vec2(-normal.x*toward.z,toward.y);
   `);
  s.fragmentShader='uniform vec4 cell;varying vec2 angle;\n'+s.fragmentShader
   .replace('#include <map_fragment>',`
    // Recessed shelves are deeper at the back than the merchandise on the sill.
    float shoulder=smoothstep(.015,.24,min(vMapUv.x,1.-vMapUv.x));
    float depth=.28+.72*smoothstep(.065,.91,vMapUv.y);
    vec2 p=clamp(vMapUv-angle*vec2(.042,.014)*shoulder*depth,.001,.999);
    vec3 display=texture2D(map,cell.xy+p*cell.zw).rgb;
    float edge=min(min(p.x,p.y),min(1.-p.x,1.-p.y));
    diffuseColor.rgb*=display*(.62+.38*smoothstep(.0,.072,edge));
   `);
 };
 return image
}
export async function shelves(stock,compact){
 const [low,soda]=await Promise.all([displayAtlas(),texture('scene/counter.webp')]);
 const rows=[];
 const max=compact?3:5,far=compact?15:19;
 const aim=new T.Vector3();
 let pending=false,last=-Infinity;
 function place(index,at){
  const tc=new T.Vector4(...rect(index));
  // The clock over the serving hatch is a separate running object.
  // Keep its mount registered to the real tile rather than a parallax crop.
  const m=index===11?basic(soda):index===1?silkSurface(low,tc):layered(low,tc);
  rows.push({index,at,m,tc,hi:null,failed:false,range:Infinity,seen:-Infinity});
  return m
 }
 function drop(row){
  row.m.map=row.index===11?soda:low;row.tc.fromArray(rect(row.index));
  row.hi.dispose();row.hi.image?.close?.();row.hi=null
 }
 async function bring(row){
  pending=true;
  try{
   const file=stock[row.index][0];
   const tex=await texture('scene/'+file+'.webp',false,8);
   row.hi=row.m.map=tex;row.tc.set(0,0,1,1)
  }catch(e){row.failed=true}
  finally{pending=false}
 }
 function update(camera,t){
  if(t>=last&&t-last<.25)return;
  last=t;
  const eye=camera.position;camera.getWorldDirection(aim);
  let best=null,count=0,worst=null;
  for(const row of rows){
   const dx=row.at.x-eye.x,dz=row.at.z-eye.z,range=Math.hypot(dx,dz);
   const facing=(dx*aim.x+dz*aim.z)/Math.max(.4,range);
   row.range=range*(1.4-.6*facing)*(row.index>=14?1.19:1);
   if(range<far&&(facing>-.13||range<6))row.seen=t;
   if(row.hi){
    count++;
    if(!worst||row.range>worst.range)worst=row
   }else if(!row.failed&&row.seen===t&&(!best||row.range<best.range))best=row
  }
  if(best&&!pending){
   if(count>=max){
    if(worst.range<best.range+3)return;
    drop(worst)
   }
   bring(best)
  }
 }
 return {place,update,info:()=>({
   loaded:rows.filter(o=>o.hi).map(o=>stock[o.index][0]),
   missed:rows.filter(o=>o.failed).map(o=>stock[o.index][0])
 })}
}
