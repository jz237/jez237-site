// Chromodoris magnifica. One animal on the ledge below the rose
// Montipora. Both observation lenses and the film see this same crawl.
import * as T from 'three';
import {v,smooth,clamp,mix} from './base.js';
import {saddle,trackLedge} from './saddle.js';
import {skirt,organs} from './skirt.js';
import {rosette,rhinophore} from './rosette.js';
import {doridSkin} from './dorid-skin.js';
import {carpet} from './carpet.js';

export function nudibranch(w){
 const {reef}=w,ledge=saddle(reef),watch=trackLedge(ledge);
 const stone=reef.rock.material.uniforms;
 const trail=Array.from({length:10},()=>new T.Vector4());
 stone.pedal.value=trail;
 const pegs=[v(),v(),v()];
 const drawIn=v(),material=doridSkin(w.U,drawIn,pegs);
 const mount=new T.Group();
 mount.name='Magnificent chromodoris';
 w.fauna.add(mount);
 const anchors=organs.map(()=>({pos:v(),along:v(),up:v(),side:v()}));
 const models=[false,true].map(near=>{
    const skin=skirt(ledge,near);
    const gills=rosette(near);
    const left=rhinophore(1,near),right=rhinophore(-1,near);
    return {skin,parts:[skin.geometry,gills,left,right]};
 });
 const meshes=models[0].parts.map((g,i)=>{
    const m=new T.Mesh(g,material);
    m.name=['Pedal sole and mantle','Branchial plume','Left rhinophore','Right rhinophore'][i];
    m.matrixAutoUpdate=false;
    mount.add(m);return m;
 });
 const centre=v(),pin=v(),p=v(),q=v();
 const colony=carpet(w,mount,ledge,centre);
 let near=false,t=0,step=0,begin=-20;
 const start=v(),force=v();
 function react(){
    const age=t-begin;
    if(age<0||age>=6.8){drawIn.setScalar(0);return}
    for(let i=0;i<3;i++){
       const wait=i===0?.034:i===1?.0:.081;
       const bite=smooth(wait,wait+(i===0?.293:.219),age);
       const emerge=smooth(i===0?1.743:1.261+wait,6.77-.971*i,age);
       const extend=start.getComponent(i),target=force.getComponent(i);
       drawIn.setComponent(i,mix(extend,target,bite)*(1.-emerge));
    }
 }
 function update(now,reset){
   if(reset)begin=-20;
   t=now;step=ledge.walk(now);react();colony.flex();
 }
 function detail(cam,secondary){
    ledge.view(cam,!secondary&&stone.polish.value>.5);
    ledge.point(centre,step,9);
    const range=cam.position.distanceTo(centre);
    mount.visible=range<4.78&&!secondary;
    if(!mount.visible){trail[5].w=0.;return}
    near=range<(near?.778:.657)||range*Math.tan(cam.fov*Math.PI/360)<.28;
    const model=models[+near];
    colony.detail(cam);
    const shy=Math.max(drawIn.x*.81,drawIn.y,drawIn.z);
    model.skin.update(t,step,shy,anchors);
    const skin=model.skin,spine=skin.mantle.rows[skin.mantle.n/2];
    pin.fromBufferAttribute(skin.geometry.attributes.position,spine.index);
    for(let i=0;i<4;i++){
       const m=meshes[i];
       m.geometry=model.parts[i];
       if(i===0)continue;
       const {pos,along,up,side}=anchors[i-1];
       pegs[i-1].copy(pos);
       m.matrix.makeBasis(along,up,side).setPosition(pos);
       m.matrixWorldNeedsUpdate=true;
    }
    for(let j=0;j<trail.length;j++){
       const length=-36.+7.51*j;
       ledge.point(p,step+length,3.28);
       trail[j].set(p.x,p.y,p.z,smooth(-42,-23,length)*smooth(37,23,length));
    }
 }
 function touch(ray,point,now,power){
    if(!mount.visible||ray.distanceSqToPoint(centre)>.078**2)return;
    const reach=ray.origin.distanceTo(point);
    if(reach+.069<ray.origin.distanceTo(centre))return;
    let closest=.08;
    const f=[];
    for(let i=0;i<3;i++){
       const {pos,up}=anchors[i];
       const d=ray.distanceToPoint(p.copy(pos).addScaledVector(up,.006));
       f.push(d);
       closest=Math.min(closest,d);
    }
    if(closest>.039)return;
    const strength=clamp(.71+.88*power,.741,1.);
    const body=1.-smooth(.027,.039,closest);
    start.copy(drawIn);begin=now;
    for(let i=0;i<3;i++){
       const tug=mix(.529,1.,1.-smooth(.009,.049,f[i]));
       force.setComponent(i,Math.max(start.getComponent(i),strength*tug*body));
    }
 }
 function snapshot(now){
    const age=now-begin;
    const rest=age<0||age>6.8,site=colony.field.elements;
    if(rest&&!site.some(x=>x>0))return [];
    return [...(rest?[6.8,0,0,0,0,0,0]:[age,...start.toArray(),...force.toArray()]),...site];
 }
 function recall(record,now){
    begin=-20;
    if(record.length>=7){
       begin=now-record[0];start.fromArray(record,1);force.fromArray(record,4);
    }
    update(now,false);
    if(record.length===16)colony.field.fromArray(record,7);
 }
 update(0,true);
 return {pin,watch,mount,colony,models,anchors,trail,drawIn,ledge,meshes,update,detail,touch,snapshot,recall,
   get step(){return step},get near(){return near}};
}
