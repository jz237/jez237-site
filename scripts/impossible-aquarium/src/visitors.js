import * as T from 'three';
import {v,rng,col,put,TAU,PI,up,forward,smooth,clamp,mix,damp,gate,unit} from './base.js';
import {MeshBatch,colonyShader} from './tissue.js';
import {bed} from './geology.js';

const ivory=col(0xffe5b4),red=col(0xf34218),purple=col(0x3e2641),brown=col(0xb2673d),gold=col(0xffa64f),navy=col(0x101633);
const rot=(x,y,z)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z));
const rt=v(0,0,1),scratch=v(),tan=v(),side=v();
function inhabitant(w,root,B,name,mat=colonyShader(w.U)){
 const mesh=put(root,B.make(),mat,name);
 mesh.frustumCulled=true;
 return mesh;
}
function fanWorm(w){
 // A pair of coiled crowns. Each radiole carries two rows of pinnae.
 const p0=w.reef.site(v(1.436,-1.538,-4.83),v(0,0,1));
 const tip=p0.p.clone().add(v(-.04,.113,-.134)),root=new T.Group(),crown=new T.Group();
 const papery=col(0xbfa68c),plum=col(0xc52947),cream=col(0xfff5c9),R=rng(573);
 const B=new MeshBatch(),tube=new MeshBatch();
 let n=v(-.091,.72,-.69).normalize();
 tube.tube([p0.p.clone().add(v(.012,-.024,.043)),p0.p,p0.p.clone().lerp(tip,.5).add(v(-.017,-.023,-.013)),tip.clone().addScaledVector(n,-.014),tip],
  [.026,.029,.022,.022,.028],brown,papery,6,0,17,.48);
 tube.oval(tip,v(.022,.005,.022),navy,7,.91,17,6,new T.Quaternion().setFromUnitVectors(up,n));
 inhabitant(w,root,tube,'Parchment tube');
 for(let s of [-1,1])for(let j=0;j<35;j++){
   let k=j/34,a=k*TAU*1.27;
   let start=v(s*.009,-.003,.004);
   let d=v(s*Math.cos(a)*.86,.84+1.16*k,Math.sin(a)).normalize();
   const side=v(-s*Math.sin(a),0,Math.cos(a));
   let len=R(.089,.11)*(1.-.29*k);
   let path=[],r=[];
   for(let l=0;l<=18;l++){
     let t=l/18;
     let h=start.clone().addScaledVector(d,t*len);
     h.y+=.009*Math.sin(t*2.5+1.3*k)*t;
     h.x+=s*.038*t*t;
     path.push(h);r.push(mix(.00147,.00041,t));
     if(l<3)continue;
     for(let f of [-1,1]){
       let P=h.clone().addScaledVector(side,f*(.0041+.0049*Math.sin(PI*t))).addScaledVector(d,.004);
       const pigment=(l+Math.floor(2*k))%7<2?purple:plum;
       B.tube([h,P],[.00076,.00019],pigment,cream,2,.0059,4,k,t,t+.04);
     }
   }
   B.tube(path,r,plum,cream,2,.0059,6,k);
 }
 w.fauna.add(root);root.add(crown);crown.position.copy(tip);crown.quaternion.setFromUnitVectors(up,n);
 inhabitant(w,crown,B,'Christmas fan');
 let still=0,aperture=0;
 const previous=v(),view=v(),last=v();
 function update(t,e,dt,reset){
   let d=tip.distanceTo(w.camera.position);
   w.camera.getWorldDirection(view);
   const quiet=previous.distanceTo(w.camera.position)<Math.max(.0005,.012*dt)&&last.angleTo(view)<.0019;
   const touch=w.U.activeTouch.value;
   if(reset||d>2.78||!quiet||touch.w>.12&&scratch.set(touch.x,touch.y,touch.z).distanceTo(tip)<.89)still=0;
   else still+=dt;
   const hide=gate(still%87.3,47,47.22,50,55);
   const open=smooth(4.9,10.8,still)*(1.-hide);
   aperture=reset?0:damp(aperture,open,open<aperture?22.:2.41,dt);
   root.visible=d<5.34;
   crown.visible=aperture>.013;
   crown.scale.set(.14+.86*aperture,.097+.903*aperture,.14+.86*aperture);
   crown.position.copy(tip).addScaledVector(n,-.029*(1.-aperture));
   previous.copy(w.camera.position);last.copy(view);
 }
 return {tip,root,crown,update,get still(){return still}};
}

function crab(w){
 const B=new MeshBatch(),R=rng(62),body=new T.Group();
 const orange=col(0xff5e1a),azure=col(0x367aa4),eye=col(0x071125),light=col(0xbfdcf0);
 B.oval(v(),v(.039,.021,.043),orange,6,.12,18,10);
 // Modified hind legs hold the shell clear of the other walking legs.
 for(const s of [-1,1]){
   B.tube([v(-.02,.003,.025*s),v(-.031,.031,.041*s),v(-.054,.051,.028*s)],
    [.009,.0064,.0036],orange,ivory,6,0,8);
 }
 for(let s of [-1,1]){
   let b=v(.034,.034,.019*s);
   B.tube([v(.026,0,s*.018),b],[.0059,.0043],red,ivory,0,0,10);
   B.oval(b,v(.007,.0078,.0066),eye,7,.73,12,8);
   B.oval(b.clone().add(v(.0047,.0043,.001)),v(.0021,.002,.002),ivory,6,.52,9,5);
   B.tube([v(.039,.009,.008*s),v(.069,.032,.021*s),v(.108,.066,s*.031)],[.0016,.00089,.00027],orange,ivory,2,.007,5,.26);
   B.tube([v(.01,.0,.025*s),v(.039,-.009,.048*s),v(.068,.0,.033*s)],[.008,.0078,.009],orange,red,0,0,8);
   B.oval(v(.067,.001,.032*s),v(.018,.013,.013),orange,6,.61,14,8);
   for(let f of [-1,1]){
     B.tube([v(.071,.006*s,.034*s),v(.084,.009*f,.026*s),v(.092,.003*f,.023*s)],
       [.008,.006,.0013],red,ivory,2,.003,8,f);
   }
 }
 // Salvaged, fluted piece of scallop shell, chipped on one side.
 const shard=new MeshBatch(),n=v(),p=v(),cream=col(0xffe2bb),strip=col(0xb36641);
 for(let i=0;i<=23;i++){
   let t=i/23,o=shard.count;
   for(let j=0;j<=64;j++){
     let u=j/64,a=(u-.5)*2.23;
     let flutes=Math.cos(36.*a),h=.055-.034*t*t;
     let radius=(.14-.031*Math.exp(-(((a-.56)/.134)**2)))*t;
     p.set(.038-radius*Math.cos(a),h+.004*flutes*t+.004*Math.cos(31*t),radius*.71*Math.sin(a));
     n.set(-.74*t*Math.cos(a),1,.75*t*Math.sin(a)+.78*Math.sin(36*a)*t).normalize();
     let paint=cream.clone().lerp(strip,.35+.26*flutes+.15*Math.sin(26*t));
     shard.vertex(p,n,paint,7,t,0,.7);
   }
   if(i)shard.join(o-65,65,true);
 }
 const legs=[];
 for(let s of [-1,1])for(let i=0;i<4;i++){
   const L=new MeshBatch(),h=v(-.034+.017*i,0,.017*s),knee=v((i-1.5)*.026,.009,.071*s);
   let ankle=v((i-1.5)*.039,-.015,.084*s),tip=v((i-1.5)*.036,-.031,.072*s);
   L.tube([h,knee,ankle,tip],[.006,.0047,.0039,.001],orange,ivory,2,0,7,.12);
   L.oval(knee,v(.006,.006,.006),azure,7,.41,8,6);
   legs.push(inhabitant(w,body,L,'Jointed walking leg'));
 }
 inhabitant(w,body,B,'Carrier crab');const cap=inhabitant(w,body,shard,'Scallop fragment');
 w.fauna.add(body);
 let sleep=0;
 function update(t,e,dt,reset){
   let phase=e*.076+.9+.134*Math.sin(.41*e);
   let z=-1.17+.725*Math.cos(phase),x=-.017+.172*Math.sin(phase);
   let h=bed(x,z),step=e*7.35;
   let pace=.5+.5*Math.sin(e*.46+.64*Math.sin(e));
   // A brief pause to readjust the load, with a slower inspection every few minutes.
   let stop=gate(e%132,61,65,70,73);
   let wobble=.004*pace*Math.sin(step);
   body.position.set(x,h+.037+wobble,z);
   body.rotation.set(.067*Math.sin(e*.47),.244+.473*Math.sin(phase),.046*Math.cos(step));
   body.visible=body.position.distanceTo(w.camera.position)<5.6;
   for(let i=0;i<legs.length;i++){
     let n=i>=4?1:-1,phase=step+i*2.21;
     legs[i].rotation.y=.18*pace*Math.cos(phase);
     legs[i].rotation.x=n*.183*pace*Math.sin(phase);
   }
   cap.rotation.x=.1*Math.sin(e*2.1)+stop*.31;
   cap.rotation.z=.041*Math.sin(step)+stop*.362;
 }
 return {body,update};
}

// A scallop on the shadowed vault opens only in blue hour. A line of moving
// reflective tissue travels around its lip while it fans its gills.
function scallop(w){
 const B=new MeshBatch(),S=new MeshBatch(),R=rng(93),root=new T.Group();
 const hit=w.reef.site(v(-2.017,-2.51,.179),v(0,1,0));
 const wine=col(0xb41027),coral=col(0xff4c35);
 root.position.copy(hit.p);root.quaternion.setFromUnitVectors(up,hit.n);
 w.fauna.add(root);
 const left=new T.Group(),right=new T.Group();root.add(left,right);
 for(let s of [-1,1]){
   const A=new MeshBatch();
   for(let i=0;i<=18;i++){
     let t=i/18,o=A.count;
     for(let j=0;j<=58;j++){
       let a=(j/58-.5)*1.71;
       let x=.096*t*Math.sin(a),y=.112*t*Math.cos(a);
       let z=s*(.011+.021*Math.sin(2.34*t)+.0027*Math.cos(49.*a));
       let n=v(.41*Math.sin(a),-.21+.44*t,s).normalize();
       A.vertex(v(x,y,z),n,brown.clone().lerp(wine,.82*t),7,t,0,.46);
     }
     if(i)A.join(o-59,59,true);
   }
   inhabitant(w,s>0?right:left,A,'Flame scallop valve');
 }
 B.oval(v(0,.055,0),v(.054,.048,.026),wine,4,.73,20,12);
 for(let i=0;i<115;i++){
   let a=R(-.934,.934);
   const dir=v(Math.sin(a),Math.cos(a),R(-.29,.29)).normalize();
   const root=dir.clone().multiplyScalar(R(.072,.095));
   let len=R(.018,.061),s=R();
   const path=[root,root.clone().addScaledVector(dir,.32*len),root.clone().addScaledVector(dir,.78*len).add(v(.006,0,.005)),root.clone().addScaledVector(dir,len).add(v(.014,0,.016))];
   B.tube(path,[.0027,.0023,.0016,.0005],wine,s<.77?coral:ivory,3,.006,6,s);
 }
 for(let s of [-1,1]){
   let path=[],r=[];
   for(let i=0;i<=82;i++){
     let a=(i/82-.5)*1.79;
     path.push(v(.091*Math.sin(a),.102*Math.cos(a),s*(.027+.0018*Math.sin(a*32.))));
     r.push(.00247);
   }
   S.tube(path,r,col(0x8bdfff),ivory,7,.0017,7,.25);
 }
 const mantle=new T.Group();root.add(mantle);
 inhabitant(w,mantle,B,'Flame tentacles');
 const mat=colonyShader(w.U);
 mat.fragmentShader=mat.fragmentShader.replace('gl_FragColor=oceanColor(outLight,P);',`
   float s=sin(37.*P.x+time*6.8+.46*sin(12.*P.y));
   float delay=smoothstep(.17,.71,sin(time*.72+sin(.616*time)));
   outLight+=vec3(.095,.72,1.34)*pow(.5+.5*s,15.)*(.19+.82*delay);
   gl_FragColor=oceanColor(outLight,P);
 `);
 inhabitant(w,mantle,S,'Reflected fringe',mat);
 function update(t,e){
   let open=1-smooth(.022,.294,w.U.day.value);
   let clap=gate(e%34,19.64,19.88,21.5,25);
   open*=1.-.91*clap;
   mantle.scale.set(.713+.287*open,.425+.575*open,.39+.61*open);
   left.rotation.x=.26-.77*open;right.rotation.x=-left.rotation.x;
   root.visible=root.position.distanceTo(w.camera.position)<5.96;
 }
 return {root,update};
}
export function visitors(w){
 const shy=fanWorm(w),carrier=crab(w),flame=scallop(w);
 return {shy,carrier,flame,update(...a){shy.update(...a);carrier.update(...a);flame.update(...a)}};
}
