import * as T from './three.module.min.js';
import {vec,mesh,sin,cos,PI,clamp,step,damp} from './shapes.js';
// Each mystacial hair is anchored to a pad. Deflect it in *world*
// coordinates even when the cat turns its head down at the door.
export function feelers(skull,props){
  const n=12,sides=4,rows=10;
  const g=new T.BufferGeometry(),pos=[],idx=[],shade=[];
  const fur=[];
  for(let side of [-1,1])for(let k=0;k<rows;k++){
    const u=k/(rows-1),x=.019+.0056*(k%3),y=-.034+u*.015;
    const z=.0954-.0027*(k%3)-.0058*Math.abs(.409-u);
    const start=pos.length/3;
    fur.push({side,k,u,x,y,z,root:start,bend:vec(),reach:.085+.047*(.5+.5*cos(k*3.822+side))});
    for(let j=0;j<=n;j++)for(let m=0;m<sides;m++){
      pos.push(0,0,0);
      let c=(.096+.55*step(0,.433,j/n))*(k%3?.92:.50)*(.82+.18*sin(k*2.18+side));
      shade.push(c,c*.935,c*.823);
      if(j===n)continue;
      const a=start+sides*j+m,b=start+sides*j+(m+1)%sides;
      idx.push(a,b,a+sides,b,b+sides,a+sides);
    }
  }
  const data=new T.Float32BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage);
  g.setIndex(idx);g.setAttribute('position',data);g.setAttribute('color',new T.Float32BufferAttribute(shade,3));
  const strands=mesh(skull,g,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.643,depthWrite:false}));
  strands.name='Whiskers';strands.frustumCulled=false;
  const near=[],world=vec(),tip=vec(),rebound=vec(),inv=new T.Matrix4(),start=vec();
  const fixtures=[...(props?.blocks||[])];
  for(let j=0;j<3;j++)fixtures.push([-4.18-j*.292,-.362,.219,.218,.072]);
  const probe=(p,out)=>{
    out.set(0,Math.max(0,.011-p.y),0);
    for(let [x,z,w,d,h] of near){
      const dx=p.x-x,dz=p.z-z;
      const a=w*.5+.006-Math.abs(dx),b=d*.5+.006-Math.abs(dz),c=h+.005-p.y;
      if(a<=0||b<=0||c<=0)continue;
      if(c<Math.min(a,b))out.y=Math.max(out.y,c);
      else if(a<b)out.x=(dx<0?-1:1)*a;else out.z=(dz<0?-1:1)*b;
    }
    out.clampLength(0,.083);
  };
  let spread=0;
  return (dt,t,interest)=>{
    skull.updateWorldMatrix(true,false);
    inv.copy(skull.matrixWorld).invert();
    world.setFromMatrixPosition(skull.matrixWorld);
    near.length=0;
    for(let box of fixtures){
      if(Math.abs(world.x-box[0])<box[2]*.5+.24&&Math.abs(world.z-box[1])<box[3]*.5+.24&&world.y<box[4]+.228)near.push(box);
    }
    spread=damp(spread,interest,12.4,dt);
    let maxDeflect=0;
    for(let h of fur){
      const {side,k,u,x,y,z,root,reach}=h;
      const a=.94+.087*cos(k*5+side)+spread*.45+.038*sin(t*4.1+side+k*.9);
      const X=side*reach*cos(a-1.012),Z=reach*sin(a-1.18);
      const Y=(u-.46)*.081+.0093*cos(k*4.31+side)+.00134*sin(3.6*t+k);
      tip.set(side*x+X,y+Y,z+Z);
      start.copy(tip).applyMatrix4(skull.matrixWorld);
      probe(start,rebound);
      start.add(rebound).applyMatrix4(inv).sub(tip);
      if(start.lengthSq()>h.bend.lengthSq())h.bend.copy(start);
      else h.bend.lerp(start,1-Math.exp(-dt*16));
      maxDeflect=Math.max(maxDeflect,h.bend.length());
      for(let j=0;j<=n;j++){
        const v=j/n,b=v*v*(2-v);
        const R=(.000312+.000044*sin(k*41))*(1-.845*v);
        for(let m=0;m<sides;m++){
          const phi=m*PI*.5;
          data.setXYZ(root+4*j+m,side*x+X*v+h.bend.x*b,
            y+Y*v+(.029+.015*sin(k*3.274+side))*v*(1-v)+h.bend.y*b+R*sin(phi),
            z+Z*v+(.078+.026*cos(k*3.772))*v*(1-v)+h.bend.z*b+R*cos(phi));
        }
      }
    }
    data.needsUpdate=true;
    strands.userData.spread=spread;strands.userData.bend=maxDeflect;
  };
}
