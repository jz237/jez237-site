// One damped spring per strand. The short list contains only bins in
// reach of a surface or still recovering from the last touch. The texture
// is indexed in *skin* space; a displaced tuft travels with the animal.
import * as T from './three.module.min.js';
const offset=50176,slots=512*192;
function patch(mesh,base){
  const {position,fibre,shaft}=mesh.geometry.attributes;
  const map=new Map(),tips=new Float32Array(3*mesh.geometry.userData.hairs);
  for(let i=mesh.geometry.userData.skin;i<fibre.count;i++){
    if(fibre.array[i]!==1)continue;
    const j=shaft.array[i],k=3*i,a=position.array;
    const x=a[k],y=a[k+1],z=a[k+2];
    if(!base&&y<.061)continue;
    tips[3*j]=x;tips[3*j+1]=y;tips[3*j+2]=z;
    const ix=Math.floor(40*x),iy=Math.floor(40*y),iz=Math.floor(40*z);
    const key=ix*65536+iy*256+iz;
    let bin=map.get(key);
    if(!bin){
      bin={x:(ix+.5)/40,y:(iy+.5)/40,z:(iz+.5)/40,active:false,group:[]};map.set(key,bin);
    }
    bin.group.push(j);
  }
  const bins=[...map.values()];
  for(const b of bins)b.group=new Uint16Array(b.group);
  return {mesh,base,bins,tips};
}
export function undercoat(hip,props,reduced){
  const data=new Uint8Array(slots),texture=new T.DataTexture(data,512,192,T.RedFormat);
  texture.needsUpdate=true;
  const root=hip.parent,field={value:texture},near=[],parts=[];
  const state=root.userData.brushing={pressed:0,bent:0,peak:0,front:0};
  const dis=new Float32Array(slots),vel=new Float32Array(slots),last=new T.Vector3(80,80,80);
  const blocks=[];
  for(const [x,z,a,b,h,name] of props?.blocks||[]){
    // Walking clearance includes overhanging tops and mouldings. A cat
    // can walk past those without its cheeks touching solid material.
    if(name==='lamp table'||name==='water table')blocks.push([x,z,.093,.093,.583]);
    else if(name==='clock')blocks.push([x,z,.3185,.215,.467]);
    else if(name==='dresser')blocks.push([x,z+.0575,.6245,.26,.937]);
    else if(name==='armchair')blocks.push([x,z,.461,.436,.49]);
    else if(name==='stool')blocks.push([x,z,.176,.173,.449]);
    else blocks.push([x,z,.5*a,.5*b,h]);
  }
  for(let s of [-1,1]){
    blocks.push([.38+s*1.235,-5.137,.234,.041,2.2],[3.339,3.11+s*1.066,.041,.219,2.21]);
  }
  let wasSeated=false;
  function attach(body,ruff,fold){
    if(reduced)return;
    parts.push(patch(body,0),patch(ruff,offset));
    if(fold)parts.push(patch(fold,0));
  }
  function reset(){
    if(state.bent||state.pressed){data.fill(0);vel.fill(0);dis.fill(0);texture.needsUpdate=true}
    for(const p of parts)for(const b of p.bins)b.active=false;
    state.peak=state.bent=state.pressed=state.front=0;
  }
  function update(dt,seated){
    if(reduced||dt<=0)return;
    if(wasSeated!==seated||last.distanceToSquared(root.position)>.24)reset();
    wasSeated=seated;last.copy(root.position);
    near.length=0;
    for(const b of blocks){
      if(Math.abs(last.x-b[0])<b[2]+.435&&Math.abs(last.z-b[1])<b[3]+.435&&last.y+.057<b[4])near.push(b);
    }
    if(!near.length&&!state.bent&&!state.pressed)return;
    const h=Math.min(.063,dt),sub=Math.ceil(h*90),step=h/sub;
    let pressed=0,bent=0,peak=0,dirty=false,front=0;
    for(const {mesh,base,bins,tips} of parts){
      if(!mesh.visible)continue;
      const m=mesh.parent.matrixWorld.elements;
      for(const bin of bins){
        const x=bin.x,y=bin.y,z=bin.z;
        const X=m[0]*x+m[4]*y+m[8]*z+m[12],Y=m[1]*x+m[5]*y+m[9]*z+m[13],Z=m[2]*x+m[6]*y+m[10]*z+m[14];
        let contact=false;
        for(const b of near)if(Y<b[4]+.039&&Math.abs(X-b[0])<b[2]+.039&&Math.abs(Z-b[1])<b[3]+.039){contact=true;break}
        if(!contact&&!bin.active)continue;
        let active=false;
        for(const j of bin.group){
          const i=j+base,k=3*j;
          let force=0;
          if(contact){
            const a=tips[k],b=tips[k+1],c=tips[k+2];
            const u=m[0]*a+m[4]*b+m[8]*c+m[12],v=m[1]*a+m[5]*b+m[9]*c+m[13],w=m[2]*a+m[6]*b+m[10]*c+m[14];
            for(const box of near){
              const gap=Math.max(Math.abs(u-box[0])-box[2],Math.abs(w-box[1])-box[3],v-box[4]);
              force=Math.max(force,Math.min(1,(.0062-gap)*103));
            }
          }
          let q=dis[i],speed=vel[i];
          if(force>0){pressed++;if(base)front++}
          if(!force&&!q&&!speed)continue;
          const variation=(Math.imul(i,1831565813)>>>24)/255;
          const spring=(force>q?39:13)+variation*(force>q?12:10);
          const aim=force*(.713+.287*variation);
          for(let t=0;t<sub;t++){
            speed+=((aim-q)*spring-1.63*speed)*spring*step;
            q+=speed*step;
          }
          if(q<.001&&force===0&&Math.abs(speed)<.04){q=0;speed=0}
          else {active=true;bent++;peak=Math.max(q,peak)}
          dis[i]=q;vel[i]=speed;
          const value=Math.min(255,Math.max(0,Math.round(q*255)));
          if(data[i]!==value){data[i]=value;dirty=true}
        }
        bin.active=active;
      }
    }
    if(dirty)texture.needsUpdate=true;
    state.pressed=pressed;state.bent=bent;state.peak=peak;state.front=front;
  }
  return {field,attach,update};
}
