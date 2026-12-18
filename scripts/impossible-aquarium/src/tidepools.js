// Small residents share a mesh within each patch. Coordinates are in metres.
import * as T from 'three';
import {v,up,TAU,clamp,mix,smooth,unit,rng,col,put} from './base.js';
import {common,lens,marine} from './light.js';
import {crevices} from './crevices.js';
import {moray} from './moray.js';
import {scuds} from './scuds.js';
import {burrow} from './newcomers.js';

const vert=common+lens+`
attribute vec3 pigment;
attribute vec4 motion;
attribute vec3 anchor;
varying vec3 P,N,ink,point;
varying vec4 state;
uniform vec4 rippleAt;
void main(){
  vec3 q=position;
  float part=motion.x,flex=motion.y,s=motion.z;
  vec3 delta=anchor-rippleAt.xyz;
  float alert=rippleAt.w*(1.-smoothstep(.06,.34,length(delta)));
  float beat=time*(1.23+.51*fract(s)) + 19.*s;
  if(part==7.){
    // Fine chips tumble out with each spit and settle along the rim.
    float t=mod(time+4.2,17.6);
    float phase=clamp((t-9.82-.43*s)*2.52,0.,1.);
    float settle=1.-smoothstep(10.84,15.,t);
    float arc=4.*phase*(1.-phase);
    vec3 start=anchor+vec3(.012,.036,.005);
    q+=settle*((1.-phase)*(start-anchor)+vec3(.0,.024*arc,.003*arc*sin(7.*s)));
    q.y-=.06*(1.-smoothstep(9.78+.43*s,9.97+.43*s,t))*settle;
  }else if(part==1.){
    // Each eel contracts down the axis of its own hole. The tail
    // remains buried. The mouth follows a slower countercurrent.
    float dip=pow(.5+.5*cos(time*.49+10.*s),9.);
    float visible=(.974-.104*sin(beat*.46)-.59*dip)*(1.-.98*alert);
    q.y=anchor.y+(q.y-anchor.y)*visible;
    q.xz+=vec2(sin(beat*.75),cos(beat*.66))*.019*flex*flex;
    q.xz=mix(q.xz,anchor.xz,(1.-visible)*.84*flex);
  }else if(part==2.){
    float curl=sin(beat*2.6+flex*3.);
    q.xz+=vec2(curl,cos(beat*2.1+flex*1.7))*.0045*flex;
    q.y+=.003*flex*sin(beat*4.);
  }else if(part==3.||part==4.){
    float pull=max(alert,.37*pow(.5+.5*sin(.94*beat),6.));
    q=mix(q,anchor,flex*pull*(part==4.?.965:.67));
    q.xz+=vec2(sin(beat+flex),cos(.78*beat+flex))*.0028*flex;
  }else if(part==8.){
    float wave=3.1*time-.76*position.x;
    q.z+=1.27*sin(wave*.43)+.68*flex*sin(wave);
    q.y+=.38*cos(wave)+.52*flex*cos(wave+.9);
    q.x+=2.7*sin(.28*time)+.23*sin(wave);
  }else if(part==9.){
    q.x+=3.8*sin(.18*time+2.4*s);
    q.z+=flex*sin(beat*1.64);
    q.y+=.7*flex*sin(beat*1.38+position.z);
  }else if(part==10.){
    q.x+=.67*flex*sin(beat+.19*q.z);
    q.y+=.59*flex*cos(.18*q.x+beat*.55);
  }else if(part==11.||part==12.){
    float t=flex;
    if(part==12.){
      t=1.-fract(time*.12+s);
      q+=vec3(t*(13.+motion.w*4.),t*(15.-motion.w*4.)+2.*sin(t*6.),t*(motion.w-1.)*7.);
    }
    q.z+=t*t*4.5*sin(beat+.8*t);q.y+=2.1*t*sin(.76*beat+t);
  }else if(part==6.){
    if(motion.w!=0.){
      float search=smoothstep(-.31,.64,sin(.72*beat+motion.w));
      float pick=beat*13.+position.x*2.21+.6*motion.w+.87*search;
      q.x+=.13*flex*search;
      q.z-=.09*motion.w*flex*search;
      q.xyz+=flex*vec3(.19*cos(pick),.30*sin(pick),motion.w*.14*sin(pick+1.7));
    }else{
    q.z+=.32*flex*sin(beat*7.+position.x*1.81);
    q.x+=.34*flex*sin(beat*6.+position.z*1.81);
    q.y+=.17*flex*cos(beat*5.);
    }
  }else if(part==5.){
    q.xz+=.0017*flex*vec2(cos(beat),sin(beat));
  }
  P=(modelMatrix*vec4(q,1.)).xyz;
  N=normalize(mat3(modelMatrix)*normal);
  ink=pigment;point=position-anchor;state=motion;
  gl_Position=projectWet(P);
}`;
const frag=common+marine+`
uniform sampler2D podShade;
varying vec3 P,N,ink,point;
varying vec4 state;
void main(){
 vec3 V=normalize(cameraPosition-P);
 vec3 n=normalize(N);
 if(dot(n,V)<0.)n=-n;
 vec3 H=normalize(V+sun);
 float f=state.x,s=state.z,paint=state.w;
 vec3 c=ink;
 vec3 grit=texture2D(stone,(point.xy+point.zy*.47)*14.9+s).rgb-.5;
 if(f==1.&&paint>.5){
    vec2 tile=vec2(point.x+point.z*.5,point.y)*vec2(427.,291.);
    tile.x+=.298*sin(tile.y*2.2)+s;
    float spots=1.-smoothstep(.13,.24,length(fract(tile)-.5));
    float bib=max(peak((state.y-.71)*40.),peak((state.y-.31)*24.));
    c=mix(c,vec3(.016,.012,.013),max(spots*.82,bib));
 }
 if(f==2.&&paint>.5){
    vec2 p=(point.xy+vec2(.46,.34)*point.z)*vec2(91.,132.);
    p+=.071*grit.xy+.36*sin(3.1*p.yx)+s;
    float d=length(fract(p)-.5);
    c=mix(c,vec3(.099,.041,.144),1.-smoothstep(.251,.282,d));
    c=mix(c,vec3(.586,.133,.31),1.-smoothstep(.186,.214,d));
    c+=vec3(.019,.282,.43)*peak((d-.322)*36.);
 }
 c*=.943+.149*grit.r+.108*grit.g;
 vec3 radiance=c*illumination(P,n,.91,.31);
 float gloss=pow(sat(dot(n,H)),57.);
 radiance+=vec3(.097,.13,.15)*gloss*(day+.06);
 if(f==3.&&diveLight.w>.0)radiance+=coneLight(P)*ink*vec3(.97,1.36,.41)*state.y;
 if(f==3.)radiance+=c*vec3(.091,.184,.149)*(.39+.61*state.y)*(.86+.14*sin(1372.*length(point)));
 if(f>=8.){
    vec2 uv=(point.xz+point.y*vec2(.73,.36));
    vec3 pores=texture2D(stone,uv*.097).rgb-.5;
    vec3 moss=texture2D(stone,uv*.019).rgb-.5;
    if(f==13.){
      vec3 crust=mix(vec3(.31,.202,.119),vec3(.46,.099,.181),smoothstep(-.13,.13,moss.g+.31*pores.r));
      crust=mix(crust,vec3(.23,.35,.25),smoothstep(.036,.26,moss.b-moss.r));
      radiance=crust*illumination(P,normalize(n+.84*pores),.73,.27)*clamp(.71+2.7*pores.r+1.48*moss.g,.19,1.47);
      radiance*=.69+.31*smoothstep(.64,1.,state.y);
      if(abs(fract(s)-.3)<.01){
         // The steep skirt joins the shoulder of the parent rock.
         // Sample its sides independently of the walking surface.
         float skirt=1.-smoothstep(.1,9.63,point.y);
         vec3 salt=texture2D(stone,(point.xy+vec2(.29,.51)*point.z)*.081).rgb;
         vec3 film=texture2D(stone,point.zy*.116).rgb;
         vec3 shade=mix(vec3(.062,.06,.084),vec3(.33,.129,.095),salt.r);
         shade*=.21+.93*film.b+.51*salt.g;
         radiance=mix(radiance,shade*illumination(P,normalize(n+.41*(film-.5)),.64,.19),skirt*.92);
         radiance*=.39+.61*smoothstep(-.4,7.,point.y);
         vec2 q=clamp(point.xz/36.+.5,.008,.992);
         q.y=.5*(q.y+floor(s));
         radiance*=1.-texture2D(podShade,q).r;
      }
    }else{
      radiance*=.87+.61*pores.r+.36*moss.g+.17*grit.r;
      if(f==10.)radiance*=.63+.46*smoothstep(1.,3.4,point.y);
      if(f==9.)radiance*=.897+.103*sin(32.*point.y+1.1*pores.g);
      if(f==14.)radiance*=.72+.28*sin(12.*point.y+1.4*pores.g);
    }
 }
 if(f>=8.&&f<=12.){
    float silk=pow(1.-abs(dot(n,V)),2.);
    radiance+=ink*(.06+.32*silk)*(.18+day)+vec3(.41,.53,.55)*gloss*day;
 }
 if(f==6.){
   float rim=pow(1.-abs(dot(n,V)),2.);
   vec3 pore=texture2D(stone,(point.xy+.7*point.zy)*.22).rgb-.5;
   radiance*=clamp(.77+.78*pore.g+.39*grit.r,.44,1.17)*(.58+.42*smoothstep(-1.41,1.,point.y));
   radiance+=vec3(.43,.24,.083)*smoothstep(.015,.24,ink.r)*rim*(.24+day)*(.42+.58*max(0.,-dot(n,sun)));
   radiance+=rim*ink*vec3(.27,.22,.126)*(.31+day)*(.63+.37*grit.x);
   radiance+=vec3(.23,.214,.174)*pow(sat(dot(n,H)),35.)*day;
 }
 if(f==5.||f==6.){
   vec3 speck=floor(point*(f==5.?5800.:.33));
   float salt=hash(speck.xy+speck.z);
   float ridge=smoothstep(-.82,.37,sin(3677.*length(point)+.28*grit.x));
   radiance*=.68+.23*salt+.21*ridge;
   radiance+=ink*pow(salt,13.)*.26*(.16+day);
 }
 if(paint<-.5)radiance+=vec3(.44,.71,.83)*pow(sat(dot(n,H)),124.);
 gl_FragColor=oceanColor(radiance,P);
}`;

function brush(w,name,group,mat){
 const pos=[],rgb=[],index=[],tags=[],roots=[];
 let state=[0,0,0,0],anchor=v();
 function set(kind,base,s,paint=0){anchor=base;state=[kind,0,s,paint]}
 function grid(n,m,color,surface,flex){
   const k=pos.length/3;
   const c=typeof color==='number'?col(color):color;
   for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      const u=i/n,t=j/m;
      const p=surface(u,t);
      pos.push(p.x,p.y,p.z);
      const shade=typeof c==='function'?c(u,t):c;
      rgb.push(shade.r,shade.g,shade.b);
      tags.push(state[0],typeof flex==='number'?flex:flex(t),state[2],state[3]);
      roots.push(anchor.x,anchor.y,anchor.z);
      if(i<n&&j<m){
        const a=k+j*(n+1)+i,b=a+n+1;
        index.push(a,b,a+1,b,b+1,a+1);
      }
   }
 }
 const radial=v(),u=v(),a=v(),b=v();
 function tube(path,radius,color,flex=0,m=9,n=7){
   let last=-1;
   grid(n,m,color,(f,t)=>{
     if(t!==last){
       last=t;radial.copy(path(t));
       u.subVectors(path(Math.min(1,t+.001)),path(Math.max(0,t-.001))).normalize();
       if(t===0)a.crossVectors(u,Math.abs(u.y)>.88?v(1):up).normalize();
       b.crossVectors(u,a).normalize();a.crossVectors(b,u).normalize();
     }
     const r=typeof radius==='number'?radius:radius(t);
     return radial.clone().addScaledVector(a,r*Math.cos(TAU*f)).addScaledVector(b,r*Math.sin(TAU*f));
   },flex);
 }
 function oval(p,x,y,z,color,flex=0,rot=0,n=12){
   const axis=v(0,0,1);
   grid(n,Math.max(5,n>>1),color,(f,t)=>{
     const theta=f*TAU,k=Math.sin(t*Math.PI);
     return v(x*k*Math.cos(theta),y*Math.cos(t*Math.PI),z*k*Math.sin(theta)).applyAxisAngle(axis,rot).add(p);
   },flex);
 }
 function finish(){
   const g=new T.BufferGeometry();
   for(const [key,x,n] of [['position',pos,3],['pigment',rgb,3],['motion',tags,4],['anchor',roots,3]])g.setAttribute(key,new T.Float32BufferAttribute(x,n));
   g.setIndex(index);g.computeVertexNormals();g.computeBoundingSphere();g.boundingSphere.radius+=.17;
   return put(group,g,mat,name);
 }
 return {oval,tube,set,grid,finish};
}

export const tideViews={eels:198,harlequin:207,stars:123,buttons:159,feathers:183,pods:183.7};
export function tidepools(w){
 const R=rng(488),reef=w.reef;
 const touch=unit(new T.Vector4(80,80,80,0));
 const contact=new T.DataTexture(new Uint8Array(64*128),64,128,T.RedFormat);
 contact.minFilter=contact.magFilter=T.LinearFilter;contact.needsUpdate=true;
 const mat=new T.ShaderMaterial({uniforms:{...w.U,rippleAt:touch,podShade:unit(contact)},vertexShader:vert,fragmentShader:frag,side:T.DoubleSide});
 const floor=brush(w,'Garden eels and burrows',w.land,mat);
 const bottom=(x,z)=>v(x,reef.sandSkin(x,z),z);
 function den(p,r){
    floor.set(0,p,R());
    floor.grid(26,6,(u,t)=>col(0x170f0c).lerp(col(0x937858),smooth(.35,.68,t)),(u,t)=>{
      const x=p.x+r*t*Math.cos(TAU*u),z=p.z+r*t*Math.sin(TAU*u);
      const h=.00072+.0021*Math.exp(-(((t-.63)*6)**2));
      return bottom(x,z).addScaledVector(up,h);
    },0);
    for(let j=0;j<14;j++){
      const k=j*TAU/14,rad=R(.63,1.19)*r;
      const o=bottom(p.x+Math.cos(k)*rad,p.z+Math.sin(k)*rad);
      floor.oval(o,r*.137,r*.118,r*.101,j%2?0xd9c49b:0x9e7e65,0,k,6);
    }
 }
 den(bottom(...burrow),.045);
 for(let j=0;j<26;j++){
   const k=j*2.39996,dist=.018+.028*(.5+.5*Math.cos(k*1.39));
   const o=bottom(burrow[0]+dist*Math.cos(k),burrow[1]+dist*Math.sin(k));
   floor.set(7,o,j/26);
   floor.oval(o,.0013,.001,.0009,j%2?0xb98b65:0xefd5aa,0,k,6);
 }
 const school=bottom(.02,2.244);
 const bases=[];
 for(let i=0;i<13;i++){
   const x=-.156+.107*(i%4)+R(-.029,.029),z=2.087+.113*Math.floor(i/4)+R(-.023,.023);
   const o=bottom(x,z),s=R(),len=R(.131,.245),r=R(.0046,.0071);
   if(o.length()>5.87||reef.distance(o.x,o.y+.14,o.z)<.126)continue;
   bases.push(o);den(o,r*3.34);
   const spine=t=>o.clone().add(v((.073*t+.15*t*t*t)*len,.982*len*t-.007,.022*len*Math.sin(4*t)));
   floor.set(1,o,s,1);
   floor.tube(spine,t=>r*(.79+.16*t+.18*smooth(.85,.97,t)),0xe8dca8,t=>t,24,10);
   const head=spine(1);
   floor.oval(head,r*1.45,r*1.39,r*1.19,0xeee5bd,1,.65);
   for(const sign of [-1,1]){
     const eye=head.clone().add(v(.27*r,.53*r,sign*r));
     floor.set(1,o,s);
     floor.oval(eye,r*.452,r*.452,r*.24,0xf4b233,1);
     floor.set(1,o,s,-1);
     floor.oval(eye.add(v(0,0,.154*sign*r)),r*.314,r*.314,r*.19,0x06131e,1);
   }
   floor.oval(head.clone().add(v(r,.34*r,0)),r*.19,r*.18,r*.69,0x44241c,1,-.45);
 }
 floor.finish();
 if(bases.length)school.copy(bases.reduce((v,p)=>v.add(p),v()).divideScalar(bases.length));
 const home=bottom(.345,1.075);
 const shrimp=new T.Group();w.fauna.add(shrimp);
 const b=brush(w,'Harlequin shrimp',shrimp,mat),pearl=0xf6e9d4;
 const at=(x,y,z)=>v(x,y,z).multiplyScalar(.001);
 b.set(2,v(),.881,1);
 for(let j=0;j<7;j++)b.oval(at(-j*3.36,11-j*j*.14,0),6e-3,(7-j*.48)*.001,(6-j*.32)*.001,pearl,.017,.17,18);
 b.oval(at(4,13,0),.012,.009,.008,pearl,.075,.177,24);
 for(const sign of [-1,1]){
   const m=(x,y,z)=>at(x,y,z*sign);
   b.set(2,v(),.64,1);
   b.oval(m(-24,5,3),.007,.0015,.004,pearl,.049,.11);
   b.oval(m(14,19,8),.011,.006,.0032,pearl,.34,1.12,24);
   b.oval(m(22,21,9),.0057,.0036,.0017,pearl,.35,1.29);
   b.oval(m(9,23,4),.011,.0025,.004,pearl,.22,1.27);
   b.set(2,v(),.64,0);
   b.tube(t=>m(3+13*t,9+9*t,5+3*t),.0017,0xd593b6,t=>t*.34);
   b.tube(t=>m(10+27*t,15+10*t+7*Math.sin(t*3.11),4+11*t),t=>.0004*(1-.8*t),pearl,t=>t*.73,14,5);
   b.tube(t=>m(8+6*t,16+4*t,4+2*t),.0012,0xb0527e,.11);
   b.set(2,v(),.64,-1);b.oval(m(14,20,6),.00182,.00177,.00171,0x120d20,.11);
   for(let j=0;j<5;j++){
     b.set(2,v(),j*.3,1);
     const x=6-j*3.78;
     b.tube(t=>m(x+Math.sin(t*4)*3.4+j*.42,9*(1-t)+4*Math.sin(t*3.14),4+t*10),t=>.00123*(1-.86*t),pearl,t=>.1*Math.sin(t*3.14),10,6);
   }
 }
 b.finish();
 const targets={};


 // Seek sunlit patches with room above the animal for an unobstructed lens.
 const cluster=brush(w,'Fluorescent buttons, sponges, plumes and brittle stars',w.land,mat);
 const locations=[],sites={};
 for(let trial=0;trial<1700&&locations.length<81;trial++){
   const k=reef.siteIndex(R),o=v().fromArray(reef.pos,k),n=v().fromArray(reef.normals,k).normalize();
   if(n.y<-.24||o.y< -3.22||o.length()>5.09||reef.ao[k/3]<147||locations.some(p=>p.distanceToSquared(o)<.083))continue;
   const tip=o.clone().addScaledVector(n,.24);
   if(reef.distance(tip.x,tip.y,tip.z)<.184||w.garden.room(tip,.168,v())<.122)continue;
   if(w.plants.items.some(item=>item.center.distanceTo(tip)<item.r+.09))continue;
   const i=locations.length;
   if(i>=77&&reef.ao[k/3]<182)continue;
   locations.push(o);
   const x=v().crossVectors(n,Math.abs(n.y)>.886?v(1):up).normalize(),y=v().crossVectors(n,x);
   const place=(u,h,z)=>o.clone().addScaledVector(x,u).addScaledVector(n,h).addScaledVector(y,z);
   const near=i<4,style=i%4,s=R();
   if(i>=77){sites[['bristles','trails','pearls','web'][i-77]]={o,x,y,n};continue}
   if(near)targets[['stars','buttons','feathers','tubes'][i]]={o,n,x,y};
   if(style===0){
     cluster.set(5,o,s);
     cluster.oval(place(0,.006,0),.0105,.0105,.0105,0x993d27,0,0,near?26:9);
     if(near)for(let k=0;k<121;k++){
       const r=Math.sqrt((k+.5)/121),a=k*2.399963,shade=.86+.14*Math.sin(5*a);
       cluster.oval(place(.0104*r*Math.cos(a),.006+.0103*Math.sqrt(1-r*r),.0104*r*Math.sin(a)),.00086*shade,.00065,.00086*shade,k%5?0xb44d28:0xe89856,0,0,5);
     }
     for(let j=0;j<5;j++){
       const phi=TAU*j/5,sign=j%2?1:-1;
       const arm=t=>{
         const a=phi+sign*.467*Math.sin(t*3.65+j)+.19*t;
         return place(.069*t*Math.cos(a),.005+.002*Math.sin(t*7+j),.069*t*Math.sin(a));
       };
       const girth=t=>.00357*(1.-.916*t);
       cluster.tube(arm,t=>girth(t)*(near?1+.058*Math.cos(t*TAU*41):1),(u,t)=>col(Math.round(27*t)%2?0xefbb74:0x832e26),t=>t*t,near?164:17,near?11:4);
       if(near)for(let k=5;k<41;k++){
         const u=k/41,origin=arm(u),r=girth(u);
         const across=v().crossVectors(n,arm(u+.004).sub(origin)).normalize();
         for(const side of [-1,1])for(const slope of [.18,.67]){
           cluster.tube(t=>origin.clone().addScaledVector(across,r*side*(.76+t*.99)).addScaledVector(n,slope*r*(.79+t*.897)),t=>r*(.123-.108*t),k%3?0xe9a868:0xffdb9b,u*u,2,4);
         }
       }
     }
   }else if(style===1){
     for(let j=0;j<(near?13:7);j++){
       const a=2.4*j,r=.021*Math.sqrt(j),o1=place(r*Math.cos(a),-.009,r*Math.sin(a));
       const h=R(.025,.042),width=.79+.37*Math.sin(49.68*j+s),tone=R()>.4?0x94be48:0xe9854a;
       cluster.set(3,o1,s+j*.89);
       const root=t=>o1.clone().addScaledVector(n,t*h);
       cluster.tube(root,t=>width*(.005+.006*t**5),0x6b3954,t=>t,6,10);
       cluster.tube(t=>root(1.-.064*t),t=>width*.0104*t,(u,t)=>col(t<.22?0x2b0c28:t<.38?0xfcee84:t<.87?0x178782:tone),1,9,16);
       for(let k=0;k<16;k++){
         const d=x.clone().multiplyScalar(Math.cos(TAU*k/16+.061*Math.sin(k*4))).addScaledVector(y,Math.sin(TAU*k/16+.061*Math.sin(k*4)));
         cluster.tube(t=>root(1).addScaledVector(d,width*(.009+.005*t+.0017*t*Math.sin(27*k))).addScaledVector(n,(.005+.003*Math.cos(k))*t*t),t=>width*.0018*(1-.67*t),tone,1,near?5:2,4);
       }
     }
   }else if(style===2){
     cluster.set(0,o,s);
     cluster.tube(t=>place(0,.043*t-.009,0),.0048,0xb39679,0,9,10);
     const top=place(0,.033,0);
     cluster.set(4,top,s);
     for(let j=0;j<(near?42:21);j++){
       const phi=2.4*j;
       const plume=(t,f=0)=>{
         const a=phi+.57*t+f,r=.026*t*(1.+.13*Math.cos(phi*2));
         return place(r*Math.cos(a),.034+.039*t-.017*t*t,r*Math.sin(a));
       };
       cluster.tube(t=>plume(t),t=>.0011*(1.-.67*t),(u,t)=>col(Math.floor(t*8)%2?0xffe5c2:0xac3b26),1,11,4);
       if(near)for(let k=1;k<11;k++)for(const sign of [-1,1]){
         cluster.tube(t=>plume(k/12+.061*t,sign*.102*t),t=>.00038*(1.-.84*t),k%2?0xf7edc7:0xd79058,1,2,3);
       }
     }
   }else{
     cluster.set(0,o,s);
     for(let j=0;j<6;j++){
       const a=2.4*j,r=.026*Math.sqrt(j),h=R(.044,.114);
       cluster.tube(t=>place((1+.3*t)*r*Math.cos(a),h*t-.016,(1+.3*t)*r*Math.sin(a)),t=>.012+.004*Math.sin(3.1*t),s>.5?0xeb6930:0xb24065,0,8,10);
       cluster.tube(t=>place(1.3*r*Math.cos(a),h-.016-.028*t,1.3*r*Math.sin(a)),t=>.01267*(1.-t), (u,t)=>col(t<.22?0xffaf58:0x41202b),0,6,10);
     }
   }
 }
 const micro=crevices(w,sites,brush,mat);
 const colonies=cluster.finish(),small=scuds(w,targets,brush,mat),eel=moray(w,brush);
 let last=-30;
 function stir(point,t){
   touch.value.set(point.x,point.y,point.z,1);last=t;
 }
 function update(t,instant){
   eel.update(t,instant);
   if(instant||t<last)last=-30;
   const a=t-last;
   touch.value.w=smooth(0,.14,a)*smooth(3.71,.61,a);
   const x=home.x+.009*Math.sin(t*.66),z=home.z+.009*Math.sin(t*1.161);
   shrimp.position.set(x,reef.sandSkin(x,z)+.0004,z);
   const dx=(reef.sandSkin(x+.01,z)-reef.sandSkin(x-.01,z))/.02;
   const dz=(reef.sandSkin(x,z+.01)-reef.sandSkin(x,z-.01))/.02;
   shrimp.quaternion.setFromUnitVectors(up,v(-dx,1,-dz).normalize());shrimp.rotateY(-.29+.22*Math.sin(t*.627));
   if(!instant&&a>1.62){
     // Nearby fins trigger the actual colony the fish crossed.
     for(const f of w.arrivals.responders){
       if(f.hidden||!f.root.visible||f.vel.lengthSq()<.0016)continue;
       for(const o of locations)if(f.p.distanceToSquared(o)<.021+.104*f.size*f.size){
         stir(o,t);break;
       }
       if(last===t)break;
     }
   }
   if(!instant&&t-last>2.1){
     for(const f of w.arrivals.responders){
        if(f.p.distanceToSquared(school)<.29)stir(school,t);
     }
   }
 }
 function view(id,aspect,e){
   let pos,aim;
   if(id==='pods')return small.lens(e,aspect);
   if(id==='eels'){
      aim=school.clone().addScaledVector(up,.101);
      pos=aim.clone().add(v(.102,.076,.479));
   }else if(id==='harlequin'){
      aim=shrimp.position.clone().add(v(.003,.013,0));
      pos=aim.clone().add(v(.047,.047,.066));
   }else{
      const {o,n,x,y}=targets[id];
      const range=id==='feathers'?.15:id==='buttons'?.141:.197;
      aim=o.clone().addScaledVector(n,id==='feathers'?.051:id==='buttons'?.019:.007);
      pos=aim.clone().addScaledVector(n,range).addScaledVector(x,id==='feathers'?-.065:id==='buttons'?.05:range*.31).addScaledVector(y,.008*Math.cos(e*.31));
   }
   return {pos,aim,fov:Math.max(46,2*Math.atan(.46/aspect)*180/Math.PI),iris:.121,focus:aim.distanceTo(pos)};
 }
 return {view,stir,update,micro,small,eel,school,bases,targets,colonies,locations,shrimp};
}
