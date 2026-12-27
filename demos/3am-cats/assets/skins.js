import * as T from './three.module.min.js';
import {step,vec,clamp,sin,cos} from './shapes.js';
import {fitBody} from './outlines.js';
import {fitHead} from './likeness.js';
import {swatchOfHair} from './pelage.js';
const forms={};
export async function loadSkins(){
  if(forms.body)return;
  const r=await fetch(new URL('skins.bin?v=e1fdc2be0cb9',import.meta.url));
  if(!r.ok)throw Error('Missing feline shapes');
  const buf=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const raw=new Uint8Array(buf),end=raw.indexOf(10);
  const magic=new TextDecoder().decode(raw.subarray(0,end));
  if(!magic.startsWith('CS2 '))throw Error('Mismatched feline surfaces');
  const sizes=JSON.parse(magic.slice(4));
  let at=end+1;
  function unpack(type,n){
    const k=at;at+=n*type.BYTES_PER_ELEMENT;
    const a=new type(buf.slice(k,at));
    if(type!==Uint8Array)for(let j=3;j<a.length;j++)a[j]+=a[j-3];
    return a;
  }
  for(let [key,[n,m]]of Object.entries(sizes)){
    const pos=Float32Array.from(unpack(Int16Array,3*n),v=>v/80000);
    const norm=Float32Array.from(unpack(Int8Array,3*n),v=>v/127);
    forms[key]={p:pos,n:norm,index:unpack(Uint16Array,3*m),sky:unpack(Uint8Array,n)};
  }
  if(at!==buf.byteLength)throw Error('Invalid skin data');
}
const white=new T.Color('#fffff7'),coal=new T.Color('#54545d'),rust=new T.Color('#a17753'),honey=new T.Color('#d5ab82');
const ink=new T.Color(),wheat=new T.Color('#e7cba5'),scan=new Float32Array(4);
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
export function painter(id,head){
  const black=new T.Color(id==='luca'?'#141316':'#121416');
  return (x,y,z,seed=0)=>{
    if(id==='cosmo'&&!head&&z>.211&&y>.197&&y<.232){
      const a=(x-.00083)/.01021,b=(y-.2169)/.00586;
      const fine=noise(883*x,109*y,111*z)*.54+seed*.44;
      const edge=a*a*(1-.32*b)+b*b+.217*sin(9*a+2*b)-.221*cos(a*5-7*b)+.122*a*b+.184*sin(18*a-2*b);
      return ink.copy(black).lerp(white,step(1.64,.324,edge+fine)*(.91+.09*seed));
    }
    if(id!=='taco'){
      let glint=1;
      if(head&&z>.016){
        swatchOfHair(x,y,scan,id);
        glint=1+((scan[0]-.5)*.777+scan[1]*.186)*step(.016,.057,z);
      }
      const warmth=noise(20*x+2.16,22*y,26*z+1.7);
      const spark=noise(181*x+1.1,192*y,173*z+2.3);
      const jet=noise(263*x,389*y,302*z);
      const stray=step(1.174,1.825,seed+.549*spark+.673*jet);
      const silver=noise(62*x,59*y,44*z);
      const berry=head?step(.006,.054,y)*step(.022,.046,Math.abs(x))*step(.012,.055,z):0;
      ink.copy(black).multiplyScalar(1+.32*warmth+.219*silver+.276*seed+.471*berry);
      ink.r*=1+.143*warmth+.149*berry;
      ink.g*=1+.042*warmth;
      ink.lerp(white,.072*stray).multiplyScalar((.862+.223*spark+.139*jet)*glint);
      return ink;
    }
    const u=head?x*1.16:x,v=head?y*1.16+.288:y,t=head?z*1.16+.197:z;
    const field=k=>noise(u*k+5.8,v*k+1.7,t*k-2.3);
    const ground=field(13),mottle=field(38),fleck=field(107),mix=field(22);
    const tips=field(207),frost=field(329);
    const tuft=noise(281*u,123*v+11,192*t);
    // Interleaved colour families, not solid orange or black panels.
    // Ginger runs down the front of one pastern but breaks into smaller
    // clusters on the flanks, with individual pale guard hairs on top.
    const sock=head?0:step(.061,.029,y+.008*fleck)*step(.067,.12,z)*step(-.01,-.036,x);
    const hind=head?0:step(.089,.031,y+.009*tips)*step(-.105,-.149,z)*step(.025,.054,x);
    // Biscuit bib sweeps from the cat's right shoulder, divides under
    // the chin and comes to a broken point on the sternum.
    const drape=y+.36*Math.abs(x)-.26*x+.017*ground+.006*fleck;
    const bib=head?0:step(.123,.203,z)*Math.max(step(.198,.174,drape)*step(.111,.147,drape),
      step(.186,.221,z)*step(.073,.032,Math.abs(x+.049))*step(.254,.211,y));
    const shade=head?1:1-.51*step(-.2,-.43,z);
    const trace=step(.37,.85,mix+.38*fleck+.24*tips)*step(.018,.098,Math.abs(x));
    const pale=step(.63,1.24,.54*tips+.24*tuft+.42*frost+.46*seed);
    let value=ground*.84+.616*mottle+.52*fleck+.43*tips+.269*frost+.23*tuft;
    value+=.29*trace-.38-(head?.11:0);
    let region=step(-.177,.499,value+.41*seed);
    let warmth=step(-.489,1.28,mix+fleck*.39+seed*.47+tips*.331);
    let guard=.136*pale;
    if(!head){
      // Side view: broken pale bands in the inside coat, smoke over
      // the rounded hip. Keep the cream tips asymmetric, as in the loaf.
      const stripe=.5+.5*sin(99.*z+22.*y+fleck*2.7+ground*3.71);
      const lining=step(.20,.105,y)*step(.086,.035,Math.abs(x))*step(.173,.078,Math.abs(z+.016));
      const gold=Math.max(.921*sock,.84*hind,bib*(.66+.18*seed+.16*fleck),lining*(.34+.36*stripe));
      region*=1.-.482*step(.097,.19,-z)*step(.122,.21,y);
      region=Math.max(gold,region*.812)*shade;
      warmth=Math.max(gold,warmth*.831);
      guard+=.497*gold;
    }
    const patch=head?step(.002,.027,z):0;
    if(patch>0){
      // The original photograph supplies *probabilities of hair types*
      // after the bare skin and the catchlights have been excluded.
      const sample=swatchOfHair(x+.00034*tuft,y+.00024*tips,scan);
      const a=sample[0],b=sample[1],chaff=tuft*.082+frost*.079+tips*.133;
      const copper=clamp(a*1.185+chaff*(.23+.44*a)+seed*(.077+.128*a));
      const straw=clamp(b*1.28+chaff*.616+seed*(.056+.192*b));
      const cut=step(-.053,-.027,y)*(1-step(.046,.063,y));
      const w=patch*(.541+.457*cut)*(1-.693*step(.049,.067,Math.abs(x)));
      region+=(Math.pow(copper,.94)-region)*w;
      warmth+=(clamp(.123+.582*straw+.262*fleck+.192*seed)-warmth)*w;
      guard=w*straw*straw*.741+(1-w)*guard;
    }
    const brindle=.877+.224*tips+.17*frost+.178*tuft+.132*cos(288*t+86*v+3.48*mottle+fleck);
    const smoke=head?.927:shade*(.873+.21*ground+.173*mottle+.069*mix);
    return ink.copy(rust).lerp(honey,warmth).lerp(coal,1-region).lerp(wheat,guard).multiplyScalar(Math.max(.225,brindle*smoke));
  };
}
function stream(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
// Local, breed-independent variation of a single connected topology.
// Protect the eyelid patch, cartilage hinges and nose attachments. The
// strand sampler below then follows the individual, not a shared shell.
function individual(id){
  const {p:rest,index,sky}=forms.head,fit=fitHead(id);
  const p=rest.slice(),luca=id==='luca',cosmo=id==='cosmo';
  for(let k=0;k<p.length;k+=3){
    const x=p[k],y=p[k+1],z=p[k+2],X=Math.abs(x),s=Math.sign(x);
    // Broadest at or just below the orbits. The photographic silhouettes
    // converge much faster towards the jaw than a pair of spherical cheeks.
    const temple=step(.026,.051,X)*(1-step(.039,.052,z));
    const arch=Math.exp(-(((y+.001)/.016)**2));
    const jaw=step(.001,-.036,y)*(1-step(.051,.076,z));
    const jowl=step(.018,-.023,y);
    const edge=step(.018,.051,X);
    const top=step(.012,.051,y);
    const brow=step(.019,.034,y)*(1-step(.041,.055,y))*step(.028,.049,z);
    const chin=step(-.039,-.051,y);
    const taper=step(.026,.056,y)*step(.03,.063,X);
    const low=step(-.012,-.031,y)*step(.015,.034,X)*step(.033,.062,z);
    const bridge=step(.058,.077,z)*(1-step(.078,.086,z))*(1-step(.006,.017,X));
    if(luca){
      p[k]+=s*(.00094*arch*temple-edge*(.0051*jowl+.0034*jaw)-.0033*low);
      p[k+1]+=.0049*top-.0031*taper+.0018*chin+.00098*jaw*x/.053;
      p[k+2]+=.00153*brow-.00167*jowl*edge+.00095*bridge;
    }else if(cosmo){
      p[k]+=s*(.00128*arch*temple-edge*(.00437*jowl+.00381*jaw)-.0027*low);
      p[k+1]+=.01295*top-.0038*taper-.00081*chin+.00051*jaw*s;
      p[k+2]+=.00196*temple*arch-.00112*brow+.00179*chin;
    }else{
      p[k]+=s*(.0004*arch*temple-edge*(.00568*jowl+.00418*jaw)-.0037*low);
      p[k+1]+=.01193*top-.0041*taper+.0017*chin+.00164*jowl*x/.058;
      p[k+2]+=.0008*temple+.0014*brow-.0019*chin+.00153*bridge;
    }
    // Under the zygomatic arch the masseter turns inwards. Leave
    // the centre of each whisker pad and the stop undisturbed.
    const underside=step(.006,-.056,y)*step(.013,.044,X);
    p[k]-=s*underside*(luca?.0066:cosmo?.007:.0076);
    p[k+1]+=.00208*underside*step(.011,.043,X);
    p[k+2]-=.00163*underside*step(.02,.068,z);
    p[k+1]-=step(-.006,-.020,y)*step(.026,.008,X)*step(.071,.086,z)*.0013;
    const orbital=step(.042,.052,X)*(1-step(.022,.049,y))*step(.016,-.001,y);
    p[k]-=s*.0025*orbital;
    p[k+1]+=.00246*step(.005,.028,X)*step(-.02,-.043,y);
    const cushions=step(.052,.081,z)*step(.011,.028,X)*step(-.007,-.022,y);
    p[k+2]+=.00213*cushions;
    // The nose falls away from the orbit by about a quarter of a cheek
    // span in the photograph. Lower the stop and attached leather together;
    // let the mandible tuck back up under the whisker pads.
    const bridgeFall=step(.056,.084,z)*(1-step(.007,.021,X))*step(.003,-.018,y)*(1-step(-.026,-.039,y));
    const jawline=step(-.035,-.052,y)*step(.007,.052,z);
    p[k+1]-=bridgeFall*(luca?.00161:cosmo?.00132:.00225);
    p[k+1]+=jawline*(cosmo?.00224:luca?.00252:.00267);
    p[k+2]-=jawline*(luca?.00218:.00188);
    p[k]-=s*step(.032,.048,X)*step(-.007,-.034,y)*.00143;
    // Keep the tangent at the seam of the moving eyelids unchanged.
    p[k]+=s*.00214*temple*step(.005,.019,y)*(1.-step(.024,.048,y));
    p[k+2]-=top*step(.021,.047,z)*.0028;
    fit.deform(p,k,x,y,z);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(p,3));
  geo.setIndex(new T.BufferAttribute(index,1));geo.computeVertexNormals();
  return {p,n:geo.attributes.normal.array,index,sky};
}
// Surface samples are fixed in the bind pose. All three vertices of a hair
// share the same pigment, so a brindled patch resolves to individual fibres.
export function dress(id,head,seated=false){
  const {p,n,index,sky}=head?individual(id):fitBody(id,forms[seated?'seated':'body'],seated),paint=painter(id,head);
  const rand=stream(head?87477:49214);
  const count=head?47600:seated?35900:50100,start=p.length/3;
  const cap=Math.ceil(count*(head?.241:.149)),total=start+count*3+cap*6;
  const P=new Float32Array(3*total),N=new Float32Array(P.length),C=new Float32Array(P.length);
  const shaft=new Uint16Array(total),visibility=new Uint8Array(total);visibility.set(sky);
  const v=new Float32Array(total),tri=new Uint32Array(index.length+count*3+cap*18);
  P.set(p);N.set(n);tri.set(index);v.fill(-1,0,start);
  for(let i=0;i<p.length;i+=3)paint(p[i],p[i+1],p[i+2]).toArray(C,i);
  let used=0,vertex=start,write=index.length,curved=0;
  const root=vec(),normal=vec(),d=vec(),side=vec(),b=vec();
  for(let i=0;i<count;i++){
    const k=3*Math.floor(rand()*index.length/3),a=index[k]*3,j=index[k+1]*3,h=index[k+2]*3;
    const u=Math.sqrt(rand()),s=u*rand(),t=u-s;
    const sample=(to,A)=>to.fromArray(A,a).multiplyScalar(1-u).addScaledVector(b.fromArray(A,j),s).addScaledVector(b.fromArray(A,h),t);
    sample(root,p);sample(normal,n).normalize();
    const {x,y,z}=root,X=Math.abs(x);
    const height=seated?.83919*y+.54383*z:y;
    if(!head&&height<.009)continue;
    const short=head?step(.055,.095,z):1-step(.021,.125,height);
    if(head&&z>.044&&((X-.02655)**2/.00022+(y-.0074-.23*(X-.02655))**2/.000111<1.13||y<-.009&&z>.082&&X<.0114))continue;
    const r=rand(),guard=r>.926,hair=guard?1.81:1;
    if(head){
      const brow=step(-.021,.035,y),fore=step(.028,.078,z);
      d.set(1.24*x/.064,(brow*1.71-.71)*(.54+fore),-.91+.13*rand());
    }else{
      const flank=step(.075,.24,height);
      d.set(x*.96,-1.03+.76*flank,-.98*flank+.24*short);
      if(seated)d.z-=.68*(1-flank);
    }
    // Neighbouring bristles converge on a common comb line. Rotate the
    // grain out from each whisker pad instead of brushing straight down.
    if(head&&z>.059&&y<.019){
      const f=step(.06,.087,z)*step(.018,-.011,y);
      d.x+=(x<0?-1:1)*f*1.61;d.y+=(y+.024)*36*f;
    }
    if(head&&z>.006){
      const w=swatchOfHair(x,y,scan,id);
      const dx=w[2]*2-1,dy=w[3]*2-1;
      const confidence=step(.094,.665,Math.hypot(dx,dy))*.87*step(.006,.042,z);
      const polar=.5*Math.atan2(dy,dx);
      let a=cos(polar),b=sin(polar);
      if(a*d.x+b*d.y<0){a=-a;b=-b}
      d.x+=(1.42*a-d.x)*confidence;d.y+=(1.42*b-d.y)*confidence;
    }
    const wav=noise(72*x+4.7,78*y,64*z);
    const tuft=noise(135*x,143*y+1.3,132*z);
    const fuzz=.215*(rand()-.5)+wav*.46;
    if(head&&id!=='taco'){
      // Change in direction from the bridge to the temple: flat on
      // the brow, curved outside each orbit and short on the stop.
      const forward=step(.023,.064,z);
      const angle=step(.004,.042,X);
      const crest=step(.008,.029,y);
      const way=forward*(1-step(.041,.06,X));
      d.x+=(Math.sign(x)*angle*(1.16-.43*crest)-d.x)*way*.641;
      d.y+=(.36+crest+.4*angle-d.y)*way*step(-.02,.015,y)*.752;
    }
    d.x+=fuzz;d.z+=(rand()-.5)*.244;
    d.addScaledVector(normal,-d.dot(normal)).normalize();
    side.crossVectors(normal,d).normalize();
    const across=side.dot(root)+.0012*wav;
    const line=Math.sin(across*742+tuft*.72);
    d.addScaledVector(side,-.29*line).addScaledVector(normal,.098+rand()*.218+.106*tuft+(guard?.119:0)).normalize();
    let len=(head?.0058:.0098)*(.71+rand()*.625)*hair*(1-.647*short);
    if(id==='cosmo')len*=!head&&z>.202&&y>.18&&y<.23?.52:1.106;
    if(head&&X>.04&&y<.006)len*=1.+.317*step(.04,.061,X);
    if(!head&&z<-.182&&height>.201)len*=1+.489*step(-.17,-.211,z);
    if(head&&X>.034&&y>.019&&z<.019){
      len*=1.45;
      d.y+=.36;d.normalize();
    }
    len*=1+.17*wav-.09*tuft;
    const width=(.000082+rand()*.000163)*(guard?.51:1)*(1-.35*short);
    const tint=paint(x,y,z,2*rand()-1).multiplyScalar(.77+.501*rand()+.131*wav);
    // Short fibres can be seen only as a single blade. Where the coat
    // breaks the silhouette, bend the longer shafts over the undercoat.
    // All sections share a root pigment and respond continuously to wind.
    const long=curved<cap&&len>.0057&&(guard||(head&&i%5===1&&X>.019)||(!head&&i%13===1));
    const pieces=long?4:1;
    if(long)curved++;
    const left=vertex,high=long?len*(.063+.097*Math.abs(wav)):0;
    const bend=len*(tuft*.152+wav*.079);
    const luminance=(1-u)*sky[a/3]+s*sky[j/3]+t*sky[h/3];
    for(let n0=0;n0<=pieces;n0++){
      const r=n0/pieces,arc=4*r*(1-r),end=n0===pieces;
      const fly=long?(.291-.522*r)*(.392+.46*tuft):0.;
      for(let q=0;q<(end?1:2);q++){
        const k=vertex++,j=3*k;
        b.copy(root).addScaledVector(d,len*r).addScaledVector(normal,
          high*arc-.000217*(1-r)).addScaledVector(side,bend*arc+width*(1-r)*(q?1:-1));
        b.toArray(P,j);
        b.copy(normal).addScaledVector(d,fly).addScaledVector(side,(q?1:-1)*.092*(1-r)).normalize().toArray(N,j);
        tint.toArray(C,j);
        shaft[k]=used;v[k]=r;visibility[k]=Math.min(255,Math.round(luminance+18*r));
      }
      if(n0>0){
        const k=left+2*(n0-1);
        tri[write++]=k;tri[write++]=k+1;tri[write++]=k+2;
        if(!end){tri[write++]=k+2;tri[write++]=k+1;tri[write++]=k+3}
      }
    }
    used++;
  }
  const geo=new T.BufferGeometry();
  for(let [label,data,width]of [['position',P,3],['normal',N,3],['color',C,3],['fibre',v,1],['shaft',shaft,1]])
    geo.setAttribute(label,new T.BufferAttribute(data.subarray(0,vertex*width),width));
  geo.setAttribute('skyFactor',new T.BufferAttribute(visibility.subarray(0,vertex),1,true));
  geo.setIndex(new T.BufferAttribute(tri.subarray(0,write),1));
  geo.userData={hairs:used,curved,skin:start,surface:index.length};
  return geo;
}
