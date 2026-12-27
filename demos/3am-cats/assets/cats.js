import * as T from './three.module.min.js';
import {model,group,step,sin,cos,mix,PI,vec,shadow} from './shapes.js';
import {outline} from './outlines.js';
import {balance} from './weight.js';
import {satin,plumeHair} from './coat.js';
import {digitise,shoulderRoll} from './locomotion.js';
import {mantle} from './pelt.js';
import {face} from './features.js';
import {necklace} from './saddlery.js';
import {instinct} from './instinct.js';
import {feelers} from './feelers.js';
const coats={
  luca: {base:'#222129',iris:'#c1b45e',accent:'#de9c4a'},
  cosmo:{base:'#1e232b',iris:'#e0b850',accent:'#78dccc'},
  taco: {base:'#565359',iris:'#b0bd6c',accent:'#ec9094'}
};

import {painter} from './skins.js';
// Continue the pigment field along the caudal vertebrae. Pull back
// from the warm bands as the dark brush narrows at the end.
function fur(id,part){
  if(id!=='taco')return;
  const root=part.position,colour=painter(id,false);
  return v=>colour(root.x+v.x,root.y+.314*v.y+v.z,root.z-v.y+.13*v.z,
    .469*sin(534.*v.y+719.*v.x)*cos(471.*v.z-353.*v.y)-.237);
}
// A ring-based caudal chain. The transported frame avoids the 180° flips
// of a Frenet frame when the tip goes through an inflection. Update the
// one shared surface: window, player and shadow renders see the same tail.
function plume(parent,id,shade,reduced){
  const luca=id==='luca',cosmo=id==='cosmo';
  const length=cosmo?.414:luca?.386:.373;
  const [radius,tip]=outline[id].brush;
  const rings=60;
  const geo=new T.TubeGeometry(new T.LineCurve3(vec(),vec(0,length,0)),rings,radius,10);
  const points=geo.attributes.position;
  for(let i=0;i<points.count;i++){
    const u=Math.floor(i/11)/rings;
    const cap=Math.sqrt(Math.max(.00002,1-Math.pow(step(.934,1,u),2)));
    const ends=1-(1-tip)*step(.494,.976,u);
    const pile=1+.017*sin(24.97*u)+.013*cos(41.13*u+.857);
    const w=(1-.21*u-.149*u*u+.074*(1-step(.029,.21,u)))*cap*ends*pile;
    points.setXYZ(i,points.getX(i)*w,points.getY(i),points.getZ(i)*w);
  }
  geo.computeVertexNormals();
  // The two sides of the tube seam are the same hair bed.
  const smooth=geo.attributes.normal,join=vec(),opposite=vec();
  for(let i=0;i<=rings;i++){
    const a=i*11;
    join.fromBufferAttribute(smooth,a).add(opposite.fromBufferAttribute(smooth,a+10)).normalize();
    smooth.setXYZ(a,join.x,join.y,join.z);smooth.setXYZ(a+10,join.x,join.y,join.z);
  }
  const brush=model(parent,({add})=>{
    const {base}=coats[id],paint=fur(id,parent);
    add(geo,base,0,0,0,1,1,1,[0,0,0],paint);
    plumeHair(add,base,paint,geo,cosmo);
  },satin);
  brush.name='Caudal brush';brush.frustumCulled=false;
  const g=brush.geometry,p=g.attributes.position,n=g.attributes.normal;
  const rest=p.clone(),original=n.clone();
  g.setAttribute('bristle',rest);
  p.setUsage(T.DynamicDrawUsage);n.setUsage(T.DynamicDrawUsage);
  const joint=new Uint8Array(p.count),fraction=new Float32Array(p.count);
  for(let k=0;k<p.count;k++){
    const v=Math.min(rings-.0001,Math.max(0,rest.getY(k)/length*rings));
    joint[k]=Math.floor(v);fraction[k]=v-joint[k];
  }
  const palette=new Float32Array(12*(rings+1));
  const tangent=vec(),side=vec(),up=vec(),old=vec(),location=vec(),transport=new T.Quaternion();
  const unturn=new T.Quaternion(),orient=new T.Quaternion(),at=vec();
  // The skeleton clears the fabric; long guard hairs can still brush
  // over seams. Cache only the occupied part of a local 8 mm lattice.
  const clothInv=new T.Matrix4();
  let grid;
  function comb(bed,actor){
    if(!grid)grid=new Float32Array(160*160);else grid.fill(0);
    const ox=actor.position.x-.64,oz=actor.position.z-.64;
    const fringe=actor.position.z<0?.025:.0021;
    const sample=(a,b)=>{
      const i=a+b*160;
      return grid[i]||(grid[i]=bed.height(ox+a*.008,oz+b*.008));
    };
    brush.updateWorldMatrix(true,false);
    const m=brush.matrixWorld.elements,inv=clothInv.copy(brush.matrixWorld).invert().elements,Q=p.array;
    for(let j=0;j<Q.length;j+=3){
      const x=Q[j],y=Q[j+1],z=Q[j+2];
      const h=m[1]*x+m[5]*y+m[9]*z+m[13];
      const X=m[0]*x+m[4]*y+m[8]*z+m[12],Z=m[2]*x+m[6]*y+m[10]*z+m[14];
      const a=(X-ox)*125,b=(Z-oz)*125,k=Math.floor(a),l=Math.floor(b);
      if(k<0||l<0||k>=159||l>=159)continue;
      const low=mix(sample(k,l),sample(k+1,l),a-k);
      const high=mix(sample(k,l+1),sample(k+1,l+1),a-k);
      if(h>mix(low,high,b-l)+fringe)continue;
      // Use the triangle itself at contact; avoid sampling a high spot
      // on the other side of the upholstery piping by interpolation.
      const lift=bed.height(X,Z)+.00032-h;
      if(lift<=0)continue;
      Q[j]+=inv[4]*lift;Q[j+1]+=inv[5]*lift;Q[j+2]+=inv[6]*lift;
    }
  }
  const patches=Array.from({length:5},()=>shadow(shade,.161,.18));
  const style=luca?1:cosmo?-1:1;
  const root=parent.parent,probe=vec(),cloth=vec();
  return (time,pace,cycle,sitting,onBed,strideAngle,bed)=>{
    const t=reduced?0:time;
    const lift=parent.rotation.x+.18;
    const nesting=root.parent.userData.nest||0;
    const place=root.parent.position;
    const tower=place.x< -2.41&&place.x> -3.63&&Math.abs(place.z+1.058)<.36&&place.y>.3;
    const flick=Math.pow(.5+.5*sin(1.37*t+style),13)*sin(9.1*t);
    const listen=Math.pow(.5+.5*cos(t*.876+2.37),4);
    const tipWave=(.378*sin(t*2.31)+.83*flick);
    const sway=reduced?0:parent.rotation.z;
    // The unwound, seated brush follows the floor by the hocks rather
    // than clipping through the cushion. Keep this floor in root space.
    if(sitting)parent.position.set(0,.137,-.1455);
    else parent.position.set(.0035*cycle,.235+.003*cycle+.0081*pace,-.1768);
    orient.copy(root.quaternion).multiply(parent.quaternion);
    unturn.copy(orient).invert();
    at.copy(parent.position).applyQuaternion(root.quaternion).add(root.position);
    old.set(0,1,0);side.set(1,0,0);location.set(0,0,0);
    for(let j=0;j<=rings;j++){
      const u=j/rings;
      const wave=sin((luca?1.57:cosmo?.873:1.244)*t-2.518*u);
      const base=step(.052,.613,u);
      const end=step(.666,1,u);
      let x,y,z;
      if(sitting){
        const curl=3.17*step(.015,.623,u)+.503*end+.18*end*tipWave;
        x=-sin(curl);y=-.233+.26*step(.0,.34,u)+.115*end*(.38+wave);z=-cos(curl);
      }else{
        const drop=(cosmo?-.212+.31*base:luca?.069+.26*base:.223)-
          (cosmo?.38:.19)*pace+.66*lift;
        const rise=(cosmo?.42:luca?1.01:1.193)*base;
        const dip=(cosmo?.283:luca?1.61:1.51)*end;
        const alt=drop+rise+dip+.175*wave*base+.21*listen*base+.34*end*flick;
        x=style*(.136+.27*sin(3.17*u-.75)+.34*wave)*base+
          u*(sway+.32*pace*cycle)+(style*.213+tipWave)*end;
        // In motion the brush runs back along the spine before it
        // sinks, describing a delayed S as weight changes sides. In
        // company the tip can still flag and hook independently.
        const trail=step(.072,.691,pace);
        // The shallow rise after the low point is 7% of the hip
        // height in the walking reference. A balance wave travels
        // down the brush: the tip should not reverse with the pelvis.
        const drive=pace*sin(strideAngle-2.19*u-.317*base);
        const hook=step(.783,.993,u);
        const curl=cosmo?.751:luca?.691:.766;
        const lead=cosmo?-.345:luca?-.323:-.283+.063*(1-step(.531,.734,u));
        const sag=lead-.162*base+.037*drive+(curl+.063*tipWave)*step(.493,.938,u)+
          wave*(.055+.039*base)+.102*end*flick+
          (luca?.126:cosmo?.238:.318)*hook*(.895+.105*sin(3.407*t-.431));
        const elevation=mix(alt,sag,trail);
        x=mix(x+style*(cosmo?.196:.36)*base,x*.47+.119*sin(5.41*t-3.81*u)*base+.159*(drive-cycle)*u,trail);
        y=sin(elevation);z=-cos(elevation);
        if(cosmo){x-=(.24*base+.26*sin(t*.638)*base)*(1.-.62*trail);z+=.53*end*(1.-trail)}
      }
      if(nesting>0){
        // Turn near the hip, before the tuft reaches the chair back.
        const turn=(luca?1:-1)*(.488+2.486*step(.028,.688,u));
        x=mix(x,sin(turn),nesting);
        z=mix(z,-cos(turn),nesting);
        const coil=onBed?-.701+.734*step(.15,.652,u):-1.882+1.899*step(.124,.506,u);
        y=mix(y,coil+.074*tipWave*end,nesting);
      }
      if(tower){
        // Bend through the open centre of the cubby. A straight tail
        // here hits the sisal post or the underside of the next shelf.
        const fold=1.-step(-3.12,-2.652,place.x);
        const tuck=fold*nesting;
        x=mix(x,-.25-.814*step(.26,.64,u)+1.165*step(.563,.82,u),tuck);
        z=mix(z,-.586+1.786*step(.057,.311,u),tuck);
        y=mix(y,-1.831+1.84*step(.131,.411,u),tuck);
        const gap=1.005-place.y-at.y-location.y;
        if(y>0&&gap<.064){
          const curl=1.-step(.002,.064,gap);
          z+=.79*curl;y=mix(y,-.32,curl);
        }
        const rear=place.x+at.z+location.z+3.628;
        if(z<0&&rear<.058){
          const deflect=1.-step(.002,.058,rear);
          z=mix(z,.281,deflect);y-=.439*deflect;
        }
      }
      tangent.set(x,y,z).normalize();
      if(j>0){
        let ground=.0182+.0051*(1-u);
        if(onBed&&nesting>.02){
          // Search along the next section, in the actual cloth frame.
          // Start lifting before a ridge instead of projecting the tip
          // vertically and thereby stretching the bones.
          const actor=root.parent;
          let lift=-1.;
          for(let look of [1,4,9]){
            const arc=look*length/rings;
            probe.copy(location).add(at).addScaledVector(tangent,arc);
            // The edge on the uphill side can meet a quilt fold before
            // the centre of the brush. Sample its width in actor space.
            const R=radius*(1.18-.356*u)+.0043;
            const offset=R*.684/Math.max(.35,Math.hypot(tangent.z,tangent.x));
            const sides=look===1?1:0;
            for(let k=-sides;k<=sides;k++){
              cloth.set(probe.x-k*offset*tangent.z,probe.y,probe.z+k*offset*tangent.x);
              cloth.applyMatrix4(actor.matrixWorld);
              const gap=bed.height(cloth.x,cloth.z)+R*(k===0?1:.842)-cloth.y;
              lift=Math.max(lift,tangent.y+gap/arc);
            }
          }
          const pitch=Math.min(.894,Math.max(tangent.y,lift))*nesting+(1.-nesting)*tangent.y;
          const width=Math.sqrt((1-pitch*pitch)/Math.max(.000001,1.-tangent.y*tangent.y));
          tangent.x*=width;tangent.z*=width;tangent.y=pitch;
          ground=-.349;
        }
        const space=at.y+location.y-ground;
        if(tangent.y<0&&space<.04){
          const pitch=tangent.y*step(.0003,.04,space);
          const width=Math.sqrt((1-pitch*pitch)/Math.max(.000001,1-tangent.y*tangent.y));
          tangent.x*=width;tangent.z*=width;tangent.y=pitch;
        }
        location.addScaledVector(tangent,length/rings);
      }
      tangent.applyQuaternion(unturn);
      transport.setFromUnitVectors(old,tangent);
      side.applyQuaternion(transport).normalize();
      up.crossVectors(side,tangent).normalize();
      old.copy(tangent);
      const slot=12*j;
      side.toArray(palette,slot);tangent.toArray(palette,slot+3);up.toArray(palette,slot+6);
      up.copy(location).applyQuaternion(unturn).toArray(palette,slot+9);
      if(j>0&&j%12===0){
        const blur=patches[j/12-1],h=at.y+location.y;
        blur.visible=!onBed&&h<.14;
        blur.position.set(at.x+location.x,.00215,at.z+location.z);
        blur.material.opacity=.54*(1-step(.022,.14,h));
      }
    }
    const pos=rest.array,normal=original.array,P=p.array,N=n.array;
    for(let i=0,k=0;i<p.count;i++,k+=3){
      const b=joint[i]*12,r=fraction[i],s=1-r;
      const x=pos[k],z=pos[k+2],y=pos[k+1]-Math.min(length,Math.max(0,pos[k+1]));
      for(let a=0;a<3;a++){
        const j=b+a;
        const X=palette[j]*s+palette[j+12]*r;
        const Y=palette[j+3]*s+palette[j+15]*r;
        const Z=palette[j+6]*s+palette[j+18]*r;
        P[k+a]=X*x+Y*y+Z*z+palette[j+9]*s+palette[j+21]*r;
        N[k+a]=X*normal[k]+Y*normal[k+1]+Z*normal[k+2];
      }
    }
    if(onBed&&nesting>.04)comb(bed,root.parent);
    p.needsUpdate=n.needsUpdate=true;
  };
}
export function cat(scene,id,phase,props,reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false){
  const root=group(scene),shade=group(root),hip=group(root),skull=group(hip,0,.292,.204);
  const {accent}=coats[id],legs=[];
  const cosmo=id==='cosmo',luca=id==='luca';
  if(cosmo){skull.scale.set(.975,1.016,.991);root.scale.set(1.057,1.071,1.034)}
  if(luca){skull.scale.set(.992,.95,1.006);root.scale.set(.914,1.015,.977)}
  if(id==='taco'){skull.scale.set(.976,1.004,.987);skull.position.y-=.008}
  const features=face(skull,id,coats[id],reduced),{blink,ears}=features;
  root.name=id;
  const sense=feelers(skull,props),rest=skull.position.clone();
  for(let s of [-1,1])for(let t of [-1,1]){
    const foot=group(hip,s*(luca?.061:.068),.17,t*.139+(cosmo?.017*s:luca?-.02*s:0));
    legs.push(foot);
  }
  const animateSkin=mantle(id,hip,skull,legs,props,reduced);
  const pendulum=necklace(hip,accent,id,root,reduced);
  const tail=group(hip,0,.245,-.204);
  const caudal=plume(tail,id,shade,reduced);
  const habits=instinct(id,root,hip,skull,legs,ears,blink,tail,reduced);
  const weight=balance(root,hip,skull,legs,tail,shade);
  let sitting=false,stride=0,cycle=0,breath=0,urge=0,age=0,miles=-1,strideTime=0,strideAngle=0;
  function light(dt,cam){
    features.light(dt,age,urge,cam);sense(dt,age,urge);animateSkin.brush(dt,sitting);
  }
  function pose(t,run=0,watch=0,tailDrop=0,distance=null){
    weight.reset();habits.reset();stride=run;sitting=false;root.userData.nest=0;
    let k=t+phase;
    skull.userData.fixX=skull.userData.fixY=skull.userData.sleep=0;
    skull.userData.reaction=null;
    // The limb covers the *same distance backwards* as the animal
    // travels forwards during support. pace controls step frequency and
    // lift, not the amount of ground that slips away under a planted pad.
    const moving=distance!==null;
    const speed=Math.min(1,Math.max(0,run));
    const length=.397*(.581+.419*speed);
    const rhythm=moving?length*root.scale.z:.397;
    if(moving){
      const delta=distance-miles;
      if(miles<0||delta<0||delta>.212)strideTime=distance/rhythm;
      else strideTime+=delta/rhythm;
      miles=distance;
    }else miles=-1;
    const gait=moving?strideTime:k*2.62;
    // Shift from a four-beat walk towards paired diagonal support.
    const trot=step(.688,.997,speed);
    const support=.619+.023*(1-speed)-.109*trot;
    const sweep=moving?length*support/.1689*step(.017,.212,speed):1.305*speed;
    strideAngle=gait*2*PI;cycle=run*sin(strideAngle);age=k;
    breath=sin(k*2.221+.245*cos(k*1.05))*.86+.14*cos(k*4.44);
    urge=.116+.089*sin(k*1.15)+.053*run;
    skull.position.copy(rest);
    const shoulder=shoulderRoll(gait-.047)*run;
    const rise=cos(gait*4*PI-.482)*run;
    hip.rotation.set(.012*trot*run*(rise+.24*cycle),.033*shoulder,.029*cycle);
    hip.position.x=.0032*shoulder;
    hip.position.y=.0019+.0011*breath+.00281*run-(.00307+.00113*trot)*rise;
    hip.position.z=.0026*trot*rise;
    skull.position.x-=.0043*cycle;skull.position.y+=.0021*breath+.00174*rise;
    // Lower the occiput between the shoulder blades while looking
    // ahead. The muzzle travels forward rather than describing a bow.
    const carry=step(.065,.551,speed);
    const crouch=carry*(1-.447*step(.18,.56,watch));
    skull.position.y-=crouch*((cosmo?.044:luca?.038:.036)+.004*trot+.0016*rise);
    skull.position.z+=crouch*(.031+.003*trot+.0026*rise);
    skull.position.x+=.00289*crouch*shoulder;
    skull.position.y-=(1.-carry)*(cosmo?.002:.0056);
    skull.position.z+=(1.-carry)*(cosmo?.0036:.0083);
    const pause=(k+2.6*sin(.27*k+phase))%9.7;
    const glance=step(2.74,2.95,pause)*(1-step(3.61,4.2,pause));
    const watchSide=(.107*sin(.754*k+.479*sin(1.119*k))+.186*glance*(cosmo?-1:1))*(1-.71*run);
    skull.rotation.set(.036+sin(k*1.49)*.032+watch+.011*rise+.076*crouch,
      watchSide-.021*shoulder,cos(k*1.26)*.032+(cosmo?.027:luca?-.023:.006)-.012*cycle);
    const interest=Math.pow(.5+.5*sin(k*1.109),9);
    skull.rotation.z+=(luca?-.062:.079)*interest;
    for(let i=0;i<legs.length;i++){
      const f=legs[i],u=(gait+2-(i>=2?.5:0)-(i%2?.227+.255*trot:0))%1;
      const push=u<support;
      const sign=i<2?-1:1;
      const swingArc=push?0:(u-support)/(1-support);
      const reach=push?u/support:1-digitise(swingArc,i%2,trot,0);
      f.userData.pitch=push?0:digitise(swingArc,i%2,trot,2);
      const angle=Math.asin((reach-.5)*sweep);
      const flight=push?0:Math.min(1,digitise(swingArc,i%2,trot,1))*speed;
      f.userData.follow=moving;f.userData.fold=0;
      f.rotation.x=angle;
      f.userData.stepAngle=angle;f.userData.swingArc=swingArc;
      // Bring the feet towards the centreline under the breast. On a
      // stride the toes pass closer together than the raised hocks.
      const narrow=(i%2?.0143:.0089)+run*(i%2?.016:.014);
      f.position.x-=sign*narrow;
      f.position.z+=.018*(1-cos(angle))+(i%2?.008:-.009)*carry;
      f.position.y+=.17*(cos(angle)-1)+.024*sin(angle)+flight*.041;
      f.userData.flight=flight;
    }
    const eyelid=(k%(cosmo?5.79:4.987))-2.964;
    const fall=eyelid<0?.133:cosmo?.289:.22;
    const sleepy=step(.061,.81,Math.sin(k*.326-2.477))*(1-carry);
    const awake=(luca?.871:cosmo?.945:.914)-sleepy*.127+.024*breath;
    blink.scale.y=.046+awake*step(.018,fall,Math.abs(eyelid));
    const flick=Math.pow(.5+.5*sin(k*2.13+.728*cos(k*1.634)),26);
    const answer=Math.pow(.5+.5*cos(k*1.59+.614*sin(k*1.19)),27);
    ears[0].rotation.z=.042+.281*flick+.028*glance;
    ears[1].rotation.z=-.053-.223*answer-.035*glance;
    ears[0].rotation.x=.061-.153*flick-.039*rise;
    ears[1].rotation.x=.026-.128*answer-.028*rise;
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
  function opening(t,turn){
    // Interrupted, not posed for a photograph. Luca checks the faint
    // movement, Cosmo stays on her haunches, Taco studies the sill.
    const k=reduced?0:t;
    const listen=step(.09,.68,k%11.8)*(1-step(1.16,1.63,k%11.8));
    const reply=step(.8,1.04,k%11.8)*(1-step(1.98,2.44,k%11.8));
    const attention=cosmo?reply:luca?listen:.42*listen;
    const idle=reduced?0:sin(.676*k+phase+.29*sin(k*.46));
    const acting=root.userData.mood;
    const occupied=Math.max(acting?.groom||0,acting?.stretch||0,acting?.lick||0);
    const weight=1-occupied;
    skull.rotation.y=skull.rotation.y*occupied+weight*(-turn*.85+.133*idle+.216*attention);
    skull.rotation.z*=.773;
    skull.rotation.z+=weight*(luca?-.052:cosmo?.029:.044)*attention;
    skull.rotation.x=mix(skull.rotation.x,cosmo?.101:luca?-.007:-.052,weight*.683)-.079*attention;
    skull.position.y+=weight*(.007*attention+(luca?-.008:0));
    urge=.236+.579*attention;
    if(cosmo){
      sitting=true;hip.rotation.x=-.575;hip.position.z=.099;
      hip.position.y=.0002;
      skull.rotation.x+=.575;
      skull.rotation.y-=.111+.144*listen-.196*reply;
      skull.position.x+=.0036*(reply-listen);
      skull.rotation.z+=.054*reply;
      // The chin lifts a little a beat after the near ear.
      ears[0].rotation.y-=.23*listen;
      ears[1].rotation.z+=.114*reply;
      blink.scale.y*=1-.133*reply;
    }else if(luca){
      const lift=weight*(.092+.908*listen);
      legs[3].userData.fold=.899*step(.316,.868,lift);
      legs[1].position.z+=.014*weight;legs[2].position.z-=.018*weight;
      hip.rotation.z+=.049*lift;
      legs[3].rotation.x-=.546*lift;
      legs[3].position.x-=.009*lift;
      legs[3].position.y+=.015*lift;
      skull.position.x-=.009*lift;
      tail.rotation.x-=.35*attention;
    }else{
      const peer=step(2.27,2.86,k%11.8)*(1-step(3.14,3.815,k%11.8));
      // Taco waits slightly lower, ready to pounce. Leave one paw
      // forward under the eyes and transfer weight back onto the hips.
      const stalk=weight*(.617+.275*peer-.203*attention);
      hip.rotation.x+=.12*stalk;hip.position.y-=.0144*stalk;
      skull.rotation.x-=.087*stalk;skull.position.z+=.021*stalk;
      legs[1].position.z+=.055*stalk;legs[3].position.z-=.018*stalk;
      legs[0].position.z-=.019*stalk;legs[2].position.z+=.026*stalk;
      skull.rotation.y-=.291*weight*peer;
      skull.rotation.x+=.217*weight*peer;
      skull.position.z+=.021*weight*peer;
      tail.rotation.x-=.498+.237*peer;
    }
  }
  function nest(amount){
    root.userData.nest=amount;
    hip.position.y-=amount*.115;
    hip.rotation.x-=.071*amount;
    skull.position.y-=.016*amount;
    skull.rotation.x+=.086*amount;
    for(let i=0;i<4;i++){
      const f=legs[i],side=i<2?-1:1;
      f.position.z+=amount*(i%2?.012:.054);
      f.position.x-=amount*side*(i%2?(id==='taco'?.028:.023):.028);
      f.rotation.x*=1.-amount;
    }
    tail.rotation.x+=amount*.617;
    tail.rotation.z-=amount*.462;
  }
  function plant(bed,impact,onBed){
    if(sitting)weight.rest();else weight.plant(bed,impact,onBed,stride);
    caudal(age,stride,cycle,sitting,onBed,strideAngle,bed);
    animateSkin(cycle,breath,pendulum(age,stride,cycle,impact),onBed?0:stride,sitting);
    pendulum.mount();
  }
  return {root,pose,opening,habit,blink,nest,tongue:habits.tongue,hip,ears,idle:habits.idle,crouch:habits.crouch,tail,skull,shade,legs,light,plant};
}
