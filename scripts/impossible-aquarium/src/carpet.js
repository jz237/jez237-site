// Microfauna on the saddle. The inlets, rolled lips, feeding arms
// and the exit of the second siphon all survive a grazing angle.
import * as T from 'three';
import {v,TAU,PI,rng,smooth,mix,meshData} from './base.js';
import {common,lens,marine} from './light.js';

function shell(){
 const pos=[],ink=[],index=[];
 function join(n,k,f,wrap=false){
    const begin=pos.length/3;
    for(let i=0;i<=n;i++)for(let j=0;j<k;j++){
       const [q,t]=f(i/n,j*TAU/k,i,j);
       pos.push(q.x,q.y,q.z);ink.push(...t);
       if(i===n)continue;
       const a=begin+i*k+j,b=begin+i*k+(j+1)%k;
       index.push(a,a+k,b,b,a+k,b+k);
    }
    if(wrap){
       const b=begin+k*n;
       for(let i=1;i<k-1;i++)index.push(b,b+i+1,b+i);
    }
 }
 function build(){
   const g=meshData(pos,index,null,null,{tissue:[ink,4]});
   g.computeBoundingSphere();return g;
 }
 return {join,build};
}
function flask(){
 const B=shell();
 const folds=[
   [-.213,.51,.36],[.021,.72,.46],[.17,.876,.58],[.377,1.,.78],[.54,.976,.84],
   [.651,.889,.927],[.772,.773,.968],[.85,.636,.953],[.919,.541,.996],
   [.944,.543,1.12],[.993,.572,1.26],[1.,.511,1.19],[.982,.437,1.01],[.924,.376,.477],
   [.861,.313,.247],[.81,.207,.112],[.762,.027,.026]
 ];
 B.join(folds.length-1,33,(u,t,i)=>{
    const [h,r,ao]=folds[i];
    const neck=smooth(.677,.963,h);
    const radius=r*(1.+.039*Math.sin(3*t-1.1*u)+.0146*Math.cos(8*t+4*u)+neck*.037*Math.cos(6*t));
    const x=radius*Math.cos(t)-neck*.181,z=radius*Math.sin(t)*(1.-.116*neck);
    const y=h+.021*neck*Math.cos(6*t)+.036*x*neck;
    return [v(x,y,z),[0,h,ao,neck]];
 },true);
 // The smaller exhalant siphon opens to the side.
 const mouth=[
  [.417,.627,.412,.47],[.746,.671,.464,.636],[.951,.751,.394,.871],
  [1.056,.843,.341,1.047],[1.135,.876,.373,1.216],[1.158,.886,.31,1.1],
  [1.089,.857,.252,.629],[1.,.778,.204,.179],[.967,.768,.036,.022]
 ];
 B.join(mouth.length-1,28,(u,t,i)=>{
   const [x,h,r,ao]=mouth[i],l=r*(1+.091*Math.cos(5*t+.7));
   return [v(x+l*Math.cos(t)*.87,h-l*Math.cos(t)*.176,l*Math.sin(t)),[1,h,ao,u]];
 },true);
 return B.build();
}
function star(){
 const B=shell(),R=rng(143);
 const rows=[[-.38,.298,.33],[.083,.251,.54],[.282,.19,.64],[.475,.149,.751],
   [.536,.152,.792],[.59,.218,.843],[.615,.198,1.03],[.63,.135,1.09],
   [.648,.058,.987],[.632,.039,.29],[.612,.013,.096]];
 B.join(rows.length-1,32,(u,t,i)=>{
   const [h,r,ao]=rows[i];
   const l=r*(1.+.077*Math.cos(t*8));
   return [v(l*Math.cos(t),h,l*Math.sin(t)),[2,h,ao,u]];
 },true);
 for(let j=0;j<8;j++){
   const th=TAU*j/8+.086*R(-1,1),roll=R(-.211,.27),reach=R(.77,.926);
   const high=R(.14,.373),curve=R(-.267,.069);
   function frame(u){
      const a=th+roll*u;
      const d=v(Math.cos(a),0,Math.sin(a));
      const z=v(-d.z,0,d.x);
      const c=d.clone().multiplyScalar(.119+u*reach);
      c.y=.582+high*u+.172*Math.sin(2.74*u)+curve*u*u;
      const f=d.clone().multiplyScalar(reach).addScaledVector(z,roll*u*reach);
      f.y=high+.47*Math.cos(2.74*u)+curve*2.*u;f.normalize();
      const n=v().crossVectors(z,f).normalize();
      const r=.033+.0411*Math.sin(PI*u)**.73;
      return {c,f,z,n,r};
   }
   B.join(10,6,(u,t)=>{
      const {c,z,n,r}=frame(u);
      return [c.addScaledVector(z,r*Math.sin(t)).addScaledVector(n,.59*r*Math.cos(t)),[3,u,.98-.174*Math.sin(t),1]];
   },true);
   for(let sign of [-1,1])for(let i=0;i<9;i++){
      const u=(i+.891+.19*sign)/10.14;
      const {c,f,z,n,r}=frame(u);
      const d=r*R(.379,.547);
      const span=sign*R(.91,1.2)*(.027+.142*Math.sin(PI*u)**.829);
      B.join(2,4,(t,a)=>{
         const shift=c.clone().addScaledVector(z,t*span+.294*r*sign);
         const len=.991-.619*t*t;
         return [shift.addScaledVector(f,.076*t+len*d*Math.cos(a)).addScaledVector(n,.044*t*t+len*d*Math.sin(a)),
                 [3,u+t*.032,.713+.362*t,.278*t]];
      },true);
   }
 }
 return B.build();
}
function vent(){
 const B=shell();
 const rows=[[-.504,.893,.37],[-.16,1.,.512],[.152,.967,.72],[.362,.926,.863],[.517,.812,.937],
  [.661,.741,1.06],[.726,.627,.972],[.832,.451,.994],[.961,.426,1.11],[1.,.374,1.19],
  [.971,.319,.871],[.818,.298,.312],[.672,.246,.102],[.617,.034,.031]];
 B.join(rows.length-1,32,(u,t,i)=>{
    const [h,r,ao]=rows[i],lip=smooth(.63,.922,h);
    const ripple=.047*Math.cos(5.*t-.379)+.092*Math.sin(3.*t+.018)+.043*Math.cos(9.*t+2.*h);
    const l=r*(1.+.77*ripple+.141*Math.cos(2*t-.914));
    return [v(l*Math.cos(t)+.207*lip,h+.079*lip*Math.cos(3*t)+ripple*.413,l*Math.sin(t)),[4,h,ao,u]];
 },true);
 return B.build();
}

const vertexShader=common+lens+/*glsl*/`
 attribute vec4 tissue,form;
 varying vec3 P,N,local;
 varying vec4 kind;
 varying vec2 tone;
 uniform float polish;
 uniform vec3 passer;
 uniform mat3 recoilField;
 float curlAt(vec3 p){
   vec2 st=clamp((p.xz*1000.+vec2(296.,534.))/vec2(67.,82.),vec2(0.),vec2(2.));
   vec2 u=clamp(st,vec2(.0),vec2(1.));
   vec2 v=max(vec2(.0),st-vec2(1.));
   vec3 a=mix(mix(recoilField[0],recoilField[1],u.y),recoilField[2],v.y);
   return mix(mix(a.x,a.y,u.x),a.z,v.x);
 }
 void main(){
   mat3 m=mat3(instanceMatrix);
   vec3 base=instanceMatrix[3].xyz;
   float distanceToLens=distance(base,cameraPosition);
   base.y+=form.z*polish*(1.-smoothstep(.36,.936,distanceToLens));
   float fade=1.-smoothstep(.58,1.23,distanceToLens);
   float air=clamp(1.-smoothstep(.0,.035,distance(base,passer)),.0,1.);
   float stirred=curlAt(base);
   float touch=sat(1.39*stirred+.783*air);
   vec3 q=position,n=normal;
   local=q;kind=tissue;tone=form.xy;
   float h=sat(q.y),t=form.x*6.28;
   float flow=sin(time*1.094+31.*base.z+13.1*base.x);
   float wind=cos(time*.882-16.*base.z+21.3*base.x);
   if(kind.x<1.5){
      float blush=sat(.4+.53*sin(.971*time+.71*t));
      float purse=touch*.876+.085*blush;
      float aperture=smoothstep(.673,1.,q.y);
      float offset=kind.x>.5?1.04:-.129;
      q.x+=.076*h*cos(t+h*2.16)+.032*q.z*sin(t*5.64);
      q.z*=1.+.126*cos(t-.47*h)+.023*sin(t+7.*h);
      q.x=offset+(q.x-offset)*(1.-purse*aperture);
      q.z*=1.-purse*aperture;
      q.x+=.086*flow*h;
      q.y-=.19*h*h*purse+.074*h*(.5+.5*cos(2.1*t));
   }else if(kind.x<3.5){
      float pause=.134+.13*cos(.837*time+.91*t);
      float stroke=smoothstep(.46,1.,sin(1.437*time+t));
      float curl=sat(pause+.153*stroke+touch*.946);
      if(kind.x>2.5){
         q.xz*=1.-.825*curl;
         q.y+=.273*kind.y*curl*(1.-curl);
      }
      q.y*=1.-.772*curl;
      q.xz+=vec2(.163*flow,.094*wind)*h*h*(1.-curl);
   }else{
      float pulse=.062*(.63+.37*cos(.614*time+t));
      float spire=smoothstep(.143,.973,h);
      float angle=atan(q.z,q.x+.0001);
      float cut=.067*sin(5.*angle+t)+.039*cos(9.*angle-t);
      q.y+=cut*(1.-spire);
      q.xz*=1.+cut+.097*sin(2.*angle+t)-pulse*spire;
      q.xz+=.294*spire*vec2(sin(t*4.11),cos(t));
      q.y-=.063+.171*h*(.51+.49*sin(t*5.47));
   }
   vec3 axes=vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2]));
   N=normalize(m*(n/max(axes,vec3(1.e-12))));
   P=base+m*q*fade;
   gl_Position=projectWet(P);
 }`;

const fragmentShader=common+marine+/*glsl*/`
 varying vec3 P,N,local;
 varying vec4 kind;
 varying vec2 tone;
 float flutes(float x,float n,float fade){
    return (.5+.5*cos(n*x))*fade;
 }
 void main(){
   vec3 n=normalize(N),eye=normalize(cameraPosition-P);
   float facing=dot(n,eye);if(facing<.0)n=-n;
   float y=kind.y,ao=kind.z;
   vec3 q=local;
   float angle=atan(q.z,q.x+.0001),edge=sq(1.-abs(facing));
   vec3 grain=texture2D(stone,q.xz*.293+q.y*.071+tone).rgb;
   vec3 tint;float transmit=.47,gloss=.116;
   float tonal=sat(.39*tone.x+.77*tone.y-.038);
   float under=sat(smoothstep(-.09,.73,y));
   if(kind.x<1.5){
      vec3 blue=mix(vec3(.036,.012,.142),vec3(.037,.242,.326),tonal);
      float hill=smoothstep(.0,.996,y);
      float lattice=smoothstep(.339,.742,grain.r*.891+.17*grain.b);
      float longLines=flutes(angle,18.,.319+.481*lattice);
      float vein=.871-.734*flutes(y,132.,1.);
      float cage=length(vec2(.58*sin(19.*angle+1.4*q.y),.661*cos(y*57.4+tone.x)));
      float pores=smoothstep(.333,.747,cage);
      float cord=.192*longLines+.061*flutes(y,136.,hill)+.126*vein*pores;
      float ring=smoothstep(.756,.967,y);
      if(kind.x>.5)ring=smoothstep(.369,.521,kind.w);
      float rim=smoothstep(.961,1.181,ao);
      vec3 gel=mix(blue,vec3(.247,.573,.689),sat(.02+.131*hill+.739*edge+cord));
      vec3 strip=mix(vec3(.152,.331,.786),vec3(.583,.893,.612),tonal);
      tint=mix(gel,blue*.421,ring);
      tint=mix(tint,strip,rim);
      tint*=.414+.337*lattice+.329*under+.127*grain.g;
      transmit=.973;gloss=.427;
   }else if(kind.x<3.5){
      float root=kind.x<2.5?1.-smoothstep(.317,.621,y):.0;
      vec3 calyx=mix(vec3(.171,.051,.128),vec3(.031,.121,.093),tone.y);
      vec3 wing=mix(vec3(.354,.234,.565),vec3(.146,.51,.205),tone.y);
      tint=mix(wing,calyx,root);
      float mouth=kind.x<2.5?smoothstep(.581,.634,y):.0;
      tint=mix(tint,vec3(1.057,.526,.146),mouth);
      if(kind.x>2.5){
         tint=mix(tint,vec3(.746,.934,.59),.464*y+.191*kind.w);
         if(tone.y<.528)tint=mix(tint,vec3(.911,.421,.484),.42*kind.w);
      }
      tint*=.557+.44*grain.b+.261*tone.x;
      transmit=.743;
   }else{
      float a=.442*grain.r+.224*grain.g+.319*grain.b;
      float orange=tone.y+.897*(a-.54)+.34*(tone.x-.5);
      tint=mix(vec3(.296,.019,.012),vec3(.942,.232,.023),sat(orange));
      float spot=smoothstep(.514,.729,grain.b);
      vec3 pore=texture2D(stone,q.xz*.071+q.y*.037+tone).rgb;
      tint*=.346+.786*a-.631*spot+.411*pore.r;
      tint*=.621+.289*under;
      tint=mix(tint,vec3(.811,.304,.149),smoothstep(.971,1.201,ao)*.463);
      n=normalize(n+.846*(grain-.5)+.437*(pore-.5));
   }
   vec3 light=illumination(P,n,.086+.868*ao,transmit);
   float spec=pow(sat(dot(n,normalize(sun+eye))),46.);
   vec3 col=tint*(light+.156*day)*(.187+.653*ao)*ao;
   col=mix(col,vec3(.872,.917,.949)*lum(col),.128);
   col+=day*gloss*(spec+.163*edge)*ao;
   gl_FragColor=oceanColor(col,P);
 }`;

// Each stand grows off-centre from a handful of founders, leaving
// patches of visible limestone. Keep the open strip between the stops
// wide enough for the full mantle throughout the bend.
const patches=[
 // kind, distance around ledge, across, group radius, heads, hue
 [0,-15,-24,10,11,.19],[2,-5,-21,8,14,.25],[1,22,-24,10,9,.719],
 [1,49,-26,11,8,.488],[0,79,-25,11,12,.739],[2,103,-28,14,11,.488],
 [1,126,-24,13,10,.34],[0,151,-25,10,11,.356],[2,167,-24,11,14,.631],
 [1,202,-26,11,11,.197],[2,228,-23,10,10,.181],[0,251,-22,13,12,.647],
 [1,278,-23,9,8,.83],[2,296,-32,12,9,.562],
 [2,12,20,8,9,.323],[2,-14,21,7,9,.617],[0,-26,23,6,5,.554],
 [2,64,26,10,13,.14],[1,83,21,7,6,.394],[2,118,25,10,11,.65],
 [0,139,23,7,7,.357],[1,168,26,10,9,.614],[0,185,24,8,6,.201],
 [2,216,24,10,11,.551],[0,246,21,7,7,.823],[2,273,25,11,13,.451]
];

function colonyMap(ground){
 const W=336,H=464,texels=new Uint8Array(W*H*4);
 const R=rng(19834),origin=v(),dir=v(),q=v(),cam={position:v(-.224,-1.121,-.477)};
 const records=[],sets=[[],[],[]];
 const centre=Array.from({length:219},(_,i)=>{
   ground.frame(q,dir,ground.length*i/219);
   return q.clone();
 });
 function sample(x,z){
    const y=ground.stone(x,z);
    const a=ground.stone(x-1.6,z),b=ground.stone(x+1.6,z);
    const c=ground.stone(x,z-1.6),d=ground.stone(x,z+1.6);
    const axis=v(a-b,3.2,c-d).normalize();
    return {y,axis,balanced:Math.abs(y-(a+b+c+d)*.25)<.637};
 }
 function shadow(x,z,w,kind){
    const extent=2.1*w+3;
    for(let i=Math.max(0,Math.floor(2*(x+312-extent)));i<Math.min(W,2*(x+312+extent));i++){
       for(let j=Math.max(0,Math.floor(2*(z+566-extent)));j<Math.min(H,2*(z+566+extent));j++){
          const at=4*(i+j*W);
          const dx=x+312-.5*i,dz=z+566-.5*j;
          const d2=(dx*dx+dz*dz)/(w*w);
          texels[at+kind]=Math.min(255,texels[at+kind]+Math.round(172*Math.exp(-.413*d2)));
          texels[at+3]=Math.min(255,texels[at+3]+Math.round(219*Math.exp(-1.011*d2)));
       }
    }
 }
 for(const [kind,step,side,spread,count,hue] of patches){
    ground.frame(origin,dir,step);
    origin.x-=side*dir.z;origin.z+=side*dir.x;
    let n=0;
    for(let j=0;j<count*7&&n<count;j++){
       const a=R(0,TAU),l=j===0?0:spread*Math.sqrt(R());
       const x=origin.x+l*Math.cos(a),z=origin.z+l*Math.sin(a);
       if(x< -309||z< -562||z> -345||x> -151)continue;
       const radius=kind===0?R(1.461,2.713):kind===1?R(2.12,4.249):R(1.041,3.785);
       const h=radius*(kind===0?R(2.268,3.214):kind===1?R(1.088,1.437):R(.592,1.236));
       const keep=kind===0?radius*1.047:kind===1?radius*.941:radius*.581;
       if(records.some(r=>(x-r.x)**2+(z-r.z)**2<(r.space+keep)**2))continue;
       const gap=radius+(kind===0?17.41:kind===1?16.74:14.291);
       if(centre.some(p=>(p.x-x)**2+(p.z-z)**2<gap*gap))continue;
       // Select all the founders on the common placement surface.
       // Refitting the roots to the visible stone must not consume a
       // different number of random values on a smaller device.
       ground.view(null,false);
       const site=sample(x,z);
       if(!site.balanced||site.axis.y<.777||Math.abs(site.y)>49.5)continue;
       // The face turns almost vertical at the front corner. Pull
       // these outlets back onto the top, across both meshes.
       const shade=R(),dx=x+(shade-.51)*1.65-6.88*smooth(-423.,-399.,z)*smooth(-188.,-177.,x);
       ground.view(cam,false);
       const rough=sample(dx,z);
       ground.view(cam,true);
       const fine=sample(dx,z);
       const axis=rough.axis.lerp(fine.axis,.51).normalize();
       axis.x+=R(-.128,.128)+(x-origin.x)*.0137;
       axis.z+=R(-.128,.128)+(z-origin.z)*.0137;
       axis.normalize();
       const theta=R(-PI,PI),along=v(Math.cos(theta),0,Math.sin(theta)).projectOnPlane(axis).normalize();
       const mat=new T.Matrix4().makeBasis(along,axis,v().crossVectors(along,axis));
       mat.scale(v(radius,h,radius*R(.86,1.04)).multiplyScalar(.001));
       mat.setPosition(.001*dx,.001*(rough.y-.176)-1.14,.001*z);
       const info=[shade,hue+R(-.223,.228),(fine.y-rough.y)*.001,0];
       const adjust=.738+.328*shade;
       mat.scale(v(adjust,adjust,adjust));
       mat.elements[13]-=(kind===0?.000213:.000094)*h;
       const record={mat,info,x,z,h,space:keep,kind,radius};
       records.push(record);sets[kind].push(record);shadow(dx,z,radius,kind);
       n++;
    }
 }
 ground.view(null,false);
 const map=new T.DataTexture(texels,W,H,T.RGBAFormat);
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
 map.generateMipmaps=map.needsUpdate=true;
 return {sets,map};
}
export function carpet(w,mount,ground,passer){
 const {sets,map}=colonyMap(ground);
 const rock=w.reef.rock.material.uniforms;
 const field=new T.Matrix3();field.elements.fill(0);
 const control=Array.from({length:9},(_,i)=>{
    const x=-296+67*(i%3),z=-534+82*Math.floor(i/3);
    const h=ground.stone(x,z);
    return v(.001*x,-1.14+.001*Math.max(-16,Math.min(18,h)),.001*z);
 });
 rock.carpet.value=map;
 const material=new T.ShaderMaterial({vertexShader,fragmentShader,uniforms:{
    ...w.U,polish:rock.polish,passer:{value:passer},recoilField:{value:field}
 },side:T.DoubleSide});
 const bundles=[flask(),star(),vent()].map((g,k)=>{
    const samples=sets[k];
    const m=new T.InstancedMesh(g,material,samples.length);
    m.name=['Bluebells','Clove polyps','Crimson sponge'][k];
    const data=new Float32Array(samples.length*4);
    samples.forEach(({mat,info},j)=>{m.setMatrixAt(j,mat);data.set(info,4*j)});
    g.setAttribute('form',new T.InstancedBufferAttribute(data,4));
    m.computeBoundingSphere();m.boundingSphere.radius+=.0137;
    mount.add(m);
    return m;
 });
 function detail(cam){
   for(const m of bundles)m.visible=m.boundingSphere.distanceToPoint(cam.position)<1.24;
 }
 // A postcard only needs the contraction already present at nine
 // fixed sites, independently of the brush stroke that caused it.
 function flex(){
   const waves=w.U.wafts.value,count=w.U.waftCount.value;
   field.elements.fill(0);
   for(let i=0;i<count;i++){
      const wave=waves[i];
      const span=wave.x+.233,depth=wave.z+.452;
      if(span*span+depth*depth>.087||Math.abs(wave.y+1.14)>.212)continue;
      for(let j=0;j<9;j++){
         const dist=control[j].distanceToSquared(wave);
         const value=wave.w*Math.exp(-382.*dist);
         if(value>.00035)field.elements[j]=Math.min(1.,Math.max(field.elements[j],value));
      }
   }
 }
 return {bundles,sets,detail,field,flex};
}
