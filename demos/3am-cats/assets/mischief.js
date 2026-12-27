import * as T from './three.module.min.js';
import {group,mesh,shadow,vec,step,clamp,mix,sin,cos,PI,bearing,wrap} from './shapes.js';
import {pileHeight} from './matter.js';
import {falling} from './tumble.js';
import {volume,planter,treasures,scratches,swipe} from './paper.js';

const names={books:'The books',plant:'The oat grass',toys:'The toys',claws:'The boards'};
const result={books:'Paper, leather, gravity.',plant:'A little indoor gardening.',toys:'They were never going to stay in the box.',claws:'Four fine lines in the oak.'};
const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
// A tiny floor world, kept independent of the bedtime flashback. Only a
// new night puts these objects back on their marks.
export function mischief(scene,house,walk,night,audio,reduced,notice){
  const root=group(scene),m=house.homes.material;root.userData.reflect=true;root.name='Unsupervised';
  const shelf=falling(),pot=planter(root,m),balls=treasures(root,m),scores=scratches(root,m);
  const moves=shelf.list.map((b,i)=>({g:i===3?pot.g:volume(root,m,b,i),shade:shadow(root,.256,.294)}));
  const scratch={key:'claws',x:-2.18,z:-.444,y:.008};
  const paws=Object.fromEntries(['luca','cosmo','taco'].map(k=>[k,swipe(root,m,k)]));
  let last=0,destination=null,strike=null,marked=0,bat=0,spilled=false,noise=0,tip=0;
  let lastPlace={},touches=0,thuds=0,settling=0,track=0;
  const soil=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshBasicMaterial({color:'#503425'}),41);
  const motes=Array.from({length:soil.count},()=>({})),point=new T.Object3D();
  root.add(soil);soil.frustumCulled=false;
  const shelfHeight=(x,z)=>Math.max(pileHeight(x,z),Math.abs(x+2.568)<.638&&Math.abs(z+4.215)<.708?.0074:0);
  function scatter(b){
    spilled=true;soil.visible=true;settling=.96;
    const s=sin(b.angle),c=cos(b.angle);
    for(let i=0;i<motes.length;i++){
      let grit=motes[i],q=sin(i*49.233),j=i*2.419;
      let x=b.x-s*.093+c*q*.051;
      const y=b.y+s*q*.046+c*.095;
      Object.assign(grit,{x,y:Math.max(y,.017),z:b.z+.056*cos(j),u:b.dx-s*(.13+.254*(q+1.13)),v:.31+.37*cos(j*9.11),w:.55*sin(j),r:.0033+.0046*(1+q)*.5});
    }
  }
  function spill(dt){
    if(settling<=0)return;
    settling-=dt;
    for(const a of motes){
      a.v-=dt*9.81;a.y+=a.v*dt;a.x+=a.u*dt;a.z+=a.w*dt;
      if(a.y<=a.r){
        a.y=a.r;a.v=-a.v*.169;a.u*=.37;a.w*=.37;
        if(a.v<.074)a.v=0;
      }
    }
  }
  function show(){
    shelf.list.forEach((b,i)=>{
      const {g,shade}=moves[i];
      g.position.set(b.x,b.y+.001,b.z);g.rotation.z=b.angle;
      shade.position.set(b.x,.003,b.z);
      shade.scale.set((2*b.w*Math.abs(cos(b.angle))+b.H*Math.abs(sin(b.angle)))*1.98+.029,b.D*1.91,1);
      if(i===3)pot.bend(b);
    });
    if(spilled)for(let i=0;i<motes.length;i++){
      const a=motes[i];
      point.position.set(a.x,a.y,a.z);point.scale.set(a.r,a.r*.86,a.r*1.32);point.rotation.set(i*2,i*.1+a.y*19,3.124*i);
      point.updateMatrix();soil.setMatrixAt(i,point.matrix);
      soil.instanceMatrix.needsUpdate=true;
    }
    for(const a of balls){
      const y=shelfHeight(a.x,a.z);
      a.y=y+a.r+.0008;
      a.g.position.set(a.x,a.y,a.z);a.shade.position.set(a.x,y+.002,a.z);
    }
  }
  function reset(){
    shelf.reset();marked=0;bat=0;spilled=false;settling=track=tip=0;
    touches=thuds=last=noise=0;destination=strike=null;lastPlace={};soil.visible=false;
    for(let p of Object.values(paws))p.visible=false;
    for(let s of scores)s.visible=false;
    balls.forEach((a,i)=>{
      a.dx=a.dz=0;a.g.rotation.set(0,0,0);
      a.x=-2.361+.104*(i%3);a.z=-3.896+.097*Math.floor(i/3)-.051*(i%2);
    });
    show();
  }
  reset();
  function tumble(dt){
    for(const a of balls){
      let speed=Math.hypot(a.dx,a.dz);
      if(speed<.001)continue;
      // Wool rolls out quickly on oak, but sinks into both rugs.
      const drag=shelfHeight(a.x,a.z)?1.54:.76;
      a.dx*=Math.max(0,1-drag*dt/speed);
      a.dz*=Math.max(0,1-drag*dt/speed);
      const moveX=a.dx*dt,moveZ=a.dz*dt;
      a.x+=moveX;a.z+=moveZ;
      a.g.rotateOnWorldAxis(axis.set(moveZ,0,-moveX).normalize(),Math.hypot(moveX,moveZ)/a.r);
      for(const [x,z,w,d] of house.props.blocks){
        const X=a.x-clamp(a.x,x-w/2,x+w/2),Z=a.z-clamp(a.z,z-d/2,z+d/2);
        const r=Math.hypot(X,Z);
        if(!r||r>a.r)continue;
        const nx=X/r,nz=Z/r,k=1.464*Math.min(0,nx*a.dx+nz*a.dz);
        a.x+=(a.r-r)*nx;a.z+=(a.r-r)*nz;
        a.dx-=k*nx;a.dz-=k*nz;
      }
      for(let body of shelf.list){
        const x=a.x-body.x,z=a.z-body.z,L=Math.hypot(x,z);
        const r=a.r+body.w+.029;
        if(L>=r||L===0)continue;
        const nx=x/L,nz=z/L,k=1.4*Math.min(0,nx*a.dx+nz*a.dz);
        a.dx-=k*nx;a.dz-=k*nz;a.x+=nx*(r-L);a.z+=nz*(r-L);
      }
    }
    for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
      const a=balls[i],b=balls[j],d=length(a,b),gap=d-a.r-b.r;
      if(gap>=0||!d)continue;
      let x=(b.x-a.x)/d,z=(b.z-a.z)/d;
      const impact=Math.min(0,x*(b.dx-a.dx)+z*(b.dz-a.dz))*.831;
      a.dx+=x*impact;a.dz+=z*impact;b.dx-=x*impact;b.dz-=z*impact;
      a.x+=x*gap*.5;a.z+=z*gap*.5;b.x-=x*gap*.5;b.z-=z*gap*.5;
    }
  }
  const axis=vec(),here=vec(),edge=vec(),rayHit=new T.Sphere(vec());
  function rustle(kind){
    if(noise>0)return;
    const loud=kind==='books'||kind==='plant';
    let v=audio.play(loud?'door':'whisker',loud?.167:.17,loud?.17:-.157,0,loud?.329:.196);
    if(v){
      v.src.playbackRate.value=loud?1.26+.17*sin(thuds*8.332):.83;
      const g=v.gain.gain;
      g.setValueAtTime(g.value,v.at);
      g.exponentialRampToValueAtTime(.0001,v.at+(loud?.23:.186));v.src.stop(v.at+.24);
    }
    if(loud){thuds++;house.doze.flinch(.52)}
    noise=.125;
  }
  const all=()=>[...shelf.list,...balls,scratch];
  function choose(key){
    if(key==='books')return shelf.list[0];
    if(key==='plant')return shelf.list[3];
    if(key==='toys'){
      // Default to a toy that's still closest to the hoard.
      return balls.reduce((a,b)=>length(a,{x:-2.33,z:-3.88})<length(b,{x:-2.33,z:-3.88})?a:b);
    }
    return scratch;
  }
  function push(b,p,intent){
    const k=b.key;
    if(k==='claws'){
      scores[marked%4].visible=true;marked++;scratch.x=-2.18+.059*(marked%4);rustle(k);
    }else if(k==='toys'){
      let a= Math.atan2(b.x-p.x,b.z-p.z);
      const v=intent?1.916:1.057;
      b.dx=v*sin(a);b.dz=v*cos(a);bat++;track=3.1;rustle(k);
    }else{
      const side=b.x<p.x?-1:1;
      shelf.strike(b,side,intent?1:.819);
    }
    last=.44;touches++;
    if(intent)notice(result[k],2.18);
  }
  function cancel(){
    destination=null;
    if(strike)paws[strike.id].visible=false;
    strike=null;
  }
  function take(b){
    cancel();
    const p=walk.p;
    if(p.ledge||walk.jumping){notice('Land on the floor first.',2);return}
    if(b.key==='claws'&&marked>=4){notice('That’s probably enough redecorating.',2);return}
    const d=length(b,p);
    const mark=[b.x,Math.min(b.y,.157),b.z];
    if(d<.514&&d>.219&&walk.canSee(p,...mark)){
      walk.cancel();walk.faceAt(mark,true);
    }else{
      let enter=false;
      const ang=b.key==='toys'?-2.127:-.449;
      for(let i=0;i<14;i++){
        const a=ang+Math.ceil(i/2)*(i%2?1:-1)*.464;
        const x=b.x+.448*sin(a),z=b.z-.448*cos(a);
        if(walk.clear(x,z,.022)&&walk.canSee({x,z},...mark)&&walk.travel(x,z,mark)){enter=true;break}
      }
      if(!enter){notice('Try the other side.',2);return}
    }
    destination={b,id:night.cat,age:0};notice(names[b.key]+'…',1.8);
  }
  function batNear(){
    let d=.59,best;
    for(const b of all()){
      let r=length(b,walk.p);
      if(r<d){d=r;best=b}
    }
    if(!best)return false;
    take(best);return true;
  }
  function select(ray,dist){
    let target;
    for(const b of all()){
      rayHit.center.set(b.x,b.y,b.z);
      rayHit.radius=b.key==='claws'?.085:b.key==='toys'?.059:.133;
      if(ray.intersectSphere(rayHit,here)){
        let d=here.distanceTo(ray.origin);
        if(d<dist+.008){target=b;dist=d}
      }
    }
    if(!target)return false;
    take(target);return true;
  }
  function hand(dt,interrupted){
    const p=walk.p;
    if(interrupted||walk.jumping||p.ledge||(destination||strike)?.id!==night.cat){cancel();return}
    if(destination&&!walk.goal){
      const {b,id}=destination;
      if(length(b,p)>.579){cancel();return}
      destination.age+=dt;
      const off=wrap(bearing(b.x-p.x,b.z-p.z)-p.yaw);
      if(destination.age<.172||Math.abs(off)>.34&&destination.age<.62)return;
      let sign=b.x<p.x?1:-1;
      const reach=b.key==='claws'?.006:b.key==='toys'?.03:Math.max(.019,Math.max(...b.v.map(q=>q[1]))*.786);
      strike={b,id,t:0,hit:false,X:b.x+sign*(b.w||.013),Y:reach,Z:b.z-(b.D||.076)*.44};
      destination=null;
    }
    if(!strike)return;
    const a=strike;a.t+=dt;
    const paw=paws[a.id],s=step(0,.205,a.t)*(1-step(.228,.481,a.t));
    paw.visible=!reduced&&s>.041;
    const dx=cos(p.yaw),dz=sin(p.yaw);
    const reach=here.set(a.X,a.Y+.011,a.Z);
    edge.set(p.x+.102*dx-.025*dz,p.eye-.119,p.z+.102*dz+.025*dx);
    paw.position.lerpVectors(edge,reach,s);
    paw.position.y+=.047*sin(PI*s);
    paw.lookAt(reach.x+(reach.x-edge.x)*.37,reach.y-.043,reach.z+(reach.z-edge.z)*.37);
    paw.translateZ(-.052);
    if(!a.hit&&a.t>=.19){push(a.b,p,true);a.hit=true}
    if(a.t>=.482)cancel();
  }
  function bump(id,p){
    let old=lastPlace[id];lastPlace[id]={x:p.x,z:p.z};
    if(last>0||destination||strike||!old||p.y>.046)return;
    const moved=length(p,old);
    if(moved>.133||moved<.0011)return;
    for(const b of [...shelf.list,...balls]){
      const d=length(b,p);
      if(d>(b.r?.149:.176)||length(old,b)<=d)continue;
      push(b,old,false);break;
    }
  }
  function tick(dt,interrupted,cast,camera){
    last=Math.max(0,last-dt);noise=Math.max(0,noise-dt);
    if(!camera){
      hand(dt,interrupted);
      if(!walk.jumping&&!walk.p.ledge)bump('me',walk.p);else delete lastPlace.me;
    }else cancel();
    for(let [id,c] of Object.entries(cast))if(c.root.visible)bump(id,c.root.position);
    if(!shelf.awake&&track<=0&&settling<=0)return;
    const steps=Math.max(1,Math.ceil(dt*120)),h=dt/steps;
    for(let i=0;i<steps;i++){
      if(shelf.awake){
        const impact=shelf.advance(h),jar=shelf.list[3];
        if(impact>.613)rustle(Math.abs(jar.spin)>1.4?'plant':'books');
        if(Math.abs(jar.angle)>.955&&!spilled)scatter(jar);
      }
      if(track>0){tumble(h);track-=h}
      spill(h);
    }
    show();
  }
  return {reset,tick,select,cancel,batNear,go:k=>take(choose(k)),
    state:()=>({...shelf.report(),bat,marked,spilled,thuds,touches,aim:(destination||strike)?.b.key||'',balls:balls.map(b=>[b.x,b.z])})};
}
