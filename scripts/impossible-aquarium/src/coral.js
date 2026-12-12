import * as T from 'three';
import {v,up,col,put,sat,clamp,TAU,PI,smooth,rng,mix,meshData} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {bed} from './geology.js';

const branches=[
 [0x873599,0xe695ff],[0x7045b8,0x82cfff],[0xbe6153,0xffb199],[0x539b7b,0xcaffbd],[0xe7714e,0xffd2a8],
 [0xc24176,0xffacd2],[0x094e8a,0x338fec],[0xbb7e37,0xffdd9b],[0x465b35,0xc0dc4a],
 [0x416dc3,0x99f6ff],[0xe89b43,0xffefad],[0x248c79,0xaaff8d]];
const mushrooms=[0xf24c25,0xe88942,0xff6e3a,0xbd2d45,0x24b297,0x6ba444,0x994e91,0xaf3d65,0xdc6227,0xee883c];
const blooms=[
 [0x315653,0x61ffc2],[0x702d7b,0xf59094],[0x558245,0xb7ff77],[0xbb4a2f,0xffba4e],
 [0x4f3e84,0xdbb2ff],[0x762953,0xff9274],[0x9d893b,0xfeef88],[0x2b7671,0x5ac9ff]];
const polar=(r,a,y=0)=>v(r*Math.cos(a),y,r*Math.sin(a));
function colors(pal,index){return pal[index%pal.length].map(c=>col(c))}
function frame(n){
  const i=v().crossVectors(n,Math.abs(n.z)<.87?v(0,0,1):up).normalize();
  return [i,v().crossVectors(n,i).normalize()];
}
function plates(B,R,p,n,S,index){
  const [x,z]=frame(n.clone().lerp(up,.71).normalize());
  const base=col(mushrooms[index%mushrooms.length]),tint=base.clone().lerp(col(0xffd78b),.64);
  const seed=R(),N=S>.54?5:3;
  for(let b=0;b<N;b++){
    const phase=R(0,TAU),scaler=R(.53,.82)*(1.-b*.059)*S,aspect=R(.62,.99);
    const center=p.clone().addScaledVector(x,Math.cos(phase)*S*.29).addScaledVector(z,Math.sin(phase)*S*.29).addScaledVector(n,S*(b*.162-.041));
    const start=B.count,m=S>.4?82:34,L=S>.4?10:7;
    const g=[];
    for(let j=0;j<=L;j++){
      let s=j/L;
      for(let i=0;i<m;i++){
        let a=TAU*i/m;
        let wiggle=.092*Math.sin(4*a+phase)+.057*Math.cos(8*a-phase)+.024*Math.cos(21*a+phase);
        let radius=scaler*s*(1.+wiggle);
        let r=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(z,Math.sin(a)*aspect);
        let h=.17*s*s+.081*Math.sin(a*3.+phase)*s+.116*Math.sin(a+phase)*s+.31*wiggle*s*s+.014*Math.sin(22.*a+phase)*s*s;
        let q=center.clone().addScaledVector(r,radius).addScaledVector(up,h*scaler);
        let norm=up.clone().addScaledVector(r,-.21*s-.21*h).normalize();
        let c=base.clone().lerp(tint,smooth(.84,1,s)).multiplyScalar(.72+.56*s);
        B.vertex(q,norm,c,1,s,0,seed);
        g.push(q);
      }
      if(j)B.join(start+(j-1)*m,m);
    }
    // A pale aragonite growth margin, slightly folded back underneath.
    for(let i=0;i<m;i++){
      const q=g[L*m+i],normal=q.clone().sub(center).normalize();
      B.vertex(q.clone().addScaledVector(up,-.019*S),normal,tint,1,.96,0,seed);
    }
    B.join(start+L*m,m);
    B.tube([p,center], [S*.12,S*.056],base,base,1,0,6,seed);
  }
}
function staghorn(B,R,p,n,S,index,habit=0){
  const [brown,tip]=colors(branches,index),seed=R();
  const wide=habit===1,clump=habit===2;
  const height=wide?.39:clump?.69:1.;
  const stem=S*(wide?.052:clump?.058:.045);
  const hub=p.clone().addScaledVector(n,.14*S);
  const spread=R(.76,1.24), count=Math.round((wide?14:clump?9:7)*clamp(S*2,.57,1.23));
  const hue=tip.clone().lerp(brown,.6);
  B.tube([p.clone().addScaledVector(n,-S*.056),p,hub],[stem*1.4,stem*1.9,stem*1.21],brown,brown,0,0,8,seed);
  function sprout(start,direction,r,len,order,c0){
    const end=start.clone().addScaledVector(direction,len);
    const joint=start.clone().lerp(end,R(.35,.64)).add(polar(.1*len,R(0,TAU),R(-.063,.063)*len));
    const endcap=end.clone().addScaledVector(direction,r*.52);
    const w=Math.max(.0035,r);
    const hue0=c0.clone().lerp(hue,R(.1,.28));
    const last=order<=0;
    if(last)B.tube([start,joint,end,endcap],[w,w*R(.72,1.06),w*R(.57,.86),w*.29],c0,tip,0,0,5,seed,.22,1.);
    else B.tube([start,joint,end],[w,w*.93,w*.76],c0,hue0,0,0,6,seed,.09,.76);
    if(!last){
      const f=R(.82,1.04),l=len*(wide?.70:.68)*f;
      let a=Math.atan2(direction.z,direction.x);
      for(let k=0;k<(R()<.33?3:2);k++){
        const root=k===1?joint:end;
        const ang=k===0?a+R(-.49,.49):a+(k===1?1.:-1.)*R(.7,2.5);
        const vec=polar(R(.41,1.),ang,R(.31,1.2)).addScaledVector(direction,.68);
        vec.y+=wide&&order>1?-.46:.26;
        if(order===1)vec.y+=.78;
        sprout(root,vec.normalize(),w*R(.53,.81),l*R(.72,1.23),order-1,hue0);
      }
    }else if(S>.37&&R()<.62){
      const side=polar(.74,R(0,TAU),R(.34,.85)).normalize();
      const spur=joint.clone().addScaledVector(side,.42*len);
      B.tube([joint,spur,spur.clone().addScaledVector(side,w*.49)],[w*.52,w*.57,w*.18],hue0,tip,0,0,4,seed,.42,1.);
    }
  }
  for(let j=0;j<count;j++){
    let a=j*2.39996+R(-.37,.36);
    const frac=(j+1)/count;
    const edge=wide?.46+.6*frac:spread*(.23+.77*frac);
    const d=polar(edge,a,height*(1.2-.86*frac)+(clump?.09:0)).addScaledVector(n,.13);
    const length=S*(wide?.39:.37)*R(.74,1.12)*(wide?.7+.44*frac:clump?.81:1.);
    sprout(hub,d.normalize(),stem*R(.65,1.12),length,S>.4?3:2,brown.clone().multiplyScalar(R(.73,1.36)));
  }
}

function fan(B,R,p,n,S,index,yaw){
 const pigments=[0xf24230,0xc52861,0xff6e29,0x9047c8,0xffb246,0xb32318,0xd92c43];
 const color=col(pigments[index%pigments.length]).multiplyScalar(1.62);
 const seed=R(),u=polar(1,yaw),w=polar(1,yaw+PI*.5),rise=up.clone().lerp(n,.28).normalize();
 const bend=R(-.24,.24);
 const position=(x,h)=>p.clone().addScaledVector(rise,h*S).addScaledVector(u,(x+h*h*bend)*S).addScaledVector(w,S*(.062*Math.sin(x*8.+2.25*h)+.021*Math.sin(h*16.+x*9.))*h);
 const locs=[];
 function arm(x,y,angle,len,width,k,shade){
   const a=angle*.91+R(-.11,.11);
   const X=x+len*Math.sin(a),Y=y+len*Math.cos(a);
   const root=position(x,y),tip=position(X,Y),m=position(mix(x,X,.54)+len*R(-.11,.11),mix(y,Y,.55));
   const c=color.clone().multiplyScalar(shade),tint=c.clone().lerp(col(0xffc08e),k<=0?.41:.048);
   const size=width*S;
   B.tube([root,m,tip],[size*1.04,size*.84,size*(k<=0?.21:.78)],c,tint,2,.091*S,5,seed,y,Y);
   if(k>0){
     let turn=R(.27,.67);
     arm(X,Y,a-turn,len*R(.68,.87),width*.82,k-1,Math.min(1.,shade*1.25));
     arm(X,Y,a+turn,len*R(.68,.85),width*.81,k-1,Math.min(1.,shade*1.26));
     if(k>1&&R()<.18)arm(mix(x,X,.54),mix(y,Y,.55),a+(R()<.5?1:-1)*.89,len*.73,width*.48,k-2,shade*1.42);
   }else locs.push([X,Y,tip]);
 }
 B.tube([p,position(0,.07),position(0,.23)],[S*.033,S*.028,S*.015],color.clone().multiplyScalar(.13),color,2,.091*S,7,seed,0,.23);
 for(let i=-2;i<=2;i++)arm(0,.11+.04*(2-Math.abs(i)),i*.675,R(.162,.245),.014,S>.85?6:4,.43);
 for(let i=1;i<locs.length;i++){
   const a=locs[i-1],b=locs[i];
   if(a[2].distanceTo(b[2])<.085*S&&R()<.59)
      B.tube([a[2],b[2]],[.0018*S,.0021*S],color,color,2,.091*S,4,seed,a[1],b[1]);
 }
}
function anemone(B,R,p,n,S,index){
 const seed=R(),[base,tip]=colors(blooms,index);
 const [a,b]=frame(n);
 const amount=S>.33?96:48;
 B.oval(p,v(S*.35,S*.16,S*.33),base,4,seed);
 for(let j=0;j<amount;j++){
   let u=Math.sqrt(j/amount),angle=2.4*j;
   let dr=a.clone().multiplyScalar(Math.cos(angle)).addScaledVector(b,Math.sin(angle));
   const root=p.clone().addScaledVector(dr,.36*S*u);
   let h=R(.28,.77)*S*(1.-.35*u);
   let path=[],widths=[],size=R(.014,.037)*S;
   for(let k=0;k<=8;k++){
     let f=k/8;
     let q=root.clone().addScaledVector(dr,S*.39*u*f).addScaledVector(n,h*f)
       .addScaledVector(a,.092*S*f*Math.sin(6.1*f+angle)).addScaledVector(b,.082*S*Math.cos(f*5.1+angle)*f);
     path.push(q);
     widths.push(size*[.82,.8,.7,.82,.91,.81,.71,1.12,1.44][k]);
   }
   const tangent=path[8].clone().sub(path[7]).normalize();
   path.push(path[8].clone().addScaledVector(tangent,size*.87),path[8].clone().addScaledVector(tangent,size*1.35));
   widths.push(1.16*size,.34*size);
   const coloring=base.clone().lerp(col(0xbd6773),.26+.17*Math.sin(angle*.93));
   B.tube(path,widths,coloring,tip.clone().multiplyScalar(R(.65,1.21)),3,h*.47,S>.42?9:6,seed+j*.41);
 }
}
function sponge(B,R,p,n,S,index){
 const color=col([0xc23b24,0xd48424,0x682177,0x753340,0xe2ae18][index%5]);
 const seed=R(),[a,b]=frame(n);
 for(let i=0;i<6;i++){
   let s=S*R(.52,1.17),k=2.4*i;
   const start=p.clone().addScaledVector(a,S*.161*Math.sin(k)).addScaledVector(b,S*.15*Math.cos(k));
   const dir=n.clone().addScaledVector(a,R(-.39,.38)).addScaledVector(b,R(-.55,.44)).normalize();
   let x=start.clone().addScaledVector(dir,s*.49),y=start.clone().addScaledVector(dir,s*.81);
   const edge=color.clone().lerp(col(0xffdca3),.27),w=R(.065,.15)*s;
   const [r,z]=frame(dir);
   for(const [j,h] of [0,.44,.7,.78,.82,.77,.58].entries()){
     const m=B.count;
     for(let f=0;f<11;f++){
       let angle=TAU*f/11;
       const d=r.clone().multiplyScalar(Math.cos(angle)).addScaledVector(z,Math.sin(angle));
       const q=start.clone().addScaledVector(dir,(h+.01*Math.cos(angle*5.))*s).addScaledVector(d,w*[.64,.88,.86,1.,.94,.76,.62][j]);
       let c=j===4?edge:j>4?color.clone().multiplyScalar(.048):color;
       B.vertex(q,j===4?dir:j>4?d.negate():d,c,6,h,0,seed);
     }
     if(j)B.join(m-11,11);
   }
 }
}
function buttons(B,R,p,n,S,id){
 const color=col([0x298557,0xe36038,0xc44962,0x7cb646,0xb9c442,0x55dab3,0x7548c2][id%7]),seed=R();
 const [a,b]=frame(n);
 let rot=new T.Quaternion().setFromUnitVectors(up,n);
 for(let i=0;i<18;i++){
   let t=i*2.4,k=Math.sqrt(i/18),r=R(.16,.37)*S;
   let q=p.clone().addScaledVector(a,k*.68*S*Math.cos(t)).addScaledVector(b,k*.67*S*Math.sin(t)).addScaledVector(n,S*.23*(1.-k));
   B.oval(q,v(r,r*.86,r*R(.64,1.1)),color.clone().multiplyScalar(R(.69,1.11)),5,seed,8,5,rot);
 }
}


// Select outward-facing attachment sites. Anchor tests are made against
// the exported mesh so the colonies stay planted when the rock is re-cut.
export function plant(engine,stone){
 const R=rng(6725),shader=colonyShader(engine.U),occupied=[],batches=new Map();
 const {pos,normals,ao}=stone;
 const meta=[];
 const funcs={cap:plates,twig:staghorn,fan,flower:anemone,lobe:buttons,tube:sponge};
 const ready=(p,s)=>{
   const x=Math.floor((p.x+6)/3),z=Math.floor((p.z+6)/2.4);
   const key=x+'_'+z+(s<.115?'small':'');
   if(!batches.has(key))batches.set(key,new MeshBatch());
   return batches.get(key);
 };
 function best(x,y,z,dir){
   let score=1.36,index=-1;
   for(let i=0;i<pos.length;i+=3){
     let d=(pos[i]-x)**2+(pos[i+1]-y)**2+(pos[i+2]-z)**2;
     if(d>score)continue;
     let a=normals[i]*dir.x+normals[i+1]*dir.y+normals[i+2]*dir.z;
     let cost=d+.18*(1.-a)+.00041*(255-ao[i/3]);
     if(a>.08&&cost<score){score=cost;index=i}
   }
   return index;
 }
 function root(type,i,S,palette,extra,priority){
   if(i<0)return;
   const p=v().fromArray(pos,i),n=v().fromArray(normals,i);
   if(!priority&&(p.y<bed(p.x,p.z)-.03||ao[i/3]<92||p.length()>.987*6.-S))return;
   if(!priority&&occupied.some(o=>o.p.distanceToSquared(p)<(S*.58+o.r)**2))return;
   const direction=n.clone().lerp(up,type==='fan'?.57:type==='twig'?.59:.32).normalize();
   const c=p.clone().addScaledVector(n,-.058*S);
   const B=ready(p,S);
   funcs[type](B,R,c,direction,S,palette,extra);
   const scale=type==='twig'?.56:type==='cap'?.68:type==='fan'?.23:.44;
   occupied.push({p,r:scale*S,center:p.clone().addScaledVector(direction,S*(type==='cap'?.18:.37)),type,size:S,dir:direction});
   if(priority)meta.push([type,p.toArray().map(q=>+q.toFixed(2)),S]);
 }
 function at(type,x,y,z,S,pal=0,extra=0,d=[0,1,0]){
   root(type,best(x,y,z,v(...d).normalize()),S,pal,extra,true);
 }
 // Sunward ridgeline and the arch at its foot.
 at('twig',-2.94,1.31,-.77,.99,5,0);
 at('cap',-2.47,.87,-.48,.84,2,0,[.57,.6,.41]);
 at('twig',-3.46,.88,-.72,.78,11,1);
 at('fan',-3.39,.14,-.28,1.24,0,-.4,[-.62,.48,.22]);
 at('twig',-1.85,.02,-.68,.81,0,2);
 at('twig',-1.09,-.32,-.1,.95,4,1);
 at('cap',-1.19,-.77,.43,.55,6,0,[.2,.12,.86]);
 at('flower',-2.64,-.18,.59,.42,2,0,[0,.58,1]);
 at('twig',-3.61,-1.19,1.4,.81,9,0);
 at('cap',-3.21,-1.46,1.52,.63,4,0,[.0,.24,.89]);
 at('fan',-3.12,-2.17,1.97,1.21,2,.31);
 at('lobe',-3.35,-2.29,2.43,.48,4);
 at('twig',-2.69,-2.37,2.53,.57,4,2);
 at('cap',-2.42,-2.94,2.86,.47,3,0,[.22,.33,1]);
 at('flower',-1.66,-3.11,2.6,.47,0);
 at('twig',-.86,-2.84,1.74,.51,8);
 at('fan',-.87,-2.17,.31,.76,1,.71,[.35,.49,.92]);
 at('flower',-.87,-2.62,.78,.44,4);
 at('tube',-1.31,-1.98,.3,.43,1,0,[-1,.37,.4]);
 // The eastern bommie carries a scarlet fan over the cleaning station.
 at('fan',2.34,-.74,-.42,1.78,6,-.23);
 at('twig',2.97,-.72,-.29,.91,0,2);
 at('cap',3.19,-.94,-.82,1.03,9,0,[.86,.6,.0]);
 at('twig',2.17,-1.38,.42,.61,11,1);
 at('cap',2.37,-1.77,1.09,.66,2);
 at('tube',3.21,-1.55,.46,.58,2);
 at('twig',3.41,-2.37,1.64,.74,5,1);
 at('fan',3.46,-2.76,2.03,1.12,4,.6);
 at('flower',2.81,-2.52,2.31,.6,3);
 at('cap',2.36,-2.98,2.49,.54,4);
 at('lobe',1.79,-3.11,2.26,.38,2);
 // A blue spur and weathered fan on the deep side.
 at('fan',1.69,-.29,-2.2,1.43,4,-.55);
 at('twig',1.94,-.212,-1.94,.82,9,0);
 at('cap',1.65,-.53,-2.75,.88,3,0,[0,.29,-1]);
 at('twig',.77,-1.29,-2.9,.75,1,2);
 at('cap',1.09,-2.04,-3.19,.55,5);
 at('flower',1.07,-2.13,-3.43,.57,2,0,[0,.62,-.59]);
 at('twig',-2.92,-.18,-2.01,.78,3,2);
 at('fan',-2.89,-.85,-2.72,1.22,1,.57);
 at('cap',-2.39,-1.33,-2.96,.78,0,0,[0,.29,-1]);
 at('flower',-1.13,-2.78,-2.24,.41,3);
 at('tube',-2.59,-1.9,-2.83,.51,4,0,[.22,.1,-.89]);
 // Competition favours smaller encrusting species farther down the wall.
 for(let j=0;j<690&&occupied.length<147;j++){
   const i=3*Math.floor(R(0,pos.length/3));
   const x=pos[i],y=pos[i+1],z=pos[i+2],ny=normals[i+1],S=R(.102,.33);
   if(ny<-.44||x>.42&&x<2.18&&z>.59&&z<1.97&&y<-.94)continue;
   const t=R();let type=ny<.21?(t<.35?'tube':t<.66?'cap':'lobe'):(t<.31?'twig':t<.6?'cap':t<.76?'flower':t<.82?'tube':'lobe');
   root(type,i,S,Math.floor(R(0,14)),type==='twig'?2:0,false);
 }
 const list=[];
 for(const [key,B] of batches){
   const mesh=put(engine.land,B.make(),shader,'Colony '+key);mesh.frustumCulled=false;
   list.push(mesh);
 }
 return {items:occupied,sites:meta,list};
}
