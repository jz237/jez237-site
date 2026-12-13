import * as T from 'three';
import {v,col,rng,TAU,mix,smooth,up} from './base.js';
import {Growth,frame} from './growth.js';
import chart from './data/septa.json';

// From the skeleton, over the ridged living wall and down to the pharynx.
// Radius, height, pigment radius, strength of the folds and local occlusion.
const rows=[
 [.616,-1.311,.796,.0,.25],[.91,-.55,.846,.051,.31],
 [.954,-.196,.961,.166,.529],[1.,.047,.979,.446,.613],
 [1.049,.219,.944,.643,.76],[.969,.376,.893,.861,.927],
 [.887,.466,.825,1.,1.],[.786,.473,.744,1.,.984],
 [.674,.399,.646,.853,.964],[.59,.301,.562,.711,.941],
 [.473,.192,.441,.647,.881],[.358,.153,.346,.514,.897],
 [.263,.169,.25,.423,.91],[.179,.191,.177,.162,.962],
 [.132,.212,.131,.031,.914],[.106,.209,.095,.021,.962],
 [.076,.158,.066,.0,.626],[.069,.054,.042,.0,.304],[.004,-.061,.006,.0,.067]
];
const mid=[0,1,3,5,7,8,10,12,14,16,18],low=[0,3,6,9,12,16,18];
function periodic(line,turn){
 const u=(turn-Math.floor(turn))*line.length;
 const a=Math.floor(u),b=(a+1)%line.length;
 return mix(line[a%line.length],line[b],u-a);
}
function boundary(centre,others,dx,dz){
 // The growing wall meets its neighbours half way. At an exposed end
 // the coral is free to extend around the edge of the stone.
 let bound=centre.r*1.27;
 for(const [x,z,L] of others){
   const dot=x*dx+z*dz;
   if(dot>.00001)bound=Math.min(bound,L/dot);
 }
 return Math.max(centre.r*.54,bound);
}

export function brainCoral(rock,R,p,n,S,id,patch){
 const seed=R(),draw=rng((seed*571017)|0),pattern=[1,2,0,1,1,3,3][id%7];
 // Reserve the parent colony's colour choices in the shared reef sequence.
 const stock=Array.from({length:18},()=>[R(.16,.37),R(.64,1.1),R(.69,1.11)]);
 const [ex,ez]=frame(n),small=patch.mobile;
 const count=Math.round((S<.17?12:S<.25?17:27)+S*18);
 const crown=S>.335?(small?52:88):S>.215?(small?39:58):(small?28:43);
 const side=Math.round(crown*.69);
 const aspect=draw(.79,1.042),pile=draw(.184,.313),r=.674/Math.sqrt(count);
 const twist=draw(.0,TAU);
 const cells=Array.from({length:count},(_,i)=>{
    const q=Math.sqrt((i+.27)/count);
    const a=2.39996*i+twist+draw(-.053,.053);
    const x=.673*q*Math.cos(a),z=aspect*.675*q*Math.sin(a);
    const rad=r*(.94+.537*(stock[i%18][0]-.23)+draw(-.062,.119));
    const y=.097+pile*(1.-q*q)+rad*draw(-.109,.14);
    return {x,z,y,r:rad,q};
 });
 // A shared skeleton occupies the space below the flesh.
 const under=col([0x4a2a1d,0x293220,0x472417,0x311526][pattern]);
 // Older polyps spill over the shoulder, almost facing sideways.
 // Smaller buds fill depressions between them near the foot.
 const fringe=Math.round(.93*TAU*.681/(2.*r));
 for(let i=0;i<fringe;i++){
    const angle=(i+draw(-.103,.103)+.42)*TAU/fringe+twist;
    const rr=draw(.708,.748);
    cells.push({x:rr*Math.cos(angle),z:aspect*rr*Math.sin(angle),
      y:-.015+r*draw(-.15,.218),r:r*draw(.721,.944),q:1.19});
 }
 const base=p.clone().addScaledVector(n,-.034*S);
 const rot=new T.Quaternion().setFromUnitVectors(up,n);
 rock.oval(base,v(.622*S,(pile+.004)*S,.612*aspect*S),under,5,seed,27,11,rot);
 const B=new Growth(rows.length*(count*crown+fringe*side),true);
 const q=v(),ink=col(0xffffff);
 for(const [i,o] of cells.entries()){
   const others=[],K=i<count?crown:side;
   for(const c of cells){
     if(c===o)continue;
     const x=c.x-o.x,z=c.z-o.z,L=x*x+z*z;
     if(L<r*r*20)others.push([x,z,.5*(L+.527*(o.r*o.r-c.r*c.r))]);
   }
   const angle=draw(0,TAU),offset=B.count;
   const xAxis=Math.cos(angle),zAxis=Math.sin(angle);
   const mirror=draw()<.5?-1:1;
   const centre=p.clone().addScaledVector(ex,S*o.x).addScaledVector(ez,S*o.z).addScaledVector(n,S*o.y);
   const sidewall=.651+.493*o.q*o.q+2.117*smooth(.964,1.19,o.q);
   const tilt=n.clone().addScaledVector(ex,sidewall*o.x).addScaledVector(ez,sidewall*o.z).normalize();
   const baseX=ex.clone().addScaledVector(tilt,-ex.dot(tilt)).normalize(),baseZ=v().crossVectors(tilt,baseX);
   const choice=(pattern===2||pattern===0)&&draw()<.19?2-pattern:pattern;
   const [u0,v0,radii,tissue]=chart[choice];
   const tone=draw(.124,.956);
   const inflate=draw(.814,1.13),mode=draw(0,TAU);
   const sectors=Array.from({length:K},(_,j)=>{
     const az=TAU*j/K,a=mirror*(az-angle+.037*Math.sin(3*az-mode)+.024*Math.sin(5*az+angle));
     const dx=Math.cos(az),dz=Math.sin(az),u=a/TAU;
     const rim=periodic(radii,u),ridge=.01*periodic(tissue,u);
     const limit=boundary(o,others,dx,dz);
     return {dx,dz,x:Math.cos(a),y:Math.sin(a),rim,limit,ridge,
       height:.076*ridge+.018*Math.cos(11*a+mode)+.069*Math.sin(3*a+mode)+.021*Math.cos(7*a-mode)};
   });
   for(let j=0;j<rows.length;j++){
     const [rad,height,coord,strength,ambient]=rows[j];
     const oral=smooth(10,16,j);
     const settled=smooth(.2,.868,rad);
     const bend=smooth(1,5,j)*(1.-.85*smooth(13,18,j));
     for(let k=0;k<K;k++){
       const t=sectors[k],a=sectors[(k+K-1)%K],b=sectors[(k+1)%K];
       const edge=t.limit*.53+(a.limit+b.limit)*.235;
       const shell=mix(o.r,edge,settled);
       let size=rad*shell*(1.017+.026*t.ridge*strength+.481*(t.rim/294-1.)*strength);
       const short=(t.dx*xAxis+t.dz*zAxis)*.581*oral;
       const rise=o.r*(height*inflate*.919+t.height*strength+.031*oral*t.y*t.y);
       q.copy(centre).addScaledVector(baseX,S*(t.dx-short*xAxis)*size).addScaledVector(baseZ,S*(t.dz-short*zAxis)*size)
        .addScaledVector(tilt,S*rise);
       const radius=t.rim*coord*.954;
       ink.setRGB((u0+radius*t.x)/1254,(v0+radius*t.y)/1254,ambient*(.98+.124*t.ridge));
       B.sample(q,ink,12,j/(rows.length-1),S*o.r*bend,choice+tone);
     }
   }
   B.close(offset,K,[Math.round(K*.509),mid],[15,low]);
 }
 const cloud=B.finish(patch.root,patch.shader,'Lobed coral · shared skeleton',136,464,.008,patch.ringIndices);
 patch.stone.push(cloud);
}
