import * as T from './three.module.min.js';
import {textileVS} from './passing.js';
import {mesh,cos,sin,PI} from './shapes.js';

// Preserve the original planks' UVs, plank lengths, seams and baked luxels.
// Split only the horizontal oak underfoot, not every shelf in the house.
export function boards(wood){
  const idx=wood.index.array,a=wood.attributes,p=a.position;
  const cuts=[];
  let i=0,verts=0,triangles=0;
  while(i+5<idx.length){
    const k=idx[i];
    if(idx[i+1]!==k+2||idx[i+2]!==k+1||idx[i+4]!==k+3||p.getY(k)!==0||a.normal.getY(k)<.99)break;
    const l=p.getX(k+1)-p.getX(k),w=p.getZ(k+2)-p.getZ(k);
    if(l<=0||w<.17||w>.19)break;
    const span=Math.max(4,Math.ceil(l/.077));
    cuts.push({k,span,l,w});verts+=5*(span+1);triangles+=span*8;i+=6;
  }
  if(cuts.length<90)throw Error('Floorboard layout changed');
  wood.setIndex(new T.BufferAttribute(idx.subarray(i),1));
  const top=new T.BufferGeometry();
  const joints=new Float32Array(verts*4),indices=new Uint32Array(triangles*3);
  const channels=Object.entries(a).map(([key,src])=>{
    const dst=new Float32Array(verts*src.itemSize);
    top.setAttribute(key,new T.BufferAttribute(dst,src.itemSize));
    return {src,dst,size:src.itemSize,factor:src.normalized?(key==='normal'?1/127:1/255):1};
  });
  let m=0,off=0;
  for(const {k,span,l,w}of cuts)for(let y=0;y<=4;y++)for(let x=0;x<=span;x++){
    const u=x/span,v=y/4;
    for(const {src,dst,size,factor} of channels){
      const raw=src.array;
      for(let j=0;j<size;j++){
        const at=k*size+j;
        dst[size*m+j]=(raw[at]*(1-u-v)+u*raw[at+size]+v*raw[at+size*2])*factor;
      }
    }
    joints.set([u,v,l,w],m*4);
    if(y<4&&x<span){
      indices.set([m,m+span+1,m+1,m+span+1,m+span+2,m+1],off);off+=6;
    }
    m++;
  }
  top.setIndex(new T.BufferAttribute(indices,1));
  top.setAttribute('joints',new T.BufferAttribute(joints,4));
  top.userData.planks=cuts.length;
  return top;
}

// A soft ellipsoid for the upholstered seat, with finer geometry on its
// upper half. Retain the authored piping, buttons, fabric and light map.
export function upholster(geo,lux){
  const a=geo.attributes,p=a.position,idx=geo.index.array;
  // Curved pieces use individually packed light samples. Interpolate the
  // light, never the atlas address: neighbouring vertices need not share a row.
  const light=new Float32Array(p.count*3),{data,width}=lux.image;
  for(let i=0;i<p.count;i++){
    const x=Math.floor((a.chart.getX(i)%16384)*.5);
    const y=Math.floor((a.chart.getY(i)%16384)*.5);
    for(let k=0;k<3;k++)light[3*i+k]=data[4*(x+width*y)+k]/255;
  }
  geo.setAttribute('ambient',new T.BufferAttribute(light,3));
  const out=[],pairs=[],shared=new Map();
  function half(i,j){
    const key=Math.min(i,j)*65536+Math.max(i,j);
    if(shared.has(key))return shared.get(key);
    const n=p.count+pairs.length;pairs.push([i,j]);shared.set(key,n);return n;
  }
  function split(i,j,k,depth){
    if(!depth){out.push(i,j,k);return}
    const b=half(i,j),c=half(j,k),d=half(k,i);
    split(i,b,d,depth-1);split(b,j,c,depth-1);split(d,c,k,depth-1);split(b,c,d,depth-1);
  }
  for(let f=0;f<idx.length;f+=3){
    const i=idx[f],j=idx[f+1],k=idx[f+2],y=p.getY(i);
    const seat=y>.352&&y<.56&&Math.abs(p.getX(i)-2.846)<.55&&Math.abs(p.getZ(i)+4.567)<.55;
    split(i,j,k,seat?2:0);
  }
  for(const [key,src]of Object.entries(a)){
    const w=src.itemSize,raw=new Float32Array((p.count+pairs.length)*w);
    const scale=src.normalized?(key==='normal'?1/127:1/255):1;
    for(let i=0;i<src.array.length;i++)raw[i]=src.array[i]*scale;
    for(let t=0;t<pairs.length;t++){
      const [i,j]=pairs[t];
      for(let c=0;c<w;c++)raw[(p.count+t)*w+c]=(raw[i*w+c]+raw[j*w+c])*.5;
    }
    geo.setAttribute(key,new T.BufferAttribute(raw,w));
  }
  const fine=geo.attributes.position;
  const c=cos(.84),s=sin(.84);
  for(let i=0;i<fine.count;i++){
    const x=fine.getX(i)-2.846,z=fine.getZ(i)+4.567,y=fine.getY(i);
    const X=x*c+z*s,Z=z*c-x*s-.066;
    const top=.39+.143*Math.sqrt(Math.max(0,1-(X/.435)**2-(Z/.465)**2));
    if(y>.419&&y<.539&&Math.abs(top-y)<.0087){
      fine.setY(i,top);
      geo.attributes.uv.setXY(i,X*1.68,Z*1.68);
    }
  }
  geo.setIndex(out);
}
export const rugs=[[-.074,-2.647,3.59,3.105,-.052],[.757,3.91,2.678,1.51,.12]];
export function pileHeight(x,z){
  const [u,v,w,d,r]=rugs[z>0?1:0];
  const dx=x-u,dz=z-v;
  return Math.abs(dx*cos(r)-dz*sin(r))<w*.5&&Math.abs(dz*cos(r)+dx*sin(r))<d*.5?.011:0;
}
export function subfloor(scene){
  // Adjacent planks can move independently. A dark backing, not the
  // blue outside world, should show through a gap at grazing angles.
  const timber=mesh(scene,new T.PlaneGeometry(7.604,11.204),new T.MeshBasicMaterial({color:0x211510}),0,-.011,0);
  timber.rotation.x=-PI/2;timber.name='Beneath the floor';
}
// Tiny threads standing free of the nap and individual shed hairs lying
// across the weave. Fixed seeds keep the same hair in place on a replay.
export function lint(scene,swatch,fields){
  let seed=47109;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(const [cx,cz,w,d,r]of rugs){
    const pts=[],idx=[],uv=[],col=[];
    const c=cos(r),s=sin(r);
    for(let j=0;j<w*d*1563;j++){
      const hair=j<Math.ceil(w*d*12),n=hair?7:2;
      const x=(rand()-.5)*(w-.057),z=(rand()-.5)*(d-.057);
      const a=rand()*2*PI,b=(rand()-.5)*2.45;
      const h=hair?.0009+.0014*rand():.00184+.00468*rand();
      const len=hair?.012+.033*rand():.0023+rand()*.005;
      const wide=hair?.00028:.00045;
      const light=hair?(j%3===0?.625:j%3===1?.121:.053):.61+.72*rand();
      const base=pts.length/3;
      let X=x,Z=z;
      for(let k=0;k<=n;k++){
        const t=k/n,angle=a+b*t,spread=wide*(1-.731*t);
        if(k){X+=cos(angle)*len/n;Z+=sin(angle)*len/n}
        for(let side of [-1,1]){
          const u=X+sin(angle)*spread*side,v=Z-cos(angle)*spread*side;
          pts.push(cx+c*u+s*v,.01129+h*(hair?.12+.91*sin(PI*t):t),cz+c*v-s*u);
          uv.push(.5+u/w,.5-v/d);
          col.push(light*(.81+.62*t),+hair);
        }
        const i=base+k*2;
        if(k<n)idx.push(i,i+2,i+1,i+1,i+2,i+3);
      }
    }
    const g=new T.BufferGeometry();
    for(const [name,array,size] of [['position',pts,3],['uv',uv,2],['tint',col,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,size));
    g.setIndex(idx);
    const m=mesh(scene,g,new T.ShaderMaterial({
      uniforms:{...fields,nap:{value:swatch}},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
      vertexShader:`
        ${textileVS}
        attribute vec2 tint;
        varying vec2 st,f;
        varying float show;
        void main(){
          st=uv;f=tint;show=1.-smoothstep(.745,2.689,length(cameraPosition-position));
          gl_Position=projectionMatrix*viewMatrix*vec4(ripple(position),1.);
        }`,
      fragmentShader:`
        uniform sampler2D nap;
        varying vec2 st,f;
        varying float show;
        void main(){
          vec3 colour=mix(texture2D(nap,st).rgb*.748,vec3(.96,.823,.698),f.y);
          gl_FragColor=vec4(colour*f.x,.88*show);
        }`
    }));m.name='Loose fibres';
  }
}
export const boardVS=`
  vJoint=joints;
  float arc=sin(3.141593*joints.x);
  float across=sin(3.141593*joints.y);
  float centreZ=position.z+(.5-joints.y)*joints.w;
  for(int i=0;i<3;i++){
    if(i>=loads)break;
    vec2 delta=position.xz-force[i].xy;
    float reach=abs(centreZ-force[i].y);
    if(reach>.391||abs(delta.x)>.831)continue;
    float bow=force[i].z*arc*(.76+.24*across)*exp(-5.48*delta.x*delta.x-43.*reach*reach);
    vP.y-=bow;
    vN.x-=10.96*bow*delta.x;
    vN.z+=bow*4.*cos(3.14159*joints.y);
    vC*=1.-4.1*bow;
  }
`;
export const wearGLSL=`
float scratches(vec2 p){
  vec2 cell=floor(p*vec2(2.37,10.93));
  vec2 local=p-(cell+.5)/vec2(2.37,10.93);
  vec3 h=fract(cell.xyx*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  vec3 r=fract((h.xxy+h.yzz)*h.zyx);
  local-=vec2(.193,.043)*(r.xy-.5);
  float y=local.y+local.x*(r.z-.5)*.391+.00036*sin(local.x*129.+r.z*28.);
  float radius=.00013+.00047*r.x;
  float aa=max(.00019,.7*fwidth(y));
  float fade=1.-smoothstep(.31,1.,abs(local.x)/(.016+.109*r.y));
  return fade*(1.-smoothstep(.00075,.006,aa))*radius/(radius+aa)*
     (1.-smoothstep(.00003,radius+aa,abs(y)));
}
vec3 oakWear(vec3 color,vec3 p,vec4 plank,vec3 n,vec3 view){
  vec2 seam=min(plank.xy,1.-plank.xy)*plank.zw;
  float lip=min(seam.x,seam.y);
  float aa=min(.005,fwidth(lip));
  float crack=1.-smoothstep(0.,.00163+aa,lip);
  color*=1.-crack*.442*.00163/(.00163+aa);
  color+=vec3(.053,.032,.019)*(1.-smoothstep(.00021,.00162+aa,abs(lip-.00272)))*.00162/(.00162+aa);
  vec2 q=p.xz;
  float mark=scratches(q)+scratches(mat2(.832,-.554,.554,.832)*q+.37)*.73;
  float oblique=1.-max(0.,dot(n,view));
  return color+mark*vec3(.355,.242,.137)*(.64+oblique*.88);
}`;
