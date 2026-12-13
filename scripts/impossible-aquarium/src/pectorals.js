import {TAU,PI,v,mix} from './base.js';

// Attachment widths and outlines of the paired fins. The shortest ray
// sits below the shoulder, the longest is generally above it. Distance
// to the free margin and elevation are given in thousandths of length.
const fans={
 4:[.034,15,[[24,-31],[73,-48],[149,-38],[181,-16],[175,11],[138,29],[97,41]]],
 5:[.043,16,[[45,-52],[121,-63],[153,-44],[178,-19],[169,17],[134,42],[88,52]]],
 6:[.036,14,[[49,-38],[123,-53],[155,-32],[193,-2],[182,25],[151,41],[94,53]]],
 8:[.035,15,[[48,-49],[95,-75],[159,-61],[183,-36],[177,-7],[135,17],[81,33]]],
 0:[.024,16,[[43,-36],[94,-47],[141,-51],[162,-38],[174,-23],[179,-5],[163,8],[124,17]]],
 1:[.047,15,[[31,-68],[65,-91],[102,-91],[133,-67],[149,-32],[156,4],[144,38],[122,61],[87,76]]],
 2:[.049,15,[[38,-61],[72,-72],[101,-81],[131,-69],[147,-38],[157,-9],[168,18],[177,46],[183,74]]],
 3:[.044,17,[[59,-64],[103,-76],[146,-76],[186,-64],[211,-43],[214,-22],[199,1],[174,16],[142,34]]],
 7:[.049,16,[[48,-71],[97,-84],[133,-75],[172,-49],[191,-18],[196,19],[187,46],[165,68],[130,79]]]
};
export function paired(kind,chart,profile,widthAt,skin,fin,body){
 const {pectX,pectY}=chart.tissue;
 const [span,rays,outline]=fans[kind];
 for(const side of [-1,1]){
   const tilt=kind===3?.268:kind===1?-.316:-.39;
   const root=(u,j)=>{
     const a=u*TAU;
     const y=pectY+j*Math.sin(a)*span*.641;
     const x=pectX-.0036+.0154*j*Math.cos(a)+tilt*(y-pectY);
     const height=widthAt(x,y)+.00538*(1-j*j)-.0022*j*j;
     return v(x,y,height*side);
   };
   skin(body,32,11,15,(u,f)=>{
     const a=root(u+.001,f).sub(root(u-.001,f));
     const b=root(u,f+.001).sub(root(u,f-.001));
     const n=b.cross(a).normalize().multiplyScalar(side);
     if(f<.01)n.set(.073,-.081,side).normalize();
     return [root(u,f),n,u,f,side];
   });
   skin(fin,rays*6,26,8,(u,w)=>{
     const [length,h]=profile(outline,u);
     const notch=.00195*Math.cos(TAU*rays*u)*w*w*w;
     const y0=pectY+span*(u-.5);
     const x0=pectX-.00436+tilt*(y0-pectY);
     const z0=widthAt(x0,y0)+.0031-.0013*(2*u-1)**2;
     const reach=(length*.001+notch)*w;
     const cupping=w*(1.-w)*Math.sin(PI*u);
     const x=x0-reach*.947+.0098*cupping;
     const y=mix(y0,pectY+.001*h,w)+.0119*Math.sin(PI*w)*(u-.72);
     const z=z0+reach*(.323+.038*Math.sin(PI*u))+.016*cupping+.0011*Math.cos(TAU*rays*u)*w;
     return [v(x,y,z*side),v(.322+.115*Math.sin(w*PI),-.067+.26*u,side).normalize(),u,w,side];
   });
 }
}

// Water spills off the trailing side of the blade. The tips lag the
// root. A partly folded return stroke offers less resistance. The
// caudal wave, vent and paired fins all have independent clocks.
export const strokes=/*glsl*/`
uniform float finBeat,care;
void row(inout vec3 p,inout vec3 n,vec4 feature,float side,float brake,float speed,float turn,float kind){
 float w=feature.z,u=feature.y;
 float pivot=kind==1.?.14:kind==0.?.217:kind==3.?.21:kind==2.?.194:kind==7.?.209:.182;
 float baseY=kind==0.?.007:kind==1.?-.051:kind==3.||kind==7.?-.022:-.018;
 float width=kind==0.?.024:kind==1.?.047:kind==3.?.044:.049;
 float y0=baseY+width*(u-.5);
 pivot+=-.00436+(y0-baseY)*(kind==1.?-.316:kind==3.?.268:-.39);
 float stroke=finBeat+side*(.107+.312*brake+.97*turn);
 float angle=stroke-w*(.91+.673*(1.-u));
 float force=sin(angle),twist=cos(angle-.341);
 float grip=.5+.5*twist;
 float hold=kind==3.?.84:kind==0.?.381:1.;
 float spread=hold*(.021+.323*brake+.086*speed+.025*side+
   (.263+.189*brake+.17*speed)*force+.19*side*turn);
 float cup=(.152+.241*grip)*(u-.537)*twist+.143*sin(angle+u*2.61)*w;
 float theta=spread+cup;
 float arm=max(0.,pivot-p.x);
 float rise=arm*.358;
 float pitch=.177*twist+.13*sin(angle+1.73*u)+.114*turn*side;
 if(kind==3.)pitch-=.104;
 // Lower and partly furl the near fin while presenting the gill.
 if(kind==2.&&side>0.){
   theta=mix(theta,-.119+.119*force+.51*cup,care);
   pitch=mix(pitch,-.564+.107*twist,care);
 }
 float ca=cos(theta),sa=sin(theta);
 float dy=p.y-y0;
 float feather=1.-w*(1.-grip)*(.283+.33*speed);
 float ahead=(arm*cos(pitch)+dy*sin(pitch));
 p.x+=arm-ahead*ca+rise*sa;
 p.z+=side*(ahead*sa+rise*(ca-1.));
 p.y=y0+dy*feather+arm*sin(pitch);
 float nx=ca*n.x+sa*side*n.z;
 n.z=ca*n.z-sa*side*n.x;
 n.x=nx;n.y+=.37*twist+.18*sin(angle+u*2.18);
}
`;
