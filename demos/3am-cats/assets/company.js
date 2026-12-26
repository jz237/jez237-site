import * as T from './three.module.min.js';
import {PI,wrap,bearing,sin,cos,vec,step,damp,clamp} from './shapes.js';
import {roomAt} from './walk.js';
import {habits} from './habits.js';
export function household(cast,walk,night,audio,scene){
  const routines=habits(scene,walk,night);
  const cats=Object.entries(cast).map(([id,c])=>({id,c,pace:0,hello:-100,to:null,angle:null}));
  const body=new T.Sphere(vec(),.165),hit=vec();
  // Give the player priority over a companion's trip to the kitchen.
  function aside(b,p,mate){
    let go=null,best=-1,angle=bearing(p.x-b.x,p.z-b.z);
    for(let i=0;i<10;i++){
      const a=angle+(.5+i%5*.226)*(i<5?PI:-PI);
      const x=sin(a),z=-cos(a);
      let reach=0;
      for(let l=1;l<=8;l++){
        let dx=b.x+x*l*.083,dz=b.z+z*l*.083;
        if(!walk.clear(dx,dz,.041)||roomAt(dx,dz)!==roomAt(b.x,b.z))break;
        if(cats.some(({id})=>{
          let other=walk.feet[id];
          return id!==night.cat&&id!==mate&&!other.ledge&&Math.hypot(dx-other.x,dz-other.z)<.448;
        }))break;
        reach=l*.083;
      }
      let score=reach*(.8+.58*Math.abs(sin(a-angle)));
      if(score>best&&reach>.236){best=score;go={x:b.x+x*reach,z:b.z+z*reach}}
    }
    return go;
  }
  function tick(dt,t,cam){
    let p=walk.p;
    for(let m of cats){
      let {c,id}=m,b=walk.feet[id];
      if(id===night.cat){
        routines.tick(id,dt,cam,false);
        c.root.visible=false;m.to=m.angle=null;m.pace=0;continue;
      }
      const d=Math.hypot(b.x-p.x,b.z-p.z);
      const x0=b.x,z0=b.z;
      const same=roomAt(b.x,b.z)===roomAt(p.x,p.z);
      const attention=same?1-step(.96,2.257,d):0;
      const low=same&&!walk.jumping&&!p.ledge&&!b.ledge;
      if(low&&d<.88&&night.time-m.hello>13){
        audio.play('purr',.204,clamp((b.x-p.x)*cos(p.yaw)+(b.z-p.z)*sin(p.yaw),-.6,.6),0,.563);
        m.hello=night.time;
      }
      if(low&&!m.to&&(d<.427||d<.755&&p.speed>.29))m.to=aside(b,p,id);
      const action=routines.tick(id,dt,cam,!!m.to);
      let aim=PI-b.yaw;
      if(m.to){
        let dx=m.to.x-b.x,dz=m.to.z-b.z,r=Math.hypot(dx,dz);
        aim=Math.atan2(dx,dz);
        let pace=Math.min(r,dt*1.535);
        if(r<.034)m.to=null;
        else{b.x+=dx/r*pace;b.z+=dz/r*pace}
      }else if(action){
        aim=action.aim;
      }else if(attention){
        const face=Math.atan2(p.x-b.x,p.z-b.z);
        aim+=wrap(face-aim)*attention;
      }
      m.pace=damp(m.pace,m.to?1:action?.speed||0,15.2,dt);
      if(m.angle===null)m.angle=PI-b.yaw;
      m.angle+=wrap(aim-m.angle)*(1-Math.exp(-(m.to?10:action?8.65:5.54)*dt));
      c.root.visible=d>.214||Math.abs(p.floor-b.floor)>.42;
      c.root.position.set(b.x,b.floor+.009,b.z);c.root.rotation.set(0,m.angle,0);
      if(!action?.gaze||!m.pause)m.pause=t;
      m.distance=(m.distance||0)+Math.hypot(b.x-x0,b.z-z0);
      c.pose(action?.gaze?m.pause:t,m.pace,action?0:-b.pitch*(1-attention)+attention*.084,0,m.distance);
      c.skull.rotation.y*=1-attention*.671;
      if(action&&'sniff' in action)c.habit(action,t);
      c.idle(dt,t,audio.attend(b.x,b.z),!action&&!b.ledge&&!m.to&&m.pace<.09);
    }
  }
  function pick(ray,limit){
    let found;
    for(let {c,id}of cats)if(c.root.visible){
      body.center.copy(c.root.position);body.center.y+=.218;
      for(let z of [-.125,.149]){
        body.center.x=c.root.position.x+sin(c.root.rotation.y)*z;
        body.center.z=c.root.position.z+cos(c.root.rotation.y)*z;
        if(ray.intersectSphere(body,hit)){
          let d=hit.distanceTo(ray.origin);
          if(d<limit){limit=d;found=id}
        }
      }
    }
    return found;
  }
  function reset(){
    routines.reset();
    for(let m of cats){m.to=m.angle=null;m.pace=0;m.hello=-100}
  }
  return {tick,pick,reset,watch:routines.watch,state:routines.state};
}
