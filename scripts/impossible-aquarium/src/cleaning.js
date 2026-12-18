// Walking feet of the cleaner. Build the chitin and joints once, then
// move each section in a local frame between two adjacent joints.
import * as T from 'three';
import {v,col,put,clamp,PI,mix,smooth} from './base.js';
import {MeshBatch} from './tissue.js';
import {flank,gillEdge,ventY} from './fish.js';

export const sweep=e=>.5+.5*Math.sin(.95*e)+.24*Math.sin(2.31*e);

export function walking(cleaner,material,glass=false){
 const ivory=col(0xffefcf),light=col(0xffb864),tea=col(0xcb5429),ochre=col(0xee8626);
 const batch=new MeshBatch(),legs=[];
 function bone(leg,k,color,rad,tip,cuff=true){
   if(glass){rad*=.812;tip*=.806}
   const offset=batch.count,seed=leg.seed+.116*k;
   const bend=.008*Math.sin(seed*17.);
   batch.tube([v(),v(bend,.137,0),v(.517*bend,.623,0),v(0,.938,0),v(0,1,0)],
     [rad*.83,rad,rad*.787,tip*.937,tip],color,ivory,8,0,8,seed);
   if(cuff){
      batch.oval(v(0,.975,0),v(1.12*tip,.081,1.12*tip),ivory,8,seed,8,6);
      batch.tube([v(0,.85,0),v(0,.902,0)],[tip,tip*1.05],tea,ochre,8,0,8,seed);
   }
   if(k===3&&leg.front){
     // Paired fingers open at the end of the two small forelegs.
     batch.tube([v(0,.049,.0),v(.009,.43,.006),v(.008,.823,.002),v(.004,.966,0)],
       [.0049,.00319,.00174,.00047],light,ivory,8,0,7,seed);
   }
   if(k===2){
     for(let i=0;i<7;i++){
       const h=.26+.075*i;
       batch.tube([v(.0,h,.003),v(.007,h+.042,.014),v(.008,h+.075,.021)],
        [.00081,.00061,.000126],ivory,ivory,8,0,3,seed);
     }
   }
   leg.ranges.push([offset,batch.count]);
 }
 for(const side of [-1,1])for(let j=0;j<5;j++){
   const front=j>2,seed=(j*.223+.171)*side;
   const leg={side,j,front,seed,ranges:[],points:Array.from({length:5},()=>v()),touch:v()};
   legs.push(leg);
   bone(leg,0,ochre,.0101,.0074);
   bone(leg,1,front?ivory:light,.0077,.0059);
   bone(leg,2,front?ivory:light,.0056,.0038);
   bone(leg,3,ivory,.00352,.00047,false);
 }
 const geo=batch.make();
 // Only the joints move, so the bounds can remain constant.
 geo.boundingSphere=new T.Sphere(v(),.606);
 const mesh=put(cleaner.root,geo,material,glass?'Tentacle grips':'Walking and picking limbs');mesh.renderOrder=1;
 const {position,normal}=geo.attributes;
 const rest=position.array.slice(),initial=normal.array.slice();
 position.setUsage(T.DynamicDrawUsage);normal.setUsage(T.DynamicDrawUsage);
 const along=v(),xdir=v(),zdir=v(),base=v(0,0,1),tmp=v();
 function link(range,a,b){
   along.subVectors(b,a);
   const length=along.length();
   along.divideScalar(Math.max(1e-7,length));
   xdir.crossVectors(along,base).normalize();
   zdir.crossVectors(xdir,along).normalize();
   for(let i=range[0];i<range[1];i++){
     const k=3*i;
     tmp.copy(a).addScaledVector(xdir,rest[k]).addScaledVector(along,rest[k+1]*length).addScaledVector(zdir,rest[k+2]);
     position.setXYZ(i,tmp.x,tmp.y,tmp.z);
     tmp.copy(xdir).multiplyScalar(initial[k]).addScaledVector(along,initial[k+1]).addScaledVector(zdir,initial[k+2]).normalize();
     normal.setXYZ(i,tmp.x,tmp.y,tmp.z);
   }
 }
 function fit(leg){
   const {points,ranges}=leg;
   for(let k=0;k<4;k++)link(ranges[k],points[k],points[k+1]);
 }
 function flush(){position.needsUpdate=normal.needsUpdate=true}
 return {fit,flush,legs,mesh};
}

export function stepping(cleaner,tang,material){
 const {fit,flush,legs,mesh}=walking(cleaner,material);
 const shade=tang.uniforms.cleaning.value;
 const tmp=v();
 const local=new T.Quaternion(),inverse=new T.Quaternion(),origin=v(),g=v(),axis=v(),spine=v();
 const size=cleaner.root.scale.x;
 function coat(i,p,r){
   tmp.copy(p).multiplyScalar(size).applyQuaternion(cleaner.q).add(cleaner.p);
   shade[i].set(tmp.x,tmp.y,tmp.z,r);
 }
 function inFish(p){
   return g.copy(p).multiplyScalar(size).applyQuaternion(local).add(origin);
 }
 function update(e,deck,busy){
   const steady=smooth(.915,.998,deck);
   const wiggle=busy*sweep(e);
   if(steady>0){
     local.copy(tang.q).invert();
     origin.subVectors(cleaner.p,tang.p).applyQuaternion(local);
     local.multiply(cleaner.q);inverse.copy(local).invert();
   }
   coat(0,spine.set(.224,.013,0),steady);
   coat(1,cleaner.tail.point(spine.set(-.108,.014,0)),0);
   coat(2,cleaner.tail.point(spine.set(-.412,-.116,0)),0);
   let i=4;
   for(const leg of legs){
     const {side,j,front,seed,points}=leg;
     const [hip,knuckle,knee,foot,toe]=points;
     const s=j/4,period=front?.238-.019*(j-3):.486+.027*j;
     // Opposite feet share a period but remain half a step apart.
     const u=e/period+(front?seed*2.61:j*.311+(side>0?.5:0));
     const phase=u-Math.floor(u),at=e-phase*period;
     const step=smooth(front?.294:.683,1,phase),swing=Math.sin(PI*step);
     const walk=(busy*mix(sweep(at),sweep(at+period),step)-wiggle);
     const pitch=.022*Math.cos(e*(front?7.11:5.41)+8.42*seed);
     // Alternate the picking claw and the patch of scales it searches.
     // Use a continuous offset so the supporting feet stay planted.
     const sweepHeight=front?steady*busy*(.023*Math.sin(.543*e+side)+.013*Math.sin(1.62*e+j)):0;
     const reach=front?.037:.013;
     const lift=swing*(front?.061:.046);
     const x=.076+s*.196;
     hip.set(x,-.007,side*.031);
     knuckle.set(x-.063+.096*s,-.086+.039*s+pitch*.31,side*(.088-.028*s));
     toe.set([-.331,-.179,-.019,.226,.351][j]+.302*walk+pitch*reach*32,-.222+.034*s+sweepHeight,
       side*[.169,.228,.195,.144,.096][j]+.157*walk-.013*Math.sin(11.2*seed+e*4.16));
     if(steady>0){
       // Bracket the slot on the gill cover. The front claw picks the
       // plate while the one behind it works the scales along the edge.
       const p=inFish(toe);
       const line=gillEdge(ventY(p.y/tang.size))*tang.size;
       if(j===4)p.x=Math.max(p.x,line+.0081);
       else p.x=Math.min(p.x,line-.0034);
       p.z=flank(tang,p.x,p.y,true)-.000096;
       p.sub(origin).applyQuaternion(inverse).multiplyScalar(1/size);
       toe.lerp(p,steady);
     }
     leg.lift=lift;
     toe.y+=lift;
     foot.copy(toe);foot.y+=front?.041:.037;foot.x+=front?-.011:.019;
     foot.z+=side*(front?.017:.024);
     knee.lerpVectors(knuckle,foot,.563);
     axis.subVectors(foot,knuckle);
     const bow=Math.sqrt(Math.max(.003,.029-.182*axis.lengthSq()));
     knee.z+=side*bow*(front?.493:.689);
     knee.x+=.021*(2*s-1)+.0091*Math.sin(e*3.64+seed*11.31);
     knee.y+=.057+.011*side+.008*Math.sin(e*5.28+seed);
     if(steady>0)leg.touch.copy(inFish(toe));
     coat(i++,toe,.00193);coat(i++,knee,0);
     fit(leg);
   }
   flush();
 }
 return {update,legs,mesh};
}
