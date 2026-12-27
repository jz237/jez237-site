import * as T from './three.module.min.js';
import {outline} from './outlines.js';
import {shadow,vec,step,sin,cos,clamp} from './shapes.js';

// The stitched surface in the bed mesh, in world coordinates. It is not
// flat: two paws on opposite seams can be eight centimetres apart in height.
function seam(X,Z){
  const x=3.322-Z,a=x/1.335,z=X+2.238,v=(z+.52-.033*cos(a*6))/2.273;
  return .772+.044*sin(14*a+v*3)*cos(12*v-a*3)+.021*sin(a*38+v*4)
    +Math.exp(-((x-.08)**2)*4-(z+.06)**2*1.86)*.155+.018*sin(z*19)*cos(x*7);
}
function surface(x,z){
  if(z>0)return seam(x,z);
  const a=x-2.846,b=z+4.567,c=cos(.84),s=sin(.84);
  const u=(a*c+b*s)/.435,v=(b*c-a*s-.066)/.465;
  return .39+.143*Math.sqrt(Math.max(.09,1-u*u-v*v));
}
// Index just the stitched top faces. A paw often lands between two seams,
// where the analytic curve is not the same height as the drawn triangle.
function clothMap(geo,chair){
  const p=geo.attributes.position,idx=geo.index.array,cells=new Map();
  // Tight cells keep the turned chair piping out of neighbouring
  // queries. Key width 256 exceeds both meshes' full Z extent in cells.
  const density=chair?42:21,cell=x=>Math.floor(x*density);
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i],b=idx[i+1],c=idx[i+2];
    const x=p.getX(a),z=p.getZ(a),y=p.getY(a);
    if(chair?(y<.389||y>.539||x<2.29||z> -3.93):y<.54)continue;
    const u=p.getX(b)-x,v=p.getZ(b)-z,s=p.getX(c)-x,t=p.getZ(c)-z;
    const area=u*t-v*s;
    if(Math.abs(area)<1e-10)continue;
    const face={x,z,u,v,s,t,a,b,c,inv:1/area};
    for(let j=cell(x+Math.min(0,u,s));j<=cell(x+Math.max(0,u,s));j++)
      for(let k=cell(z+Math.min(0,v,t));k<=cell(z+Math.max(0,v,t));k++){
        const id=j*256+k;
        if(!cells.has(id))cells.set(id,[]);
        cells.get(id).push(face);
      }
  }
  // Most occupied triangles share corners. Cache each displaced corner
  // through an unchanged set of loads, never through a contact change.
  const version=new Uint32Array(p.count),values=new Float64Array(p.count);
  function corner(i,epoch,deform){
    if(version[i]===epoch)return values[i];
    version[i]=epoch;return values[i]=deform(p,i);
  }
  return (x,z,deform,epoch)=>{
    const tris=cells.get(cell(x)*256+cell(z));
    let h=-1;
    if(tris)for(let f of tris){
      const u=x-f.x,v=z-f.z;
      const a=(u*f.t-v*f.s)*f.inv,b=(v*f.u-u*f.v)*f.inv;
      if(a<-.00001||b<-.00001||a+b>1.00001)continue;
      const A=corner(f.a,epoch,deform),B=corner(f.b,epoch,deform),C=corner(f.c,epoch,deform);
      h=Math.max(h,A+a*(B-A)+b*(C-A));
    }
    return h<0?surface(x,z):h;
  };
}
export const softSeat=id=>id==='Patchwork bed'||id==='Reading chair';
export function bedding(){
  const vectors=n=>({value:Array.from({length:n},()=>new T.Vector4())});
  const pads=vectors(12),after=vectors(16),force={value:Array.from({length:3},()=>vec())};
  const count={value:0},traces={value:0},loads={value:0};
  const memory=vectors(16).value;
  // One oriented load spreads between the four feet. The shell lifts
  // just outside the pocket, with diagonal tension ridges in the fabric.
  // Keep this definition paired with the quilted vertex shader.
  const hollows=vectors(6),rests=vectors(6),occupied={value:0};
  let last=0,epoch=1;
  function contour(h,x,z){
    const X=x-h.x,Z=z-h.y;
    if(Math.abs(X)>.62||Math.abs(Z)>.62)return 0;
    const s=sin(h.w),c=cos(h.w),u=(X*c-Z*s)*6.43,v=(X*s+Z*c)*3.74;
    const r=u*u+v*v;
    if(r>5.45)return 0;
    const wrinkle=sin(5.22*v+2.68*u+.76*sin(5.1*u));
    return h.z*(Math.exp(-1.74*(r-1.55)**2)*(.226+.135*wrinkle)-Math.exp(-1.27*r));
  }
  function cradle(x,z,yaw,pulse,rest=0){
    let i=0,slot=0;
    while(i<occupied.value){
      const v=hollows.value[i];
      if((v.x-x)**2+(v.y-z)**2<.0156)break;
      if(v.z<hollows.value[slot].z)slot=i;
      i++;
    }
    if(i===occupied.value){
      if(i===hollows.value.length)i=slot;
      else occupied.value++;
      hollows.value[i].z=0;
    }
    // Do not measure yesterday's impression when fitting the animal.
    last=i;rests.value[i].w=0;epoch++;
    const strength=(z<0?.0128:.0094)+pulse*.0134+rest*.0117;
    const h=hollows.value[i];
    h.set(x,z,Math.max(strength,h.z),yaw);
    return h.z;
  }
  // Four contacts have already loaded the fabric. Fit an oriented plane
  // to the actual displaced triangles. A deep seam can pass beneath a
  // rib, but a loose ridge should flatten rather than pierce the cat.
  function support(weight){
    const h=hollows.value[last],s=sin(h.w),c=cos(h.w);
    const at=(u,v)=>height(h.x+u*c+v*s,h.y-u*s+v*c);
    const a=at(-.036,0),b=at(.036,0),l=at(0,-.078),f=at(0,.078);
    const centre=(a+b+l+f+3*at(0,0))/7;
    const transverse=clamp((b-a)*10.1,-.119,.119);
    const fore=clamp((f-l)*5.1,-.103,.135);
    epoch++;return rests.value[last].set(centre,transverse,fore,weight);
  }
  function drape(y,x,z,h,k){
    if(!k.w)return y;
    const dx=x-h.x,dz=z-h.y;
    if(Math.abs(dx)>.27||Math.abs(dz)>.27)return y;
    const s=sin(h.w),c=cos(h.w),u=dx*c-dz*s,v=dx*s+dz*c;
    // Carry the soft pocket back to the pelvis; the haunches are
    // broader than the chest between the front paws.
    const r=u*u*126+v*v*(v<0?8.3:29);
    return y+(k.x+u*k.y+v*k.z+.004*r-y)*k.w*(1-step(.24,1.36,r));
  }
  let held=0,chair,quilt;
  function bind(geo,isChair){
    if(isChair)chair=clothMap(geo,true);else quilt=clothMap(geo,false);
  }
  function deformed(p,k){
    let h=p.getY(k);
    for(let j=0;j<occupied.value;j++)h+=contour(hollows.value[j],p.getX(k),p.getZ(k));
    for(let i=0;i<count.value;i++){
      const pad=pads.value[i],x=p.getX(k)-pad.x,z=p.getZ(k)-pad.y;
      const d=x*x+z*z;
      if(d<.059)h-=pad.z*Math.exp(-142*d);
    }
    for(let j=0;j<occupied.value;j++)h=drape(h,p.getX(k),p.getZ(k),hollows.value[j],rests.value[j]);
    return h;
  }
  function height(x,z){
    const mesh=z>0?quilt:chair;
    return mesh?mesh(x,z,deformed,epoch):surface(x,z);
  }
  function press(x,z,depth,angle=0){
    epoch++;
    if(count.value<pads.value.length)pads.value[count.value++].set(x,z,depth,angle);
    return surface(x,z)-depth*.88;
  }
  function stand(p,pulse){
    cradle(p.x,p.z,Math.PI-p.yaw,pulse);
    const a=sin(p.yaw),b=-cos(p.yaw);
    for(let w of [-.064,.064])for(let l of [-.11,.172])
      press(p.x+a*l-b*w,p.z+b*l+a*w,.014+.024*pulse,Math.PI-p.yaw-1.2*w);
  }
  function weight(x,z,impact,walk=0){
    if(x< -3.8||loads.value===3)return;
    const depth=.00236+.00338*impact+.00123*walk;
    force.value[loads.value++].set(x,z,depth);
  }
  function clear(dt=0){
    epoch++;count.value=loads.value=traces.value=0;
    // Retain the deepest part of a landing. The stuffing in the chair
    // returns more slowly than the cotton quilt. Age in game time only.
    let keep=0;
    for(let i=0;i<held;i++){
      const p=memory[i];
      p.z*=Math.exp(-(p.y>0?1.38:.933)*dt);
      if(p.z>.00046)memory[keep++].copy(p);
    }
    held=keep;
    keep=0;
    for(let i=0;i<occupied.value;i++){
      const h=hollows.value[i];
      h.z*=Math.exp(-(h.y>0?2.57:1.88)*dt);
      if(h.z>.00019){
        rests.value[i].w*=Math.exp(-3.72*dt);
        rests.value[keep].copy(rests.value[i]);hollows.value[keep++].copy(h);
      }
    }
    occupied.value=keep;
  }
  const near=(a,b)=>Math.abs(a.x-b.x)<.037&&Math.abs(a.y-b.y)<.037;
  function settle(){
    for(let i=0;i<count.value;i++){
      const p=pads.value[i];let k=0,small=0;
      while(k<held&&!near(p,memory[k])){
        if(memory[k].z<memory[small].z)small=k;
        k++;
      }
      if(k===held){
        if(held===memory.length)k=small;else held++;
        memory[k].z=0;
      }
      memory[k].set(p.x,p.y,Math.max(memory[k].z,p.z*.59),p.w);
    }
    outer:for(let i=0;i<held;i++){
      const p=memory[i];
      for(let j=0;j<count.value;j++)if(near(p,pads.value[j]))continue outer;
      after.value[traces.value++].copy(p);
    }
  }
  return {hollows,rests,support,occupied,cradle,pads,count,after,traces,force,loads,press,stand,weight,clear,settle,bind,height,forget(){held=occupied.value=0;clear()}};
}
export const compression=t=>t<0?0:step(0,.083,t)*(1-step(.086,.341,t));

// All shadows share a local plane, but their centres, widths and densities
// follow the moving parts. The raised paw doesn't leave a footprint behind.
// The open folio lies on the parlor rug. Heights in the same rotated
// frame as the page block in craft/decor.mjs. Support is averaged over
// a paw-width at the edge; this is not an invisible room-wide step.
function pageRise(x,z){
  if(Math.abs(x+.611)>.29||Math.abs(z+3.287)>.27)return 0;
  const a=x+.611,b=z+3.287,c=cos(.605),s=sin(.605);
  const u=c*a-s*b,v=s*a+c*b;
  const edge=Math.min(.211-Math.abs(u),.135-Math.abs(v));
  if(edge<-.023)return 0;
  const h=clamp((Math.abs(u)-.0005)/.201),w=clamp((v+.1315)/.263);
  const f=u>0?h:1-h;
  const leaf=.02499+.00318*sin(f*Math.PI)+(h-.5)*.01463+
    .00061*cos(w*10+f*3)+.0066*w**10*h**10;
  return step(-.023,.006,edge)*(.0007+leaf);
}
export function balance(root,hip,skull,legs,tail,shade){
  const pads=legs.map(()=>shadow(shade,.193,.251));
  const chest=shadow(shade,.577,.738),rump=shadow(shade,.52,.574),jaw=shadow(shade,.405,.421);
  const paw=vec(),tip=vec();
  const rest=legs.map(f=>f.position.clone());
  let lastX=0,lastZ=0;
  const flat=new T.Quaternion().setFromAxisAngle(vec(1,0,0),-Math.PI*.5);
  const orient=new T.Quaternion(),yaw=new T.Quaternion(),up=vec(0,1,0),slope=vec(),bound=vec(),size=vec();
  const invHip=new T.Matrix4(),invRoot=new T.Matrix4();
  for(const leg of legs){
    leg.userData.sole=new T.Matrix4();
    leg.userData.target=vec();leg.userData.pin=vec();leg.userData.support=false;
  }
  function reset(){
    hip.scale.set(1,1,1);hip.position.z=0;
    for(let i=0;i<legs.length;i++){
      legs[i].position.copy(rest[i]);legs[i].scale.set(1,1,1);
    }
  }
  function plant(bed,impact,onBed,running){
    const turn=root.rotation.y,ct=cos(turn),st=sin(turn),S=sin(hip.rotation.x);
    const depth=.013+.028*impact;
    if(onBed){
      const load=bed.cradle(root.position.x,root.position.z,turn,impact,root.userData.nest||0);
      root.position.y=surface(root.position.x,root.position.z)+.013-.022*impact-.83*load;
    }
    const Y=root.scale.y,base=root.position.y;
    const low=hip.position.y;
    hip.scale.y=1-.084*impact;
    const X=root.position.x,Z=root.position.z;
    const travel=Math.hypot(X-lastX,Z-lastZ);lastX=X;lastZ=Z;
    for(let i=0;i<legs.length;i++){
      const leg=legs[i],pad=pads[i],r=leg.rotation.x;leg.userData.soft=false;
      const z=leg.position.z+.018*cos(r)-.1689*sin(r);
      const x=leg.position.x;
      const dx=x*root.scale.x,dz=z*root.scale.z;
      const target=leg.userData.target;
      target.set(X+dx*ct+dz*st,base,Z+dz*ct-dx*st);
      // Keep the pad at its landing point and yaw as the body turns
      // over it. Fade the lock outside the reach of the shoulder; skips
      // and jumps must never draw a leg across the room.
      const u=leg.userData;
      const standing=u.follow&&running>.128&&!onBed&&u.swingArc===0&&Math.abs(r-u.stepAngle)<.0001;
      u.bearing=turn;
      if(standing){
        if(u.support&&travel>.0000001&&travel<.079){
          const slip=Math.hypot(target.x-u.pin.x,target.z-u.pin.z);
          const hold=1-step(.024,.068,slip);
          target.x+=(u.pin.x-target.x)*hold;
          target.z+=(u.pin.z-target.z)*hold;
          const angle=u.heading-turn;
          u.bearing=turn+hold*clamp(Math.atan2(sin(angle),cos(angle)),-.363,.363);
        }else u.heading=turn;
        u.pin.copy(target);
      }
      u.support=standing;
      const page=!onBed&&base<.059?pageRise(target.x,target.z):0;
      u.page=page;u.climb=page/Y;
      if(page)target.y+=page;
      const floor=onBed?(bed.press(target.x,target.z,depth,turn+x*1.28)-base)/Y:u.climb;
      const stretch=clamp((low*(1-running*.84)-S*z-floor)/(.17*hip.scale.y),-.41,.49);
      leg.position.y-=impact*.017;
      leg.scale.set(1+.187*impact,1-.1*impact+stretch,1+.131*impact);
      const lift=running>.16?.054*(leg.userData.flight||0):Math.max(0,.17*(1-cos(r))-.027*sin(r));
      leg.userData.grip=1-step(.002,.043,lift);
      pad.position.set(x,floor+.002,z);
      pad.scale.set(.193+lift*.44+.023*impact,.251+.35*lift,1);
      pad.material.opacity=(onBed?.52:.89)*(1-step(.002,.049,lift));
    }
    const nest=root.userData.nest||0;
    if(onBed&&nest>.001){
      const plane=bed.support(nest);
      // Pivot through the underside of the rib cage, not the floor.
      // Keep a thin layer of fur between the skin and seat. The head
      // compensates for the tilt so the horizon stays easy to follow.
      const roll=plane.y*root.scale.x/Y;
      const pitch=plane.z*root.scale.z/Y;
      hip.rotation.z+=nest*roll;
      hip.rotation.x+=nest*(.047-pitch);
      hip.position.x+=.139*nest*roll;
      hip.position.z-=.139*nest*(.047-pitch);
      const abdomen=outline[root.name]?.belly||0;
      hip.position.y+=nest*((plane.x-base)/Y-.1347+.115+.872*abdomen);
      skull.rotation.x+=nest*(pitch-.047)*.79;
      skull.rotation.z-=nest*roll*.87;
    }
    // Match the pad plane to the compressed surface after ALL paws have
    // pressed down. Keep the wrist free above it during weight transfer.
    hip.updateWorldMatrix(true,false);
    invHip.copy(hip.matrixWorld).invert();invRoot.copy(root.matrixWorld).invert();
    for(let i=0;i<legs.length;i++){
      const leg=legs[i],pad=pads[i],{target,grip,sole}=leg.userData;
      if(!grip)continue;
      const {x,z}=target;
      yaw.setFromAxisAngle(up,leg.userData.bearing);orient.copy(yaw);
      if(onBed){
        const d=.0186;
        target.y=bed.height(x,z)-.00052;
        slope.set(bed.height(x-d,z)-bed.height(x+d,z),2*d,bed.height(x,z-d)-bed.height(x,z+d));
        slope.x=clamp(slope.x,-.039,.039);slope.z=clamp(slope.z,-.039,.039);
        orient.setFromUnitVectors(up,slope.normalize()).multiply(yaw);
      }
      if(leg.userData.page){
        const d=.013;
        slope.set(pageRise(x-d,z)-pageRise(x+d,z),2*d,pageRise(x,z-d)-pageRise(x,z+d));
        slope.x=clamp(slope.x,-.00379,.00379);slope.z=clamp(slope.z,-.00379,.00379);
        slope.normalize();orient.setFromUnitVectors(up,slope).multiply(yaw);
      }
      size.copy(root.scale).multiply(leg.scale);
      size.y=Y*(1-impact*.113);
      bound.set(i<2?.06:-.06,-.0011,(i%2?-.139:.139)-.018).multiply(size).applyQuaternion(orient).add(target);
      sole.compose(bound,orient,size);
      if(onBed&&grip>.97){
        // Sample the deformed cloth on a small lattice under the
        // rotated paw. The main joint takes the slope, leaving just
        // the changing folds for the soft tissue under each toe.
        leg.userData.soft=true;
        const heights=leg.userData.relief.elements;
        for(let b=0;b<4;b++)for(let a=0;a<4;a++){
          paw.set((i<2?-.06:.06)+(a-1.5)*.016,.0011,
            (i%2?.139:-.139)+.018+(b-1.5)*.0192).applyMatrix4(sole);
          const relief=bed.height(paw.x,paw.z)-paw.y-.0007;
          heights[a+b*4]=clamp(relief,-.012,.012);
        }
      }
      sole.premultiply(invHip);
      pad.position.copy(target).applyMatrix4(invRoot);pad.position.y+=.0022;
      pad.quaternion.copy(root.quaternion).invert().multiply(orient).multiply(flat);
    }
    const offset=.028*sin(tail.rotation.z);
    const spread=.051*running+.072*impact;
    chest.position.set(.008*sin(skull.rotation.y),.002,.003+.15*S);
    chest.scale.set(.539+spread,.815+spread,1);
    chest.material.opacity=(onBed?.04:.545)+.075*impact-running*.096;
    rump.position.set(offset,.002,-.166+.12*S);
    rump.scale.set(.481+spread,.485+spread,1);
    rump.material.opacity=onBed?.04:.452-.107*running;
    paw.set(0,-.024,.087).applyQuaternion(skull.quaternion).add(skull.position);
    tip.copy(paw).applyQuaternion(hip.quaternion);
    const hover=tip.y*hip.scale.y+low;
    jaw.position.set(tip.x,.002,tip.z);
    jaw.scale.set(.306+.56*hover,.334+.49*hover,1);
    jaw.material.opacity=onBed?.05:.705-.41*step(.044,.29,hover);
  }
  function sit(){
    // Contact ellipses under both folded hocks, forefeet and the pelvis.
    for(let i=0;i<4;i++){
      const p=pads[i],front=i%2;legs[i].userData.support=false;legs[i].userData.soft=false;
      p.position.set((i<2?-1:1)*(front?.034:.066),.0022,front?.152:.047);
      p.scale.set(front?.149:.184,front?.183:.35,1);
      p.material.opacity=.918;p.quaternion.copy(flat);
    }
    chest.position.set(0,.0022,.048);chest.scale.set(.403,.536,1);chest.material.opacity=.614;
    rump.position.set(0,.0022,-.016);rump.scale.set(.439,.427,1);rump.material.opacity=.858;
    jaw.position.set(0,.0022,.146);jaw.scale.set(.29,.287,1);jaw.material.opacity=.193;
  }
  return {reset,plant,rest:sit};
}
