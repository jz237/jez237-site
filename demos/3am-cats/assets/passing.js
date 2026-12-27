import * as T from './three.module.min.js';
import {vec,clamp,step,sin,cos,damp,PI} from './shapes.js';

// Keep the four authored chart corners. Give the pile enough intermediate
// points to catch a travelling crease without changing where the pattern lies.
export function weave(geo){
  if(geo.attributes.position.count!==4)throw Error('Unexpected rug');
  const w=90,h=78;
  const panel=new T.BufferGeometry(),idx=[];
  for(const [name,source]of Object.entries(geo.attributes)){
    const k=source.itemSize,buf=new Float32Array((w+1)*(h+1)*k);
    for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
      const a=j*(w+1)+i,u=i/w,v=j/h;
      for(let c=0;c<k;c++){
        const g=n=>source.getComponent(n,c);
        buf[a*k+c]=(1-v)*((1-u)*g(0)+u*g(1))+v*((1-u)*g(2)+u*g(3));
      }
      if(i<w&&j<h&&name==='position')idx.push(a,a+w+1,a+1,a+w+1,a+w+2,a+1);
    }
    panel.setAttribute(name,new T.BufferAttribute(buf,k));
  }
  panel.setIndex(idx);return panel;
}

export const textileVS=`
uniform vec4 crossing[3],clothOffset[2];
vec3 ripple(vec3 p){
  vec4 slip=clothOffset[p.z>0.?1:0];
  vec3 original=p;
  p.xz+=slip.xy;
  for(int j=0;j<3;j++){
    vec4 hit=crossing[j];
    if(hit.w<=.0001)continue;
    vec2 q=original.xz-hit.xy;
    float sq=dot(q,q);
    if(sq>.245)continue;
    float r=sqrt(sq);
    float wave=exp(-29.*sq);
    float swell=.012*sin(25.*r-2.8*hit.z)*wave;
    p.y+=hit.w*(swell-.0022*exp(-113.*sq));
    p.xz+=hit.w*wave*q*.036;
  }
  p.y=max(.0017,p.y);
  return p;
}
`;

// The spilled oats in the house atlas are 36-vertex grains. Move those
// exact grains instead of duplicating them or altering the scent trail.
function kernels(geo){
  const pos=geo.attributes.position,tint=geo.attributes.tint;
  const rest=pos.array.slice(),grains=[];
  for(let i=0;i<pos.count;i++){
    const r=tint.array[i*3],g=tint.array[i*3+1],b=tint.array[i*3+2];
    if(!(r===231&&g===191&&b===121||r===236&&g===196&&b===130))continue;
    const x=pos.getX(i),z=pos.getZ(i);
    if(z> -4.71||x> -5.07)continue;
    grains.push({at:i,x0:x,z0:z,x,z,vx:0,vz:0,a:0,spin:0,kick:0,lock:0});
    i+=35;
  }
  if(grains.length!==68)throw Error('Pantry mesh has changed');
  pos.setUsage(T.DynamicDrawUsage);
  let strikes=0;
  function move(dt,toes,reset=false){
    let first=pos.count,last=0;
    for(let g of grains){
      let changed=false;
      if(reset){
        g.x=g.x0;g.z=g.z0;g.vx=g.vz=g.a=g.spin=g.kick=g.lock=0;
        strikes=0;changed=true;
      }else if(g.lock<=0){
        for(let toe of toes){
          const dx=g.x-toe.x,dz=g.z-toe.z;
          const rr=dx*dx+dz*dz;
          if(rr>.003136)continue;
          const hit=(.435+.565*(1-Math.sqrt(rr)/.056))*clamp(toe.pace,.18,1.32);
          g.vx=(toe.vx*.216+dx*7.91)*hit;
          g.vz=(toe.vz*.216+dz*7.91)*hit;
          g.kick=hit*.013;g.spin=(dx-dz)*181*hit;
          g.lock=.123;strikes++;break;
        }
      }
      g.lock-=dt;
      if(g.kick>0||Math.abs(g.vx)+Math.abs(g.vz)+Math.abs(g.spin)>.003){
        g.x+=g.vx*dt;g.z+=g.vz*dt;
        if(g.z< -5.473){g.z=-5.473;g.vz=Math.abs(g.vz)*.46}
        if(g.x< -5.927&&g.z< -5.031){g.z=-5.031;g.vz=Math.abs(g.vz)*.48}
        const drag=Math.exp(-6.47*dt);
        g.a+=g.spin*dt;g.vx*=drag;g.vz*=drag;g.spin*=drag;
        g.kick=Math.max(0,g.kick-dt*.085);changed=true;
      }
      if(!changed)continue;
      first=Math.min(first,g.at);last=Math.max(last,g.at+36);
      const c=cos(g.a),s=sin(g.a);
      for(let i=g.at;i<g.at+36;i++){
        const x=rest[3*i]-g.x0,z=rest[3*i+2]-g.z0;
        pos.setXYZ(i,g.x+c*x+s*z,rest[3*i+1]+g.kick,g.z+c*z-s*x);
      }
    }
    if(first<last){
      pos.clearUpdateRanges();pos.addUpdateRange(first*3,3*(last-first));pos.needsUpdate=true;
    }
  }
  return {move,get strikes(){return strikes},get kernels(){return grains}};
}

const vectors=n=>({value:Array.from({length:n},()=>new T.Vector4())});
export function passage(rugs){
  const crossing=vectors(3),clothOffset=vectors(2),swirl=vectors(3),push=vectors(4),passers=vectors(3);
  const velocity=[vec(),vec()],feet=[0,1,2].map(()=>({p:vec(),live:false,phase:0}));
  const taps=[],contact=Array.from({length:12},()=>({}));
  const pending=Array.from({length:4},()=>({speed:0,bow:0}));
  let oats;
  function reset(){
    for(let f of feet){f.live=false;f.phase=0}
    for(let t of pending)t.speed=t.bow=0;
    for(let f of [crossing,clothOffset,swirl,push,passers])for(let p of f.value)p.setScalar(0);
    for(let v of velocity)v.setScalar(0);
    oats?.move(0,[],true);
  }
  function bind(geo){oats=kernels(geo)}
  function advance(dt,cast,player,quiet=false){
    taps.length=0;
    let i=-1;
    for(let c of Object.values(cast)){
      i++;
      const track=feet[i],lead=c.root.name===player?.id;
      const pos=lead?player.feet:c.root.position,curtain=swirl.value[i];
      const touch=lead?player.ground:c.root.visible&&c.shade.visible&&pos.y<.061;
      const wrap=passers.value[i];
      const strength=touch&&!quiet?1:0;
      if(strength){
        if(Math.hypot(wrap.x-pos.x,wrap.y-pos.z)>.4)wrap.w=0;
        wrap.set(pos.x,pos.z,lead?PI-pos.yaw:c.root.rotation.y,wrap.w);
      }
      wrap.w=quiet?0:damp(wrap.w,strength,strength?27:11,dt);
      const trail=crossing.value[i];
      trail.z+=dt*3.1;trail.w*=Math.exp(-dt*4.82);
      if(!touch){track.live=false;curtain.z*=.84;curtain.w*=.84;continue}
      const dx=pos.x-track.p.x,dz=pos.z-track.p.z;
      const dist=Math.hypot(dx,dz);
      const go=dist<.231&&track.live&&dt>.00005;
      const speed=go?clamp(dist/dt,0,2.4):0;
      const vx=go?dx/dt:0,vz=go?dz/dt:0;
      track.p.set(pos.x,0,pos.z);track.live=true;
      if(go)track.phase+=dist/.397;
      curtain.set(pos.x,pos.z,quiet?0:damp(curtain.z,vx,9,dt),quiet?0:damp(curtain.w,vz,9,dt));
      if(!quiet)for(let j=0;j<4;j++){
        const east=j>=2;
        const a=east?pos.z:pos.x,edge=east?3.339:-5.137;
        const centre=(east?3.11:.38)+(j%2?1:-1)*(east?1.066:1.235);
        const side=east?pos.x:pos.z;
        const off=a-centre;
        const contact=1-step(.133,.365,Math.abs(side-edge));
        if(contact<=0||Math.abs(off)>.61)continue;
        const lean=contact*(1-step(.235,.60,Math.abs(off)));
        const mag=lean*clamp(.106+speed*.096,0,.267);
        const hem=push.value[j];hem.x=a;hem.z=(east?-1:1)*(side>edge?-1:1);
        hem.w=off<0?-1:1;
        pending[j].bow=Math.max(pending[j].bow,mag);
      }
      if(speed<.031)continue;
      if(pos.x< -4.78&&pos.z< -4.39){
        const angle=lead?PI-pos.yaw:c.root.rotation.y;
        const a=sin(angle),b=cos(angle);
        for(let k=0;k<4;k++){
          const u=(track.phase+2-(k>=2?.5:0)-(k%2?.224:0))%1;
          if(lead?u>.612:c.legs[k].userData.grip<.32)continue;
          let x,z;
          if(lead){
            const across=k<2?-.061:.061,reach=(k%2?.164:-.121)+(.5-u/.612)*.191;
            x=pos.x+a*reach+b*across;z=pos.z+b*reach-a*across;
          }else({x,z}=c.legs[k].userData.target);
          const hit=contact[taps.length];hit.x=x;hit.z=z;hit.vx=vx;hit.vz=vz;hit.pace=speed;taps.push(hit);
        }
      }
      if(quiet)continue;
      const k=pos.z>0?1:0,[X,Z,w,d,r]=rugs[k];
      const x=(pos.x-X)*cos(r)-(pos.z-Z)*sin(r),z=(pos.z-Z)*cos(r)+(pos.x-X)*sin(r);
      const edge=Math.min(w*.5-Math.abs(x),d*.5-Math.abs(z));
      if(edge<-.083)continue;
      const bite=1-step(.035,.258,Math.abs(edge));
      if(trail.w<.082||Math.hypot(pos.x-trail.x,pos.z-trail.y)>.138)
        trail.set(pos.x,pos.z,0,clamp(speed*(.21+.56*bite)));
      velocity[k].x+=vx*dt*(.042+.263*bite);
      velocity[k].z+=vz*dt*(.042+.263*bite);
    }
    if(taps.length||oats?.strikes)oats?.move(dt,taps);
    for(let j=0;j<4;j++){
      const drive=pending[j],hem=push.value[j];
      drive.speed+=dt*(111*(drive.bow-hem.y)-15*drive.speed);
      hem.y=clamp(hem.y+dt*drive.speed,-.055,.255);drive.bow=0;
    }
    for(let k=0;k<2;k++){
      const slip=clothOffset.value[k],v=velocity[k];
      const friction=Math.exp(-7.6*dt);
      v.x=friction*(v.x-.86*slip.x*dt);v.z=friction*(v.z-.86*slip.y*dt);
      slip.x=clamp(slip.x+dt*v.x,-.036,.036);
      slip.y=clamp(slip.y+dt*v.z,-.036,.036);
    }
  }
  return {fields:{crossing,clothOffset,swirl,push,passers},reset,advance,bind,get oats(){return oats}};
}

// Remove only the rigid rug backing and the old rectangular fringe from
// the merged plain stock. The bound edge and cords below move as one.
export function unpick(geo){
  const a=geo.attributes,p=a.position,tint=a.tint.array;
  const ids=geo.index.array,out=[];
  function textile(i){
    if(p.getY(i)>.0101)return false;
    const at=i*3,r=tint[at],g=tint[at+1],b=tint[at+2];
    return r===199&&g===169&&b===120||r===87&&g===40&&b===40;
  }
  for(let i=0;i<ids.length;i+=3){
    if(textile(ids[i])&&textile(ids[i+1])&&textile(ids[i+2]))continue;
    out.push(ids[i],ids[i+1],ids[i+2]);
  }
  geo.setIndex(out);
}
export function selvage(scene,rugs,fields){
  let seed=2385;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [x,z,w,d,r]of rugs){
    const p=[],colors=[],ix=[];
    const c=cos(r),s=sin(r);
    function point(u,h,v,r,g,b){
      p.push(x+c*u+s*v,h,z-s*u+c*v);colors.push(r,g,b);
    }
    function link(i){
      if(i>0){
        const a=p.length/3-4;ix.push(a,a+2,a+1,a+2,a+3,a+1);
      }
    }
    for(let side of [-1,1]){
      for(let i=0;i<2;i++){
        const N=i?90:78;
        for(let j=0;j<=N;j++){
          const u=w*(i?j/N-.5:.5*side),v=d*(i?.5*side:j/N-.5);
          point(u,.002,v,.067,.026,.021);
          point(u,.0111,v,.291,.111,.077);link(j);
        }
      }
      const count=Math.floor(w/.0175);
      for(let j=0;j<count;j++){
        const u0=w*((j+.5)/count-.5),len=.029+.034*rand(),tilt=(rand()-.5)*.027;
        const braid=rand()*PI,wool=.78+rand()*.27;
        for(let k=0;k<5;k++){
          const fan=(rand()-.5)*.007,fray=len*(.802+.32*rand());
          for(let a=0;a<=8;a++){
            const v=a/8,phase=braid+v*16+k*PI*.81,width=.00145*(1.-.79*v*v);
            const light=(.816+.142*cos(phase))*wool*(.74+.26*v);
            const at=u0+tilt*v+fan*v*v+.00112*cos(phase)+.00206*(k-2);
            const h=.0049+.0023*sin(3.13*v)+.0014*sin(phase)-v*.0017;
            for(let sign of [-1,1]){
              const b=light*(1.+sign*.059);
              point(at+sign*width,h+sign*.00039,side*(d/2-.004+v*fray),.697*b,.558*b,.382*b);
            }
            link(a);
          }
        }
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);
    const border=new T.Mesh(g,new T.ShaderMaterial({uniforms:fields,vertexColors:true,side:T.DoubleSide,
      vertexShader:textileVS+`
        varying vec3 warp;
        void main(){
          vec3 q=ripple(position);warp=color;
          gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
        }`,
      fragmentShader:`varying vec3 warp;
        void main(){
          float a=length(dFdx(warp))+length(dFdy(warp));
          gl_FragColor=vec4(warp*min(1.,.82+.07*a),1.);
        }`
    }));
    border.name='Knotted fringe';scene.add(border);
  }
}
