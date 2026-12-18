// A fan is made of many small eight-armed animals. Each has a fixed
// socket, a flexible column and two rows of pinnules on every arm.
import * as T from 'three';
import {PI,TAU,up,v,unit,rng,mix} from './base.js';
import {lifting,carried,edge} from './fan-current.js';
import {Form} from './polypary.js';
import {common,lens,marine} from './light.js';

function crown(L){
 const B=new Form(L);
 const lip=[
  [-.302,.467,.031,0,.173],[-.136,.758,.132,.019,.377],[-.076,.793,.246,.038,.473],
  [.159,.764,.371,.072,.652],[.277,.714,.512,.083,.811],[.407,.631,.708,.134,.973],
  [.463,.586,.867,.193,1.],[.441,.544,.798,.082,.841],[.38,.526,.447,.011,.427],
  [.286,.422,.237,.007,.154],[.263,.248,.176,.015,.106],[.261,0,.014,0,.068]
 ];
 const disc=[
  [.071,.431,.109,.128,.142],[.389,.493,.36,.213,.44],[.544,.436,.514,.339,.57],
  [.792,.351,.721,.452,.763],[.927,.384,.843,.646,.918],[.991,.474,.966,.712,.992],
  [1.003,.408,.839,.648,.856],[.961,.267,.653,.247,.517],[1.031,.218,.758,.343,.69],
  [1.064,.127,.912,.593,.917],[1.061,.098,.708,.429,.762],[1.029,.071,.26,.13,.32],
  [.938,.058,.142,.013,.102],[.927,.006,.036,.0,.021]
 ];
 const around=[4,6,9,16,40][L];
 const base=[[0,5,11],[0,4,6,11],[0,2,4,6,8,11],[0,2,3,5,6,8,9,11]][L];
 const head=[[0,5,13],[0,3,5,13],[0,2,4,5,7,13],[0,2,3,4,5,6,7,9,11,13]][L];
 B.lathe(base?base.map(i=>lip[i]):lip,around,1,(p,a,r,h,t)=>{
    const edge=.14*Math.sin(4*a)+.32*Math.sin(a*3.+h)+.526*Math.sin(a*8.+.316)+.127*Math.cos(a*19.-h);
    const k=1.+.153*edge;
    p.x*=k;p.z*=k;p.y+=.139*r*edge;
 });
 B.lathe(head?head.map(i=>disc[i]):disc,around,2,(p,a,r,h,t)=>{
    const k=1.+.109*Math.sin(8.*a+.134*h);
    p.x*=k;p.z*=k*(.96-.58*Math.max(0,2.4*t-1.465));
    p.y+=.054*r*Math.sin(a*8+.176*h);
 });
 if(L===0)return B.finish();
 const R=rng(738369);
 for(let j=0;j<8;j++){
   const a=TAU*j/8+R(-.052,.052),c=Math.cos(a),s=Math.sin(a);
   const phase=R(),lean=R(-.169,.137),curve=R(-.067,.193);
   const reach=R(.873,1.061),rise=R(.251,.747);
   const h=[0,1,3,8,20][L],k=[0,3,4,6,12][L];
   const path=[],width=[];
   const axis=(t,z=0,d=0)=>{
     const u=.308+reach*t*(.617+.558*t-.179*t*t)+d;
     const l=z+lean*t*t+curve*Math.sin(t*PI);
     const y=.927+rise*t+(.186+.167*phase)*Math.sin(t*PI);
     return v(c*u+s*l,y,-s*u+c*l);
   };
   const radius=t=>.153-.098*t-.023*t*t+.016*Math.sin(t*PI);
   for(let i=0;i<=h;i++){
      const t=i/h;
      path.push(axis(t));
      const taper=t>.947?Math.sqrt(Math.max(.113,1-((t-.947)/.054)**2)):1.;
      width.push((i===h&&h<=3?.032:radius(t)*taper)*(h<=3?1.36:1.));
   }
   // The side branches use the same longitudinal coordinate and
   // phase as the parent arm at their root, even when it rolls up.
   B.stem(path,width,k,3,t=>[.692+.231*t,.736+.221*t,.634+.371*t],phase,0);
   if(L<3)continue;
   const steps=L===4?9:2,rings=L===4?8:3,n=L===4?10:8;
   for(let i=1;i<n;i++)for(const side of [-1,1]){
      if(L===3&&i%2===0)continue;
      const t=i/n;
      const lean=Math.sin(i*8.13+2.297*j+1.836*side);
      const reach=(.117+.142*Math.sin(PI*t))*(1.+.138*lean);
      const p=[],w=[];
      for(let l=0;l<=steps;l++){
         const f=L===4?.5-.5*Math.cos(PI*l/steps):l/steps;
         const z=side*(radius(t)*.671+f*reach*(1.-.062*f));
         const m=axis(t,z,(.064+.101*t)*f*(.694+.306*f)+.056*lean*f*f*f);
         m.y+=f*(.136+.038*Math.sin(13.*t+side*phase))+.036*Math.sin(PI*f)+.019*lean*f*f;
         p.push(m);
         const dome=f<.883?1.:Math.sqrt(Math.max(.009,1.-((f-.883)/.117)**2));
         w.push((.038-.021*f+.0049*Math.sin(f*PI)+.007*Math.exp(-((f-.84)**2)*48))*(L===4?dome:l===steps?.592:1.41));
      }
      B.stem(p,w,rings,4,f=>[.801+.19*f,.847+.14*f,.716+.309*f],phase,t);
   }
 }
 return B.finish();
}

const vertex=common+lens+lifting+/*glsl*/`
uniform highp sampler2D sockets,coarse;
uniform int grade;
attribute float slot;
attribute vec4 tissue;
attribute vec3 dye;
varying vec3 P,N,ink,uvw;
varying vec4 tissueMap,shade;
vec3 orient(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
void main(){
 int i=int(slot+.5);
 ivec2 st=ivec2((i&127)*4,i>>7);
 vec4 seat=texelFetch(sockets,st,0);
 vec4 rotation=texelFetch(sockets,st+ivec2(1,0),0);
 vec4 color=texelFetch(sockets,st+ivec2(2,0),0);
 vec4 flow=texelFetch(sockets,st+ivec2(3,0),0);
 if(grade>0){
   vec4 second=texelFetch(coarse,ivec2((i&127)*2+grade-1,i>>7),0);
   seat.xyz=second.xyz;flow.x=second.w;
 }
 float f=flow.z;
 vec3 root=seat.xyz;
 vec3 here=root+bendFan(root,flow.x,flow.y);
 float part=tissue.x;
 vec3 p=position;
 float arm=part==3.?tissue.y:part==4.?tissue.z:.0;
 float barb=part==4.?tissue.y:.0;
 float beat=tissue.w*6.28318531;
 float age=time*(1.13+.934*f)+f*12.18;
 vec3 dir=here-activeTouch.xyz;
 float fear=activeTouch.w/(1.+147.*dot(dir,dir));
 fear=mix(fear,fringeHold(root),softened(root));
 float alarm=smoothstep(.039+.136*flow.w,.339+.135*f,fear);
 float held=pow(sat(.526+.52*cos(age*.413+4.1*root.x+f)),7.);
 float eat=pow(.5+.5*cos(age+beat+4.713*root.z),5.);
 float tension=.28*held+.359*eat;
 float rest=smoothstep(.736,.979,flow.w)*(.263+.622*day);
 float closing=max(alarm,max(rest,tension*.63));
 float wrap=max(closing,sat(tension+.35*closing));
 float tip=arm*arm;
 float pulse=sin(age-2.87*arm+beat)+.46*cos(age*.83+5.17*arm);
 if(part>2.5){
   float contract=tip*(.159*pulse-.924*wrap);
   p.xz*=1.+contract-.207*arm*wrap;
   p.xz=mat2(1.,-.26*wrap*arm,.26*wrap*arm,1.)*p.xz;
   p.y+=.407*arm*wrap+.131*tip*cos(age*.857+beat)+barb*.036*sin(beat*2.37+time);
 }
 // Roll the feathered tips back over the mouth before it sinks.
 float lip=smoothstep(.13,.766,p.y);
 if(part>1.5){
   p.xz*=1.-.493*lip*closing;
   p.y-=lip*closing*(.467+.373*closing)+.227*p.y*closing;
   p.y-=arm*closing*closing*.821;
 }else{
   float hood=smoothstep(.352,.817,tissue.y);
   p.xz*=1.-.677*hood*closing;
   p.y+=.057*hood*closing;
 }
 float k=seat.w;
 vec3 scale=vec3(k,color.w,k);
 vec3 fixedPoint=root+orient(rotation,p*scale);
 vec3 bend=fixedPoint+bendFan(fixedPoint,flow.x,flow.y);
 vec3 advect=current(here,time*.823,surge)*(.177+.124*sin(age-1.73*arm+beat));
 P=bend+k*tip*advect*(1.-closing);
 N=normalize(orient(rotation,normal*vec3(1.,k/scale.y,1.)));
 ink=color.rgb;
 uvw=position;
 tissueMap=vec4(dye,part);
 shade=vec4(f,closing,tissue.y,arm);
 gl_Position=projectWet(P);
}
`;
const fragment=common+marine+/*glsl*/`
varying vec3 P,N,ink,uvw;
varying vec4 tissueMap,shade;
void main(){
 vec3 eye=normalize(cameraPosition-P);
 vec3 n=normalize(N);
 if(dot(eye,n)<0.)n=-n;
 float veil=1.-sat(dot(eye,n));
 float f=shade.x;
 float t=shade.z;
 float arm=shade.w;
 float socket=1.-step(1.5,tissueMap.w);
 float branches=step(2.5,tissueMap.w);
 float fringe=step(3.5,tissueMap.w);
 float tint=.534+.281*sin(13.*f)+.184*cos(9.*f);
 vec2 sampleAt=vec2(uvw.x+.337*uvw.y+.16*uvw.z,uvw.z+.641*uvw.y-.387*uvw.x)*.117;
 vec4 fiber=texture2D(stone,sampleAt+f);
 vec4 grit=texture2D(stone,sampleAt*3.15+f);
 float fleck=smoothstep(.577,.778,.643*fiber.g+.473*grit.r-.061);
 float grain=smoothstep(.683,.865,grit.b+.264*(fiber.g-.321));
 vec3 milk=mix(vec3(.821,.433,.286),vec3(.862,.922,.897),tint*.817+.089);
 vec3 coral=ink*(.572+.34*fiber.r+.273*grit.g);
 vec3 stem=mix(ink*.711,vec3(.673,.286,.171),.576*tissueMap.y);
 stem+=vec3(.201,.092,.053)*fleck+.11*grain;
 vec3 c=mix(stem,milk,.283*tissueMap.x+.614*tissueMap.y);
 c=mix(c,coral*(.49+.63*tissueMap.x)+vec3(.131,.074,.062)*fleck+vec3(.143,.084,.067)*grain,socket);
 c*=.673+.324*fiber.g+.22*grit.b;
 c+=vec3(.186,.231,.227)*grain*branches+.13*milk*fleck;
 float stripe=.5+.5*cos(t*29.+fiber.g*3.+5.*f);
 c*=1.-.123*branches*stripe;
 float fold=shade.y*(1.-socket);
 float ao=tissueMap.z*(.682+.319*max(fringe,t))*(1.-.683*fold);
 float glint=pow(sat(dot(n,normalize(eye+skyDir[0]))),95.);
 float edge=1.-smoothstep(.072,.266,distance(cameraPosition,P));
 float hem=.5+.5*cos(arm*37.+8.*f+fiber.r*4.71);
 float bone=smoothstep(.317,.681,fiber.g-.295*grit.r+.187*arm);
 float tubule=smoothstep(.053,.923,t);
 vec3 cold=vec3(.187,.591,.632);
 c=mix(c,cold,.324*branches*(1.-tubule)*(.63+.639*bone));
 c+=vec3(.152,.114,.057)*branches*bone*(.392+.683*arm);
 c+=vec3(.151,.074,.081)*fringe*tubule;
 c+=vec3(.117,.174,.221)*veil*branches;
 c*=.492+.148*fleck+.126*hem*branches;
 c=mix(c,c*(.651+.561*grit.g),edge);
 n=normalize(n+.327*edge*(grit.gbr-.5));
 vec3 diffuse=illumination(P,n,ao,.197+.366*(1.-socket));
 vec3 body=c*diffuse*(.379+.467*ao);
 body+=c*ao*(.014+.078*socket+.099*branches+.043*fringe)*(.361+.729*day);
 body+=milk*branches*(.036+.146*veil)*(.387+.613*tubule)*day*ao;
 body+=vec3(.062,.123,.137)*veil*veil*ao*(.067+.82*day);
 body+=vec3(.158,.152,.132)*glint*day*ao*(.253+.733*fleck);
 body+=milk*vec3(.198,.462,.548)*(.127+.193*branches+.462*fringe)*(1.-day)*ao;
 gl_FragColor=oceanColor(body,P);
}
`;

// Keep position, rotation, pigment and flex in shared storage. A change
// of screen size or a moving tip only changes one index in a draw list.
function channel(form,shader,n,L){
 const g=new T.InstancedBufferGeometry();
 for(const [k,a] of Object.entries(form.attributes))g.setAttribute(k,a);
 g.setIndex(form.index);
 const slot=new T.InstancedBufferAttribute(new Float32Array(n).fill(-1),1).setUsage(T.DynamicDrawUsage);
 g.setAttribute('slot',slot);
 const m=new T.Mesh(g,shader);
 g.instanceCount=0;g.boundingSphere=form.boundingSphere;
 m.name='Sea fan · polyps '+L;m.frustumCulled=false;m.visible=false;
 let start=n,end=0,count=0;
 function add(i){
   const k=count++;
   if(slot.array[k]===i)return;
   start=Math.min(k,start);end=k+1;
   slot.array[k]=i;
 }
 function finish(){
   if(start<end){
      slot.clearUpdateRanges();slot.addUpdateRange(start,end-start);
      slot.needsUpdate=true;
   }
   g.instanceCount=count;m.visible=count>0;
   start=n;end=count=0;
 }
 return {add,finish,m};
}

export function fringe(patch,list,phase){
 const n=list.length,height=Math.ceil(n/128);
 const boxes=new Map(),p=v();
 const cell=.121;
 for(const item of list){
    const {point:o}=item;
    const x=Math.floor(o.x/cell),y=Math.floor(o.y/cell),z=Math.floor(o.z/cell);
    const key=x+128*y+16384*z;
    if(!boxes.has(key))boxes.set(key,[]);
    boxes.get(key).push(item);
 }
 const ranges=[],model=new Float32Array(512*height*4),coarse=new Float32Array(256*height*4),dummy=new T.Object3D();
 let k=0;
 for(const group of boxes.values()){
   const start=k;
   const center=v();
   let a=1,b=0,r=0;
   for(const item of group){
     center.add(item.point);
     a=Math.min(a,item.flex);b=Math.max(b,item.flex);
   }
   center.multiplyScalar(1/group.length);
   for(const item of group){
     const {point,out,color,spin,flex,radius,height}=item;
     r=Math.max(r,point.distanceTo(center)+2.84*Math.max(height,radius));
     const j=k++*16;
     coarse.set(item.coarse,j/2);
     for(let s=0;s<8;s+=4){
       r=Math.max(r,p.fromArray(item.coarse,s).distanceTo(center)+2.84*Math.max(height,radius));
       a=Math.min(a,item.coarse[s+3]);b=Math.max(b,item.coarse[s+3]);
     }
     point.toArray(model,j);model[j+3]=radius;
     dummy.quaternion.setFromUnitVectors(up,out);
     dummy.rotateY(spin);dummy.quaternion.toArray(model,j+4);
     color.toArray(model,j+8);model[j+11]=height;
     model[j+12]=flex;model[j+13]=phase;
     const subject=point.distanceToSquared(edge)<1.e-10;
     model[j+14]=subject?.086777:(.244352*k+spin*1.67+50)%1;
     model[j+15]=subject?.108703:(.442136*k+spin*.519+50)%1;
   }
   ranges.push({center,r,start,end:k,flex:.5*(a+b),spread:.5*(b-a)});
 }
 const packed={model,coarse,ranges,n,phase};
 if(patch.packing){
   const token=new T.Group();
   token.userData.packed=packed;
   patch.root.add(token);
   return token;
 }
 return openFringe(patch,packed);
}
export function openFringe(patch,{model,coarse,ranges,n,phase}){
 const party=new T.Group(),U=patch.shader.uniforms,p=v(),q=v(),height=Math.ceil(n/128);
 party.count=n;party.name='Gorgonian polyps';
 const data=new T.DataTexture(model,512,height,T.RGBAFormat,T.FloatType);
 const ties=new T.DataTexture(coarse,256,height,T.RGBAFormat,T.FloatType);
 data.needsUpdate=ties.needsUpdate=true;
 const grade=unit(0);
 const shader=new T.ShaderMaterial({uniforms:{...U,sockets:unit(data),coarse:unit(ties),grade},vertexShader:vertex,fragmentShader:fragment,side:T.DoubleSide});
 const faces=patch.feathers||(patch.feathers=[0,1,2,3,4].map(crown));
 const levels=faces.map((form,L)=>channel(form,shader,n,L));
 for(const l of levels)party.add(l.m);
 const last=new Int8Array(n).fill(-1);
 const bands=[.483,1.67,4.39,11.23,29.31];
 // Only estimates used for frustum selection are reused. The GPU still
 // bends every socket and every arm with the current time and flow.
 const saved=new Float32Array(3*n),stamp=new Float64Array(n).fill(-10);
 const savedGrade=new Int8Array(n),water=new Float32Array(n);
 let phaseSlot=0;
 // Rotate distant sectors over three display frames. Each cache
 // contains only instance IDs. Vertex motion still runs every frame.
 const shown=new Int8Array(n).fill(-1);
 const views=ranges.map(()=>({eye:v(),q:new T.Quaternion(),time:-10,far:false,level:-1,
    half:0,x:0,y:0,sx:0,sy:0,surge:0,light:0}));
 function displace(o,j){
    if(grade.value>0){
       const k=j/2+4*(grade.value-1);
       return carried(o,coarse[k],coarse[k+1],coarse[k+2],coarse[k+3],phase,U);
    }
    return carried(o,model[j],model[j+1],model[j+2],model[j+12],phase,U);
 }
 function shift(g,o){
    const c=g.center;
    carried(o,c.x,c.y,c.z,g.flex,phase,U);
    // Bound the residual bend about the moved centre. Ends of two
    // branches can be close on the fan but have different stiffness.
    const tap=U.activeTouch.value;
    const diff=(c.x-tap.x)**2+(c.y-tap.y)**2+(c.z-tap.z)**2;
    const strength=tap.w/(.19+.66*diff);
    return g.r*(1.+g.flex*(4.67+strength))+g.spread*(2.08+tap.w*1.16);
 }
 function detail(cam,pixels,stem){
   const keep=!cam.userData?.prime;
    grade.value=stem.index===stem.nearIndex?0:stem.index===stem.midIndex?1:2;
    const e=cam.matrixWorldInverse.elements;
    const o=cam.position,proj=cam.projectionMatrix.elements;
    const sx=proj[0],sy=proj[5],ox=proj[8],oy=proj[9];
    const hx=Math.hypot(sx,1+Math.abs(ox)),hy=Math.hypot(sy,1+Math.abs(oy));
    const half=.5*pixels*(patch.mobile?.754:1.);
    const clock=U.time.value,surge=U.surge.value;
    const preview=keep&&!U.photo?.value&&U.activeTouch.value.w<.0001;
    phaseSlot=(phaseSlot+1)%3;
    for(let block=0;block<ranges.length;block++){
       const box=ranges[block],view=views[block];
       if(preview&&block%3!==phaseSlot&&view.far&&view.level===grade.value&&
          clock>=view.time&&clock-view.time<.039&&Math.abs(surge-view.surge)<.005&&
          Math.abs(view.light-U.day.value)<.006&&view.half===half&&
          sx===view.sx&&sy===view.sy&&ox===view.x&&oy===view.y&&
          o.distanceToSquared(view.eye)<.000009&&Math.abs(cam.quaternion.dot(view.q))>.999996){
         for(let i=box.start;i<box.end;i++)if(shown[i]>=0)levels[shown[i]].add(i);
         continue;
       }
       const size=shift(box,p);
       const x=p.x-o.x,y=p.y-o.y,z=p.z-o.z;
       const depth=-x*e[2]-y*e[6]-z*e[10];
       view.far=preview&&depth-size>.41;
       if(view.far){
         view.eye.copy(o);view.q.copy(cam.quaternion);view.level=grade.value;
         view.time=clock;view.surge=surge;view.light=U.day.value;
         view.half=half;view.x=ox;view.y=oy;view.sx=sx;view.sy=sy;
         shown.fill(-1,box.start,box.end);
       }
       const margin=view.far?.004+.007*(depth+size)+.19*(box.flex+box.spread):0;
       const r=size+margin;
       if(depth< -r||depth>half*.0103+r)continue;
       const dx=sx*(x*e[0]+y*e[4]+z*e[8])-ox*depth;
       const dy=sy*(x*e[1]+y*e[5]+z*e[9])-oy*depth;
       if(Math.abs(dx)>depth+hx*r||Math.abs(dy)>depth+hy*r)continue;
       const ambiguous=depth<r+.034||Math.abs(dx)>depth-hx*r||Math.abs(dy)>depth-hy*r;
       for(let i=box.start;i<box.end;i++){
          const j=16*i;
          let d;
          if(ambiguous||depth<.92){
            // Reproject using the current camera even for cached points.
            // Keep exact positions around the lens and the touchable tip.
            const age=clock-stamp[i];
            const reuse=!view.far&&preview&&depth-r>.13&&i%3!==phaseSlot&&age>=0&&age<.044&&
              savedGrade[i]===grade.value&&Math.abs(water[i]-surge)<.005;
            if(reuse)q.fromArray(saved,i*3);
            else{
              displace(q,j);
              if(preview){
                q.toArray(saved,i*3);stamp[i]=clock;
                savedGrade[i]=grade.value;water[i]=surge;
              }else stamp[i]=-10;
            }
            const a=q.x-o.x,b=q.y-o.y,c=q.z-o.z;
            d=-a*e[2]-b*e[6]-c*e[10];
            const pad=model[j+11]*3.72+margin+(reuse?.001+.19*(box.flex+box.spread):0);
            if(d< -pad||Math.abs(sx*(a*e[0]+b*e[4]+c*e[8])-ox*d)>d+hx*pad||
               Math.abs(sy*(a*e[1]+b*e[5]+c*e[9])-oy*d)>d+hy*pad)continue;
          }else d=depth-(model[j]-box.center.x)*e[2]-(model[j+1]-box.center.y)*e[6]-(model[j+2]-box.center.z)*e[10];
          const width=model[j+3]*half/Math.max(.001,d);
          let l=width>bands[4]?4:width>bands[3]?3:width>bands[2]?2:width>bands[1]?1:width>bands[0]?0:-1;
          const old=last[i];
          if(old===l+1&&width>.871*bands[old])l=old;
          else if(old===l-1&&width<1.034*bands[l])l=old;
          if(keep)last[i]=l;
          if(view.far)shown[i]=l;
          if(l>=0)levels[l].add(i);
       }
    }
    for(const l of levels)l.finish();
 }
 function contact(ray,far){
    for(const box of ranges){
       const r=shift(box,p);
       if(ray.distanceSqToPoint(p)>r*r)continue;
       for(let i=box.start;i<box.end;i++){
         const j=16*i;
         displace(q,j);
         const gap=ray.distanceSqToPoint(q),reach=model[j+3]*2.64;
         if(gap>reach*reach)continue;
         const depth=q.sub(ray.origin).dot(ray.direction);
         if(depth>.003&&depth<far)far=depth;
       }
    }
    return far;
 }
 party.userData={detail,model,coarse,grade,levels,contact,displace,ranges};
 party.visible=false;
 patch.root.add(party);
 return party;
}
