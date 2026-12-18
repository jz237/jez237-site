// Soft daylight below a pectoral. The fin casts a broad penumbra when
// held clear and a dark, narrow shadow as it folds against the flank.
// Sample the same articulated rays that form the fin, in body space.
import {v,mix,unit} from './base.js';
const nodes=[.211324865,.788675135];
export function paddlePoint(P,U,side,u,j,p,start,fold){
 const {sin,cos}=Math;
 const t=U.finBeat.value,stop=U.brake.value,vel=U.speed.value,bend=U.bend.value;
 const kind=U.kind.value;
 const arm=start.x-p.x,rise=(p.z-start.z)*side;
 const stroke=t+side*(.118+.291*stop+.946*bend);
 const hold=kind===3?.82:kind===0?.411:1.;
 P.copy(start);
 for(const at of nodes){
   const w=j*at;
   const cue=stroke-w*(.747+.449*w)*(.712+.677*(1-u))-.143*(1.-u);
   const load=sin(cue),spin=cos(cue-.341),grip=.5+.5*spin;
   const spread=hold*(.043+.341*stop+.073*vel+.026*side+(.297+.254*stop+.175*vel)*load+.174*side*bend);
   const cup=(.194+.346*grip)*(u-.537)*spin+.217*sin(cue+u*2.97)*w*w;
   const reach=U.fanReach?.value||0;
   const blade=mix(spread+cup,-.129+.117*load+.417*cup,fold);
   const pitch0=mix(.217*spin+.131*sin(cue+1.69*u)+.134*bend*side-(kind===3?.107:0),-.601+.109*spin,fold);
   let theta=Math.max(-.251,mix(blade,1.223+.113*side+.24*cup,reach));
   let pitch=mix(pitch0,-.166+.17*spin,reach);
   if(kind===3){
     const a=Math.max(0,Math.min(1,(u-.07)/.81)),loose=a*a*(3-2*a);
     theta=.567+.108*loose+(.042+.208*loose)*load+.081*cup+.178*bend*side;
     pitch=-.034+.061*loose+(.014+.107*loose)*spin;
   }
   const dy=(p.y-start.y)*(1.-w*(1.-grip)*(kind===3?.092:.32+.33*vel));
   const down=arm*sin(pitch)+dy*cos(pitch),run=arm*cos(pitch)-dy*sin(pitch);
   P.x+=.5*(rise*sin(theta)-run*cos(theta));
   P.y+=.5*down;P.z+=.5*side*(run*sin(theta)+rise*cos(theta));
 }
 return P;
}
export function finShade(target,g,U){
 const {feature,position,mount}=g.attributes;
 const probes=[];
 for(const side of [-1,1])for(const [x,y] of [[.51,.14],[.38,.423],[.73,.471],[.34,.811],[.621,.812],[.86,.831]]){
   let best=Infinity,slot;
   for(let i=0;i<feature.count;i++){
     if(feature.getX(i)!==8||feature.getW(i)!==side)continue;
     const e=(feature.getY(i)-x)**2+(feature.getZ(i)-y)**2;
     if(e<best){best=e;slot=i}
   }
   probes.push({side,u:feature.getY(slot),w:feature.getZ(slot),p:v().fromBufferAttribute(position,slot),
     origin:v().fromBufferAttribute(mount,slot),draw:v()});
 }
 U.silk=unit(probes.map(q=>q.draw));
 target.onBeforeRender=()=>{
   for(const q of probes){
     const {side,u,w,p,origin,draw}=q;
     const fold=side===1&&U.kind.value===2?U.care.value:0;
     paddlePoint(draw,U,side,u,w,p,origin,fold);
   }
 };
}
export const veil=/*glsl*/`
#if !defined(IS_FIN) && !defined(SCHOOL)
uniform vec3 silk[12];
float filteredLight(vec3 p){
 if(p.x<-.169||p.x>.331||abs(p.y)>.324||abs(p.z)<.006)return 1.;
 int root=p.z>0.?6:0;
 float shade=.0;
 float beam=.0;
 vec3 axis=normalize(cross(bodyX,bodyY))*sign(p.z);
 float north=sat(dot(axis,sun));
 vec2 towards=vec2(dot(bodyX,sun),dot(bodyY,sun));
 for(int i=0;i<6;i++){
   vec3 d=silk[root+i]-p;
   float height=max(.0,sign(p.z)*d.z);
   float spread=i==0?.021:i<3?.034:.037;
   float radius=spread+height*.274;
   float reach=spread/(spread+.562*height);
   vec2 dist=d.xy-vec2(.0,.39)*height;
   shade+=exp(-dot(dist,dist)/(radius*radius))*reach*reach;
   vec2 direct=d.xy-towards*(height/(.251+north));
   beam+=exp(-dot(direct,direct)/(radius*radius*.738))*reach;
 }
 float density=kind==2.?.783:kind==7.?.593:kind==9.?.681:kind==3.?.282:kind==1.?.174:.188;
 float lost=1.-exp(-density*(shade+.611*beam*north));
 return 1.-lost*smoothstep(.006,.047,abs(p.z));
}
#endif
`;
