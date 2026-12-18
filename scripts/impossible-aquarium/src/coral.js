import {fan} from './gorgonia.js';
import {spongeTube} from './sponges.js';
import {v,up,col,put,clamp,TAU,PI,rng,mix} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {plates} from './montipora.js';
import {antlers} from './acropora.js';
import {anemone} from './actinia.js';
import {brainCoral} from './mussid.js';
import {bed} from './geology.js';

const branches=[
 [0x873599,0xe695ff],[0x7045b8,0x82cfff],[0xbe6153,0xffb199],[0x539b7b,0xcaffbd],[0xe7714e,0xffd2a8],
 [0xc24176,0xffacd2],[0x094e8a,0x338fec],[0xbb7e37,0xffdd9b],[0x465b35,0xc0dc4a],
 [0x416dc3,0x99f6ff],[0xe89b43,0xffefad],[0x248c79,0xaaff8d]];
const polar=(r,a,y=0)=>v(r*Math.cos(a),y,r*Math.sin(a));
function colors(pal,index){return pal[index%pal.length].map(c=>col(c))}
function frame(n){
  const i=v().crossVectors(n,Math.abs(n.z)<.87?v(0,0,1):up).normalize();
  return [i,v().crossVectors(n,i).normalize()];
}
function staghorn(rock,R,p,n,S,index,patch,habit=0){
  const [brown,tip]=colors(branches,index),seed=R();
  const B=antlers(patch,seed,S,habit);
  const wide=habit===1,clump=habit===2;
  const height=wide?.39:clump?.69:1.;
  const stem=S*(wide?.052:clump?.058:.045);
  const hub=p.clone().addScaledVector(n,.14*S);
  const spread=R(.76,1.24), count=Math.round((wide?14:clump?9:7)*clamp(S*2,.57,1.23));
  const hue=tip.clone().lerp(brown,.6);
  B.axis(p.clone().addScaledVector(n,-S*.056),p,hub,[stem*1.4,stem*1.9,stem*1.21],brown,brown,4);
  function sprout(start,direction,r,len,order,c0){
    const end=start.clone().addScaledVector(direction,len);
    const joint=start.clone().lerp(end,R(.35,.64)).add(polar(.1*len,R(0,TAU),R(-.063,.063)*len));
    const w=Math.max(.0035,r);
    const hue0=c0.clone().lerp(hue,R(.1,.28));
    const last=order<=0;
    if(last)B.axis(start,joint,end,[w,w*R(.72,1.06),w*R(.57,.86)],c0,tip,0);
    else B.axis(start,joint,end,[w,w*.93,w*.76],c0,hue0,order);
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
      B.axis(joint,joint.clone().lerp(spur,.45),spur,[w*.53,w*.56,w*.54],hue0,tip,-1);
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
  B.finish();
}

function sponge(B,R,p,n,S,index,patch){
 const color=col([0xa73324,0xca792c,0x672e71,0x7d4436,0xd69926][index%5]);
 const seed=R(),[a,b]=frame(n),shelter=rng((seed*21306909)|0);
 const mouths=[];
 for(let i=0;i<6;i++){
   const s=S*R(.52,1.17),k=2.4*i;
   const radial=a.clone().multiplyScalar(Math.sin(k)).addScaledVector(b,Math.cos(k));
   const start=p.clone().addScaledVector(radial,S*.157).addScaledVector(n,-.073*S);
   const dir=n.clone().addScaledVector(a,R(-.39,.38)).addScaledVector(b,R(-.55,.44)).addScaledVector(radial,.21).normalize();
   const width=R(.065,.15)*s;
   const base=start.clone().addScaledVector(dir,.39*s).addScaledVector(radial,.061*s);
   const tip=start.clone().addScaledVector(dir,.841*s);
   for(const m of mouths){
     const d=m.p.distanceTo(tip),limit=1.278*(m.w+width);
     if(d<limit)tip.addScaledVector(tip.clone().sub(m.p).normalize(),limit-d);
   }
   mouths.push({p:tip,w:width});
   const shade=color.clone().lerp(col(0x732319),shelter(.057,.27)).multiplyScalar(shelter(.69,1.18));
   spongeTube(B,start,base,tip,width,shade,shelter(),patch.mobile?16:S>.32?34:24);
 }
}
// Select outward-facing attachment sites. Anchor tests are made against
// the exported mesh so the colonies stay planted when the rock is re-cut.
export function plant(engine,stone){
 const R=rng(6725,!!engine.record),shader=engine.packing?{}:colonyShader(engine.U),occupied=[],batches=new Map();
 const {pos,normals,ao}=stone;
 const meta=[];
 const patch={packing:engine.packing,ringIndices:new Map(),stoneField:stone,neighbors:occupied,root:engine.land,shader,stone:[],mobile:engine.mobile};
 const funcs={cap:plates,twig:staghorn,fan,flower:anemone,lobe:brainCoral,tube:sponge};
 const ready=(p,s)=>{
   const x=Math.floor((p.x+6)/3),z=Math.floor((p.z+6)/2.4);
   const key=x+'_'+z+(s<.115?'small':'');
   if(!batches.has(key))batches.set(key,new MeshBatch(true));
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
 function root(type,i,S,palette,extra,priority,seed){
   if(i<0)return;
   const p=v().fromArray(pos,i),n=v().fromArray(normals,i);
   if(!engine.layout&&!priority&&(p.y<bed(p.x,p.z)-.03||ao[i/3]<92||p.length()>.987*6.-S))return;
   if(!engine.layout&&!priority&&occupied.some(o=>o.p.distanceToSquared(p)<(S*.58+o.r)**2))return;
   const direction=n.clone().lerp(up,type==='fan'?.57:type==='twig'?.59:.32).normalize();
   const c=p.clone().addScaledVector(n,-.058*S);
   // Fans and antlers have their own skeletons. Their neighbours
   // share a mesh for the holdfasts, so keep those batches together.
   const branch=type==='twig'||type==='fan';
   const part=engine.section;
   const B=!part||part==='base'||part==='bed'?ready(p,S):null;
   // Each site has a separate seed. Keep the placement and neighbour
   // traversal identical even on workers that skip the site's geometry.
   const owner=type==='flower'?'hosts':branch?type:'bed';
   engine.record?.push([type,i,S,palette,extra,+priority,R.state()]);
   if(!part||part===owner||part==='base'&&!branch||part==='branches'&&branch){
     const first=engine.land.children.length;
     funcs[type](B,seed==null?R:rng(seed),c,direction,S,palette,patch,extra);
     if(engine.plots)for(let j=first;j<engine.land.children.length;j++)engine.plots[j]=occupied.length;
   }
   const scale=type==='twig'?.56:type==='cap'?.68:type==='fan'?.23:.44;
   occupied.push({p,r:scale*S,center:p.clone().addScaledVector(direction,S*(type==='cap'?.18:.37)),type,size:S,dir:direction});
   if(priority)meta.push([type,p.toArray().map(q=>+q.toFixed(2)),S]);
 }
 function at(type,x,y,z,S,pal=0,extra=0,d=[0,1,0]){
   root(type,best(x,y,z,v(...d).normalize()),S,pal,extra,true);
 }
 if(engine.layout){
   for(let j=0;j<engine.layout.length;j++){
     const [type,,size,palette,extra,priority,seed]=engine.layout[j];
     root(type,j*3,size,palette,extra,priority,seed);
   }
 }else arrange();
 function arrange(){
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
   const i=stone.siteIndex(R);
   const x=pos[i],y=pos[i+1],z=pos[i+2],ny=normals[i+1],S=R(.102,.33);
   if(ny<-.44||x>.42&&x<2.18&&z>.59&&z<1.97&&y<-.94)continue;
   const t=R();let type=ny<.21?(t<.35?'tube':t<.66?'cap':'lobe'):(t<.31?'twig':t<.6?'cap':t<.76?'flower':t<.82?'tube':'lobe');
   root(type,i,S,Math.floor(R(0,14)),type==='twig'?2:0,false);
 }
 }
 const list=[];
 for(const [key,B] of batches){
   const mesh=put(engine.land,B.make(),shader,'Colony '+key);
   mesh.userData.colony=true;
   list.push(mesh);
 }
 return coralSet(occupied,meta,list.concat(patch.stone));
}
export function coralSet(items,sites,list){
 const fans=list.filter(m=>m.name==='Sea fan').map(m=>m.userData.buds);
 function fronds(ray,far){
   for(const fan of fans)if(fan.visible)far=fan.userData.contact(ray,far);
   return far;
 }
 const footprints=Array.from({length:256},()=>[]);
 items.forEach(({center,r},i)=>{
   const pad=.87*(r+.32)+.00001;
   for(let x=Math.floor(center.x-pad);x<=center.x+pad;x++){
     for(let z=Math.floor(center.z-pad);z<=center.z+pad;z++)footprints[(x&15)|((z&15)<<4)].push(i);
   }
 });
 return {items,sites,list,fans,fronds,footprints};
}
