// Small pieces of living reef. Build the same radial sections at five
// sampling distances. Each individual keeps its attachment, orientation,
// colour strain and beat when the camera crosses a resolution threshold.
import * as T from 'three';
import {v,mix,up,TAU,PI,rng,smooth} from './base.js';

export class Form{
 constructor(level){
   this.detail=level;this.p=[];this.tissue=[];this.dye=[];this.idx=[];
 }
 get count(){return this.p.length/3}
 at(x,y,z,part,t,flex,seed,rim,white,shade){
   this.p.push(x,y,z);
   this.tissue.push(part,t,flex,seed);
   this.dye.push(rim,white,shade);
 }
 ring(first,k){
   const idx=this.idx;
   for(let j=0;j<k;j++){
     const a=first+j,b=first+(j+1)%k;
     idx.push(a,b,a+k,a+k,b,b+k);
   }
 }
 lathe(rows,count,part,fold=null,flex=0,phase=.27){
   const point=v();
   for(let j=0;j<rows.length;j++){
     const [h,r,d,w,l,t=j/(rows.length-1)]=rows[j];
     const first=this.count;
     for(let k=0;k<count;k++){
       const a=k*TAU/count;
       point.set(r*Math.cos(a),h,-r*Math.sin(a));
       if(fold)fold(point,a,r,h,t);
       this.at(point.x,point.y,point.z,part,t,flex*Math.max(0,h),phase,d,w,l);
     }
     if(j)this.ring(first-count,count);
   }
 }
 // Transport the cross-section without a twist, even on hooked stems.
 stem(path,radii,k,part,dye,phase,flex=1,lo=0,high=1,progress=null){
   const n=path.length-1,axis=v(),u=v(),b=v(),p=v();
   for(let j=0;j<=n;j++){
     const f=j/n,t=progress?progress[j]:mix(lo,high,f),a=path[j];
     const first=this.count;
     axis.subVectors(path[Math.min(j+1,n)],path[Math.max(j-1,0)]).normalize();
     if(!j)b.copy(Math.abs(axis.y)<.861?up:v(0,0,1));
     u.crossVectors(b,axis).normalize();b.crossVectors(axis,u);
     const [d,w,l]=dye(f,t,j);
     for(let i=0;i<k;i++){
       const theta=TAU*i/k;
       p.copy(a).addScaledVector(u,radii[j]*Math.cos(theta)).addScaledVector(b,radii[j]*Math.sin(theta));
       this.at(p.x,p.y,p.z,part,t,flex,phase,d,w,l);
       if(this.cord){
          this.cord.push(a.x,a.y,a.z);
          this.rest.push(axis.x,axis.y,axis.z);
       }
       if(this.gauze)this.gauze.push(Math.cos(theta),Math.sin(theta),radii[j],this.finger);
     }
     if(j)this.ring(first-k,k);
   }
   const o=this.count-k;
   for(let i=1;i<k-1;i++)this.idx.push(o,o+i,o+i+1);
 }
 finish(){
   const g=new T.BufferGeometry();
   const attr=(name,data,n)=>g.setAttribute(name,new T.Float32BufferAttribute(data,n));
   attr('position',this.p,3);attr('tissue',this.tissue,4);attr('dye',this.dye,3);
   if(this.gauze)attr('gauze',this.gauze,4);
   if(this.cord){attr('cord',this.cord,3);attr('rest',this.rest,3)}
   g.setIndex(this.idx);g.computeVertexNormals();g.computeBoundingSphere();
   return g;
 }
}

const vec=(a,r,h)=>v(r*Math.cos(a),h,-r*Math.sin(a));
const swell=(p,a,r,h)=>{
 const wave=1.+.072*Math.sin(a*5.+h*2.3)+.058*Math.cos(a*2.-.711);
 p.x*=wave;p.z*=wave;
 p.y+=r*(.058*Math.sin(3*a+h)+.027*Math.sin(8*a-1.2));
};
const select=(rows,list)=>list.map(i=>rows[i]);

// Zoanthids. The outer ring slopes down, the inner ring turns up.
// A fluted oral disc rises to a very small slit at the centre.
function button(B,L){
 const rows=[
   [-1.09,.384,.11,0,.14],[.071,.438,.09,0,.26],[.533,.471,.07,0,.51],
   [.664,.534,.236,0,.68],[.792,.716,.27,.057,.81],[.881,.794,.139,.022,.91],
   [.933,.758,.854,.051,.96],[.903,.719,.994,.093,1.],[.889,.537,.64,.067,1.],
   [.872,.418,.108,.022,.86],[.879,.217,.361,.068,1.],[.936,.148,.812,.187,1.],
   [.918,.088,.55,.184,.82],[.888,.059,.188,0,.219],[.793,.013,0,0,.024]
 ];
 const fold=(p,a,r,h,t)=>{
   const curve=.043*Math.cos(a*3.+.73)+.032*Math.sin(a*5.+.3*h)+.026*Math.sin(a*17.);
   p.x*=1.+curve;p.z*=1.+curve;
   p.y+=r*(.079*Math.cos(a+.63)+.059*Math.sin(3.*a)+.013*Math.sin(18*a));
   if(t>.82)p.z*=.392;
 };
 const k=[5,9,18,31,59][L];
 const idx=[[0,5,10],[0,4,6,9,12],[0,2,4,5,7,8,10,13],[0,2,3,4,5,6,7,8,9,10,11,12,14]][L];
 if(L<2)rows[5][1]=rows[6][1]=.914;
 B.lathe(idx?select(rows,idx):rows,k,1,fold,.03);
 if(L<2)return;
 const R=rng(108);
 for(let j=0;j<32;j++){
   const a=TAU*j/32,u=j%2;
   const r=R(.947,1.137),height=R(.946,1.181)-.112*u;
   const twist=R(-.143,.161),seed=R();
   if(L===2&&j%2)continue;
   const n=[0,0,2,4,8][L],path=[],width=[];
   for(let i=0;i<=n;i++){
     const t=i/n;
     const q=vec(a+t*t*twist,.673+(r-.673)*t,.837+(height-.837)*t+.092*Math.sin(t*PI));
     q.y+=.761*(.079*Math.cos(a+.63)+.059*Math.sin(3.*a));
     path.push(q);
     width.push((L===2?.108:.076)*(i===n?.24:1.-.517*t*t));
   }
   B.stem(path,width,L===4?7:3,2,t=>[.267+.371*t,.074*t*t,.542+.356*t],seed,.127);
 }
}

// Corallimorph mantle folded back over a fleshy foot. The outer rim
// has one broad missing sector, with ridges converging at the mouth.
function mushroom(B,L){
 const rows=[[-.293,.186,.161,0,.18],[.131,.426,.083,0,.47],[.228,.88,.332,0,.761],
   [.27,.967,.831,.149,.96],[.316,.996,.862,.137,1],[.388,.963,.263,.017,1],
   [.427,.855,.08,0,1],[.444,.715,.056,0,.936],[.392,.543,.024,.05,.812],
   [.322,.36,.031,.086,.689],[.297,.183,.496,.107,.873],[.36,.112,.88,.227,.991],
   [.368,.074,.944,.35,.89],[.339,.03,.226,.089,.319],[.251,.002,.06,0,.024]];
 const curve=(a,r)=>r*r*(.126*Math.cos(3*a+1.79)+.13*Math.sin(a*4.+2.83*r)+.052*Math.cos(9*a+r)+.035*Math.sin(a*18));
 const local=(a,r,h)=>{
    const lip=1.+.078*Math.sin(2*a)+.061*Math.cos(3*a)+.042*Math.sin(a*9)-.249*Math.exp(9.*(Math.cos(a-2.513)-1.));
    const q=vec(a,r*lip,h+curve(a,r));q.z*=.862;
    return q;
 };
 const idx=[[0,4,10],[0,3,6,9,12],[0,2,4,6,7,9,11,14],[0,2,3,4,5,6,7,8,9,10,11,12,14]][L];
 B.lathe(idx?select(rows,idx):rows,[7,14,26,52,90][L],1,(p,a,r,h,t)=>{
   p.copy(local(a,r,h));if(t>.81)p.x*=.58;
 },.071);
 if(L<2)return;
 const R=rng(193);
 for(let j=0;j<193;j++){
   const t=R(),r=.209+.702*Math.sqrt(t);
   const angle=2.399963*j+R(-.08,.08);
   const h=.271+.172*smooth(.16,.73,r)-.053*smooth(.71,.96,r);
   const q=local(angle,r,h-.016);
   const width=R(.018,.063)*(.72+.4*t),height=R(.053,.119);
   const seed=R();
   if(L===3&&j%2||L===2&&j%5)continue;
   const e=q.clone().addScaledVector(up,height);
   const bulge=q.clone().lerp(e,.649);bulge.x+=.064*q.x*seed;
   B.stem([q,bulge,e],[width*.624,width,width*.247],L===4?6:3,3,
     t=>[.031+(.28+.69*seed)*t,.041*t,.59+.398*t],seed,.012);
 }
}

// The two crowns have different bases, stem thickness, distal bulbs
// and water loading. A torch has long narrow tentacles with pale ends.
// Place the inflated ends first, leaving room for a ring around
// the mouth. Insert the next tip in the widest free space. Taking
// prefixes of the resulting spiral gives nested levels of detail.
function constellation(torch){
 const list=[],ordered=[],N=torch?53:103,R=rng(torch?41821:8643);
 for(let i=0;i<N;i++){
   const a=i*2.3999632+R(-.029,.029);
   const radius=Math.sqrt(.033+.967*(i+.441)/N)*R(.984,1.021);
   list.push({a,radius,p:vec(a,radius,0),d:1e7});
 }
 let next=Math.floor(N*.57);
 while(list.length){
   const [item]=list.splice(next,1);ordered.push(item);
   let biggest=-1;
   for(let i=0;i<list.length;i++){
     const q=list[i];
     q.d=Math.min(q.d,item.p.distanceToSquared(q.p));
     if(q.d>biggest){biggest=q.d;next=i}
   }
 }
 return ordered;
}
const points=[constellation(false),constellation(true)];
function crown(B,L,torch){
 const base=torch?.74:.33,spread=torch?.46:.736;
 const profile=[[-.341,.266,0,0,.147],[.147,.263,.147,.0,.32],[.578,.526,.181,.031,.541],
   [.849,.841,.113,0,.687],[.952,.984,.089,.02,.719],[1.,1.,.403,.037,.8],
   [1.11,.82,.233,.056,.787],[1.09,.574,.096,.033,.693],[1.,.311,.228,.042,.746],
   [1.07,.184,.531,.083,.675],[1.16,.117,.511,.131,.718],[1.08,.082,.142,.041,.482],[.544,.001,0,0,.021]];
 const rows=profile.map(([y,r,...rest])=>[y<0?y:y*base,r*spread,...rest]);
 const lips=(p,a,r,h)=>{
    swell(p,a,r,h);
    const slit=(1.-smooth(.064,.213,r))*smooth(.188,.303,h);
    p.z*=1.-slit*.783;
    p.x*=1.+slit*.384;
    p.y+=r*(.016*Math.sin(17*a-1.7*h)+.014*Math.cos(31*a-.8*h));
 };
 B.lathe(L<2?select(rows,[0,4,7,12]):L===2?select(rows,[0,2,4,6,8,10,12]):rows,[5,9,16,31,76][L],1,lips,.046);
 // Material coordinates travel with the inflated tissue. Keep
 // the angular coordinate continuous all the way around each tip.
 B.gauze=Array(4*B.count).fill(0);
 if(!torch){B.cord=B.p.slice();B.rest=Array(B.p.length).fill(0)}
 const R=rng(torch?9274:23811);
 const n=torch?[6,15,29,47,53][L]:[9,20,41,74,103][L];
 const k=[3,4,6,9,torch?15:22][L];
 const samples=[
 [0,.786,1],[0,.497,.873,1],[0,.332,.64,.816,.924,.974,1],
 [0,.163,.33,.49,.622,.732,.809,.854,.901,.943,.971,.989,1],
 [0,.076,.154,.232,.315,.403,.482,.55,.612,.657,.697,.737,.773,.802,.817,.833,.85,.863,.876,.89,.903,.916,.926,.937,.949,.96,.97,.979,.986,.992,.996,.999,1.]
 ][L];
 const row=points[+torch];
 for(let j=0;j<n;j++){
   B.finger=j;
   const {a,radius:u}=row[j];
   const start=spread*u*.861;
   const swing=torch?1:.43;
   const out=u*1.059,bend=R(-.068,.107)*swing,wiggle=R(-.073,.126)*swing,seed=R();
   const thick=(torch?R(.041,.064):R(.036,.051))*[2.51,1.934,1.422,1.098,1][L];
   const length=torch?R(.841,1.647)-.182*u:R(.72,1.185)-.216*u;
   const path=[],width=[];
   const root=base*(.786+.08*seed);
   const bulb=seed>.183?.947+.153*Math.cos(34.*seed):.151;
   const span=.076*(1.-.49*seed)*swing;
   for(const t of samples){
     const r=mix(start,out,t)+bend*Math.sin(t*PI);
     const q=vec(a+wiggle*Math.sin(t*3.21),r,root+length*t+.029*Math.sin(t*PI));
     q.addScaledVector(vec(a+PI*.5,1,0),(.63*wiggle+span)*Math.sin(t*PI)*Math.sin(t*5.37+seed*5.92));
     let w=.982-.207*t;
     // A smooth ampulla folds into a narrow, coloured nipple. Vary
     // the shoulder and inflation independently of shaft thickness.
     if(!torch){
       const y=t+.024*Math.cos(seed*34);
       w+=bulb*smooth(.487,.792,y)*(1.-smooth(.817,.955,y));
       w+=.039*Math.sin(11.*t+17.*seed)+.019*Math.cos(28.*t+13.*seed);
       w-=.143*smooth(.81,.971,t);
     }else w+=.351*smooth(.756,.917,t);
     const cap=1.-Math.min(.123,(torch?1.079:.653)*thick/length);
     if(t>cap)w*=Math.max(.047,Math.sqrt(1.-((t-cap)/(1.-cap))**2));
     if(L<2&&t===1)w=torch?.467:.314;
     path.push(q);width.push(w*thick);
   }
   const dye=(f,t)=>{
     const bulb=smooth(torch?.816:.438,torch?.947:.86,t);
     const edge=smooth(torch?.927:.915,.996,t);
     return [.031+.223*t+.716*bulb,(torch?.419:.114)*edge,.331+.32*t+.296*bulb];
   };
   B.stem(path,width,k,2,dye,seed,(torch?.297:.111)*(.89+.24*seed),0,1,samples);
 }
}

// Soft corals. The feathery hand closes from the knuckle, leaving
// the stem upright. The star polyp has a shorter, flatter crown.
function feathers(B,L,star){
 const base=star?.678:.871;
 const rows=[
 [star?-1.08:-.55,.218,.08,0,.281],[.12,.183,.046,0,.442],[.64,.119,.07,0,.568],
 [1.,.146,.193,.18,.743],[1.11,.172,.686,.267,.951],[.96,.056,.283,.183,.556]
 ].map(([h,r,...d])=>[h>0?h*base:h,r,...d]);
 B.lathe(L>2?rows:select(rows,[0,2,4,5]),[4,4,6,9,15][L],1,null,.129);
 const R=rng(star?763:279);
 const count=L<1?4:8;
 for(let i=0;i<count;i++){
   const a=i*TAU/count+R(-.056,.04);
   const phase=R(),height=star?R(.08,.421):R(.43,.782);
   const curl=R(.064,.231),span=R(.68,1.051);
   const k=[3,3,4,5,7][L],n=[1,2,3,5,9][L];
   const arm=t=>vec(a+.173*t*phase,.08+span*(t+.119*Math.sin(t*PI)),
      base+height*t+curl*Math.sin(t*3.38)-.116*t*t);
   const path=[],width=[];
   const thickness=star?.069:.091;
   for(let j=0;j<=n;j++){
     const t=j/n;
     path.push(arm(t));width.push(thickness*(1.-.717*t*t)*[2.12,1.769,1.226,1.041,1.][L]);
   }
   const colour=(f,t)=>[.48+.481*t,(star?.183:.417)*smooth(.16,.993,t),.731+.27*t];
   B.stem(path,width,k,2,colour,phase,.297);
   if(L<3)continue;
   const tips=L===3?5:11;
   const off=vec(a+PI*.5,1,0);
   for(let j=0;j<tips;j++){
     const t=.08+.837*(j+.4)/tips;
     const s=Math.sin(PI*t);
     for(const sign of [-1,1]){
       const reach=sign*R(.102,.171)*(.563+.49*s);
       const q=arm(t),e=arm(t+.087).addScaledVector(off,reach);
       e.y+=star?.016:.066;
       const p=q.clone().lerp(e,.564);p.y+=.031;
       const width=L===3?.044:.028;
       B.stem(L===3?[q,e]:[q,p,e],L===3?[width,.008]:[width,width*.69,.003],3,2,
         (f,t)=>[.64+.317*t,(star?.173:.441)*f,.836+.19*t],phase,.297,t,t+.087);
     }
   }
 }
}

// Small, spreading sponges have irregular high spots and a recessed
// chimney. The urn has a thicker clear coat and a second siphon.
function chimneys(B,L,urn){
 const profile=[
 [-.33,.49,.0,0,.16],[.054,.539,.08,0,.321],[.272,.751,.063,.022,.61],
 [.544,.824,.121,.021,.766],[.736,.751,.17,.039,.816],[.837,.673,.321,.069,.916],
 [.914,.426,.281,.119,.919],[1.,.319,.507,.194,1.],[1.066,.313,.791,.172,1.082],
 [1.082,.297,.941,.393,1],[1.063,.247,.839,.43,.781],[.976,.229,.435,.096,.317],
 [.831,.233,.136,.04,.153],[.673,.26,.017,0,.031],[.636,.0,0,0,.01]
 ];
 const rows=profile.map(([y,r,d,w,l])=>[y*(urn?1.683:1.213),r*(urn?.714:1.),d,w,l]);
 const idx=[[0,3,7,11],[0,3,6,9,13],[0,2,3,5,7,9,10,12,14],[0,1,2,3,4,5,6,7,8,9,10,11,13,14]][L];
 const origin=urn?.319:.263;
 const fold=(p,a,r,h)=>{
   const s=1.+.102*Math.cos(3*a+h*1.97)+.053*Math.sin(5*a-h)+.064*Math.sin(2*a-.71);
   const rim=smooth(urn?1.49:.88,urn?1.714:1.171,h);
   p.x*=s;p.z*=s;
   p.x+=origin*h*h*(urn?.38:.59);
   p.y+=.23*r*Math.sin(2.*a+h)+.076*r*Math.sin(6*a+2.37*h)+.053*rim*Math.sin((urn?8:5)*a);
 };
 B.lathe(idx?select(rows,idx):rows,[6,9,16,28,47][L],1,fold);
 if(!urn||L<2)return;
 B.lathe(rows, [0,0,10,18,27][L],1,(p,a,r,h)=>{
   fold(p,a,r,h);p.multiplyScalar(.586);p.x-=.493+.314*p.y;p.y+=.461;p.z+=.017;
 });
}

// Blunt finger coral with fused bases. Branchlets continue to open up
// as each new pair grows out of its parent's tip.
function fingers(B,L){
 const R=rng(7756);
 const ring=[3,4,6,8,11][L];
 const bristle=rng(61731);
 const stages=[[0,.76,1],[0,.462,.829,.953,1],[0,.316,.559,.778,.887,.964,1],[0,.214,.46,.649,.824,.922,.974,1],
    [0,.17,.341,.51,.668,.773,.832,.893,.931,.965,.986,1]][L];
 const ash=(f,t)=>[.119+.861*smooth(.51,.977,t),.187*smooth(.881,1.,t),.67+.323*t];
 function finger(start,dir,w,end,order=0){
    const width=[],path=[];
    const lean=R(-.218,.193),a=R(.0,TAU);
    const phase=R();
    const at=t=>start.clone().addScaledVector(dir,t).add(vec(a,lean*Math.sin(PI*t)*dir.length(),0));
    for(const t of stages){
       path.push(at(t));
       const swell=(1.-.293*t+.174*Math.sin(t*PI))*(1.-.907*smooth(.821,1.,Math.pow(t,1.516)));
       width.push(w*swell*(1.+.076*Math.sin(a+t*17.3)));
    }
    B.stem(path,width,ring,3,end?ash:(f,t)=>[.126*t,0,.369+.346*t],phase,0,0,1,stages);
    if(end&&L>=3){
      // Small raised corallites continue to the last growth band.
      const K=L===4?6:4;
      const axis=dir.clone().normalize(),u=v().crossVectors(axis,v(1,0,0)).normalize();
      const side=v().crossVectors(axis,u);
      const N=order===1?9:23;
      for(let j=0;j<N;j++){
        const f=.273+.596*(j+bristle())/N,theta=j*2.39996+phase*TAU;
        const away=u.clone().multiplyScalar(Math.cos(theta)).addScaledVector(side,Math.sin(theta));
        const n=away.clone().addScaledVector(axis,bristle(.427,.949)).normalize();
        const r=bristle(.019,.037)*(order===1?.743:1);
        const h=r*bristle(.856,2.34);
        if(L===3&&j%2)continue;
        const start=at(f).addScaledVector(away,w*(.817-.354*f+.163*Math.sin(PI*f)));
        const rim=at(f).addScaledVector(away,w*(1.-.293*f+.164*Math.sin(PI*f)))
           .addScaledVector(n,h);
        const lip=rim.clone().addScaledVector(n,.207*r);
        const mouth=rim.clone().addScaledVector(n,-.298*r);
        const c=(t,u,j)=>[.138+.637*f+.134*t,.229*t,j===3?.17:.741+.351*t];
        if(L===4)B.stem([start,rim,lip,mouth],[r*1.4,r*.93,r*.79,r*.382],K,4,c,phase,0);
        else B.stem([start,rim,lip],[r*1.431,r*.934,r*.282],K,4,c,phase,0);
      }
    }
    return at;
 }
 const stem=finger(v(0,-.34,0),v(.012,.861,.018),.341,false);
 for(let i=0;i<[3,5,8,11,11][L];i++){
   const a=i*2.399963+R(-.159,.169),edge=(i*.371+.069)%1.;
   const start=stem(R(.619,.93));
   const height=R(.816,1.39)-.462*edge;
   const dir=vec(a,.239+.72*edge,height);
   const width=R(.096,.149);
   const at=finger(start,dir,width*[2.081,1.479,1.146,1.,1.][L],true);
   const sprout=[0,0,1,3,3][L];
   // Use an independent seed stream so the main axes do not change.
   const extra=rng(7273+i*307);
   for(let j=0;j<3;j++){
      const t=extra(.29,.659),point=at(t);
      const direction=vec(a+extra(-1.92,1.92),extra(.125,.391),extra(.166,.513));
      if(j<sprout)finger(point,direction,width*extra(.492,.784),true,1);
      else {R();R();R()}
   }
 }
}
export const waveforms=['Zoanthid mats','Mushroom corals','Rose anemones','Torch corals','Pulsing soft corals',
 'Reef sponges','Finger corals','Star polyps','Sea squirts'];
export function polypary(kind,level){
 const B=new Form(level);
 if(kind===0)button(B,level);
 if(kind===1)mushroom(B,level);
 if(kind===2||kind===3)crown(B,level,kind===3);
 if(kind===4||kind===7)feathers(B,level,kind===7);
 if(kind===5||kind===8)chimneys(B,level,kind===8);
 if(kind===6)fingers(B,level);
 return B.finish();
}
