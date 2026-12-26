import * as T from './three.module.min.js';
import {model,group,step,sin,cos,mix,PI} from './shapes.js';
import {balance} from './weight.js';
import {satin,plumeHair} from './coat.js';
import {mantle} from './pelt.js';
import {face} from './features.js';
import {necklace} from './saddlery.js';
import {instinct} from './instinct.js';
import {feelers} from './feelers.js';
const coats={
  luca: {base:'#222129',iris:'#dbc858',accent:'#de9c4a'},
  cosmo:{base:'#1e232b',iris:'#86c79c',accent:'#78dccc'},
  taco: {base:'#241e23',iris:'#b9d76f',accent:'#ec9094'}
};

// A fixed 3D field in rest space, sampled once when the meshes are built.
// Shared coordinates carry patches across the muzzle, toes and haunches.
function grain(x,y,z){
  const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);
  const u=step(0,1,x-a),v=step(0,1,y-b),w=step(0,1,z-c);
  function hash(i,j,k){
    let h=Math.imul(i,374761393)+Math.imul(j,668265263)+Math.imul(k,1442695041);
    h=Math.imul(h^(h>>>13),1274126177);
    return (h^(h>>>16))/2147483648;
  }
  const row=(j,k)=>mix(hash(a,j,k),hash(a+1,j,k),u);
  const layer=k=>mix(row(b,k),row(b+1,k),v);
  return mix(layer(c),layer(c+1),w);
}
const soot=new T.Color(coats.taco.base),rust=new T.Color('#a64a21');
const amber=new T.Color('#eea14d'),swatch=new T.Color();
function tortie(x,y,z){
  const n=k=>grain(x*k+5.8,y*k+1.7,z*k-2.3);
  const coarse=n(14),fine=n(43),fleck=n(104);
  let patch=coarse+.61*fine+.4*fleck;
  // An off-centre copper flash, broken up by smaller dark flecks.
  if(z>.226&&y>.198){
    const blaze=1-step(.008,.039,Math.abs(x+.018+(y-.286)*.36+fine*.019));
    patch+=.75*blaze-.19;
  }
  const edge=step(.045,.224,patch);
  return swatch.copy(rust).lerp(amber,step(-.22,.88,n(26)+fleck*.39)).lerp(soot,1-edge);
}
function fur(id,part){
  if(id!=='taco')return;
  const {x,y,z}=part.position,s=part.scale;
  return v=>tortie(x+s.x*v.x,y+s.y*v.y,z+s.z*v.z);
}
// Each tail is a tapered skin, not a chain of overlapping beads.
function plume(parent,id){
  let path={
    luca:[[0,0,0],[-.051,.112,-.117],[-.135,.197,-.147],[-.169,.297,-.116],[-.105,.336,-.129]],
    cosmo:[[0,0,0],[.024,.08,-.098],[.091,.225,-.157],[.069,.354,-.149],[-.012,.434,-.133],[-.087,.401,-.105]],
    taco:[[0,0,0],[.042,.082,-.086],[.104,.167,-.15],[.146,.295,-.106],[.233,.332,-.082],[.255,.245,-.05]]
  }[id];
  let curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)));
  let geo=new T.TubeGeometry(curve,60,.031,10),points=geo.attributes.position;
  let tip=curve.getPointAt(1),v=new T.Vector3();
  for(let i=0;i<points.count;i++){
    let u=Math.floor(i/11)/60,axis=curve.getPointAt(u);
    v.fromBufferAttribute(points,i).sub(axis)
      .multiplyScalar((1-u*.35)*(id==='cosmo'?1.25:1)).add(axis);
    points.setXYZ(i,...v.toArray());
  }
  geo.computeVertexNormals();
  model(parent,({add,ball})=>{
    const {base}=coats[id],paint=fur(id,parent);
    add(geo,base,0,0,0,1,1,1,[0,0,0],paint);
    plumeHair(add,base,paint,geo,id==='cosmo');
    const r=id==='cosmo'?.0255:.0205;
    ball(base,tip.x,tip.y,tip.z,r,r,r,[0,0,0],paint);
  },satin);
}
export function cat(scene,id,phase,props,reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false){
  const root=group(scene),shade=group(root),hip=group(root),skull=group(hip,0,.292,.204);
  const {accent}=coats[id],legs=[];
  const cosmo=id==='cosmo',luca=id==='luca';
  if(cosmo){skull.scale.set(1.006,.969,.999);root.scale.set(1.057,1.071,1.034)}
  if(luca){skull.scale.set(.936,.989,1.025);root.scale.set(.914,1.015,.977)}
  if(id==='taco'){skull.scale.set(.981,.942,1.017);skull.position.y-=.008}
  const features=face(skull,id,coats[id]),{blink,ears}=features;
  const sense=feelers(skull,props),rest=skull.position.clone();
  for(let s of [-1,1])for(let t of [-1,1]){
    const foot=group(hip,s*(luca?.061:.068),.17,t*.139+(cosmo?.017*s:luca?-.02*s:0));
    legs.push(foot);
  }
  const animateSkin=mantle(id,hip,skull,legs);
  const pendulum=necklace(hip,accent,id,root,reduced);
  const tail=group(hip,0,.207,-.199);
  plume(tail,id);
  root.name=id;
  const habits=instinct(id,root,hip,skull,legs,ears,blink,tail,reduced);
  const weight=balance(root,hip,skull,legs,tail,shade);
  let stride=0,cycle=0,breath=0,urge=0,age=0;
  function light(dt,cam){
    features.light(dt,age,urge,cam);sense(dt,age,urge);
  }
  function pose(t,run=0,watch=0,tailDrop=0,distance=null){
    weight.reset();habits.reset();stride=run;
    let k=t+phase;
    const gait=distance===null?k*2.62:distance/.397;
    cycle=run*sin(gait*2*PI);age=k;
    breath=sin(k*2.221+.245*cos(k*1.05))*.86+.14*cos(k*4.44);
    urge=.116+.089*sin(k*1.15)+.053*run;
    skull.position.copy(rest);hip.rotation.x=0;
    hip.position.y=.0019+.0011*breath+(.0027+.0025*cos(gait*4*PI))*run;
    skull.position.x+=cycle*.006;skull.position.y+=.0021*breath;
    skull.rotation.set(.036+sin(k*1.5)*.052+watch,sin(k*.729)*.245,cos(k*1.299)*.046+(cosmo?.095:luca?-.054:.026));
    const interest=Math.pow(.5+.5*sin(k*1.109),9);
    skull.rotation.z+=(luca?-.11:.167)*interest;
    for(let i=0;i<legs.length;i++){
      const f=legs[i],u=(gait+2-(i>=2?.5:0)-(i%2?.224:0))%1;
      const push=u<.57;
      const reach=push?u/.57:1-step(.57,1,u);
      const angle=Math.asin((reach-.5)*1.23)*run;
      const flight=push?0:sin(PI*(u-.57)/.43)**2*run;
      f.rotation.x=angle;
      f.position.y+=.17*(cos(angle)-1)+.024*sin(angle)+flight*.041;
      f.userData.flight=flight;
    }
    blink.scale.y=.046+(luca?.931:cosmo?.85:.974)*step(.018,cosmo?.234:.151,Math.abs((k%(cosmo?5.79:4.987))-2.964));
    ears[0].rotation.z=.064+Math.pow(.5+.5*sin(k*2.4),16)*.31;
    ears[1].rotation.z=-.075-Math.pow(.5+.5*cos(k*2.07),20)*.31;
    tail.rotation.z=sin(k*(cosmo?1.14:luca?1.82:1.48))*.235+run*.29;
    tail.rotation.x=-.18-tailDrop*1.31;
  }
  function habit(action,t){
    const {sniff,lift,gaze,look}=action;
    urge=Math.min(1,.134+.86*sniff+.68*lift+.183*gaze);
    if(sniff){
      hip.rotation.x=.162*sniff;
      skull.position.y-=.067*sniff;
      skull.position.z+=.032*sniff;
      skull.rotation.x+=sniff*(cosmo?.748:.82);
      skull.rotation.y=sniff*sin(t*5.2)*.143;
      ears[0].rotation.z+=sniff*.21;
      tail.rotation.z-=sniff*.164;
    }
    if(lift||gaze){
      legs[3].rotation.x-=1.31*lift;
      skull.rotation.x+=(.24-.36*gaze)*lift;
      skull.rotation.y+=look*gaze-.147*lift;
      ears[1].rotation.z-=gaze*.27;
    }
  }
  function plant(bed,impact,onBed){
    weight.plant(bed,impact,onBed,stride);
    animateSkin(cycle,breath,pendulum(age,stride,cycle,impact));
  }
  return {root,pose,habit,idle:habits.idle,crouch:habits.crouch,tail,skull,shade,legs,light,plant};
}
