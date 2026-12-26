import * as T from './three.module.min.js';
import {step,vec,clamp,sin,cos} from './shapes.js';
const forms={};
export async function loadSkins(){
  if(forms.body)return;
  const r=await fetch(new URL('skins.bin?v=65b196df6d94',import.meta.url));
  if(!r.ok)throw Error('Missing feline shapes');
  const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const raw=new Uint8Array(buf),end=raw.indexOf(10);
  const sizes=JSON.parse(new TextDecoder().decode(raw.subarray(0,end)));
  let at=end+1;
  function unpack(type,n){
    const k=at;at+=n*type.BYTES_PER_ELEMENT;
    return new type(buf.slice(k,at));
  }
  for(let [key,[n,m]]of Object.entries(sizes)){
    const pos=Float32Array.from(unpack(Int16Array,3*n),v=>v/80000);
    const norm=Float32Array.from(unpack(Int8Array,3*n),v=>v/127);
    forms[key]={p:pos,n:norm,index:unpack(Uint16Array,3*m)};
  }
  if(at!==buf.byteLength)throw Error('Invalid skin data');
}
const white=new T.Color('#fffff7'),coal=new T.Color('#1a1619'),rust=new T.Color('#91411d'),honey=new T.Color('#eda95e');
const ink=new T.Color();
function noise(x,y,z){
  const ix=Math.floor(x),iy=Math.floor(y),iz=Math.floor(z);
  const fx=x-ix,fy=y-iy,fz=z-iz;
  const u=fx*fx*(3-2*fx),v=fy*fy*(3-2*fy),w=fz*fz*(3-2*fz);
  const h=(a,b,c)=>{
    let i=Math.imul(a,1719413)^Math.imul(b,286043)^Math.imul(c,5069791);
    i=Math.imul(i^(i>>>15),1274126177);
    return (i^(i>>>16))/2147483648;
  };
  const row=(j,k)=>h(ix,j,k)*(1-u)+u*h(ix+1,j,k);
  const plane=k=>row(iy,k)*(1-v)+v*row(iy+1,k);
  return plane(iz)*(1-w)+w*plane(iz+1);
}
function painter(id,head){
  const black=new T.Color(id==='luca'?'#201d21':'#1b1e23');
  return (x,y,z,seed=0)=>{
    if(id==='cosmo'&&!head&&z>.214&&y>.187&&y<.221){
      const a=x/.0118,b=(y-.204)/.0091;
      const edge=a*a*(1-.20*b)+b*b+.19*sin(9*a+2*b)-.14*cos(a*5-7*b);
      return ink.copy(black).lerp(white,step(1.26,.54,edge+seed*.19));
    }
    if(id!=='taco')return ink.copy(black);
    const u=head?x*1.26:x,v=head?y*1.26+.303:y,t=head?z*1.26+.207:z;
    const field=k=>noise(u*k+5.8,v*k+1.7,t*k-2.3);
    const ground=field(14),mottle=field(41),fleck=field(101),mix=field(26);
    let value=ground+.57*mottle+.31*fleck;
    if(head&&z>.042){
      const blaze=1-step(.008,.028,Math.abs(x+.013-y*.29+mottle*.013));
      value+=.96*blaze-.17;
    }
    const region=step(.003,.32,value+.276*seed);
    return ink.copy(rust).lerp(honey,step(-.22,1.02,mix+fleck*.42+seed*.28)).lerp(coal,1-region);
  };
}
function stream(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
// Surface samples are fixed in the bind pose. All three vertices of a hair
// share the same pigment, so a brindled patch resolves to individual fibres.
export function dress(id,head){
  const {p,n,index}=forms[head?'head':'body'],paint=painter(id,head);
  const rand=stream(head?87477:49214);
  const count=head?16200:34800,start=p.length/3,total=start+count*3;
  const P=new Float32Array(3*total),N=new Float32Array(P.length),C=new Float32Array(P.length);
  const v=new Float32Array(total),tri=new Uint32Array(index.length+count*3);
  P.set(p);N.set(n);tri.set(index);v.fill(-1,0,start);
  for(let i=0;i<p.length;i+=3)paint(p[i],p[i+1],p[i+2]).toArray(C,i);
  let used=0;
  const root=vec(),normal=vec(),d=vec(),side=vec(),b=vec();
  for(let i=0;i<count;i++){
    const k=3*Math.floor(rand()*index.length/3),a=index[k]*3,j=index[k+1]*3,h=index[k+2]*3;
    const u=Math.sqrt(rand()),s=u*rand(),t=u-s;
    const sample=(to,A)=>to.fromArray(A,a).multiplyScalar(1-u).addScaledVector(b.fromArray(A,j),s).addScaledVector(b.fromArray(A,h),t);
    sample(root,p);sample(normal,n).normalize();
    const {x,y,z}=root,X=Math.abs(x);
    if(!head&&y<.009)continue;
    const short=head?step(.055,.095,z):1-step(.021,.125,y);
    if(head&&z>.049&&((X-.0325)**2/.000316+(y-.007)**2/.000167<1.1||y<-.006&&z>.088&&X<.014))continue;
    const r=rand(),guard=r>.875,hair=guard?1.54:1;
    if(head){
      const brow=step(-.013,.04,y),fore=step(.028,.078,z);
      d.set(1.1*x/.074,(brow*1.6-.72)*(.54+fore),-.96+.19*rand());
    }else{
      const flank=step(.075,.24,y);
      d.set(x*.8,-1.03+.69*flank,-.89*flank+.19*short);
    }
    // Neighbouring bristles converge on a common comb line. Rotate the
    // grain out from each whisker pad instead of brushing straight down.
    if(head&&z>.059&&y<.019){
      const f=step(.06,.087,z)*step(.018,-.011,y);
      d.x+=(x<0?-1:1)*f*1.61;d.y+=(y+.024)*36*f;
    }
    const wav=noise(72*x+4.7,78*y,64*z);
    const tuft=noise(135*x,143*y+1.3,132*z);
    const fuzz=.215*(rand()-.5)+wav*.46;
    d.x+=fuzz;d.z+=(rand()-.5)*.244;
    d.addScaledVector(normal,-d.dot(normal)).normalize();
    side.crossVectors(normal,d).normalize();
    const across=side.dot(root)+.0012*wav;
    const line=Math.sin(across*742+tuft*.72);
    d.addScaledVector(side,-.29*line).addScaledVector(normal,.235+rand()*.32+.118*tuft).normalize();
    let len=(head?.0074:.0101)*(.67+rand()*.84)*hair*(1-.63*short);
    if(id==='cosmo')len*=!head&&z>.202&&y>.18&&y<.23?.52:1.106;
    if(head&&X>.055&&y<.009)len*=1.32;
    len*=1+.17*wav-.09*tuft;
    const width=(.000285+rand()*.000485)*(guard?.51:1)*(1-.45*short);
    const tint=paint(x,y,z,2*rand()-1).multiplyScalar(.87+.32*rand()+.069*wav);
    for(let q=0;q<3;q++){
      const l=start+3*used+q;
      b.copy(root);
      if(q===2)b.addScaledVector(d,len);
      else b.addScaledVector(normal,-.00064).addScaledVector(side,q?width:-width);
      b.toArray(P,3*l);normal.toArray(N,3*l);tint.toArray(C,3*l);
      v[l]=q===2?1:0;
      tri[index.length+3*used+q]=l;
    }
    used++;
  }
  const geo=new T.BufferGeometry();
  for(let [label,data,width]of [['position',P,3],['normal',N,3],['color',C,3],['fibre',v,1]])
    geo.setAttribute(label,new T.BufferAttribute(data.subarray(0,(start+3*used)*width),width));
  geo.setIndex(new T.BufferAttribute(tri.subarray(0,index.length+used*3),1));
  geo.userData={hairs:used,skin:start,surface:index.length};
  return geo;
}
