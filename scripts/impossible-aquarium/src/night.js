import * as T from 'three';
import {v,forward,up,col,put,unit,TAU,smooth,rng,blendAlpha} from './base.js';
import {MeshBatch} from './tissue.js';
import {common,marine,lens} from './light.js';
import {armature} from './star.js';

// A little outcrop of sun coral. The walls are rigid. A pleated curtain
// of living tissue folds over the rim of each corallite. At dusk the
// individual tentacles unfold from the outer lip in two staggered rings.
const crest=v(-1.383,-3.23,2.917);
function colony(w){
 const R=rng(628),seed=rng(1935),sites=[];
 for(let j=0;j<24;j++){
   const l=Math.sqrt(j/24),t=2.4*j;
   const o=v(-.621,-3.237+.061*l*Math.sin(t),2.914+.108*l*Math.cos(t));
   const hit=w.reef.site(o,v(-1,0,0));
   if(!hit||hit.p.x<-1.714)continue;
   const n=hit.n.clone();if(n.x<0)n.negate();
   n.lerp(forward,.54);
   n.y+=.23*l*Math.sin(t)+seed(-.138,.138);
   n.z+=.157*l*Math.cos(t)+seed(-.127,.142);
   n.normalize();
   const h=R(.017,.044)*.94,r=R(.008,.016);
   const p=hit.p,tip=p.clone().addScaledVector(n,h);
   let width=r;
   for(const q of sites){
     const d=tip.distanceTo(q.tip);
     if(d<q.r+width)width=Math.max(r*.731,d-q.r*.97);
   }
   sites.push({p,n,h,r:width,tip,k:seed(),angle:seed(0,TAU),q:new T.Quaternion().setFromUnitVectors(up,n)});
 }
 return sites;
}

function calyx(B,site,i){
 const {n,h,r,tip,q,k,angle}=site;
 const N=109;
 const dr=v(),a=v(),side=v(),x=v(),norm=v();
 const yellow=col(0xffb62f),bright=col(0xff8424),ember=col(0xc6330c),wine=col(0x68152c);
 // Read each row as axial height (cup radii above the lip), width,
 // ridge amplitude, vertical and horizontal components of the normal.
 const rows=[
   [-h/r-1.,.61,.07,-.05,1,ember,.0],
   [-h/r-.18,1.22,.09,-.06,1,ember,.086],
   [-h/r+.21,1.27,.114,.25,1,ember,.213],
   [-h/r*.51,1.02,.063,.184,1,ember,.417],
   [-h/r*.321,.953,.041,-.016,1,bright,.573],
   [-.269,1.013,.047,-.17,1,bright,.612],
   [-.104,1.029,.044,.02,1,bright,.692],
   [.036,1.006,.044,.42,.923,bright,.744],
   [.127,.92,.038,.81,.55,yellow,.834],
   [.157,.834,.041,.99,.031,yellow,.917],
   [.086,.772,.041,.75,-.61,bright,1.],
   [-.036,.693,.023,.4,-.888,ember,1.],
   [-.148,.663,.007,-.061,-.993,wine,1.],
   [-.234,.33,.016,.78,-.24,wine,1.],
   [-.259,.0001,.0,1.,0.,wine,1.]];
 for(let row=0;row<rows.length;row++){
   const [y,width,ridge,nY,nR,color,u]=rows[row];
   const start=B.count;
   for(let j=0;j<N;j++){
     const t=j*TAU/N,b=t+angle;
     dr.set(Math.cos(b),0,Math.sin(b)).applyQuaternion(q);
     side.crossVectors(dr,n);
     const fold=27*t+.48*Math.sin(6*t+.69)+.19*Math.sin(t*3.-.43*y);
     const roll=.081*Math.sin(3.*b)+.057*Math.sin(5*b+2.63*k)+.021*Math.sin(11*t);
     const margin=.047*Math.sin(2*t+angle)+.033*Math.cos(5*b+angle)+.027*Math.sin(9*t);
     const rr=width*(1.+roll*.58)+ridge*(.62*Math.cos(fold)+.21*Math.cos(fold*2));
     const yy=y+(margin+.021*Math.cos(fold))*smooth(.0,.86,u);
     x.copy(tip).addScaledVector(dr,r*rr).addScaledVector(n,yy*r);
     if(y<-.01)x.addScaledVector(side,.046*r*y*y*.117);
     norm.copy(n).multiplyScalar(nY).addScaledVector(dr,nR);
     norm.addScaledVector(side,6.46*ridge*Math.sin(fold)).normalize();
     B.vertex(x,norm,color,0,u,i,.5+.5*Math.cos(fold));
   }
   if(row)B.join(start-N,N);
 }
 // Oral disc and central slit. The membrane expands before the feeding
 // crown. A few stout ridges alternate with narrower septa.
 const folds=[
   [.0,-.051,.0,1,wine],[.117,-.044,.051,1,wine],[.171,.052,-.7,.68,ember],
   [.21,.136,-.51,.91,yellow],[.274,.143,.423,.935,yellow],
   [.353,.089,.216,.986,bright],[.45,.059,.02,1,ember],[.596,.093,-.234,.973,bright],
   [.789,.146,-.34,.907,bright],[.86,.191,-.28,.956,yellow]];
 for(let row=0;row<folds.length;row++){
   const [span,height,nR,nY,color]=folds[row],start=B.count;
   for(let j=0;j<120;j++){
     const f=TAU*j/120,b=f+angle;
     const ray=.5+.5*Math.sin(f*24+.58*Math.sin(7*f)+.31*span);
     const major=.5+.5*Math.sin(f*12.);
     const crimp=ray*(.5+.32*major+.24*Math.cos(24*f));
     const oval=1.-.697*(1.-smooth(.19,.779,span));
     a.set(Math.cos(b),0,oval*Math.sin(b)).applyQuaternion(q);
     const z=height+span*(crimp*.089+.036*Math.sin(f*5+angle));
     x.copy(tip).addScaledVector(a,r*span).addScaledVector(n,r*z);
     norm.copy(n).multiplyScalar(nY).addScaledVector(a,nR);
     norm.addScaledVector(side.crossVectors(a,n),.314*Math.cos(24*f)*span).normalize();
     B.vertex(x,norm,color,1,span,i,crimp);
   }
   if(row)B.join(start-120,120);
 }
}

function fingers(B,site,i,seed){
 const {n,r,tip,k,angle,q}=site;
 const count=24;
 const base=col(0xeb5911),sun=col(0xffb62a),milk=col(0xffeca6);
 for(let m=0;m<count;m++){
   const outer=m%2,phase=seed();
   const a=TAU*m/count+angle+seed(-.038,.038);
   const dir=v(Math.cos(a),0,Math.sin(a)).applyQuaternion(q);
   const cross=v().crossVectors(n,dir);
   const reach=seed(.758,1.451)*(outer?1.17:.556),length=seed(1.27,2.26)*(outer?.718:1.082);
   const curl=seed(-.66,.22),bow=seed(-.29,.26),bend=seed(-.31,.34),skew=seed(1.15,1.45);
   const hue=base.clone().lerp(sun,.227+.34*k+.241*phase);
   const head=milk.clone().lerp(sun,.329+.379*phase);
   const path=[],sizes=[],thick=seed(.082,.129);
   for(let j=0;j<=14;j++){
     const u=j<=10?j*.089:[.941,.975,.992,1.][j-11],arc=u*u;
     const radius=(outer?.855:.695)+reach*(arc*.776+u*.224)+.089*Math.sin(5.45*u)*u+arc*arc*curl;
     const dy=.104+length*(skew*u-.23*arc-.047*arc*arc)+.173*arc*Math.sin(5.17*u+phase*3.15);
     const off=u*bow+arc*bend+.053*Math.sin(5.*u+k*6.)*u;
     path.push(tip.clone().addScaledVector(dir,r*radius).addScaledVector(n,r*dy).addScaledVector(cross,r*off));
     let width=thick*(1.-.671*u+.125*Math.cos(u*3.13+.46)+.054*Math.sin(u*11.4+phase*TAU));
     width+=.024*Math.exp(-(((u-.955)/.063)**2));
     sizes.push(r*width*(j===14?.071:j===13?.819:1));
   }
   const start=B.count;
   B.tube(path,sizes,hue,head,6,0,9,phase);
   for(let j=start;j<B.count;j++){
     const section=Math.floor((j-start)/9);
     B.form[4*j+1]=section<=10?section*.089:[.941,.975,.992,1.][section-11];
     B.form[4*j+2]=i;
     B.form[4*j+3]=phase;
   }
 }
}

const V=common+lens+/*glsl*/`
attribute vec4 life;
attribute vec3 aCol;
uniform vec4 crown[24];
uniform vec4 axis[24];
uniform float independence;
varying vec3 P,N,tint,local;
varying vec4 info;
varying vec2 state;
void main(){
 int i=int(life.z+.5);
 float k=axis[i].w,h=life.y,r=crown[i].w;
 vec3 center=crown[i].xyz;
 vec3 n=axis[i].xyz;
 vec3 q=position-center;
 local=q/r;
 float up=dot(n,q);
 vec3 across=q-up*n;
 float opening=smoothstep(.112,.883,(1.-day)*1.21-k*.169);
 if(film>380.&&film<452.){
   float shot=smoothstep(417.46+k*4.33,428.9+k*3.18,film);
   opening*=mix(shot,1.,independence);
 }
 vec3 shift=vec3(.0);
 float awake=opening;
 if(life.x>2.){
   float step=life.w*5.29;
   awake=smoothstep(.123*life.w,.921+.067*k,opening);
   float phase=.84*time+step+4.52*k;
   float arc=h*h;
   across*=mix(.267,1.,awake);
   up=mix(-.153*r,up,awake);
   vec3 wind=current(position*1.13,time-h*.64,surge);
   // Short gusts bend the whole crown. The terminal curl is individual.
   vec3 bend=sin(phase+.16*step+vec3(.061,2.142,5.11));
   shift+=r*awake*arc*(.367*wind+.218*bend+.098*sin(3.07*phase+local));
   float fold=smoothstep(.49,1.,h);
   float feed=pow(sat(.5+.5*cos(time*.81+.433*step+11.6*k)),9.);
   shift-=(.364*feed*fold*awake)*across;
   shift-=n*(.287*r*feed*fold*awake);
 }else if(life.x>.5){
   across*=mix(.831,1.,opening);
   up+=r*mix(-.182,.069+.047*cos(time*.86+4.*k),opening);
 }else{
   float lip=smoothstep(.572,.94,h);
   shift+=across*lip*(.114*opening+.018*cos(.52*time+8.*k));
   shift+=n*r*lip*(.109-.167*opening);
 }
 P=center+up*n+across+shift;
 vec3 tmpN=normal;
 if(life.x>2.)tmpN=normalize(normal-n*dot(normal,shift)/max(.001,1.1*r));
 N=tmpN;
 tint=aCol;
 info=life;
 state=vec2(awake,k);
 gl_Position=projectWet(P);
}`;

const F=common+marine+/*glsl*/`
varying vec3 P,N,tint,local;
varying vec4 info;
varying vec2 state;
vec2 freckles(vec2 uv,float seed){
 float size=length(fwidth(uv));
 vec2 cell=floor(uv);
 float value=hash(cell+seed);
 vec2 shift=vec2(hash(cell-seed),hash(cell.yx+seed+3.82))-.5;
 float ds=length(fract(uv)-.5-.471*shift);
 float aa=clamp(.52*size,.016,.33);
 float spots=1.-smoothstep(.056+.147*value-aa,.072+.147*value+aa,ds);
 float visible=1.-smoothstep(.391,1.02,size);
 float weight=smoothstep(.194,.776,value);
 return vec2(spots*weight*visible+(1.-visible)*.049,(.83+value*.117)*visible);
}
void main(){
 vec3 n=normalize(N),V=normalize(cameraPosition-P);
 if(dot(n,V)<0.)n=-n;
 float facing=sat(dot(n,V)),rim=1.-facing;
 float h=info.y,k=state.y;
 vec2 uv=local.xy+vec2(.618,-.533)*local.z+k;
 vec4 stain=texture2D(stone,uv*.086);
 vec4 pore=texture2D(stone,uv*.421+.231);
 vec4 speck=texture2D(stone,uv*.87+.038);
 vec3 c=tint;
 float ao=.76,thin=.26,opacity=1.,slime=.074;
 float adapted=1.-smoothstep(.35,1.49,length(P-cameraPosition));
 float grit=stain.g-.5+.54*(pore.g-.5);
 float spots=smoothstep(.64,.795,speck.r*.63+.67*pore.b);
 vec3 glow=vec3(.0);
 vec3 key=normalize(vec3(.812,.503,-.43));
 float grazing=sat(dot(n,key)*.57+.49);
 if(info.x>2.){
   float shortWave=.5+.5*cos(h*64.03+stain.b*4.76+info.w*34.8);
   vec2 scatter=freckles(uv*35.16,k*18.61+info.w);
   vec2 granules=freckles(uv.yx*17.78-.29*local.xz,info.w*94.24);
   float chalk=granules.x*(.639+.411*pore.r)+.796*scatter.x;
   float shell=sq(rim);
   float bright=smoothstep(.24,1.,h+.169*grit);
   float tip=peak((h-.93)*21.);
   float bead=smoothstep(.639,.783,.578*pore.a+.489*speck.r+.031*shortWave);
   vec3 shade=mix(vec3(.989,.142,.009),vec3(1.17,.58,.083),.479*k+.39*info.w);
   vec3 meat=mix(shade*vec3(.991,.381,.061),tint,bright*.83+.16);
   vec3 sunny=mix(vec3(1.1,.387,.027),vec3(.927,.819,.306),h*.617+.16*k);
   c=mix(meat,sunny,.092+.36*shell+.157*tip);
   c*=.803+.487*grit+.089*shortWave+.12*spots;
   vec3 seed=vec3(.859,.717,.396)*(.391+.469*h);
   c+=seed*(.719*bead+.223*spots+.214*tip);
   c*=mix(vec3(.626,.439,.336),vec3(1.093,1.089,.967),facing);
   c+=seed*.518*chalk;
   ao=.169+.698*smoothstep(.0,.646,h)*(.41+.59*state.x);
   thin=.713+.193*rim;
   opacity=.627+.233*rim+.137*(1.-h)+.154*bead+.33*chalk;
   slime=.163;
   float core=sat(.61+.42*dot(n,key));
   float shaft=(.067+.164*rim+.339*core*core+.088*shell)*(.726+.397*stain.r+.091*grit);
   glow=c*shaft*vec3(.867,.514,.34)+seed*bead*vec3(.129,.093,.064);
   glow+=vec3(.099,.074,.027)*shell*bright;
   glow+=vec3(.368,.317,.259)*chalk*(.426+.661*h);
 }else if(info.x>.5){
   float ridge=info.w;
   float lip=peak((h-.24)*14.);
   float dark=smoothstep(.126,.211,h);
   c*=vec3(.991,.861,.376)*(.829+.529*ridge);
   c+=vec3(.249,.114,.039)*lip+vec3(.067,.05,.021)*spots;
   c=mix(vec3(.083,.008,.015),c,dark);
   c*=1.+.367*grit;
   ao=(.279+.561*state.x)*(.431+.61*dark);
   glow=c*vec3(.437,.234,.31)*(.538+.52*ridge);
   slime=.083*dark;
 }else{
   float rimFold=info.w;
   float lip=smoothstep(.654,.917,h);
   float rib=.68+.284*rimFold+.111*cos(h*75.21+7.5*stain.r);
   float orange=smoothstep(.231,.902,k+.329*grit+.24*rimFold);
   vec3 rind=mix(vec3(.76,.033,.013),vec3(1.06,.167,.014),orange);
   rind=mix(rind,vec3(.81,.046,.118),.29*smoothstep(.599,.914,stain.r+.28*k));
   c=mix(rind,tint,.24+.41*lip);
   c*=rib*(.92+.846*grit);
   c+=vec3(.427,.167,.067)*(spots*.667+lip*.473);
   ao=.176+.689*smoothstep(.0,.78,h);
   ao*=1.-.517*smoothstep(.934,1.,h);
   glow=c*vec3(.338,.221,.123)*(.389+.61*grazing);
   glow+=vec3(.041,.013,.007)*lip;
   thin=.326;
 }
 n=normalize(n+(.095*pore.rgb+.089*speck.rgb-.092));
 vec3 sky=illumination(P,n,ao,thin);
 float sheen=pow(sat(dot(normalize(V+key),n)),54.);
 float spec=slime*(.283*sq(rim)+.873*sheen);
 vec3 wet=spec*vec3(.741,.804,.956);
 vec3 color=sky*c+wet*ao;
 color+=glow*(.226+.86*adapted)*(.39+.61*ao)*(1.-day);
 gl_FragColor=oceanColor(max(vec3(.0),color),P);
 #ifdef TIPS
 gl_FragColor.a=sat(opacity);
 #endif
}`;

function cups(w){
 const sites=colony(w),sockets=sites.map(a=>a.tip),fixed=new MeshBatch(),soft=new MeshBatch(),R=rng(1789);
 const group=new T.Group();w.land.add(group);
 const crown=[],axis=[];
 for(const [i,site] of sites.entries()){
   const {n,tip,r,k}=site;
   crown.push(new T.Vector4(tip.x,tip.y,tip.z,r));
   axis.push(new T.Vector4(n.x,n.y,n.z,k));
   calyx(fixed,site,i);
   fingers(soft,site,i,R);
 }
 while(crown.length<24){crown.push(crown[0]);axis.push(axis[0])}
 const uniforms={...w.U,crown:unit(crown),axis:unit(axis),independence:unit(0)};
 const options={uniforms,vertexShader:V,fragmentShader:F,side:T.DoubleSide};
 put(group,fixed.make(),new T.ShaderMaterial(options),'Corallites and mouths');
 const softGeo=soft.make();
 const fine=new T.ShaderMaterial({...blendAlpha({...options,defines:{TIPS:1},forceSinglePass:true}),depthWrite:true});
 put(group,softGeo,fine,'Feeding tentacles');
 const path=new T.ShaderMaterial({...options,fragmentShader:`varying vec3 P;
   void main(){gl_FragColor=vec4(0.,0.,0.,length(cameraPosition-P));}`,
   transparent:true,forceSinglePass:true,depthWrite:false,blending:T.CustomBlending,
   blendSrc:T.ZeroFactor,blendDst:T.OneFactor,blendAlpha:.777,
   blendSrcAlpha:T.ConstantAlphaFactor,blendDstAlpha:T.OneMinusConstantAlphaFactor});
 put(group,softGeo,path,'Transmitted light').renderOrder=2;
 return {sockets,sites,update(){
   group.visible=w.camera.position.distanceToSquared(crest)<12.25;
   uniforms.independence.value=w.roam;
 }};
}
export function nocturne(w){
 const polyps=cups(w),star=armature(w);
 function update(t,e){
   star.update(t,e);polyps.update(t,e);
 }
 return {star,polyps,update};
}
export {V as coralV,F as coralF};
