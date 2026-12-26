import * as T from 'three';
const pleat=new T.PlaneGeometry(1,1,6,11);
import {tile as cell} from './tenants.js';
const tile=n=>cell(n,4,3);

// Original painted double-hung sashes. The check rail on the lower one
// really moves up *behind* the fixed light; no glass in the opening.
const sashPaint={
 diner:0x913e32,camera:0xfff0d6,books:0xcec0a7,cleaners:0xe3d6bb,hotel:0x5a4c42,
 cinema:0x706757,jeweler:0xe3d2b2,market:0x574d40,flowers:0xefdebf,
 post:0x504835,depot:0x837660,drugstore:0x322f28,bakery:0x46362a,bank:0x4e4338
};
function shade(box,plan){
 const {name,i,x,y,w,h,b,stock,roll:r}=box;
 const {cloth,kind,lit,id,municipal}=plan;
 const layer=(u,v,s,t,z,pattern,color,rev=false)=>{
  const uv=tile(pattern);
  if(rev){uv[0]+=uv[2];uv[2]*=-1}
  const a=x+w*(u-.5),e=y+h*v;
  if(pattern===4||pattern===5)b.add(pleat,a,e,z,w*s,h*t,1,color,stock.drape,null,uv);
  else b.plane(a,e,z,w*s,h*t,color,stock.drape,null,uv)
 };
 function blind(length,slats){
  const tip=1-length;
  layer(.5,1-.5*length,.985,length,-.253,slats?2:3,cloth);
  b.box(x,y+tip*h,-.252,w*.984,.033,.027,slats?0x927751:0xb69871);
  if(tip>.26){
   const a=x+(slats?w*.33:0);
   b.plane(a,y+tip*h-.116,-.232,.009,.205,0xbe955a);
   b.box(a,y+tip*h-.218,-.23,.027,.054,.029,0x70422a)
  }
 }
 if(!lit){
  if(municipal||kind===1)blind(.43+r()*.57,true);
  else if(kind===0){
   layer(.5,.5,1,1,-.32,0,cloth);
   if(r()>.34)layer(.5,.92,1,.16,-.245,6,0xd8bf9c)
  }else{
   layer(.5,.5,1,1,-.391,1,cloth);
   if(r()>.38)blind(.23+r()*.415,false)
  }
 }else if(municipal||[6,7,12,15].includes(id)){
  if(id!==7)blind(.133+r()*.09,true)
 }else if(id!==2&&id!==0){
  const pattern=[3,9,13].includes(id)?5:4;
  const span=name==='hotel'?.18:.205+r()*.11;
  for(const side of [0,1]){
   const c=span*(.88+r()*.25);
   layer(side?1-c*.5:c*.5,.496,c,1,-.265-side*.011,pattern,cloth,!!side)
  }
  if([1,9,13].includes(id))layer(.5,.934,.975,.147,-.225,6,0xffe4bd)
 }else if(id===0&&i===3)blind(.11,false);
 if(!lit&&!municipal&&r()<.09){
  const t=Math.min(.67,.49*w);
  b.plane(x+w*.164,y+.061+t/2,-.139,t,t,0xf6eddd,stock.drape,null,tile(7))
 }
}
const vertical=[0,0,Math.PI/2];
export function sash(box,plan){
 const {b,name,cfg,x,w,y,h,stock,glass}=box;
 const c=sashPaint[name],stone=cfg.lintel||0xb19e82;
 const area=name==='cinema'||name==='jeweler';
 const post=name==='post';
 const slab=cfg.lintel||0xbfa788;
 const depth=Math.min(.19,y-(cfg.hall||4.35)-.024);
 const sill=area?.074:Math.max(.076,depth);
 const W=w+Math.min(w*.36,.388);
 const tone=name==='camera'?0xf6e2ce:name==='hotel'?0xbda893:name==='post'?0xfdedcf:0xdbc5a6;
 const face=y+.037-sill*.5;
 b.box(x,face,.067,W,sill,.249,stone);
 b.plane(x,face,.193,W+.003,sill,tone,stock.wood,null,tile(9));
 b.box(x,y+.049,.094,W+.029,.029,.232,slab);
 b.plane(x,face-sill*.36,.195,W,.011,0x947757);
 if(!area&&!post){
  const cap=name==='camera'||name==='bakery'||name==='books'?.274:
   name==='diner'||name==='hotel'||name==='flowers'?.132:.174;
  b.box(x,y+h+cap*.5-.022,.062,W,cap,.185,stone);
  b.plane(x,y+h+cap*.5-.022,.156,W,cap,tone,stock.wood,null,tile(9));
  b.plane(x,y+h-.008,.158,W,.022,0x766045)
 }
 const relief=.064;
 const strip=(u,v,d,s,t,turn=false,paint=c)=>{
  b.plane(u,v,d,turn?t:s,turn?s:t,paint,stock.wood,turn?vertical:null,tile(8))
 };
 for(const s of [-1,1]){
  const u=x+s*w*.5;
  b.box(u,y+h/2,-.034,.066,h+.046,.213,c);
  strip(u,y+h/2,.074,.068,h+.05,true);
  strip(u-s*.048,y+h/2,-.006,.046,h,true)
 }
 strip(x,y+h-.014,relief,w,.078);
 const seam=h*(post?.53:name==='cinema'?.565:.506),base=h*plan.slide;
 b.box(x,y+seam,-.034,w,.059,.056,c);
 strip(x,y+seam,-.003,w,.059);
 const profile=post?Math.round(w/1.44):1;
 const count=profile>1?profile*2:w>.92&&name!=='hotel'?(w>1.75?3:2):1;
 const grid=post||['bakery','drugstore','bank'].includes(name);
 const pane=(v,t,z,upper)=>{
  b.plane(x,y+v+t/2,z,w-.048,t,0xf1ede3,glass);
  for(let j=1;j<count;j++){
   const u=x+(j/count-.5)*w;
   if(j%2===0&&profile>1)continue;
   b.plane(u,y+v+t/2,z+.012,post?.026:.022,t,c)
  }
  if(grid||(upper&&name==='camera'))b.plane(x,y+v+t/2,z+.014,w,.021,c)
 };
 if(profile>1)for(let j=1;j<profile;j++){
  const u=x+(j/profile-.5)*w;
  b.box(u,y+h/2,-.013,.088,h,.1,c);
  strip(u,y+h/2,.04,.09,h,true)
 }
 pane(seam,h-seam,-.022,true);
 pane(base,seam,-.096,false);
 strip(x,y+base+.025,-.062,w,.066);
 strip(x,y+base+seam,-.069,w,.051);
 shade(box,plan)
}
