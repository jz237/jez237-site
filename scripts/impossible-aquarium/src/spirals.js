import * as T from 'three';
import {v,clamp,smooth} from './base.js';
import {common,lens,marine} from './light.js';
import {branchiae} from './radioles.js';

const enamel=[
 [0xdb5d1c,0xffb213,0xffffa3],  // yolk
 [0xab553b,0xfff9e9,0xf16934],  // russet and ivory
 [0x3037b1,0x566efe,0x8ceaff],  // cobalt
 [0xa01936,0xfe4c5f,0xffbbae],  // coral
 [0x805249,0xffedbd,0xaf3923],  // chestnut
 [0x43688a,0xeafffe,0x6088c4]   // pale blue
].map(row=>row.map(c=>new T.Color(c)));

// The worm draws both crowns into its tube. A second touch can
// interrupt an animal partway out without re-exposing the plumes.
export function unfurl(animal,t){
 const age=t-animal.start;
 if(age<0||age>8)return 1;
 const phase=animal.phase;
 const onset=.014+.047*phase;
 const wait=1.36+2.981*phase;
 if(age<wait)return (animal.previous??1)*(1.-smooth(onset,onset+.113+.063*phase,age));
 return smooth(wait,wait+1.11+1.13*phase,age);
}
function fold(animal,t){
  const spread=unfurl(animal,t);
  if(t-animal.start<.216)return;
  animal.previous=spread;animal.start=t;
}

export function fanworms(w,rock){
 const {animals,colonies}=rock;
 const material=new T.ShaderMaterial({vertexShader:plumeVertex,fragmentShader:plumeFragment,
   uniforms:{...w.U},side:T.DoubleSide});
 const count=animals.length;
 const levels=[0,1,2,3].map(i=>{
   const g=branchiae(i);
   const mesh=new T.InstancedMesh(g,material,count);
   const buf=()=>new T.InstancedBufferAttribute(new Float32Array(4*count),4).setUsage(T.DynamicDrawUsage);
   const spine=buf(),border=buf(),filament=buf();
   g.setAttribute('spine',spine);g.setAttribute('border',border);g.setAttribute('filament',filament);
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   mesh.frustumCulled=false;mesh.name='Two spirals • '+i;
   mesh.count=0;w.land.add(mesh);
   return {mesh,spine,border,filament,n:0};
 });
 const local=v(),volume=new T.Frustum(),vp=new T.Matrix4(),sphere=new T.Sphere();
 const bounds=[.0,7.8,31.4,106.4];
 function detail(cam,pixels,secondary,outside,bake){
   const keep=!cam.userData?.prime;
   const eye=cam.position,t=w.U.time.value;
   const clip=!outside&&!bake;
   if(clip)volume.setFromProjectionMatrix(vp.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   const res=pixels*(secondary?.39:w.mobile?.407:.514);
   for(const a of animals){
     const {centre,length,matrix,phase,colour}=a;
     const range=local.subVectors(centre,eye).length();
     const r=bake?4:res*length/Math.max(.016,range-length*.305);
     if(r<1.47)continue;
     if(clip&&!volume.intersectsSphere(sphere.set(centre,length*.988)))continue;
     let k=r>bounds[3]?3:r>bounds[2]?2:r>bounds[1]?1:0;
     if(!secondary&&!bake){
        if(a.last===k+1&&r>.83*bounds[k+1])k++;
        else if(a.last===k-1&&r<1.14*bounds[k])k--;
        if(keep)a.last=k;
     }
     const l=levels[k],j=l.n++;
     const [x,y,z]=enamel[colour];
     l.mesh.setMatrixAt(j,matrix);
     l.spine.setXYZW(j,x.r,x.g,x.b,phase);
     l.filament.setXYZW(j,y.r,y.g,y.b,unfurl(a,t));
     l.border.setXYZW(j,z.r,z.g,z.b,colour);
   }
   for(const l of levels){
      l.mesh.visible=l.n>0;l.mesh.count=l.n;
      if(l.n){
        l.mesh.instanceMatrix.needsUpdate=true;
        l.spine.needsUpdate=l.filament.needsUpdate=l.border.needsUpdate=true;
      }
      l.n=0;
   }
 }
 function touch(p,e,power){
    const distance=clamp(.084+.221*power,.124,.384);
    for(const a of animals){
      if(p.distanceToSquared(a.centre)<distance*distance)fold(a,e);
    }
 }
 // Use the actual nose and direction of the near fish. A tail leaving
 // a colony does not trip the worm again as it reopens.
 function update(t,instant){
    if(instant){
       for(const a of animals)a.start=-1e3;
       return;
    }
    for(const f of w.life.portraits.concat(w.arrivals?.members||[])){
      if(f.hidden||f.p.y>2.426)continue;
      local.copy(f.p).addScaledVector(f.heading,.374*f.size);
      const near=.079+.232*f.size;
      for(const c of colonies){
         if(c.p.distanceToSquared(local)>(c.r+near+.04)**2)continue;
         for(const a of c.bases){
           if(a.centre.distanceToSquared(local)<near*near&&f.heading.dot(a.dir)<-.194)fold(a,t);
         }
      }
    }
 }
 // Carry just the ongoing contractions in a postcard, never the input.
 function snapshot(t){
   const active=[];
   for(let j=0;j<count;j++){
     const a=animals[j],age=t-a.start;
     if(age>=0&&age<=7)active.push(j,age,a.previous);
   }
   return active;
 }
 function recall(values,t){
    for(const a of animals)a.start=-1e3;
    for(let i=0;i<values.length;i+=3){
       const a=animals[values[i]];
       if(!a)continue;
       a.start=t-values[i+1];a.previous=values[i+2];
    }
 }
 return {animals,colonies,levels,detail,touch,update,snapshot,recall};
}

const plumeVertex=common+lens+/*glsl*/`
 attribute vec4 plume,spine,border,filament;
 varying vec3 P,N,ink;
 varying vec4 part;
 void main(){
    float kind=plume.x,t=plume.y,u=plume.z,ao=plume.w;
    float s=spine.w,c=border.w;
    float open=filament.w;
    mat3 axes=mat3(instanceMatrix);
    vec3 q=position,n=normal;
    ink=spine.rgb;
    if(kind>1.5){
       float a=6.283185*s;
       float h=q.y;
       float theta=.061*sin(time*1.48+.31*a+h*2.3)+.021*sin(4.*time+a+h*5.);
       float twist=h*(theta+.161*(s-.5)+.306*(1.-open));
       float sn=sin(twist),cs=cos(twist);
       mat2 turn=mat2(cs,-sn,sn,cs);
       q.xz=turn*q.xz;
       n.xz=turn*n.xz;
       q.x+=h*h*(.023*sin(2.17*time+a+q.z)+.069*sin(.637*time+a+q.x));
       q.z+=h*(.032*cos(.881*time+a-h)+.017*sin(3.7*time+q.x*6.+a));
       q.y*=.949+.119*s+.023*cos(time*2.44+7.*t+a);
       q.xz*=.947+.106*fract(s*2.);
       // The radioles fold against the central axis before it descends.
       // The calcified rim remains in place while the lid turns over.
       float lifted=smoothstep(.096,1.,open);
       q.y=.099+(q.y-.099)*(.092+.908*lifted)-.139*(1.-lifted);
       q.xz*=.06+.94*smoothstep(.215,.91,open);
       float l=.742+.104*cos(a+t*17.7);
       float ring=1.-smoothstep(.026,.114,abs(u-l));
       float tick=1.-smoothstep(.011,.051,abs(u-.413-.047*sin(t*26.+a)));
       if(c<.5||abs(c-3.)<.5){
         ring=.386*ring+.93*smoothstep(.763,1.,u);tick*=.293;
       }
       if(abs(c-2.)<.5)ring=.91*smoothstep(.528,1.,u);
       ink=mix(spine.rgb,filament.rgb,smoothstep(.0,.298,u));
       ink*=.971+.147*cos(t*28.32+1.7*a)+.128*sin(367.*t+a);
       ink=mix(ink,border.rgb,clamp(.923*ring+.437*tick,.0,1.));
       ink=mix(ink,vec3(.91,.878,.794),.18*smoothstep(.921,1.,u));
       if(kind>2.5)ink=mix(ink,filament.rgb,.137);
    }else if(kind>.5){
       float f=smoothstep(.0,.386,open);
       float theta=f*(.407+.114*s);
       float sn=sin(theta),cs=cos(theta);
       mat2 fold=mat2(cs,sn,-sn,cs);
       q.yz=fold*q.yz;
       n.yz=fold*n.yz;
       q.yz+=vec2(.137+.017*f,.243*f);
       vec3 base=mix(spine.rgb,vec3(.48,.152,.034),.441);
       ink=mix(base,vec3(.976,.683,.221),1.-smoothstep(.039,.16,abs(t-.62)));
       ink=mix(ink,vec3(.928,.767,.511),smoothstep(.869,.99,t));
       ink*=.896+.135*cos(19.*atan(position.x,position.z+.00001));
    }else{
       ink=mix(vec3(.259,.113,.054),vec3(.954,.731,.427),smoothstep(.026,.794,t));
       ink*=.896+.147*cos(7.*atan(q.x,q.z+.00001));
    }
    P=(instanceMatrix*vec4(q,1.)).xyz;
    N=normalize(axes*n);
    part=vec4(kind,u,ao,t);
    gl_Position=projectWet(P);
 }`;

const plumeFragment=common+marine+/*glsl*/`
 varying vec3 P,N,ink;
 varying vec4 part;
 void main(){
    vec3 n=normalize(N),eye=normalize(cameraPosition-P);
    if(dot(eye,n)<.0)n=-n;
    float f=step(1.5,part.x);
    float ao=part.z;
    float rim=1.-abs(dot(n,eye));
    vec3 light=illumination(P,n,.089+.907*ao,.27+.561*f);
    float spec=pow(sat(dot(n,normalize(eye+sun))),37.);
    vec3 pigment=ink;
    if(f<.5){
       vec2 crustUV=P.xy*6.22-P.zy*4.17;
       vec3 grain=texture2D(stone,crustUV).rgb;
       float scar=smoothstep(.415,.782,.31*grain.b+.68*grain.g+.123*grain.r);
       float rim=1.-smoothstep(.043,.29,abs(part.w-.481));
       float young=smoothstep(.416,.831,part.w);
       float pale=.62+.576*grain.b+.213*grain.r;
       vec3 crust=mix(vec3(.263,.064,.079),vec3(.384,.246,.073),grain.g);
       pigment=mix(ink,crust,scar*(1.-young)*.894);
       pigment*=pale*(1.-.126*rim);
    }
    vec3 body=pigment*(light*(.761+.324*ao)+vec3(.196*day*ao)*(.61+.643*f));
    body+=day*ao*(.091*spec+.028*rim*rim);
    gl_FragColor=oceanColor(body,P);
 }`;
