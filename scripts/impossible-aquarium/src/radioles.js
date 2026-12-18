// A pair of oppositely wound branchial crowns. Angles along a whorl,
// the pigment rings on a radiole and its two rows of lateral pinnules
// all survive a change in viewing distance. Dimensions are fractions
// of the adult plume height. The operculum has a separate moving stalk.
import * as T from 'three';
import {v,up,rng,TAU,smooth} from './base.js';
import {frame} from './growth.js';

export function branchiae(level){
 const pos=[],nrm=[],guide=[],index=[];
 const R=rng(87213),C=Math.cos,S=Math.sin;
 const quality=level>=2,finest=level===3;
 const pairCount=[0,0,11,23][level];
 const sides=[3,3,4,6][level];
 const count=[27,93,152,224][level];
 function add(q,n,kind,t,tip,light){
   const i=pos.length/3;
   pos.push(q.x,q.y,q.z);nrm.push(n.x,n.y,n.z);
   guide.push(kind,t,tip,light);
   return i;
 }
 function connect(a,b,sides){
   for(let j=0;j<sides;j++){
     const k=(j+1)%sides;
     index.push(a+j,b+j,b+k,a+j,b+k,a+k);
   }
 }
 const radial=v(),point=v();
 function ring(p,x,y,r,h,segments,kind,t,tip,light,rough=0){
    const i=pos.length/3;
    for(let j=0;j<segments;j++){
       const u=TAU*j/segments;
       radial.copy(x).multiplyScalar(C(u)).addScaledVector(y,S(u));
       point.copy(p).addScaledVector(radial,r*(1.+rough*(.7*S(11*u)+.3*C(7*u))));
       radial.addScaledVector(up,h).normalize();
       add(point,radial,kind,t,tip,light);
    }
    return i;
 }
 function line(a,b,ra,rb,kind,t,tip,end,ao,glint=ao,segments=sides){
    const [x,y]=frame(v().subVectors(b,a).normalize());
    const start=ring(a,x,y,ra,0,segments,kind,t,tip,ao);
    const stop=ring(b,x,y,rb,0,segments,kind,t,end,glint);
    connect(start,stop,segments);
 }
 const x=v(1),z=v(0,0,1),resolution=[8,12,26,46][level];
 function lip(rows,k){
    let prev;
    for(const [r,h,angle,ao,mark,rough] of rows){
       const i=ring(v(0,h,0),x,z,r,angle,resolution,k,mark,r,ao,rough);
       if(prev!==undefined)connect(prev,i,resolution);
       prev=i;
    }
 }
 // A bored collar with an overhanging calcified lip and a dark lumen.
 lip([[.211,-.109,.0,.516,.012,.126],[.178,.037,.02,.741,.239,.103],
   [.164,.091,.22,.946,.551,.089],[.157,.098,.234,.731,.591,.093],
   [.154,.122,.89,1.,.793,.067],[.126,.124,1.36,.92,.946,.056],
   [.119,.104,-.41,.37,.972,.034],[.097,.073,-.64,.09,.989,.02],[.0,.063,-1,.062,1.]],0);
 // The lid pivots about the front of the mouth during withdrawal.
 lip([[.002,-.033,-1.,.447,0],[.104,-.023,-.23,.563,.22,.012],
    [.144,.001,.12,.848,.52,.021],[.14,.022,.491,1,.611,.044],
    [.123,.035,1,.908,.714,.039],[.106,.022,1.4,.688,.81,.022],
    [.068,.046,1.72,.898,.94],[.001,.053,1.66,.874,1]],1);
 if(quality){
   for(let j=-1;j<=1;j+=2){
     const base=v(.038*j,.023,.019),fork=v(.044*j,.101,.007);
     line(base,fork,.022,.016,1,.84,.126,.097,.634,.863);
     line(fork,v(.078*j,.174,-.039),.016,.0019,1,.877,.091,.016,.789,1.);
     line(fork,v(.012*j,.141,-.047),.011,.0012,1,.866,.082,.013,.868,1.);
     line(fork,v(.084*j,.119,.037),.01,.001,1,.829,.084,.04,.724,.955);
   }
   for(let j=0;j<13;j++){
     const a=TAU*(j+.24)/13;
     line(v(.105*C(a),.022,.105*S(a)),v(.115*C(a),.048+.027*C(a),.115*S(a)),.0061,.001,1,.76,.089,.044,.88,.933,4);
   }
 }
 const q=v(),tip=v(),base=v(),end=v(),barb=v(),width=v(),a=v(),b=v(),axis=v(),N=v();
 for(const side of [-1,1]){
   // Lay out the two cones on a shallow V. Each shaft curves out
   // and up from the helical gill. Inner radioles are shorter.
   const sign=side<0?-.016:.034;
   const turns=4.62+sign+.09*side;
   function spiral(t,p,dir){
     const ang=TAU*(t*turns+.219+sign);
     dir.set(side*C(ang),0,S(ang));
     p.set(side*(.124+.192*Math.pow(t,.418)+sign*t+.013*C(6.2*t)),.165+(.71+sign)*t,-.071+.116*t+.037*S(5.7*t));
     return p.addScaledVector(dir,.018+.078*Math.pow(1.-t,.842));
   }
   const core=[27,61,137,217][level],prev=v();
   for(let j=0;j<=core;j++){
      const t=j/core;
      spiral(t,q,axis);
      if(j>0)line(prev,q,.023+.038*(1.-t),.023+.039*(1.-t),2,t,.097,.121,.526+.241*t);
      prev.copy(q);
   }
   line(v(0,.078,-.013),v(side*.151,.198,-.052),.092,.064,2,0,.063,.141,.354,.619);
   for(let j=0;j<count;j++){
      const f=(j+.5)/count,t=1.-Math.pow(1.-f,1.285);
      const g=R(-.023,.028),s=1.-t;
      spiral(t,base,axis);
      const toward=smooth(.29,1.,-axis.x*side)*smooth(.613,.015,t);
      const spread=(.063+.234*Math.pow(s,.582)+g)*(1.-toward*.829);
      const lift=.136+.12*s+.847*g;
      const thickness=[.046,.025,.0146,.0094][level]*(.503+.496*Math.sqrt(s));
      const curl=R(.029,.067)*side;
      const across=v(-axis.z,0,axis.x);
      const jitter=R(.851,1.054);
      function shaft(u,q){
        return q.copy(base).addScaledVector(axis,spread*(u+.214*u*(1.-u)))
          .addScaledVector(up,lift*u*(.527+.473*u))
          .addScaledVector(across,u*curl*(2.-u));
      }
      const segments=[1,3,5,8][level];
      let last;
      for(let j=0;j<=segments;j++){
         const u=j/segments;
         shaft(u,q);
         a.copy(axis).multiplyScalar(spread*(1.214-.428*u)).addScaledVector(up,lift*(.527+.946*u)).normalize();
         N.crossVectors(across,a).normalize();
         const i=ring(q,N,across,thickness*(.994-.494*u-.314*smooth(.851,1.,u)),0,sides,2,t,u,
          jitter*(.552+.348*u+.119*t));
         if(j>0)connect(last,i,sides);
         last=i;
      }
      // The dense barb bases form a narrow, tapering fan. Keeping
      // this part continuous prevents subpixel gaps from strobing in
      // a camera move. The delicate tips and margins are individual.
      if(level>=1){
         let last;
         for(let k=0;k<=segments;k++){
            const u=k/segments;
            shaft(u,q);
            a.copy(axis).multiplyScalar(spread*(1.214-.428*u)).addScaledVector(up,lift*(.527+.946*u)).normalize();
            N.crossVectors(across,a).normalize();
            const extent=(.018+.015*s)*(.628+.372*S(Math.PI*u))*(1.-smooth(.66,1.03,u)*.891);
            const light=(.586+.31*u+.091*t)*jitter;
            const j=add(b.copy(q).addScaledVector(across,-extent),N,3,t,u,light);
            add(b.copy(q).addScaledVector(across,extent),N,3,t,u,light);
            if(k)index.push(last,last+1,j,j,j+1,last+1);
            last=j;
         }
      }
      if(!pairCount)continue;
      const feathers=Math.max(5,Math.round(pairCount*(.62+.38*s)));
      for(let k=0;k<feathers;k++)for(const side of [-1,1]){
         const u=(k+.4+.184*side)*.841/feathers+.119;
         shaft(u,q);shaft(u+.023,tip);
         a.subVectors(tip,q).normalize();
         N.crossVectors(across,a).normalize();
         const extent=R(.043,.067)*(.647+.366*s)*(.501+.533*S(Math.PI*u))*(1.-.4*toward);
         end.copy(q).addScaledVector(a,extent*.541).addScaledVector(across,side*extent).addScaledVector(N,extent*R(.261,.887));
         barb.lerpVectors(q,end,.501).addScaledVector(N,.173*extent);
         width.copy(a).addScaledVector(across,-.26*side).normalize().multiplyScalar(thickness*(finest?.836:.967));
         const ao=jitter*(.591+.417*u+.139*t);
         const start=add(q,N,3,t,u,ao*.85);
         add(b.subVectors(barb,width),N,3,t,u-.012,ao);
         add(b.addVectors(barb,width),N,3,t,u+.012,ao);
         add(end,N,3,t,u+.067,ao*1.126);
         index.push(start,start+1,start+2,start+2,start+1,start+3);
      }
   }
 }
 const g=new T.BufferGeometry();
 g.setIndex(index);
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(nrm,3));
 g.setAttribute('plume',new T.Float32BufferAttribute(guide,4));
 return g;
}
