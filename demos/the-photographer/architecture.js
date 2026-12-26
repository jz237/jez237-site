import * as T from 'three';
import {elevation} from './frontage.js';
import {flaking} from './abrasions.js';
import {courses} from './courses.js';
import {openings,upstairs} from './upstairs.js';
import {anchor} from './stockroom.js';
import {Batch,mat,paint,texture} from './batch.js';
import {random,line} from './grain.js';
import {draper} from './sunshade.js';
import {lettering,blade,awning,escape} from './signs.js';
import {plateGlass,insideWindow} from './glass.js';
import {cases} from './cases.js';
import {roomDepth} from './recess.js';
import {breakfast} from './breakfast.js';
import {contactPrint} from './lunch.js';
import {palace} from './palace.js';
import {elevations,frontages} from './fronts.js';

function brick(){
 const m=paint(512,512,(g,w,h)=>{
  const r=random(291);g.fillStyle='#987f6a';g.fillRect(0,0,w,h);
  for(let j=0;j<16;j++)for(let i=-1;i<7;i++){
   const x=(i+(j%2)*.5)*w/6,y=j*32;
   g.fillStyle=['#814934','#91523e','#773e2f','#86503a','#6d4436'][r()*5|0];g.fillRect(x+1,y+1,83,30);
   line(g,'#eab1844d',x+3,y+3,x+82,y+3,2);line(g,'#140e0966',x+3,y+30,x+82,y+30,2)
  }
  for(let i=0;i<55000;i++){
   g.fillStyle=r()>.5?'#c6ae9845':'#190e0750';g.fillRect(r()*w,r()*h,r()*2,1.5)
  }
 });m.wrapS=m.wrapT=T.RepeatWrapping;
 return mat(m,{side:T.DoubleSide})
}
function shop(b,photo,materials,cfg,height,name){
 const {crop:[l,t,r,d],cut,trim=0x8b6b51,hall=4.35}=cfg;
 const elevation=courses(name,photo,materials.grit,hall);
 const X=p=>(p-l)*16/(r-l)-8;
 const Y=p=>p>=cut?(d-p)/(d-cut)*hall:hall+(height-hall)*(cut-p)/(cut-t);
 const rect=(a,b,c,e)=>[(a-l)/(r-l),(d-e)/(d-t),(c-a)/(r-l),(e-b)/(d-t)];
 const panel=(x1,y1,x2,y2,z,skin=false)=>{
  const w=X(x2)-X(x1),h=Y(y1)-Y(y2),x=(X(x1)+X(x2))/2,y=(Y(y1)+Y(y2))/2;
  if(!skin&&z>.02)b.box(x,y,z/2,w,h,z-.006,trim);
  b.plane(x,y,z,w,h,0xffffff,elevation,null,rect(x1,y1,x2,y2));
 };
 // The camera plate is split into upper masonry, fascia and recessed shop below.
 openings(cfg,panel);
 // Omit the portion behind a glazed room. Its four reveals and the floor
 // continue behind the elevation, not on a second skin above the brickwork.
 let left=l;
 for(const [x1,x2,y1,y2,id] of cfg.glazing||[]){
  if(!roomDepth(id))continue;
  panel(left,cut,x1,d,.012);
  panel(x1,cut,x2,y1,.012);
  panel(x1,y2,x2,d,.012);
  left=x2;
 }
 panel(left,cut,r,d,.012);
 for(const [x1,y1,x2,y2,z] of cfg.relief||[])panel(x1,y1,x2,y2,z);
 for(const [x1,x2,y1,y2,caseId] of cfg.glazing||[]){
  const w=X(x2)-X(x1),h=Y(y1)-Y(y2);
  const x=X(x1)+w/2,y=Y(y2)+h/2;
  const z=caseId===undefined?.105:materials.case(b,caseId,x,y,w,h,trim);
  b.plane(x,y,z,w,h,0xffffff,materials.glass);
  materials.lay(b.basis,caseId,x,y,z,w,h);
  if(caseId===11)b.plane(x,y,z-.0005,w,h,0xffffff,materials.sash);
  if(caseId!==undefined)continue;
  b.box(x,Y(y2)-.035,.12,w+.10,.07,.24,trim);
  for(const a of [X(x1),X(x2)])b.box(a,y,.058,.029,h,.129,trim);
  const brass=0xc79f5b;
  b.box(x,Y(y2)+.021,.105,w,.014,.025,brass);
 }
 for(const [i,[x1,x2,top,sill]] of (cfg.upper||[]).entries()){
  const a=X(x1),e=X(x2),y=Y(sill);
  materials.upper.open(b,name,i,a,y,e-a,Y(top)-y,cfg,materials.glass)
 }
 for(const x of cfg.doors||[]){
  b.box(X(x),.064,.237,1.64,.12,.49,0x84796c);
  b.box(X(x),.143,.157,1.62,.04,.32,0xc2ac92);
  b.box(X(x)+.44,1.14,.074,.071,.54,.032,0x734e2b);
  b.rod([X(x)+.44,.99,.122],[X(x)+.44,1.34,.122],.021,0xe3b363)
 }
 for(const x of cfg.pipes||[l+10]){
  const u=X(x),c=cfg.pipe||0x574737;
  b.rod([u,.28,.205],[u,height-.16,.205],.068,c,null,10);
  b.rod([u,.31,.2],[u,.13,.35],.068,c);
  for(let y=.6;y<height;y+=1.65)b.box(u,y,.175,.186,.048,.24,0x3d3831);
 }
 for(const [offset,w,h,z,c] of [[-.07,.07,.145,.16,0x735441],[.073,.11,.124,.23,0xc5ac87],[.21,.15,.16,.21,0x59452f]]){
  b.box(0,height+offset,z,16+w,h,.48,c)
 }
 for(let j=-7.85;j<7.97;j+=.48)b.box(j,height-.21,.146,.112,.27,.28,0x987e60);
 b.box(0,hall-.02,.124,16,.077,.27,trim);
}
function roof(b,h,index,r){
 const x0=r()*9-4.5;
 for(let j=0;j<3;j++){
  const x=r()*13-6,z=-.73-r()*3;
  const rise=.76+r()*1.9;
  b.box(x,h+rise/2,z,.58,rise,.67,0x794330);
  b.box(x,h+rise,z,.702,.11,.77,0x564131);
  b.box(x+.125,h+rise+.16,z,.216,.31,.21,0x994929);
 }
 if(index%4===1){
  // A skyline tank with coopered staves, iron bands, ladder and a cap.
  const z=-2.7,radius=1.64;
  const seg=new T.CylinderGeometry(1,1,1,32,1,true);
  for(let i=0;i<4;i++){
   const u=x0+(i%2?1:-1),v=z+(i<2?-1:1);
   b.box(u,h+1.44,v,.156,2.88,.156,0x433931);
   b.rod([u,h,v],[2*x0-u,h+2.73,v],.061,0x292524)
  }
  b.box(x0,h+2.72,z,3.64,.17,3.64,0x392e27);
  b.add(seg,x0,h+4.4,z,radius,3.26,radius,0x76513d);
  for(let i=0;i<8;i++)b.add(seg,x0,h+2.95+i*.418,z,1.675,.058,1.675,0x332d25);
  for(let i=0;i<31;i++){
   const a=i*2*Math.PI/31;
   b.box(x0+Math.cos(a)*radius,h+4.4,z+Math.sin(a)*radius,.044,3.21,.044,0x4a392e);
  }
  b.add(new T.ConeGeometry(1.9,.92,32),x0,h+6.5,z,1,1,1,0x5f6058);
  for(let i=-1;i<=1;i+=2)b.box(x0+.27*i,h+3.05,z+1.81,.044,6.12,.044,0x272623);
  for(let y=.21;y<6.13;y+=.29)b.box(x0,h+y,z+1.81,.54,.031,.032,0x42342a)
 }else if(index%3===0){
  b.box(x0,h+1.3,-2.2,.039,2.6,.04,0x343332);
  for(let y=1.8;y<2.55;y+=.22)b.box(x0,h+y,-2.2,.48+y*.37,.028,.03,0x49463e)
 }
}
export async function architecture(scene,compact,breathe,picture){
 const b=new Batch(),strip=elevation(b);
 const r=random(646),textures={};
 const names=Object.keys(elevations);
 let cursor=0,booth;
 async function fetchNext(){
  while(cursor<names.length){
   const name=names[cursor++];
   const tex=await texture('walls/'+name+'.webp',false,8);
   if(compact&&tex.image.width>1050){
    const c=document.createElement('canvas');c.width=1024;c.height=Math.round(tex.image.height*1024/tex.image.width);
    c.getContext('2d').drawImage(tex.image,0,0,c.width,c.height);tex.image=c;tex.needsUpdate=true;
   }
   textures[name]=tex;
  }
 }
 const [stock,glass,table,china,backbar,upper,grit,lifting,duck]=await Promise.all([cases(compact),plateGlass(compact),texture('scene/table.webp',false,6),texture('scene/dinnerware.webp',false,6),texture('scene/backbar.webp',false,5),upstairs(scene,picture),texture('scene/masonry.webp',true,5),texture('scene/lifting.webp',false,6),texture('scene/duck.webp',true,8),fetchNext(),fetchNext(),fetchNext()]);
 await breathe();
 const cloth=draper(duck);
 const print=new Batch(),across=mat(glass.across,{side:T.DoubleSide});
 grit.colorSpace=T.NoColorSpace;
 const {lay,mend}=flaking(scene,lifting);
 const materials={upper,grit,lay,brick:brick(),type:lettering(),case:(...args)=>stock.fit(...args,glass.across),glass:glass.mat,sash:insideWindow(glass.bounce)};
 await breathe();
 for(const [i,row] of frontages.entries()){
  const [side,z,name,h,sign,signX,shade,fire,stepBack=0]=row;
  const x=side*(11.25+stepBack),yaw=-side*Math.PI/2;
  anchor(textures[name],x,z);
  b.basis=new T.Matrix4().makeRotationY(yaw).setPosition(x,.15,z);
  // The road sees a reduced print of each building, plus its real
  // awning. There is no need to shade the hidden display case twice.
  print.basis=b.basis;
  const u=(side>0?z+96:16-z)/112;
  print.plane(0,h*.5,.022,16.01,h,0xfff7ed,across,null,[u-8/112,side>0?.5:0,16/112,h/48]);
  print.box(0,h-.09,-.077,16.01,.187,.36,0x593d2b);
  print.box(0,h*.5,-.517,16,h,1,0x594736);
  if(sign!==null)blade(print,materials.type,sign,signX,sign===5?8.52:7.18,sign===5?1.36:1);
  if(shade)for(const [a,y,w,c,l,striped=true] of shade){
   const count=striped?Math.round(w/.32):1,step=w/count;
   const pitch=Math.atan2(.95,l),len=Math.hypot(.95,l);
   for(let j=0;j<count;j++){
    const u=a+(j+.5)*step-w*.5,dye=j%2?0xe9d6af:c;
    print.plane(u,y-.491,l*.5+.013,step+.002,len,dye,print.flat,[Math.PI/2+pitch,0,0]);
    print.plane(u,y-1.092,l+.04,step+.002,.284,dye)
   }
  }
  const depth=Math.max(1.92,...(elevations[name].glazing||[]).map(a=>roomDepth(a[4])));
  b.box(0,h/2,-4.056-depth*.5,16.01,h,8.11-depth,0x725348);
  for(const side2 of [-1,1])b.plane(side2*8.015,h/2,-4,8.14,h,0xb09e8f,materials.brick,[0,side2*Math.PI*.5,0],[0,0,4.07,h*.5]);
  shop(b,textures[name],materials,elevations[name],h,name);
  if(name==='diner')booth=breakfast(scene,b.basis,table,china,backbar,glass.across);
  if(name==='camera')contactPrint(b,table);
  if(sign===5)palace(b);
  if(sign!==null)blade(b,materials.type,sign,signX,sign===5?8.52:7.18,sign===5?1.36:1);
  if(shade)for(const arr of shade)awning(b,cloth,...arr);
  if(fire)for(const flight of Array.isArray(fire[0])?fire:[fire])escape(b,...flight);
  strip.section();roof(b,h,i,r);strip.section();
  if(i%5===4)await breathe();
 }
 const block=b.flush(scene),duplicate=print.flush(scene,false);
 strip.index(block);cloth.mount(block);
 duplicate.name='In the wet stone • reflected row';
 function roadLayers(){
  scene.traverse(o=>{if(o.layers.isEnabled(0)&&!o.userData.dry)o.layers.enable(6)});
  block.traverse(o=>o.layers.disable(6));
  duplicate.traverse(o=>o.layers.set(6))
 }
 block.name='Market Street • storefronts and roofs';return {...stock,mend,pin:upper.pin,rooms:upper.project,cameras:stock.shop(scene),roadLayers,bounce:glass.bounce,across:glass.across,booth,clock:stock.mount(block)}
}
