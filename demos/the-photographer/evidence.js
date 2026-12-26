import * as T from 'three';
import {random} from './grain.js';

// Physical mount dimensions, relative to the footway. The same centre
// directs the close-focus travel. Heading is a bearing on the street.
export const sitting=[
 {turn:.63,w:.107,h:.107,bed:.004,top:.026,slant:1.027,roll:.128,view:.142},
 {turn:-.69,w:.158,h:.0954,bed:.016,top:.023,slant:1.27,roll:-.215,view:.157},
 {turn:.83,w:.039,h:.039,bed:.015,top:.0184,slant:.515,roll:.013,view:.0626},
 {turn:-.71,w:.211,h:.1274,bed:.017,top:.026,slant:1.182,roll:-.296,view:.207,u:-.001,v:.002},
 {turn:.67,w:.046,h:.046,bed:.003,top:.009,slant:.868,roll:.218,view:.073}
];
export const mounts={
 cap:[8,8,560,560],ticket:[8,584,848,512],band:[584,8,560,336],
 envelope:[872,584,848,512],wax:[872+375*848/872,584+169*512/514,112*848/872,101*512/514],
 inside:[584,365,560,94],outside:[584,469,560,94],fare:[1160,8,560,560],
 graver:[8,1112,624,128],punch:[648,1112,624,128],seed:[1288,1112,256,128],bud:[1560,1112,160,128]
};
export function rect(key){
 const [x,y,w,h]=mounts[key];
 return [x/1728,1-(y+h)/1248,w/1728,h/1248]
}
export function project(g,key,s){
 const [a,b,c,d]=rect(key);
 const {uv,position:p}=g.attributes;
 for(let j=0;j<p.count;j++){
  const x=p.getX(j),y=p.getY(j);
  uv.setXY(j,a+c*(.5+x*s),b+d*(.5+y*s))
 }
}
// A ticket's 'teeth' and cockled paper are cut into the edge, not
// painted black pixels. Close the rim with a thin dark edge to the stock.
export function leaf(b,paper,key,w,h,x=0,z=0,lift=0,a=0){
 const stub=key==='ticket',letter=key==='envelope';
 const rng=random(stub?417:1946),nx=28,ny=stub?84:12;
 const geo=new T.PlaneGeometry(w,h,nx,ny);
 const {uv,position:p}=geo.attributes;
 const depth=letter?.00158:stub?.00021:.00065;
 for(let j=0;j<p.count;j++){
  const u=uv.getX(j),v=uv.getY(j),d=Math.abs(u-.497);
  const fold=letter?.00121*(v>.593?1:0):stub?.00092:.0006+.002*Math.exp(-d*18);
  const curl=(u**8+.53*(1-u)**6)*(.25+.75*v)*(.007-.002*letter);
  let ruffle=.00032*rng();
  if(stub&&(u===0||u===1)){
   const tooth=.0004*(1+rng())+.00116*((Math.floor(j/(nx+1))&1)===1);
   p.setX(j,p.getX(j)+(u? -tooth:tooth));
   ruffle+=rng()*.0006
  }
  p.setZ(j,depth+fold+curl+.00073*Math.cos(v*5.7-1.9)+ruffle)
 }
 geo.computeVertexNormals();
 const rot=[-Math.PI/2,0,a];
 b.add(geo,x,lift,z,1,1,1,0xffffff,paper,rot,rect(key));
 const edge=[],indices=[],ring=[];
 for(let i=0;i<=nx;i++)ring.push(i);
 for(let i=1;i<=ny;i++)ring.push(i*(nx+1)+nx);
 for(let i=nx-1;i>=0;i--)ring.push(ny*(nx+1)+i);
 for(let i=ny-1;i>0;i--)ring.push(i*(nx+1));
 for(const j of ring){
  const n=edge.length/3,m=(n+2)%(ring.length*2);
  edge.push(p.getX(j),p.getY(j),p.getZ(j),p.getX(j),p.getY(j),p.getZ(j)-depth);
  indices.push(n,m,n+1,n+1,m,m+1)
 }
 const strip=new T.BufferGeometry();
 strip.setAttribute('position',new T.Float32BufferAttribute(edge,3));
 strip.setAttribute('uv',new T.BufferAttribute(new Float32Array(edge.length/3*2),2));
 strip.setIndex(indices);strip.computeVertexNormals();
 b.add(strip,x,lift,z,1,1,1,letter?0x967651:0x875f39,null,rot)
}

// The cap was pressed out of one piece of leather. Map the same exposure
// right over its rolled lip. The seal has pooled a little to the left.
export function stitch(batch){
 const rng=random(774);
 for(let j=0;j<76;j++){
  const a=j*Math.PI/38;
  if((j%19)===13)continue;
  const shade=[0x683a1c,0x95623d,0x5d402a,0x996734][Math.floor(rng()*4)];
  const eye=(t,w,h)=>[w*Math.sin(t),h,w*Math.cos(t)];
  const end=a+.058+.012*rng();
  const from=eye(a,.05332,.01617),to=eye(end,.05332,.01616);
  const mid=eye((a+end)*.5,.05377,.01657+.0003*rng());
  batch.rod(from,mid,.000247,shade,null,5);
  batch.rod(mid,to,.000211,shade,null,5)
 }
}
export function boss(root,map,wax=false){
 const radius=wax?.01316:.0535,height=wax?.0059:.021;
 const layers=wax?[[.91,0,.36],[.97,.14,.56],[.99,.51,.78],[.93,.94,1],
  [.86,1,1],[.74,.86,1],[.68,.52,1],[.55,.39,1],[.27,.437,1],[0,.442,1]]:
  [[.955,.02,.32],[.987,.126,.44],[1,.27,.49],[.997,.79,.61],[.975,.91,.91],[.922,.96,1],
   [.873,.87,.88],[.852,.786,.7],[.839,.83,.85],[.801,.94,1],[.74,.985,1],[.6,1,1],[.28,1,1],[0,1,1]];
 const geo=new T.LatheGeometry(layers.map(([r,h])=>new T.Vector2(radius*r,height*h)),88);
 const {position:p,uv}=geo.attributes,color=[];
 const [a,b,c,d]=rect(wax?'wax':'cap');
 for(let j=0;j<p.count;j++){
  const [r,h,tone]=layers[j%layers.length];
  const x=p.getX(j),z=p.getZ(j),t=Math.atan2(z,x);
  const wobble=1+r*(wax?.023*Math.cos(5*t)+.019*Math.cos(3*t):.002*Math.cos(7*t));
  p.setXYZ(j,x*wobble,p.getY(j)*(wax?1+.056*Math.sin(t*3)*r:1),z*wobble*(wax?.90:1));
  const k=(wax?.49:.48)/radius;
  if(!wax&&r>.971&&h<.81){
   const u=Math.atan2(z,x)/Math.PI;
   const v=.205+h*.56+Math.sin(t*12)*.011;
   uv.setXY(j,a+c*(.382+.225*u),b+d*v)
  }else uv.setXY(j,a+c*(.5+x*k),b+d*(.5-z*k));
  color.push(tone,tone,tone)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
 geo.computeVertexNormals();
 const m=new T.MeshPhongMaterial({map,vertexColors:true,bumpMap:map,
  bumpScale:wax?.00023:.00035,shininess:wax?45:12,specular:wax?0x53190d:0x201714});
 const part=new T.Mesh(geo,m);
 if(wax)part.position.set(-.00127,.00323,-.00921);
 part.receiveShadow=true;
 root.add(part)
}

// The piece under the flap is not part of the envelope. Wrap the actual
// photographed clipping across the ridge of the crease. Measurements are
// in upright coordinates of the letter, before its turn in the mail tray.
export function tucked(b,press,w,h){
 const cols=40,rows=14,g=new T.PlaneGeometry(w,h,cols,rows);
 const p=g.attributes.position,uv=g.attributes.uv;
 const r=random(418),trim=[];
 const seam=[199,202,205,207,208,209,209,210,210,208,205,201];
 for(let j=0;j<p.count;j++){
  const a=uv.getX(j),t=1-uv.getY(j);
  const ix=a*10,k=Math.floor(ix);
  const lip=seam[k]+(ix-k)*(seam[k+1]-seam[k]);
  const left=40-.046*(lip-297);
  const low=419-.062*(772*a);
  const ty=lip+t*(low-lip)+.84*Math.sin(a*28)*t**7-(1-a)**21*13*t**9;
  const tx=left+772*a-.046*(ty-lip)+.42*Math.sin(t*23);
  const u=tx/872,v=1-ty/514;
  const base=.00158+.00073*Math.cos(v*5.7-1.9)+.005*(u**8+.53*(1-u)**6)*(.25+.75*v);
  const ridge=.00075*Math.exp(-Math.abs(a-.493)*51);
  const curl=(.00138*a**11+.00268*(1-a)**18)*t**5;
  const y=base+.00069+.000056*r()+t*ridge+curl+.00132*(1-t)**12;
  p.setXYZ(j,(u-.5)*w,(v-.5)*h,y);
  uv.setXY(j,(8+tx)/1536,1-(1008+ty)/1536);
  if(j>=(cols+1)*rows)trim.push([p.getX(j),y-.00008,-p.getY(j)])
 }
 g.computeVertexNormals();
 b.add(g,0,0,0,1,1,1,0xffffff,press,[-Math.PI/2,0,0]);
 for(let i=1;i<trim.length;i++)b.rod(trim[i-1],trim[i],.000119,0x8d6f4c,null,4)
}
