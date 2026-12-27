// A shared space on the parlor rug. Solve contact after the head turn
// and blink, rather than keyframing a gap in front of two neutral heads.
import {vec,PI,step,clamp,sin,cos,mix} from './shapes.js';
import {pileHeight} from './matter.js';
import {tree,stool,chest} from './homestead.js';
import {loaf} from './wake.js';
export const tokens=['greet','brush','spar','wash'];
export const stage=[-.47,-2.218];
export const score={
  greet:['luca','cosmo',5.77],brush:['cosmo','taco',5.81],
  spar:['luca','taco',5.22],wash:['luca','cosmo',8.94]
};
const point=vec(),goal=vec(),Q=vec(),temp=vec(),scratch=vec();
const span=(t,a,b,c,d)=>step(a,b,t)*(1-step(c,d,t));
const cache=new WeakMap();
// Pick vertices on the actual leather, crown and malar pad. Compute
// these once per individual; the three heads aren't interchangeable.
function sites(c){
  if(cache.has(c))return cache.get(c);
  const nose=c.skull.getObjectByName('Nasal leather'),head=c.skull.getObjectByName('Ruff');
  const p=nose.geometry.attributes.position,hide=head.geometry.attributes.position;
  let best=-9;
  const tip=vec(),cheek=vec(),brow=vec();
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),z=p.getZ(i);
    const value=z-.33*Math.abs(x);
    if(value>best){best=value;tip.fromBufferAttribute(p,i).add(nose.position)}
  }
  let rim=-1,top=-1;
  for(let i=0;i<hide.count;i++){
    if(head.geometry.attributes.fibre.getX(i)>0)break;
    const x=hide.getX(i),y=hide.getY(i),z=hide.getZ(i);
    const q=x-42*((y+.009)**2+(z-.021)**2);
    if(q>rim){rim=q;cheek.set(x,y,z)}
    const k=y-77*((x-.003)**2+(z-.031)**2);
    if(k>top){top=k;brow.set(x,y,z)}
  }
  const s={tip,brow,cheek};cache.set(c,s);return s;
}
export const landmark=(c,key,v=vec())=>c.skull.localToWorld(v.copy(sites(c)[key]));
function target(c,x,y,z,weight){
  const bone=c.hip;
  bone.worldToLocal(scratch.set(x,y,z));
  c.skull.position.lerp(scratch,weight);
}
function shift(c,dx,dy,dz,weight){
  c.skull.getWorldPosition(temp);
  target(c,temp.x+dx,temp.y+dy,temp.z+dz,weight);
}
function couple(a,b,key,weight){
  landmark(a,key,point);landmark(b,key,goal);
  Q.subVectors(goal,point).multiplyScalar(.5);
  shift(a,Q.x,Q.y,Q.z,weight);shift(b,-Q.x,-Q.y,-Q.z,weight);
}
function pose(c,time,x,z,dir,pace=0,miles=null){
  c.root.visible=c.shade.visible=true;
  c.root.position.set(x,pileHeight(x,z),z);c.root.rotation.set(0,dir,0);
  c.pose(time,pace,0,0,miles);
  c.skull.rotation.y*=.21;c.skull.rotation.z*=.54;
}
function greet(t,a,b,time,x,z){
  const move=span(t,.039,1.48,4.071,5.714);
  const stepper=sin(PI*move)*.455;
  const lock=span(t,1.342,1.93,3.454,4.204);
  const distance=.646-.339*move;
  for(const [c,d]of [[a,1],[b,-1]]){
    pose(c,time,x-d*distance,z,d*PI/2,stepper,.339*(t<3?move:2-move));
    const nod=lock*(.52+.48*sin(t*5.76+d*.36));
    c.skull.rotation.x=.048+nod*.092;
    c.skull.rotation.z+=.089*d*lock;
    c.skull.position.y-=.009*nod;
    c.ears[d===1?1:0].rotation.y+=d*.19*lock;
    c.blink.scale.y*=1-.739*span(t,2.328+d*.064,2.696,2.946,3.342+d*.11);
    c.skull.userData.fixX=d*.06;
  }
  couple(a,b,'tip',lock);
  return lock;
}
function rub(t,a,b,time,x,z){
  const s=step(.256,5.47,t),pass=.651-1.306*s;
  const side=span(t,.297,1.551,4.257,5.646);
  const press=span(t,1.651,2.019,2.393,2.616);
  // Offset the rib cages for the pass; join the two outer cheeks only
  // while their longitudinal projections meet.
  for(const [c,d]of [[a,1],[b,-1]]){
    pose(c,time,x-pass*d,z+d*(.061+.034*side),d*PI/2,.335*sin(PI*s),1.306*s);
    c.skull.rotation.y=.263*side-.119*step(2.13,3.29,t);
    c.skull.rotation.z-=.294*side;
    c.skull.position.x+=.008*side;
    c.skull.position.y+=.006*side*d;
    c.hip.rotation.z-=.048*side;
    c.blink.scale.y*=1.-.86*span(t,1.63,2.129,2.793,3.211);
    c.tail.rotation.x+=.387*side;
  }
  landmark(a,'cheek',point);landmark(b,'cheek',goal);
  const contact=press*(1-step(.036,.103,Math.abs(point.x-goal.x)));
  // Match Y and Z, but preserve the tangential slide along both coats.
  Q.subVectors(goal,point).multiplyScalar(.5);
  shift(a,0,Q.y,Q.z,contact);shift(b,0,-Q.y,-Q.z,contact);
  return contact;
}
function paw(c,index,x,y,z,s){
  const foot=c.legs[index];
  c.hip.worldToLocal(goal.set(x,y,z));
  const a=1.42158+Math.asin(clamp((goal.y-foot.position.y)/.15472,-.872,.878));
  foot.rotation.x=mix(foot.rotation.x,-a,s);
  foot.position.x=mix(foot.position.x,goal.x,s);
  foot.position.z=mix(foot.position.z,goal.z-.153*sin(a)-.023*cos(a),s);
  foot.userData.flight=s;
}
function play(t,a,b,time,x,z){
  const approach=span(t,.01,.992,4.267,5.204);
  const distance=.646-.321*approach;
  const attacks=[1.614,2.274,3.424,3.875];
  let touch=0;
  for(const [c,d]of [[a,1],[b,-1]]){
    pose(c,time,x-d*distance,z,d*PI/2,.491*sin(PI*approach),.321*(t<3?approach:2-approach));
    const duck=span(t,.712,1.156,1.282,1.446)+span(t,2.652,2.865,3.011,3.229);
    c.crouch(duck*.911);
    c.ears[0].rotation.z+=.17*approach;c.ears[1].rotation.z-=.18*approach;
    c.tail.rotation.z+=.42*sin(9.*t)*approach;
    let swat=0,evade=0;
    for(let i=0;i<attacks.length;i++){
      const delay=attacks[i],parry=(i%2?1:-1)===d;
      const u=t-delay;
      const strike=span(u,parry?-.162:-.228,-.024,.051,.223);
      swat=Math.max(swat,strike);
      if(parry)evade=Math.max(evade,span(u,-.168,-.016,.112,.345));
    }
    c.skull.position.z-=.046*evade+.013*swat;
    c.skull.position.y+=.021*swat;
    c.skull.rotation.y+=.237*evade*d;
    c.skull.rotation.z+=.284*evade*d;
    c.blink.scale.y*=1-.66*evade;
    const angle=.176*swat*d;
    c.hip.rotation.z+=angle;c.hip.position.x+=.009*swat*d;
    paw(c,d>0?1:3,x-.024*d,.214+.041*sin(t*4.312),z+.074,swat);
    touch+=swat*.5;
  }
  return touch;
}
function groom(t,a,b,time,x,z){
  const near=span(t,0,1.444,7.345,8.91);
  const extent=.646-.363*near;
  pose(a,time,x-extent,z,PI/2,.49*sin(PI*near),.363*(t<5?near:2-near));
  pose(b,time,x+extent,z,-PI/2,.49*sin(PI*near),.363*(t<5?near:2-near));
  // Let one animal bow, then reverse roles. Lift the other cat's nose
  // before swapping, so neither muzzle passes through the crown.
  const which=t>4.414,worker=which?b:a,pal=which?a:b;
  const u=t-(which?4.405:.506);
  const ready=span(u,.058,.891,3.089,3.861);
  const cycle=(u+.044)%1.037;
  const lick=span(cycle,.034,.246,.376,.657)*step(.753,.947,ready)*step(.952,.999,near);
  const sweep=span(cycle,.038,.489,.528,.922)*ready;
  pal.skull.position.y-=.062*ready;
  pal.skull.position.z-=.018*ready;
  pal.skull.rotation.x+=.435*ready;
  pal.skull.rotation.y-=.09*ready;
  pal.ears[0].rotation.z+=.367*ready;pal.ears[1].rotation.z-=.314*ready;
  pal.blink.scale.y*=1-.952*ready;
  worker.skull.position.y+=.048*ready;
  worker.skull.position.z-=.002*ready;
  worker.skull.rotation.x+=.366*ready-.286*sweep;
  worker.skull.rotation.y+=.027*ready;
  worker.blink.scale.y*=1.-.523*ready;
  worker.tongue(0,lick);
  if(lick>.031){
    const tongue=worker.skull.getObjectByName('Tongue');
    point.fromBufferAttribute(tongue.geometry.attributes.position,121);
    tongue.localToWorld(point);
    landmark(pal,'brow',goal);Q.subVectors(goal,point);
    const bind=step(.136,.843,lick);
    // Split the final few millimetres between the two necks.
    shift(worker,Q.x*.705,Q.y*.705,Q.z*.705,bind);
    shift(pal,-Q.x*.295,-Q.y*.295,-Q.z*.295,bind);
  }
  return lick;
}
const pairs={greet,brush:rub,spar:play,wash:groom};
export function duet(cast,kind,t,now){
  const [one,two,length]=score[kind],a=cast[one],b=cast[two];
  const value=pairs[kind](Math.min(t,length),a,b,now,...stage);
  return {one,two,length,value};
}
export const favourites={
  luca:[chest[0]+.472,.014,chest[2]+.139, -1.991],
  cosmo:[...stool,-PI/2],taco:[...tree,PI/2]
};
export function claim(c,id,time,age,reduced=false,amount=1){
  const [x,h,z,angle]=favourites[id];
  const t=reduced?0:age,k=reduced?.367:time;
  pose(c,k,x,z,angle);
  c.root.position.y=h;
  if(id==='cosmo'){
    if(amount>.975)c.opening(k,0);
    else c.nest(.346*amount);
    const squint=span(t%6.325,1.62,2.334,2.61,3.215);
    c.blink.scale.y*=1-.925*squint;c.skull.rotation.y+=.166*sin(.873*t);
    c.tail.rotation.z+=.191*cos(.76*t);
  }else if(id==='luca'){
    const notice=span(t%5.939,.633,1.36,2.419,3.226);
    const pat=span(t%5.939,1.364,1.836,2.02,2.455);
    c.skull.rotation.y+=.11+.839*notice+.138*sin(1.24*t);
    c.skull.rotation.x+=.426-.38*notice;
    c.skull.position.y-=.024*(1.-notice);
    c.skull.position.z-=.024*(1.-notice);
    c.ears[0].rotation.y+=.369*notice;
    c.tail.rotation.x+=.409*notice;
    // Hook a paw over the lip of the box when someone gets close.
    paw(c,1,chest[0]+.198,.182,chest[2]+.084,.084+.916*pat);
  }else{
    const doze=span(t%8.639,1.702,2.614,5.554,7.111);
    loaf(c,amount,k);
    c.skull.position.y-=.037*doze*amount;
    c.blink.scale.y*=1.-.958*doze*amount;
    c.skull.userData.sleep=doze*amount;
    c.ears[0].rotation.y-=.164*doze;
  }
}
