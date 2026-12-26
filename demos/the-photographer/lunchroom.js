import * as T from 'three';
import {basic,label} from './batch.js';
import {random} from './grain.js';
import {dish} from './porcelain.js';

const PI=Math.PI;
const cut=(x,y,w,h)=>[x/1536,1-(y+h)/1536,w/1536,h/1536];
export const sample={
 leather:cut(8,8,752,752),china:cut(776,8,752,752),
 slip:cut(8,776,752,752),sign:cut(776,776,416,416),
 price:cut(1208,776,320,416),cloth:cut(776,1208,427,320),steel:cut(1219,1208,309,320)
};
export function counterwares(map){
 return {ink:basic(map),metal:dish(3.27,.077,map),vinyl:dish(.727,.056,map),
  ivory:dish(.975,.029,map),chrome:dish(3.46,.068),brass:dish(1.88,.08)}
}

// Offsets along one bent profile: aluminum bead, chrome welt and cushion
// use the same pitched corners. The light catches each of the small rolls.
function loop(w,d,r,m=6){
 const path=[];
 for(let j=0;j<4;j++){
  const x=(j===0||j===3?1:-1)*(w/2-r);
  const z=(j<=1?1:-1)*(d/2-r);
  for(let i=0;i<=m;i++){
   const a=(i/m+j)*PI*.5;
   path.push([x,z,Math.cos(a),Math.sin(a)])
  }
 }
 path.push(path[0]);
 return path
}
function relief(g,dye){
 g.setAttribute('dye',new T.Float32BufferAttribute(dye,1));
 g.computeVertexNormals();return g
}
function moulding(w,d,r,sections,m=6,cover=0){
 const rim=loop(w,d,r,m),n=rim.length-1;
 const g=new T.PlaneGeometry(1,1,n,sections.length-1),tone=[];
 const {position:p,uv}=g.attributes;
 let j=0;
 for(const [y,inset,s,l=0,shrink=1]of sections){
  const turn=r-inset;
  for(const [cx,cz,a,b]of rim){
   const u=(cx+turn*a)*shrink,v=(cz+turn*b)*shrink;
   let lift=0,t=1;
   if(cover){
    const fold=Math.sin(131*u+89*v)*Math.sin(u*74-v*53);
    lift=l*fold;
    t+=l*65*fold+.12*u+cover*.03*Math.sin(v*13);
    const sag=Math.min(1,(u*u/(w*w)+v*v/(d*d))*3);
    lift-=y*.139*(1-sag);
    t-=.101*(1-sag)
   }
   p.setXYZ(j,u,y+lift,v);
   if(cover)uv.setXY(j,.5+.95*u/w,.5+.95*v/d);
   tone.push(t*s);j++
  }
 }
 relief(g,tone);
 const normal=g.attributes.normal,blend=new T.Vector3();
 for(let i=0;i<p.count;i+=n+1){
  blend.fromBufferAttribute(normal,i).add(new T.Vector3().fromBufferAttribute(normal,i+n)).normalize();
  for(let k of [i,i+n])normal.setXYZ(k,blend.x,blend.y,blend.z)
 }
 // A radial fan wastes no vertices, but its centre is shared among
 // four different directions. Use the soft crown of a real cushion
 // there rather than four triangles reflected in the plate glass.
 if(cover)for(let j=0;j<p.count;j++){
  const stripe=Math.floor(j/(n+1));
  if(stripe<17)continue;
  const h=T.MathUtils.smoothstep(stripe,16,20);
  const v=new T.Vector3(p.getX(j)*.189,1,p.getZ(j)*.142);
  v.y-=.0014*Math.sin(p.getX(j)*37);
  blend.fromBufferAttribute(normal,j).lerp(v,h).normalize();
  normal.setXYZ(j,blend.x,blend.y,blend.z)
 }
 return g
}
const body=[
 [-.049,.043,.35,0,0],[-.047,.03,.44],[-.043,.016,.66],[-.036,.009,.69],
 [-.031,.006,.43],[-.03,.003,1.13],[-.028,.003,1.31],[-.026,.006,.39],
 [-.014,.003,.73],[0,0,.84],[.016,.003,.88],[.027,.008,.64],
 [.029,.008,.37],[.029,.005,1.14],[.032,.005,.94],[.032,.01,.53],
 [.038,.016,.82,.0012],[.046,.026,1.07,.0014],[.051,.04,1.12,.0008],
 [.055,.051,1,.00061,.89],[.056,.053,1.01,0,.72],[.063,.053,1,0,.45],
 [.062,.053,.98,0,.22],[.06,.053,.94,0,0]
];
const ball=new T.SphereGeometry(1,10,6);
const polish=0xf4efe1,brass=0xc29349;
function bend(b,c,m,r,arr,n=20){
 const path=new T.CatmullRomCurve3(arr.map(p=>new T.Vector3(...p)));
 b.add(new T.TubeGeometry(path,n,r,8,false),0,0,0,1,1,1,c,m)
}
const seat=moulding(.493,.73,.071,body,7,-1);
const back=moulding(.598,.761,.076,body,8,1);
function chair(b,k,s){
 const x=.958*s,z=-.271,deck=-.355;
 const hue=s>0?0xfbf3ef:0xf4e1d4;
 b.add(seat,x,deck,z,1,1,1,hue,k.vinyl,null,sample.leather);
 b.add(back,s*1.164,.042,z,1,1,1,hue,k.vinyl,[0,0,s*1.489],sample.leather);
 b.box(x,deck-.054,z,.428,.026,.623,0x501e13);
 for(const t of [-1,1]){
  const c=z+.265*t,foot=z+.287*t;
  bend(b,polish,k.chrome,.016,[
   [s*.731,-.761,foot],[s*.753,-.482,c],[s*.773,-.441,c],
   [s*.828,-.422,c],[s*1.107,-.422,c],[s*1.132,-.438,c],
   [s*1.141,-.485,c],[s*1.182,-.761,foot]
  ]);
  for(const p of [.731,1.182]){
   b.rod([p*s,-.749,foot],[p*s,-.77,foot],.0178,0x291918);
   b.add(ball,p*s,-.769,foot,.018,.006,.018,0x44291f)
  }
  b.rod([s*.743,-.57,c+t*.008],[s*1.156,-.57,c+t*.008],.012,polish,k.chrome);
  bend(b,0xede5d7,k.chrome,.014,[
   [s*1.081,-.432,c],[s*1.17,-.415,c],[s*1.19,-.36,c],
   [s*1.208,-.039,c],[s*1.225,.133,c],[s*1.225,.25,c]
  ]);
  for(const y of [-.154,.226]){
   const u=s*(1.231+y*.083);
   b.rod([s*1.163,y,c],[u,y,c],.009,brass,k.brass);
   b.add(ball,u,y,c,.004,.012,.012,brass,k.brass);
   b.rod([u+.003*s,y-.007,c-.004],[u+.003*s,y+.007,c+.004],.001,0x302017)
  }
  for(const y of [-.596,-.457]){
   const u=s*(1.098-y*.11);
   if(t===-1)b.rod([u,y,z-.27],[u,y,z+.27],.012,polish,k.chrome)
  }
 }
 const cap=s*1.213;
 bend(b,polish,k.chrome,.009,[
  [s*1.237,.195,z-.265],[s*1.22,.286,z-.265],[cap,.319,z-.29],
  [s*1.199,.331,z-.259],[s*1.196,.332,z],[s*1.199,.331,z+.259],
  [cap,.319,z+.29],[s*1.22,.286,z+.265],[s*1.237,.195,z+.265]
 ],35)
}

const rim=moulding(1.52,.748,.05,[
 [-.055,.018,.48],[-.055,.004,.67],[-.053,.002,.84],[-.05,0,.9],
 [-.047,.004,.48],[-.042,.005,.33],[-.041,.003,1.316],
 [-.037,.001,.82],[-.034,.003,.42],[-.033,.004,.31],
 [-.031,.004,.3],[-.029,.001,1.16],[-.025,.001,.89],
 [-.021,.004,.51],[-.017,.004,.46],[-.014,.001,1.26],
 [-.012,.001,.84],[-.01,.003,.84],[-.007,.003,.47],
 [-.006,.001,1.17],[-.002,.003,1.07],[0,.007,.94],[-.0002,.012,.73]
],7);
// Inlay cut to the actual rim, not a square hanging through each radius.
function inlay(){
 const corners=loop(1.503,.731,.042,7),pos=[0,0,0],uv=[.5,.5],ix=[];
 for(let i=0;i<corners.length;i++){
  const [a,b,dx,dz]=corners[i],x=a+dx*.042,z=b+dz*.042;
  pos.push(x,0,z);uv.push(.5+x/1.52,.5-z/.748);
  if(i)ix.push(0,i+1,i)
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(ix);g.computeVertexNormals();return g
}
const top=inlay();
function column(b,k,x,z){
 const base=[
  [.183,-.775],[.183,-.763],[.172,-.758],[.153,-.758],[.149,-.751],
  [.096,-.738],[.073,-.729],[.068,-.712],[.067,-.698],[.054,-.695],
  [.046,-.671],[.046,-.152],[.053,-.14],[.062,-.138],[.062,-.125],
  [.152,-.075],[.152,-.05]
 ];
 const lathe=new T.LatheGeometry(base.map(a=>new T.Vector2(...a)),28);
 b.add(lathe,x,0,z,1,1,1,0xede7db,k.chrome);
 for(let j=0;j<6;j++){
  const a=j*PI/3;
  b.add(ball,x+.128*Math.sin(a),-.746,z+.128*Math.cos(a),.008,.007,.008,0x3a302b,k.chrome)
 }
}
function table(b,k,m,formica){
 const z=-.267;
 b.box(0,-.036,z,1.443,.033,.694,0x42251b);
 b.add(rim,0,0,z,1,1,1,polish,k.metal,null,sample.steel);
 b.add(top,0,0,z,1,1,1,0xffffff,m.formica,null,formica);
 column(b,k,-.378,z);column(b,k,.378,z)
}
function tile(ctx,w,h){
 const r=random(674);ctx.fillStyle='#392922';ctx.fillRect(0,0,w,h);
 for(let i=0;i<12;i++)for(let j=0;j<5;j++){
  const u=64*i,v=64*j;
  ctx.fillStyle=(i+j)%2?'#baad94':'#452f25';
  ctx.fillRect(u+1,v+1,63,63);ctx.fillStyle='#ffffff25';
  ctx.fillRect(u+2,v+2,62,1);
  for(let k=0;k<162;k++){
   ctx.fillStyle=r()<.5?'#eeddc216':'#32120719';
   ctx.fillRect(u+2+r()*57,v+2+r()*61,r()*5,.51+r())
  }
 }
 const shadow=(x,z,w,d,a)=>{
  ctx.save();
  ctx.translate((1.932+x)*192,(z+1.54)*192);ctx.scale(w*192,d*192);
  const f=ctx.createRadialGradient(0,0,0,0,0,1);
  f.addColorStop(0,'rgba(28,12,8,'+a+')');f.addColorStop(1,'#160b0700');
  ctx.fillStyle=f;ctx.fillRect(-1,-1,2,2);ctx.restore()
 };
 shadow(.14,-.65,1.662,1.014,.87);
 for(const s of [-1,1]){
  shadow(.378*s,-.267,.32,.31,.95);
  shadow(.979*s,-.31,.61,.582,.74);
  for(const z of [.016,-.558]){
   for(const u of [.731,1.182])shadow(u*s,z,.126,.142,.97)
  }
 }
}
function floor(b,k){
 const w=4,d=1.667,fx=.068,fz=.127-d*.5;
 b.box(fx,-.912,fz,w,.272,d,0x40251c);
 b.plane(fx,-.775,fz,w,d,0xead9bc,basic(label('diner',768,320,tile)),[-PI/2,0,0]);
 for(const [y,c] of [[-.802,0x997854],[-.88,0x694627],[-.996,0x342118]]){
  b.box(fx,y,.129,w,.021,.006,c);b.box(fx,y,-1.54,w,.021,.006,c)
 }
 b.box(.596,-.475,.117,5.912,.774,.036,0x75251a);
 b.box(.596,-.107,.075,5.915,.079,.096,0x76251c);
 b.box(.596,-.072,.095,5.915,.018,.161,0xd0ae7b,k.chrome);
 b.box(.596,-.09,.022,5.915,.011,.028,0x3c231a);
 for(let j=-5;j<10;j++){
  const x=.391*j;
  b.box(x,-.432,.086,.381,.608,.034,0x621e12);
  b.box(x,-.432,.071,.337,.575,.011,0x401913);
  b.box(x,-.432,.067,.328,.56,.014,0x692517)
 }
}
export function setting(b,k,m,formica){
 const origin=b.basis;
 b.basis=origin.clone().multiply(new T.Matrix4().makeTranslation(-1.12,1.098,0));
 floor(b,k);
 table(b,k,m,formica);
 for(const side of [-1,1])chair(b,k,side);
 b.basis=origin
}
