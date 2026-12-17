import * as T from 'three';
export const TAU=Math.PI*2, PI=Math.PI, radius=6, floorY=-6.19;
export {end as duration} from './programme.js';
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
export const up=v(0,1,0), forward=v(1,0,0);
export const sat=x=>Math.max(0,Math.min(1,x)), clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function smooth(a,b,x){x=sat((x-a)/(b-a));return x*x*(3-2*x)}
export const gate=(x,a,b,c,d)=>smooth(a,b,x)*smooth(d,c,x);
export const mix=(a,b,t)=>a+(b-a)*t;
export const damp=(a,b,rate,dt)=>mix(a,b,1-Math.exp(-rate*dt));
export const ease=x=>x*x*x*(10+x*(6*x-15));
export function rng(seed=237,trace=false){
  const next=(lo=0,hi=1)=>{
    let a=seed=(seed+0x6D2B79F5)|0;
    a=Math.imul(a^a>>>15,a|1);
    a^=a+Math.imul(a^a>>>7,a|61);return lo+(hi-lo)*((a^a>>>14)>>>0)/4294967296;
  }
  if(trace)next.state=()=>seed;
  return next;
}
export const unit=(value)=>({value});
export const col=(hex)=>new T.Color(hex);
export const cameraPose=(p,a,f=44,focus=0,iris=0,shift=0)=>({pos:v(...p),aim:v(...a),fov:f,focus,iris,shift});
export function key(t,rows,s=1){
  if(t<=rows[0][0])return rows[0].slice(1);
  const n=rows.length;if(t>=rows[n-1][0])return rows[n-1].slice(1);
  let i=1;while(i<n&&rows[i][0]<t)i++;
  const a=rows[Math.max(i-2,0)],b=rows[i-1],c=rows[i],d=rows[Math.min(n-1,i+1)];
  const dt=c[0]-b[0],x=(t-b[0])/dt,y=1-x;
  const r=[];for(let j=1;j<b.length;j++){
    const m=b===a?0:s*dt*(c[j]-a[j])/(c[0]-a[0]),k=d===c?0:s*dt*(d[j]-b[j])/(d[0]-b[0]);
    r.push(b[j]*y*y*(1+2*x)+c[j]*x*x*(1+2*y)+x*y*(y*m-x*k));
  } return r;
}
export function noiseTile(size=512){
  const a=new Uint8Array(size*size*4),r=rng(1933),ls=[];
  for(let n=4;n<=size;n*=2)ls.push(Float32Array.from({length:n*n},()=>r(-1,1)));
  function f(x,y,l){
    let n=4<<l,dx=x*n/size,dy=y*n/size,i=dx|0,j=dy|0,g=ls[l];
    let p=dx-i,q=dy-j;p=p*p*(3-2*p);q=q*q*(3-2*q);
    const a=i+n*j,b=(i+1)%n+n*j,c=i+n*((j+1)%n),d=(i+1)%n+n*((j+1)%n);
    return mix(mix(g[a],g[b],p),mix(g[c],g[d],p),q);
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    let i=(y*size+x)*4,lo=f(x,y,0),mi=f(x,y,1),hi=f(x,y,2);
    let fine=.18*f(x,y,3)+.13*f(x,y,4)+.10*f(x,y,5)+.08*f(x,y,6)+.07*f(x,y,7);
    a[i]=255*sat(.5+lo*.29+mi*.2+hi*.18+fine*.62);
    a[i+1]=255*sat(.5+mi*.33+hi*.21+fine*.42);
    a[i+2]=255*sat(.5+fine*1.35);a[i+3]=255*r();
  }
  const tex=new T.DataTexture(a,size,size,T.RGBAFormat);tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=T.LinearMipMapLinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true;return tex;
}
export function put(parent,geo,material,name=''){
  const mesh=new T.Mesh(geo,material);mesh.name=name;parent.add(mesh);return mesh;
}
export function meshData(pos,idx,norm,colors,extras={}){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));if(idx)g.setIndex(idx);
  if(norm)g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));else g.computeVertexNormals();
  if(colors)g.setAttribute('aCol',new T.Float32BufferAttribute(colors,3));
  for(const [k,[arr,len]] of Object.entries(extras))g.setAttribute(k,new T.Float32BufferAttribute(arr,len));
  return g;
}
export function blendAlpha(opts={}){
  return {...opts,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor};
}
export function additive(opts={}){
  return {...blendAlpha(opts),blendSrc:T.OneFactor,blendDst:T.OneFactor};
}
export const params=new URLSearchParams(location.search);
