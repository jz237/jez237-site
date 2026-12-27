// Company has its own positions, independent of the three places the
// player saved. No teleport on a camera cut and no synthetic clue events.
import {step,clamp,damp,mix,sin,cos,wrap,PI} from './shapes.js';
import {roomAt} from './walk.js';
import {pileHeight} from './matter.js';
import {favourites,duet,score,stage,claim,tokens} from './company-time.js';
import {dismount} from './wake.js';

const ids=Object.keys(favourites);
const stops={
  luca:[[-1.366,-4.475,3.08],[-.28,-3.405,.16],[.789,-1.96,0],[.249,.516,1.1],[1.494,3.526,.19],[-.143,.51,3.12],[-4.492,-.66,.23],[-4.304,-3.36,-1.375],[-1.844,-3.281,2.13]],
  cosmo:[[1.047,.911,-2.013],[.037,.481,1.239],[-.816,-1.119,2.612],[-.356,-4.484,2.906],[2.506,-2.261,1.631],[1.405,-1.331,-.218],[-.61,2.815,-1.44],[1.381,3.14,1.703]],
  taco:[[-4.837,-2.729,1.655],[-5.247,-4.641,3.003],[-6.952,-3.433,-1.642],[-4.97,-.728,.3],[-3.125,-2.503,1.67],[.92,-3.887,.534],[2.494,-1.133,1.25],[.741,-1.672,-1.57]]
};
const speed={luca:.967,cosmo:.821,taco:1.097};
const yaw=PI*.5;
function distance(a,b){return Math.hypot(a.x-b.x,a.z-b.z)}
const armLength=id=>id==='cosmo'?.963:1.019;
const edge=id=>id==='taco'?.122:0;
export function roving(cast,walk,reduced,audio){
  let runners=[],age=0,story='',clock=0,serial=0,partner=null,interval=0,intention='',progress=0;
  function start(mode=''){
    age=0;story=mode;clock=0;serial=0;partner=null;interval=12.617;intention='';progress=0;
    runners=ids.map((id,i)=>{
      const [x,h,z,dir]=favourites[id];
      const a={x,y:h,z,id,dir,i,leg:0,time:0,travel:0,state:'home',speed:0,pause:[1.978,3.295,2.671][i],way:null,target:null,home:[x,h,z,dir],avoid:0};
      cast[id].shade.visible=cast[id].root.visible=true;return a;
    });
    if(score[mode])begin(mode);
  }
  function plan(r,spot,avoid=false){
    const other=runners.filter(c=>c!==r&&c.y<.18);
    const last=spot[0],z0=spot[1];
    let way=walk.pathFor(r,last,z0,avoid?((x,z)=>other.every(m=>Math.hypot(m.x-x,m.z-z)>.411||Math.hypot(r.x-x,r.z-z)<.21)):undefined);
    if(!way.length&&Math.hypot(r.x-last,r.z-z)>.11)way=walk.pathFor(r,last,z0);
    const smooth=[];
    function clearSight(r,to){
      const count=Math.ceil(distance(r,to)/.068);
      for(let k=1;k<=count;k++){
        const x=mix(r.x,to.x,k/count),z=mix(r.z,to.z,k/count);
        if(!walk.clear(x,z,.009))return false;
        if(avoid&&k*.068>.205&&other.some(m=>Math.hypot(m.x-x,m.z-z)<.38))return false;
      }
      return true;
    }
    for(let i=0;i<way.length;){
      const base=smooth.at(-1)||r;
      let k=Math.min(i+11,way.length-1);
      while(k>i&&!clearSight(base,way[k]))k--;
      smooth.push(way[k]);i=k+1;
    }
    r.way=smooth;r.target=spot;r.state='go';r.time=0;r.avoid=0;
  }
  function send(r){
    let goal;
    if(r.invited)goal=r.invited;
    else if(r.leg>=stops[r.id].length){
      const [x,,z,dir]=r.home,d=r.id==='luca'?0:edge(r.id)+armLength(r.id);
      goal=[x+d*sin(dir),z+d*cos(dir),r.id==='luca'?dir:dir+PI];r.returning=true;
    }else goal=stops[r.id][r.leg++];
    plan(r,goal);
  }
  function begin(key){
    partner=key;clock=0;intention=key;
    for(let id of score[key].slice(0,2)){
      const r=runners.find(r=>r.id===id);
      r.state='together';r.way=null;r.invited=null;r.returning=false;r.speed=0;
    }
  }
  function invite(key){
    intention=key;
    for(let [i,id]of score[key].slice(0,2).entries()){
      const r=runners.find(r=>r.id===id);
      const f=i===0?1:-1;
      r.invited=[stage[0]-.646*f,stage[1]+(key==='brush'?.061*f:0),f*yaw];
      if(!['home','up','down'].includes(r.state)){r.returning=false;send(r)}
    }
  }
  function finish(){
    for(let r of runners)if(r.state==='together'){
      r.state='pause';r.pause=.483+.33*r.i;r.time=0;
    }
    partner=intention='';interval=age+8.9;
  }
  function ledge(r,c,dt,now){
    const [x,h,z,dir]=r.home,t=r.time;
    if(r.state==='home'){
      const hold=story===r.id;
      if(!hold&&t>r.pause){
        if(r.id==='luca'){send(r);return false}
        r.time=0;r.state='down';
      }else{
        const lean=hold||reduced?1:1-step(r.pause-.657,r.pause,t);
        claim(c,r.id,now,t,reduced,lean);
        c.root.position.x+=edge(r.id)*(1.-lean)*sin(dir);
        r.x=c.root.position.x;
        return true;
      }
    }
    const descend=r.state==='down';
    const on=armLength(r.id),X=x+edge(r.id)*sin(dir),Z=z+edge(r.id)*cos(dir);
    const floor=pileHeight(X+on*sin(dir),Z+on*cos(dir));
    const length=(.69+Math.sqrt(.69*.69+19.62*(h-floor)))/9.81;
    const flight=descend?r.time-.19:length-r.time+.155;
    c.root.visible=true;
    c.pose(now,.214,0,0);
    dismount(c,flight,[X,h,Z],dir,on,floor);
    if(!descend)c.root.rotation.y+=PI*(1-step(length+.142,length+.689,r.time));
    if(!descend)c.root.position.x-=edge(r.id)*step(length+.155,length+.682,r.time)*sin(dir);
    const p=c.root.position;r.x=p.x;r.z=p.z;r.y=p.y;r.dir=c.root.rotation.y;
    if(descend&&r.time>length+.429){
      c.shade.visible=true;send(r);
    }else if(!descend&&r.time>length+.73){
      r.state='home';r.leg=0;r.returning=false;r.time=0;r.pause=5.06+r.i*.995;
    }
    return true;
  }
  function roam(r,c,dt,now){
    r.time+=dt;
    if(['home','down','up'].includes(r.state)&&ledge(r,c,dt,now))return;
    const dx=r.x,dz=r.z;
    let angle=r.dir;
    if(r.state==='pause'&&r.time>r.pause)send(r);
    if(r.state==='go'){
      while(r.way.length&&distance(r,r.way[0])<.018)r.way.shift();
      const target=r.way[0];
      if(!target){
        const [x,z,angle]=r.target;
        const dist=Math.hypot(x-r.x,z-r.z);
        if(dist>.085){plan(r,r.target);return}
        if(dist<.034){r.x=x;r.z=z}
        r.state='pause';r.pause=1.397+1.341*(.5+.5*sin(r.leg*4.318+r.i*2.412));r.time=0;
        if(r.invited)r.state='waiting';
        else if(r.returning){
          r.returning=false;
          if(r.id==='luca'){r.leg=0;r.state='home';r.pause=5.862}
          else{r.state='up';r.time=0}
        }
      }else{
        const d=distance(r,target);
        angle=Math.atan2(target.x-r.x,target.z-r.z);
        let ds=Math.min(d,speed[r.id]*dt*(.88+.14*sin(.693*now+r.i))*step(0,.205,r.time)*
          (1-.788*step(.673,2.782,Math.abs(wrap(angle-r.dir)))));
        if(r.way.length===1)ds*=.271+.729*step(.032,.304,d);
        let X=r.x+ds*sin(angle),Z=r.z+ds*cos(angle);
        const by=runners.find(a=>a!==r&&a.y<.194&&Math.hypot(a.x-X,a.z-Z)<.428&&distance(r,a)>Math.hypot(a.x-X,a.z-Z));
        if(by){
          r.avoid+=dt;
          if(r.avoid>.217+.109*r.i){plan(r,r.target,true)}
          else{X=r.x;Z=r.z}
        }else r.avoid=0;
        if(!by&&walk.clear(X,Z)){r.x=X;r.z=Z}
        else if(!by)plan(r,r.target);
      }
    }
    if(r.state==='pause'||r.state==='waiting')angle=r.target?.[2]??r.dir;
    r.dir+=wrap(angle-r.dir)*(1-Math.exp(-10*dt));
    const run=Math.hypot(r.x-dx,r.z-dz);
    r.travel+=run;r.speed=damp(r.speed,clamp(run/Math.max(.00001,dt)/1.53),13,dt);
    poseFloor(c,r,now);
    const idle=r.state==='pause'&&r.speed<.084;
    c.idle(dt,now,audio?.attend(r.x,r.z),idle);
    if(idle){
      const interest=step(.133,.686,r.time)*(1-step(r.pause-.542,r.pause,r.time));
      if(r.id==='taco')c.habit({sniff:.574*interest,lift:0,look:0,gaze:0},now);
      if(r.id==='cosmo')c.ears[1].rotation.y+=.307*interest;
      if(r.id==='luca')c.skull.rotation.y+=.424*interest*sin(1.3*now);
    }
  }
  function poseFloor(c,r,t){
    c.root.visible=c.shade.visible=true;
    r.y=pileHeight(r.x,r.z);
    c.root.position.set(r.x,r.y,r.z);c.root.rotation.set(0,r.dir,0);
    c.pose(t,r.speed,0,0,r.travel);
  }
  function tick(dt,now){
    age+=dt;
    if(!partner&&!story&&!intention&&age>=interval)invite(tokens[serial++%tokens.length]);
    if(intention&&!partner&&runners.filter(r=>r.state==='waiting').length===2)begin(intention);
    for(let r of runners)if(r.state!=='together')roam(r,cast[r.id],dt,now);
    if(partner){
      clock+=dt;
      const {one,two,value,length}=duet(cast,partner,clock,now);
      progress=value;
      for(let r of runners)if(r.id===one||r.id===two){
        const c=cast[r.id],p=c.root.position;
        r.x=p.x;r.z=p.z;r.dir=c.root.rotation.y;r.y=p.y;
      }
      if(clock>=length)finish();
    }
  }
  function state(){return {age,story,clock,partner,progress,intention,cats:runners.map(({id,state,x,y,z,leg,travel})=>({id,state,x,y,z,leg,travel,room:roomAt(x,z)}))}}
  function release(){
    if(!story)return;
    story='';interval=age+9.64;
    for(let r of runners)if(r.state==='home')r.pause=Math.max(r.pause,r.time+.86);
  }
  return {start,release,tick,state,get now(){return age},get story(){return story},get paired(){return !!partner}};
}
