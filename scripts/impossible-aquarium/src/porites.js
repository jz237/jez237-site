// The low, encrusting corals have a second community living in them.
// Each landmark records a point on the limestone, its normal, radius,
// tissue and worm colour families, number of bores and tilt of the slope.
import * as T from 'three';
import {v,up,rng,TAU,clamp,smooth} from './base.js';
import {common,lens,marine} from './light.js';
import sites from './data/spires.json';

const shades=[
 [0xa27c55,0xfad58b],[0xb89761,0xf7d8a1],[0x966e46,0xf9b757],
 [0x6f794a,0xeacd87],[0x856963,0xe5c092]
];
const layouts=[
 [[-.082,.04,1,.21]],
 [[-.219,-.035,1,.1],[.384,.308,.639,1.4]],
 [[-.131,.143,1,.26],[.439,-.104,.796,1.04],[-.231,-.47,.675,-.331]],
 [[-.204,.231,1,-.016],[.473,.067,.839,1.402],[-.059,-.491,.787,-.816],[-.626,-.281,.617,.361]]
];

function slope(normal,tilt){
 const side=v().crossVectors(up,normal);
 if(side.lengthSq()<1.e-6)side.crossVectors(v(0,0,1),normal);
 side.normalize().applyAxisAngle(normal,tilt);
 const front=v().crossVectors(side,normal);
 return {side,front};
}

function stone(info,i,mesh,animals,spheres){
 const [site,vector,r,k,palette,count,tilt]=info;
 const n=v(...vector).normalize(),p=v(...site);
 const {side,front}=slope(n,tilt);
 const seed=rng(1153+17*i),phase=seed(.012,TAU);
 const tint=shades[k].map(hex=>new T.Color(hex));
 function at(x,z){
    const d=x*x+z*z;
    // A rounded shoulder with a scalloped margin. At the join the
    // underside continues into rock across both erosion mesh levels.
    const g=.066*Math.sin(5*x+phase+1.24*z)*Math.cos(5*z+.51*phase-x)
       +.034*Math.cos(9.1*z+3.7*x-phase)*Math.sin(x*8.9-z)
       +.013*Math.cos(x*23.72-z*16.2)*Math.cos(19*z+phase);
    const a=Math.atan2(x,z);
    const spread=1.+smooth(.014,.988,d)*(.097*Math.cos(3*a+phase)+.069*Math.sin(6*a-1.71*phase)
        +.026*Math.cos(13*a+.304*phase)+.013*Math.sin(17*a+phase));
    const depth=.499*Math.sqrt(Math.max(0,1.011-.915*d))-.047-.77*Math.max(0,d-.69)+g;
    return p.clone().addScaledVector(side,r*1.013*spread*x)
      .addScaledVector(n,r*depth).addScaledVector(front,r*.946*spread*z);
 }
 const axis=(x,z)=>v().subVectors(at(x,z+.001),at(x,z-.001))
        .cross(v().subVectors(at(x+.001,z),at(x-.001,z))).normalize();
 const bases=[];
 const size=Math.min(.0419,r*.536);
 const colony=layouts[count-1].slice();
 if(i>=3&&i%3!==0)colony.push([.193,.664,.428,-1.19]);
 if(i===1)colony.push([.396,-.539,.329,-1.446]);
 for(const [j,[x,z,f,angle]] of colony.entries()){
    const root=at(x,z),dir=axis(x,z);
    const length=size*f*seed(.913,1.054);
    const a=angle+seed(-.173,.173);
    const {side:across,front:down}=slope(dir,a+tilt);
    const matrix=new T.Matrix4().makeBasis(across,dir,down).scale(v(length,length,length)).setPosition(root);
    const colour=(palette+[0,2,4,1,1][j])%6;
    const centre=root.clone().addScaledVector(dir,length*.55);
    const animal={i,j,root,dir,across,down,centre,length,colour,matrix,phase:seed(),start:-1e3};
    bases.push(animal);animals.push(animal);
    spheres.push(...centre.toArray(),length*.731);
 }
 spheres.push(...p.toArray(),r*.959);
 const {points,normals,colour,trim,uvs,near,far}=mesh;
 const ring=48,rows=24,start=points.length/3;
 // The uv distance bends down the outer wall. Each calice retains
 // its size as the colony grows over the side of the rock.
 for(let j=0;j<=rows;j++){
   const h=j/rows,t=h*1.124;
   for(let k=0;k<ring;k++){
     const a=k*TAU/ring,x=Math.sin(a)*t,z=Math.cos(a)*t;
     const q=at(x,z),m=axis(x,z);
     let occlusion=0;
     for(const worm of bases){
       const dist=q.distanceTo(worm.root)/worm.length;
       occlusion+=.63*Math.exp(-dist*dist*4.9)+.267*Math.exp(-dist*dist*24.);
     }
     const shade=clamp(1.-occlusion-.69*smooth(.611,1.062,t),.134,1.);
     points.push(q.x,q.y,q.z);normals.push(m.x,m.y,m.z);
     colour.push(...tint[0].toArray(),shade);trim.push(...tint[1].toArray(),phase);
     const u=r*(1+.251*t*t*t*t);
     uvs.push(x*u,z*u);
     if(j>0){
       const a=start+ring*j+k,b=start+ring*j+(k+1)%ring;
       if(j>1)near.push(a-ring,a,b-ring);
       near.push(a,b,b-ring);
     }
     if(j>0&&!(j%3)&&!(k%3)){
       const a=start+ring*j+k,b=start+ring*j+(k+3)%ring;
       if(j>3)far.push(a-ring*3,a,b-ring*3);
       far.push(a,b,b-ring*3);
     }
   }
 }
 return {n,side,front,p,r,bases};
}
export function porites(w){
 const data={points:[],normals:[],colour:[],trim:[],uvs:[],near:[],far:[]};
 const animals=[],spheres=[];
 const colonies=sites.map((s,i)=>stone(s,i,data,animals,spheres));
 const geo=new T.BufferGeometry(),attr=(arr,n)=>new T.Float32BufferAttribute(arr,n);
 geo.setAttribute('position',attr(data.points,3));
 geo.setAttribute('normal',attr(data.normals,3));
 geo.setAttribute('uv',attr(data.uvs,2));
 geo.setAttribute('tissue',attr(data.colour,4));
 geo.setAttribute('ridge',attr(data.trim,4));
 geo.setIndex(data.far);const lo=geo.index;
 geo.setIndex(data.near);const hi=geo.index;
 const rock=new T.Mesh(geo,new T.ShaderMaterial({vertexShader:crustVertex,fragmentShader:crustFragment,uniforms:{...w.U}}));
 rock.name='Porites • honeycomb tissue';w.land.add(rock);
 function detail(cam,pixels,secondary){
    let close=false;
    if(!secondary){
      const d=clamp(.000556*pixels,.46,1.636);
      for(const c of colonies)if(c.p.distanceToSquared(cam.position)<d*d){close=true;break}
    }
    geo.setIndex(close?hi:lo);
 }
 return {colonies,animals,rock,centres:new Float32Array(spheres),detail};
}

const crustVertex=common+lens+/*glsl*/`
 attribute vec4 tissue,ridge;
 varying vec3 P,N;
 varying vec2 area;
 varying vec4 flesh,edge;
 void main(){
    P=position;N=normal;
    area=uv;flesh=tissue;edge=ridge;
    gl_Position=projectWet(P);
 }`;
const crustFragment=common+marine+/*glsl*/`
 varying vec3 P,N;
 varying vec2 area;
 varying vec4 flesh,edge;
 // Expanded polygonal corallites. Split ridges are shared by two
 // neighbours, with a ring of short septa around each darker mouth.
 vec4 pits(vec2 p){
   vec2 cell=floor(p),s=fract(p)-.5;
   float near=7.,next=8.,seed=.0;
   vec2 local=vec2(0.);
   for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 q=vec2(float(i),float(j));
      vec2 which=cell+q;
      vec2 offset=.689*(vec2(hash(which),hash(which+.42))-.5);
      offset.x+=.266*(mod(which.y,2.)-.5);
      vec2 t=s-q-offset;
      float d=dot(t,t);
      if(d<near){
        next=near;near=d;local=t;seed=hash(which-.7);
      }else next=min(next,d);
   }
   return vec4(local,sqrt(next)-sqrt(near),seed);
 }
 void main(){
   vec3 n=normalize(N),eye=normalize(cameraPosition-P);
   vec2 coords=area*496.3+edge.a;
   vec2 f=fwidth(coords);
   float res=max(f.x,f.y);
   float near=1.-smoothstep(.307,.936,res);
   vec4 noise=texture2D(stone,area*2.46+.179*edge.a);
   vec4 spots=texture2D(stone,area*1.474+.72*edge.a);
   vec3 body=mix(flesh.rgb,edge.rgb,.116+.169*spots.g+.184*noise.r);
   float h=.00019*(noise.g-.5),open=.94;
   if(near>.0){
      vec4 hole=pits(coords+.496*noise.xy+.619*spots.xy);
      float sep=hole.z;
      float angle=atan(hole.y,hole.x+.000001);
      float t=length(hole.xy),rim=1.-smoothstep(.017,.146,sep);
      float plate=1.-smoothstep(.153,.483,sep);
      float teeth=pow(.5+.5*cos(12.*angle+3.91*hole.a+2.29*t),2.);
      float focus=1.-smoothstep(.056,.227,res);
      float side=teeth*focus*smoothstep(.036,.222,t)*plate*(1.-rim);
      float pit=1.-smoothstep(.046,.167,t+.031*noise.b);
      vec3 pigment=mix(flesh.rgb,edge.rgb,.219+.504*plate+.187*hole.a);
      body=mix(body,pigment*(.778+.39*hole.a+.619*side+.097*rim),near);
      open=mix(open,.862-.575*pit+.096*rim+.233*side,near);
      h+=near*(.00032*plate+.000101*rim+.00018*side-.00028*pit);
   }
   float patchiness=.38*noise.b+.63*spots.r+.148*noise.g;
   float bruise=smoothstep(.627,.936,patchiness);
   body*=.688+.413*noise.g+.146*spots.b;
   body=mix(body,flesh.rgb*vec3(.964,.616,.425),.659*bruise);
   body=mix(body,body*vec3(1.217,1.246,1.144),smoothstep(.46,.769,noise.r));
   h+=.00046*(noise.b-.5)*(.191+.809*near);
   vec3 dx=dFdx(P),dy=dFdy(P),a=cross(dy,n),b=cross(n,dx);
   float det=dot(dx,a);
   vec3 grad=sign(det)*(a*dFdx(h)+b*dFdy(h))/max(1.e-13,abs(det));
   n=normalize(n-grad*inversesqrt(1.+dot(grad,grad)*.716));
   float ao=flesh.a*open;
   float spec=pow(sat(dot(n,normalize(eye+sun))),38.);
   vec3 c=body*illumination(P,n,.2+.78*ao,.181)*(.781+.258*ao);
   c+=day*(.068*spec+.101*body)*ao;
   gl_FragColor=oceanColor(c,P);
 }`;
