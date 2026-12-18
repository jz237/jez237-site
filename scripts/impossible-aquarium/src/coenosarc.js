// Tiny animals sharing one limestone sheet. At arm's length the cups
// are part of the surface relief. Up close each has a mouth, a skirt
// and two interleaved cycles of six feeding tentacles.
import * as T from 'three';
import {TAU,col,v,up,rng,smooth,unit} from './base.js';
import {cups} from './ridges.js';
import {Form} from './polypary.js';
import {common,lens,marine} from './light.js';

function animal(L){
 const B=new Form(L),R=rng(8911);
 const cycle=[
   [-.736,.591,.091,0,.274],[.061,.749,.134,.012,.412],[.228,.63,.279,.009,.674],
   [.407,.501,.611,.176,.791],[.483,.483,.651,.457,.897],[.468,.394,.477,.146,.747],
   [.401,.337,.136,.081,.613],[.431,.231,.324,.029,.816],[.512,.166,.723,.37,.926],
   [.519,.118,.451,.186,.732],[.312,.089,.027,.08,.162],[.294,.002,.017,0,.026]
 ];
 const ix=[[0,3,6,11],[0,2,4,6,9,11],cycle.map((_,i)=>i)];
 B.lathe(ix[L].map(i=>cycle[i]),[8,12,24][L],1,(p,a,r,h,t)=>{
    const s=Math.sin(12*a+.22*t);
    p.y+=.012*s*t;
    p.z*=1.-.574*smooth(.61,.942,t);
    p.x*=1.+.046*s;
 });
 // The calcified lip stays put when the animal slips inside.
 if(L>0){
   const rim=[
     [.048,1.157,.042,0,.165],[.268,1.104,.17,.04,.257],[.387,.984,.29,.093,.524],
     [.477,.838,.61,.34,.89],[.521,.785,.83,.79,.983],[.528,.751,.94,.74,1.],
     [.489,.679,.863,.453,.779],[.397,.587,.349,.121,.441],[.276,.49,.146,.01,.164]
   ];
   const shape=L===2?rim:[rim[0],rim[3],rim[5],rim[8]];
   B.lathe(shape,L===2?48:12,3,(p,a,r,h,t)=>{
     const s=.413*Math.sin(5.*a+.09)+.672*Math.cos(a*3.17);
     const line=Math.pow(Math.max(0,Math.cos(12*a+.23*Math.sin(4*a))),.618);
     const q=.118*s+.033*Math.sin(18.*a+.3)+.068*line;
     p.x*=1.+q;p.z*=1.+q;
     p.y+=.053*s+.043*line+.012*Math.sin(7.*a+t);
   });
 }
 const count=L===0?6:12;
 for(let j=0;j<count;j++){
    const a=j*TAU/count+R(-.031,.032);
    const k=[3,4,11][L],n=[1,4,15][L];
    const phase=R(),reach=R(.647,.876)*(j%2===0||L===0?1.:.81);
    const lean=R(-.163,.183),rise=R(.695,.984)*(j%2===0?.893:1.);
    const shape=R(.997,1.226)*[1.59,1.076,1][L];
    const path=[],width=[];
    for(let i=0;i<=n;i++){
       const t=L===2?.5-.5*Math.cos(Math.PI*i/n):i/n;
       const angle=a+lean*t*t;
       const r=.369+reach*t*(.729+.319*t);
       const y=.339+t*(rise+.139*Math.sin(Math.PI*t))+.06*Math.sin(t*4.87+phase*3.);
       path.push(v(r*Math.cos(angle),y,r*Math.sin(angle)));
       const swell=.074*Math.exp(-((t-.876)**2)*51.);
       const dome=Math.sqrt(Math.max(.003,1.-Math.max(.0,(t-.921)/.079)**2));
       const thick=(.124+.019*Math.cos(3.*t)-.079*t+swell)*dome;
       width.push((i===n?L===0?.067:L===1?.033:.005:thick)*shape);
    }
    B.stem(path,width,k,2,(t)=>[.681+.279*t,.082+.523*smooth(.557,.914,t),.62+.42*t],phase,.463);
 }
 return B.finish();
}

const vertex=common+lens+/*glsl*/`
 attribute vec4 tissue;
 attribute vec3 dye;
 attribute vec4 chart;
 uniform mat3 reflex[2];
 varying vec3 P,N,ink;
 varying vec4 crest,trace;
 varying vec3 radialWall;
 void main(){
   vec3 root=instanceMatrix[3].xyz;
   vec3 p=position;
   mat3 rotation=mat3(instanceMatrix);
   float k=length(rotation[0]);
   float s=chart.z,phase=s*6.283185;
   float t=tissue.y;
   vec2 u=clamp(chart.xy*1.314,vec2(-1.),vec2(1.));
   vec3 x=max(vec3(.0),1.-abs(u.x-vec3(-1.,.0,1.)));
   vec3 y=max(vec3(.0),1.-abs(u.y-vec3(-1.,.0,1.)));
   float wave=dot(y,(chart.w<.5?reflex[0]:reflex[1])*x);
   float eat=.5+.5*sin(time*(.924+s*.483)+phase+8.76*chart.x);
   float curl=.149*eat*eat+.516*smoothstep(.691,.998,s)*day;
   float alarm=smoothstep(.053+.143*s,.439+.322*s,wave);
   float withdraw=mix(curl,1.,alarm);
   float arm=tissue.x==2.?t:.0;
   float tip=arm*arm;
   float meal=time*(1.791+.446*s)+phase+5.*tissue.w;
   if(tissue.x==2.){
      p.xz*=1.+.229*tip*sin(meal-1.63*arm)-withdraw*arm*.911;
      p.xz+=tip*.101*vec2(cos(meal+.369),sin(.811*meal));
      p.y+=tip*.153*sin(meal*.71)+.386*arm*withdraw;
   }
   // Draw the crown into the socket. The basal skirt stays sealed.
   float cap=smoothstep(-.57,.241,p.y);
   if(tissue.x<2.5){
      p.y-=cap*(.196+.721*withdraw)*withdraw+.194*withdraw*max(.0,p.y);
      p.xz*=1.-.362*cap*withdraw;
      p.y-=.721*arm*withdraw*withdraw;
   }
   float flex=tip*(1.-withdraw);
   vec3 flow=current(root,time*.857,surge);
   P=root+rotation*p+k*flex*(flow*.469+.078*vec3(sin(meal),.0,cos(meal*.72)));
   N=normalize(rotation*normal);
   radialWall=normal;
   ink=instanceColor;
   crest=vec4(dye,tissue.x);
   trace=vec4(t,tissue.w,s,withdraw);
   gl_Position=projectWet(P);
 }
`;
const fragment=common+marine+/*glsl*/`
 varying vec3 P,N,ink;
 varying vec4 crest,trace;
 varying vec3 radialWall;
 void main(){
   vec3 eye=normalize(cameraPosition-P);
   vec3 n=normalize(N);
   if(dot(n,eye)<.0)n=-n;
   float stem=1.-step(.5,abs(crest.w-2.));
   float t=trace.x,k=trace.z;
   float cold=smoothstep(.018,.181,ink.b-.049*ink.r)*(.23+.71*k);
   vec3 rim=mix(vec3(.983,.327,.074),vec3(.791,.214,.31),cold);
   vec3 tip=mix(vec3(1.07,.668,.293),vec3(.834,.951,.629),cold);
   float swell=smoothstep(.64,.971,t);
   vec3 base=ink*(.792+.363*k);
   vec3 c=mix(base,rim,(.29+.276*k)*crest.x);
   c=mix(c,tip,crest.y*(.52+.421*k));
   vec2 st=vec2(P.x-.762*P.z,P.y+.149*P.x+.493*P.z)*156.;
   vec3 grit=texture2D(stone,st+trace.y).rgb;
   c*=.751+.231*grit.g+.262*grit.r;
   vec4 coat=texture2D(stone,st*3.73+trace.y*6.);
   float bone=smoothstep(.631,.829,coat.g+.361*(coat.b-.423));
   float cell=smoothstep(.724,.922,grit.b+.217*(coat.g-.117));
   float stripe=.5+.5*sin(t*27.+k*9.+.918*grit.g);
   c*=1.-.194*stem*stripe+.111*stem*(grit.g-.511);
   c+=vec3(.211,.184,.137)*stem*bone*(.19+.812*swell);
   c+=vec3(.346,.417,.347)*stem*cell;
   c*=.904+.233*coat.b;
   c=mix(c,c*.726+.47*vec3(.627,.281,.167),.463*stem*(1.-swell));
   float wrap=1.-sat(dot(eye,n));
   float ao=crest.z*(1.-.683*trace.w)*mix(.482+.54*t,.85+.149*t,stem);
   if(crest.w>2.5){
      ao=crest.z*(.72+.251*trace.w);
      c=mix(ink*vec3(.632,.438,.463),vec3(.511,.274,.174),.39*crest.y);
      c*=.71+.36*grit.g+.24*coat.r+.18*bone;
      c+=vec3(.18,.078,.036)*cell*crest.y;
   }
   vec3 light=illumination(P,n,ao,.23+.53*stem);
   // The thinner tentacles transmit light around a darker canal.
   // Radial folds stay attached to the base as the crown bends.
   float radial=atan(radialWall.z,radialWall.x+.00001);
   float fold=pow(.5+.5*cos(12.*radial+.51*sin(4.3*t)),5.);
   float inner=smoothstep(.48,.91,abs(dot(eye,n)))*stem*(1.-swell*.73);
   float vein=.5+.5*sin(11.2*t+7.1*trace.y+.45*sin(time*1.174+k));
   float membrane=(.12+.88*stem)*(.26+.74*wrap);
   c*=1.-inner*(.174+.21*vein)-.21*fold*(1.-stem);
   vec3 body=c*(.626+.407*ao)*light;
   vec3 through=mix(vec3(.318,.091,.039),vec3(.383,.277,.118),swell);
   float back=smoothstep(-.27,.96,-dot(eye,sun));
   body+=through*membrane*ao*day*(.29+.75*back);
   body+=vec3(.087,.051,.036)*ao*fold*(1.-stem)*day;
   body+=c*vec3(.151,.231,.179)*(.078+.922*stem*swell)*(.46+.67*day)*ao;
   body+=c*vec3(.11,.74,.522)*(.15+.872*crest.y)*(.07+.74*(1.-day))*ao*(crest.w>2.5?.1:1.);
   float shine=pow(sat(dot(n,normalize(eye+skyDir[0]))),72.);
   body+=vec3(.083,.136,.148)*wrap*wrap*ao*stem*(.06+.73*day);
   body+=vec3(.104,.171,.166)*shine*ao*day*(.82+.47*cell);
   body+=vec3(.104,.071,.047)*stem*ao*day*swell*(.36+bone*.677);
   gl_FragColor=oceanColor(body,P);
 }
`;

// Locate the point in the original triangle pair. A parametric
// approximation to the bowl would miss the ruffled edge by millimetres.
function chartOf(mesh){
 const {K,layers,N}=mesh.userData.sheet;
 const {position,relief}=mesh.geometry.attributes;
 const n=K*layers.length;
 const b=v(),a=v(),c=v(),x=v(),y=v(),q=v();
 function locate(out,axis,u,h,t,r){
   const k=Math.floor((t+TAU)%TAU*K/TAU);
   let row=0;
   while(row+1<layers.length&&layers[row+1][0]<r)row++;
   const j=h*n+row*K;
   const s=j+k,m=j+(k+1)%K;
   x.set(u.x*.997,u.y*.997,0);
   for(let z=0;z<2;z++){
      const indices=z?[s,m+K,s+K]:[s,m,m+K];
      a.fromBufferAttribute(relief,indices[0]);a.z=0;
      b.fromBufferAttribute(relief,indices[1]);b.z=0;
      c.fromBufferAttribute(relief,indices[2]);c.z=0;
      T.Triangle.getBarycoord(x,a,b,c,q);
      if(!z&&q.y<.0)continue;
      a.fromBufferAttribute(position,indices[0]);
      b.fromBufferAttribute(position,indices[1]);
      c.fromBufferAttribute(position,indices[2]);
      T.Triangle.getNormal(a,b,c,axis);
      if(axis.dot(mesh.userData.sheet.axis)<.0)axis.negate();
      out.copy(a).multiplyScalar(q.x).addScaledVector(b,q.y).addScaledVector(c,q.z);
      return;
   }
 }
 const skin=new T.BufferGeometry();
 // The renderer can retire its static vertex arrays after the first
 // upload. Keep the two small collision surfaces on the CPU as well.
 skin.setAttribute('position',new T.BufferAttribute(position.array,3));
 skin.setIndex(new T.BufferAttribute(mesh.geometry.nearIndex.array,1));
 skin.boundingSphere=mesh.geometry.boundingSphere;
 const target=new T.Mesh(skin,new T.MeshBasicMaterial({side:T.DoubleSide}));
 const probes=[],slope=v();
 for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const x=.649*i,y=.649*j;
   const p=v();
   if(i||j)locate(p,slope,{x,y},N-1,Math.atan2(y,x),Math.hypot(x,y));
   else p.fromBufferAttribute(position,n*(N-1));
   probes.push(p);
 }
 return {mesh,target,probes,locate};
}

function prepare(rows){
 const n=rows.reduce((m,s)=>m+s.mesh.userData.sheet.N*cups.length,0);
 const matrix=new Float32Array(n*16),chart=new Float32Array(n*4),inks=new Float32Array(n*3);
 const item=new T.Object3D(),out=v(),axis=v(),c=col(0);
 const R=rng(374443);
 const pink=col(0xd4837f),sand=col(0xcf873d);
 let j=0;
 for(const [id,row] of rows.entries()){
   const {mesh,locate}=row;
   const {K,N,layers,strain}=mesh.userData.sheet;
   row.start=j;
   for(let h=0;h<N;h++){
     const scale=mesh.geometry.attributes.relief.getZ(h*layers.length*K);
     for(const point of cups){
       locate(out,axis,point,h,point.t,point.r);
       const phase=R();
       const size=point.size*scale;
       item.position.copy(out).addScaledVector(axis,-(.337+.098*point.value+.072*phase)*size);
       item.quaternion.setFromUnitVectors(up,axis);
       item.rotateY(phase*TAU);
       item.scale.setScalar(size);item.updateMatrix();
       item.matrix.toArray(matrix,j*16);
       const l=j*4;
       chart[l]=point.x;chart[l+1]=point.y;chart[l+2]=phase;chart[l+3]=id;
       c.copy(strain).lerp(id?pink:sand,.24+.576*point.value).multiplyScalar(.511+.346*phase);
       c.toArray(inks,3*j);
       j++;
     }
   }
   row.end=j;
 }
 return {n,matrix,chart,inks};
}

function channel(L,model,w,material){
 const {n,matrix,chart,inks}=model;
 const g=animal(L);
 const m=new T.InstancedMesh(g,material,n);
 m.name='Plate coral · feeding polyps '+L;
 m.frustumCulled=false;
 m.count=0;m.visible=false;
 const matrices=m.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const charts=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage);
 g.setAttribute('chart',charts);
 const tint=m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage);
 const ids=new Int32Array(n).fill(-1);
 w.land.add(m);
 let a=n,b=0,count=0;
 function place(i){
    const j=count++;
    if(ids[j]===i)return;
    ids[j]=i;a=Math.min(a,j);b=j+1;
    for(let k=0;k<16;k++)matrices.array[16*j+k]=matrix[16*i+k];
    for(let k=0;k<4;k++)charts.array[4*j+k]=chart[4*i+k];
    for(let k=0;k<3;k++)tint.array[3*j+k]=inks[3*i+k];
 }
 function upload(){
    if(a<b)for(const attr of [matrices,charts,tint]){
       attr.clearUpdateRanges();
       attr.addUpdateRange(a*attr.itemSize,(b-a)*attr.itemSize);
       attr.needsUpdate=true;
    }
    m.visible=count>0;m.count=count;
    a=n;b=count=0;
 }
 return {place,upload,m,ids};
}

export function terraces(w){
 // These two groups are the copper and rose colonies on the west wall.
 const rows=w.plants.list.filter(m=>[101,140].includes(m.userData.sheet?.site)).map(chartOf);
 const model=prepare(rows);
 const {matrix,n}=model,{U}=w;
 const reflex=U.reflex=unit(rows.map(()=>new T.Matrix3().multiplyScalar(0)));
 const material=new T.ShaderMaterial({uniforms:{...U},vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});
 const levels=[0,1,2].map(k=>channel(k,model,w,material));
 const last=new Int8Array(n).fill(-1);
 const distances=new Float32Array(n);
 for(let i=0;i<n;i++)distances[i]=Math.hypot(matrix[16*i],matrix[16*i+1],matrix[16*i+2]);
 // Coarse rejection only. Retain the same per-polyp screen and
 // occlusion tests everywhere a block could possibly be visible.
 for(const row of rows){
   row.blocks=[];
   const p=v(),box=new T.Box3(),sphere=new T.Sphere();
   for(let start=row.start;start<row.end;start+=48){
     box.makeEmpty();
     const end=Math.min(row.end,start+48);
     let rad=0;
     for(let i=start;i<end;i++){
       box.expandByPoint(p.fromArray(matrix,i*16+12));
       rad=Math.max(rad,distances[i]);
     }
     box.getBoundingSphere(sphere);
     row.blocks.push({start,end,p:sphere.center.clone(),radius:sphere.radius+2.24*rad,rad});
   }
 }
 w.plankton?.colonise?.(rows);
 const cutoff=[1.097,3.296,10.86];
 function detail(cam,pixels,secondary,outside,bake){
   const keep=!cam.userData?.prime;
    for(const {mesh} of rows)mesh.userData.sheet.feeding=false;
    if(!secondary&&!outside&&!bake){
       const e=cam.matrixWorldInverse.elements;
       const o=cam.position,proj=cam.projectionMatrix.elements;
       const sx=proj[0],sy=proj[5],ox=proj[8],oy=proj[9];
       const hx=Math.hypot(sx,1+Math.abs(ox)),hy=Math.hypot(sy,1+Math.abs(oy));
       const half=.5*pixels*(w.mobile?.731:w.U.low.value>.5?.797:1.);
       for(const {mesh,blocks} of rows){
          const s=mesh.geometry.boundingSphere;
          if(o.distanceTo(s.center)>s.radius+.00163*half||o.distanceToSquared(s.center)>5.76)continue;
          for(const block of blocks){
          const {start,end,p,radius,rad:maxSize}=block;
          const a=p.x-o.x,b=p.y-o.y,c=p.z-o.z,d=-a*e[2]-b*e[6]-c*e[10];
          if(d< -radius||d>maxSize*half*1.13+radius||
             Math.abs(sx*(a*e[0]+b*e[4]+c*e[8])-ox*d)>d+hx*radius||
             Math.abs(sy*(a*e[1]+b*e[5]+c*e[9])-oy*d)>d+hy*radius)continue;
          for(let i=start;i<end;i++){
             const j=i*16;
             const x=matrix[j+12]-o.x,y=matrix[j+13]-o.y,z=matrix[j+14]-o.z;
             const depth=-x*e[2]-y*e[6]-z*e[10];
             const rad=distances[i];
             if(depth< -2*rad||depth>rad*half*1.13)continue;
             if(Math.abs(sx*(x*e[0]+y*e[4]+z*e[8])-ox*depth)>depth+2.23*hx*rad||
                Math.abs(sy*(x*e[1]+y*e[5]+z*e[9])-oy*depth)>depth+2.23*hy*rad)continue;
             if(matrix[j+4]*x+matrix[j+5]*y+matrix[j+6]*z>rad*(.021+.22*depth))continue;
             const px=rad*half/Math.max(.001,depth);
             let l=px>cutoff[2]?2:px>cutoff[1]?1:px>cutoff[0]?0:-1;
             const previous=last[i];
             if(previous===l+1&&px>cutoff[previous]*.859)l=previous;
             if(previous===l-1&&px<cutoff[l]*1.061)l=previous;
             if(l>=0){
               levels[l].place(i);
               mesh.userData.sheet.feeding=true;
             }
             if(keep)last[i]=l;
          }
          }
       }
    }
    for(const l of levels)l.upload();
 }
 // Prime the first high-resolution draw offscreen before a visitor
 // switches from a wide view to the feeding shelf.
 function warm(renderer,cam){
   const {mesh,start}=rows[1],fine=levels[2];
   const p=mesh.geometry.boundingSphere.center;
   cam.position.copy(p);cam.position.y+=.39;cam.lookAt(p);
   fine.place(start);fine.upload();
   renderer.render(fine.m,cam);
   fine.upload();
 }
 const hits=[];
 function contact(ray,far){
   let t=far;
   for(const {target} of rows){
      hits.length=0;
      target.raycast(ray,hits);
      for(const hit of hits)if(hit.distance>.002&&hit.distance<t)t=hit.distance;
   }
   hits.length=0;return t;
 }
 let lastTime=-100;
 function current(t,reset=false){
    const gap=t-lastTime;
    lastTime=t;
    // A wet sheet contracts promptly, then releases irregularly as
    // the colony relaxes. A link only needs the current contractions.
    for(const [i,{probes}] of rows.entries()){
       const map=reflex.value[i].elements;
       for(let k=0;k<9;k++){
         const p=probes[k];
         let a=0;
         for(let j=0;j<U.waftCount.value;j++){
            const s=U.wafts.value[j];
            const d=(p.x-s.x)**2+(p.y-s.y)**2+(p.z-s.z)**2;
            a=Math.max(a,s.w/(1.+86.*d));
         }
         if(!reset&&gap>=0&&gap<4.02){
           const age=.592+.28*Math.cos(14.11*k+1.61*i);
           const open=Math.exp(-gap*age);
           a=Math.max(a,Math.max(0,(map[k]+.086)*open-.086));
         }
         map[k]=a;
       }
    }
 }
 return {detail,contact,current,levels,model,rows,reflex,warm};
}
