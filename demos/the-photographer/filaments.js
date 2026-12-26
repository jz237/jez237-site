import * as T from 'three';
import {random,smooth} from './grain.js';
// Each fibre is a creased ribbon which follows the grain. The two outer edges
// twist about the spine and meet again at a feathered tip. No tube end caps.
export function filaments(scene,height,small){
 const r=random(17246),sin=Math.sin,cos=Math.cos;
 const pos=[],rgb=[],ix=[];
 function tuft(x,z,angle,len,wide,lift,phase,tint,count){
  const a=cos(angle),b=sin(angle),bend=(r()-.5)*len*.4,swirl=(r()-.5)*8;
  const m=Math.max(7,Math.round(len*9+6));
  const y0=height(x,z),y1=height(x+a*len,z+b*len);
  // Avoid drawing across open air from one cliff top to the floor.
  if(Math.abs(y1-y0)>.56+len*.29)return;
  for(let k=0;k<count;k++){
   const bright=.7+r()*.33,dx=(r()-.5)*wide*5;
   const rad=k===0?wide:wide*(.067+r()*.21);
   const curl=r()*.5-.25;
   for(let i=0;i<=m;i++){
    const t=i/m,arch=sin(Math.PI*t),u=phase+swirl*t;
    const w=(.88+sin(phase+t*9)*.12)*rad*(.006+arch**.41);
    const shift=dx+arch*(bend+sin(phase+t*9)*.038+curl*.024);
    const X=x+a*t*len-b*shift,Z=z+b*t*len+a*shift;
    const arc=(1-t)*y0+t*y1+arch*lift-.042+arch*sin(t*12+phase)*.032;
    const Y=arc+arch*dx*1.7;
    for(let j=-1;j<=1;j++){
     const v=w*j*cos(u);
     pos.push(X-b*v,Y+w*(j*sin(u)+(j===0?.26:0)),Z+a*v);
     const g=tint*bright*(j===0?1:.81);
     rgb.push(g,g*.918,g*.746);
    }
    if(i){
     const h=pos.length/3-3;
     ix.push(h-3,h,h-2,h-2,h,h+1,h-2,h+1,h-1,h-1,h+1,h+2)
    }
   }
  }
 }
 for(let i=0;i<(small?662:1390);i++){
  const broad=i%11===0,x=(r()-.5)*(i%4?5.36:12),z=r()*27-14;
  const lane=1-smooth(.4,1.65,Math.abs(x));
  const len=.135+r()**2*(broad?1.64:.915);
  const angle=r()*Math.PI*2;
  const w=(broad?.017:.006)+r()**2*(broad?.036:.016);
  const high=.029+len*(.02+r()**3*.37)*(1-lane*.43);
  tuft(x,z,angle,len,w,high,r()*6.28,.73+.37*r(),broad?4:1)
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geometry.setIndex(ix);geometry.computeVertexNormals();
 const threads=new T.Mesh(geometry,new T.MeshPhongMaterial({
  vertexColors:true,side:T.DoubleSide,emissive:0x322416,specular:0x76644d,shininess:15}));
 threads.name='Cotton and baryta';scene.add(threads)
}

// Two photographic transmissions: the hairline edge of a rag sheet and
// one strand unraveling. The former grows from the highest points of the
// paper; the latter undulates between two actual points on its surface.
export function gossamer(scene,height,mask,small){
 const p=[],ix=[],uv=[],tone=[],r=random(87346);
 const {sin,cos,PI}=Math;
 function strip(n,point,upper,lower,fade,pale,force=1){
  const length=.57+r()*.42;
  const first=r()*(1-length),reverse=r()<.5;
  for(let j=0;j<=n;j++){
   const t=j/n,u=first+(reverse?1-t:t)*length;
   const a=p.length/3;
   const v=point(t);
   const pulse=fade*smooth(0,.098,t)*smooth(0,.098,1-t);
   for(let k=0;k<=2;k++){
    const h=k/2;
    p.push(v.x+h*v.dx,v.y+h*v.dy,v.z+h*v.dz);
    uv.push(u,1-(lower*(1-h)+upper*h)/704);
    const q=pale*(.87+.13*sin(t*12+1.2))*(1+h*force);
    tone.push(q,q*.904,q*.704,pulse*(k===1?1:.853));
   }
   if(j)ix.push(a-3,a,a+1,a-3,a+1,a-2,a-2,a+1,a+2,a-2,a+2,a-1)
  }
 }
 for(const side of [-1,1]){
  for(let j=0;j<12;j++){
   const start=8.05-j*1.92+.23*r(),length=1.82+1.03*r();
   const lean=(r()-.68)*.482,lift=.78+r()*.911;
   const hue=j%3===0?.336:.086;
   strip(small?16:24,t=>{
    const z=start-length*t;
    let x=0,best=-20,y=0;
    for(let a=1.295;a<2.16;a+=.055){
     const xx=side*a,py=height(xx,z),score=py-.24*(a-1.26);
     if(score>best){x=xx;best=score;y=py}
    }
    return {x,y:y-.069,z,dx:side*(lean-.551),dy:lift+.043*sin(t*9.3),dz:t*.37-.23}
   },9,418,.78,hue,.26)
  }
 }
 for(let j=0;j<(small?79:140);j++){
  const side=j%2?1:-1;
  const z0=r()*23-13.41,x0=side*(.766+r()*.991);
  const w=r()**2,thick=.069+w*.291,h=.15+w*.692;
  const x1=side*(1.3+r()*.62),z1=z0-.19-r()*1.79;
  const y0=height(x0,z0),y1=height(x1,z1);
  const turn=r()*4.36,bend=.15+r()*.52;
  const tint=j%3?.129:.843;
  strip(small?12:18,t=>{
   const s=sin(PI*t),q=t*3.84+turn,wide=thick*(.49+s*.51);
   const xx=x0+(x1-x0)*t-side*s*(bend+.092*sin(q+t*3));
   const zz=z0+(z1-z0)*t+s*cos(q)*.18;
   const yy=y0+(y1-y0)*t+s*(h+sin(6*t+turn)*.12)-.057;
   const dx=side*wide*cos(q),dy=wide*sin(q),dz=wide*.37*sin(q+.84);
   return {x:xx-dx*.5,y:yy-dy*.5,z:zz-dz*.5,dx,dy,dz}
  },435,693,.59+r()*.32,tint,.32)
 }
 const g=new T.BufferGeometry();
 for(const [name,data,n] of [['position',p,3],['uv',uv,2],['color',tone,4]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,n));
 g.setIndex(ix);
 const mat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,
  depthWrite:false,alphaMap:mask,alphaTest:.014,forceSinglePass:true});
 const threads=new T.Mesh(g,mat);
 threads.name='Splitting ends';threads.renderOrder=2;scene.add(threads)
}
