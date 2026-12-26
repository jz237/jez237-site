// The three small pinks on the table. Each petal grows up from the same
// pinched calyx, folds away and tears into individual teeth at the lip.
import * as T from 'three';
import {random} from './grain.js';
import {petals} from './carnations.js';

const {sin,cos,PI}=Math;
const angles=[
 [7,.92,.57,.84,.33,.16],[6,.856,.74,.94,.245,.16],[5,.71,.85,1.08,.184,.126],
 [5,.51,.915,1.075,.112,.121],[4,.316,.965,1.25,.058,.16],[2,.152,1,2.02,.021,.195]
];
const stations=[0,.187,.395,.68,.872,.957,1];
function bloom(seed){
 const r=random(seed),p=[],uv=[],dye=[],ix=[],soft=[];
 const n=18;
 let turn=r()*PI;
 for(const [num,spread,rise,arc,droop,ruffle] of angles){
  turn+=.86+1.1*r();
  for(let pet=0;pet<num;pet++){
   const a=turn+2*PI*(pet+.17*r())/num;
   const skirt=spread*(.89+.173*r()),h=rise*(.92+.168*r());
   const w=arc*(.94+.29*r()),wink=.12*(r()-.5),tint=.778+.342*r();
   const first=p.length/3;
   const teeth=Array.from({length:n+1},(_,i)=>r()*.031+(i%2)*(.019+.026*r()));
   const lift=5+4*r(),phase=r()*PI*2;
   for(let i=0;i<=n;i++){
    const s=i/n*2-1;
    const ripple=sin(lift*s+phase),pitch=sin(phase+15*s);
    for(let j=0;j<stations.length;j++){
     const v=stations[j],crimp=.58*ripple+.31*pitch+.131*cos(25*s+.7*a);
     const u=a+w*s*(.265+.33*v)+.28*v+.05*crimp*v*v;
     const flare=Math.min(1,1.07-.46*s*s)+wink*s;
     const radius=.136+v*(skirt*(.47+.56*v)*flare+.047*crimp)+
       v*v*(.063*pitch+.023*cos(8*s+v*4))-.04*v*v*v;
     const rim=.026*sin(2.7*s+v*4+a)+.08*crimp-.11*s*s+.142*s*wink;
     const y=-.362+(.362+h)*sin(1.83*v)+v*(rim+ruffle*crimp)-
       droop*(v**6)*(.76+.37*ripple)-(j===6?teeth[i]:0);
     p.push(sin(u)*radius,y,cos(u)*radius);
     const e=v*(.97+.021*ripple+.027*cos(3*s+a));
     uv.push(.26*(1+s),Math.min(1,e+(j===6?.046:0)));
     dye.push(tint*(.737+.32*v)*(1+.055*sin(29*s+v)+.068*crimp)*(j===6?1.087:1));
     if(i&&j){
      const k=p.length/3-1;
      ix.push(k-8,k-1,k,k-8,k,k-7)
     }
    }
   }
   if(num>=5&&spread>.65)for(let j=0;j<n;j+=6){
    const k=first+j*7;
    soft.push(k,k+42,k+48,k,k+48,k+6)
   }
  }
 }
 const g=new T.BufferGeometry();
 for(const [name,data,size]of [['position',p,3],['uv',uv,2],['dye',dye,1]])
  g.setAttribute(name,new T.Float32BufferAttribute(data,size));
 g.userData.pencil=soft;g.setIndex(ix);g.computeVertexNormals();return g
}

function blade(){
 const g=new T.PlaneGeometry(1,1,4,9),p=g.attributes.position,dye=[];
 for(let j=0;j<=9;j++){
  const t=j/9;
  for(let i=0;i<5;i++){
   const u=(i-2)/2;
   p.setXYZ(j*5+i,.69*t*t+.27*t,.93*t-.39*t**4+.074*t*u*u,
    u*(.021+.124*sin(PI*t)**.8)*(1.15-.61*t)+.08*sin(4*t));
   dye.push((.69+.42*t)*(1+.22*u-.09*Math.abs(u)+.113*sin(i*2)))
  }
 }
 g.setAttribute('dye',new T.Float32BufferAttribute(dye,1));g.computeVertexNormals();return g
}
const leaf=blade(),paper=petals();
const folio=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
const buds=[bloom(177),bloom(407)];
const base=new T.LatheGeometry([[.058,-.88],[.149,-.766],[.301,-.583],[.364,-.21],[.251,.024]]
 .map(a=>new T.Vector2(...a)),13);
export function spray(b,x,y,z){
 for(const [dx,dz,h,r,c,a,j,tilt] of [[-.031,.017,.237,.031,0xffb4b2,2.68,0,-.341],
   [.023,.019,.252,.037,0xffd5c9,-.446,1,-.271],[.024,-.038,.204,.029,0xf09a98,.329,0,-.774]]){
  const tx=x+dx,ty=y+h,tz=z+dz;
  const q=new T.Quaternion().setFromEuler(new T.Euler(.23,a,tilt,'YXZ'));
  const start=new T.Vector3(0,-.83*r,0).applyQuaternion(q).add(new T.Vector3(tx,ty,tz));
  const u=new T.Vector3(x+dx*.089,y+.141,z+dz*.055);
  b.rod(u.toArray(),start.toArray(),.00205,0x485a33,null,6);
  for(let t=0;t<2;t++){
   const m=u.clone().lerp(start,.19+.34*t);
   b.add(leaf,m.x,m.y,m.z,.043,.048,.036,t?0x59784e:0x415d38,folio,[.316,a+2.54*t,.21+t*.278,'YXZ'])
  }
  b.add(base,tx,ty,tz,r,r,r,0x688341,null,q);
  for(let i=0;i<5;i++){
   const v=new T.Quaternion().setFromEuler(new T.Euler(0,i*1.257,-.716,'YXZ')).premultiply(q);
   b.add(leaf,start.x,start.y,start.z,r*.79,r*1.12,r*1.34,0x527345,folio,v)
  }
  b.add(buds[j],tx,ty,tz,r,r*.91,r,c,paper,q)
 }
}
