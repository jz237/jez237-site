import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as THREE from 'three';
import {FRONT,GREENS,HIDE,LEDGE,LOG,WATER} from '../lib/Layout';
import {groundHeight} from '../lib/Ground';

/** Places in the tests are given beside the piece of furniture they are about,
 * so that they move with it: metres right of its layout point and towards the front. */
export type Place=[number,number];
const beside=(p:{x:number;z:number})=>(dx:number,dz:number):Place=>[p.x+dx,p.z+dz];
export const ledge=beside(LEDGE),hide=beside(HIDE),log=beside(LOG),dish=beside(GREENS),bowl=beside(WATER);
/** Open sand: metres right of the middle, and back from the front glass. */
export const sand=(x:number,fromGlass:number):Place=>[x,FRONT-fromGlass];
export const at=([x,z]:Place)=>({x,z});

/** Where each group stood when the recovery poses were recorded. */
const RECORDED={ledge:{x:-.46,z:0,now:LEDGE},hide:{x:.475,z:0,now:HIDE},dish:{x:-.58,z:.362,now:GREENS},bowl:{x:.64,z:.375,now:WATER}};
/** Fields of a saved controller that hold places in the tank; all others are the animal's own. */
const POINTS=new Set(['planted','failedStep','from','to','tailPts','snout','mouth','spinePos','flankPoints','look']);
const MATRICES=new Set(['digitHand','boneWorld','flankMatrices','body']);

/** A saved stance, carried along with the furniture it was caught on. What the legs have
 * been given since it was recorded (samples of their skin) comes from the present ones. */
export function recordedPose(name:string,group:keyof typeof RECORDED,surface:{kindAt(x:number,z:number):number;heightAt(x:number,z:number):number},legs:any[]){
  const old=RECORDED[group],dx=old.now.x-old.x,dz=old.now.z-old.z;
  const pose=JSON.parse(gunzipSync(readFileSync(new URL(`./fixtures/${name}-recovery-pose.json.gz`,import.meta.url))).toString(),
    (_key,v)=>v?.$type?new (THREE as any)[v.$type]().fromArray(v.v):v);
  const move=(v:any,key:string)=>{
    if(v?.isVector3){if(POINTS.has(key)){v.x+=dx;v.z+=dz;}}
    else if(v?.isMatrix4){if(MATRICES.has(key)){v.elements[12]+=dx;v.elements[14]+=dz;}}
    else if(Array.isArray(v))v.forEach(x=>move(x,key));
    else if(v&&typeof v==='object')for(const k of Object.keys(v))move(v[k],k);
  };
  move(pose,'');
  pose.legs=pose.legs.map((leg:any,i:number)=>({...legs[i],...leg}));
  for(const p of [pose.inputs,pose.accepted]){p.x+=dx;p.z+=dz;}
  // The sand is not level everywhere: soles that stood on it stand on it again.
  // The ledge has since been worn down by some millimetres where the incline leaves it.
  for(const leg of pose.legs)for(const p of [leg.planted,leg.from,leg.to])if(p){
    const worn=surface.kindAt(p.x,p.z)===1?surface.heightAt(p.x,p.z)-p.y:0;
    if(surface.kindAt(p.x,p.z)===0)p.y=groundHeight(p.x,p.z);
    else if(Math.abs(worn)>.001&&Math.abs(worn)<.006)p.y+=worn;
  }
  return pose;
}
