import {TAU,PI,v,mix,smooth} from './base.js';

// Attachment widths and outlines of the paired fins. The shortest ray
// sits below the shoulder, the longest is generally above it. Distance
// to the free margin and elevation are given in thousandths of length.
const fans={
 9:[.049,16,[[45,-54],[101,-77],[148,-74],[179,-56],[193,-22],[182,11],[158,42],[118,57],[81,56]]],
 4:[.034,15,[[24,-31],[73,-48],[149,-38],[181,-16],[175,11],[138,29],[97,41]]],
 5:[.043,16,[[45,-52],[121,-63],[153,-44],[178,-19],[169,17],[134,42],[88,52]]],
 6:[.036,14,[[49,-38],[123,-53],[155,-32],[193,-2],[182,25],[151,41],[94,53]]],
 8:[.035,15,[[48,-49],[95,-75],[159,-61],[183,-36],[177,-7],[135,17],[81,33]]],
 0:[.024,16,[[43,-36],[94,-47],[141,-51],[162,-38],[174,-23],[179,-5],[163,8],[124,17]]],
 1:[.047,15,[[31,-68],[65,-91],[102,-91],[133,-67],[149,-32],[156,4],[144,38],[122,61],[87,76]]],
 2:[.049,15,[[34,-48],[72,-61],[111,-57],[142,-38],[162,-15],[173,16],[181,42],[183,67],[174,77],[161,79]]],
 3:[.045,17,[[36,-56],[68,-77],[102,-82],[131,-76],[152,-56],[155,-34],[151,-5],[135,19],[108,32],[69,33]]],
 10:[.04,16,[[29,-41],[57,-51],[84,-47],[103,-33],[114,-7],[120,24],[117,55],[103,68],[82,67],[62,57]]],
 7:[.049,16,[[48,-71],[97,-84],[133,-75],[172,-49],[191,-18],[196,19],[187,46],[165,68],[130,79]]]
};
export function paired(kind,chart,profile,widthAt,skin,fin,body,distant=false){
 const {pectX,pectY}=chart.tissue;
 const [span,rays,outline]=fans[kind];
 for(const side of [-1,1]){
   const tilt=kind===3?.268:kind===1?-.316:-.39;
   const root=(u,j)=>{
     const a=u*TAU;
     const y=pectY+j*Math.sin(a)*span*.694;
     const x=pectX-.0019+.0194*j*Math.cos(a)+tilt*(y-pectY);
     const height=widthAt(x,y)+.0082*(1-j*j)-.0021*j*j;
     return v(x,y,height*side);
   };
   if(!distant)skin(body,42,13,15,(u,f)=>{
     const a=root(u+.001,f).sub(root(u-.001,f));
     const b=root(u,f+.001).sub(root(u,f-.001));
     const n=b.cross(a).normalize().multiplyScalar(side);
     if(f<.01)n.set(.073,-.081,side).normalize();
     return [root(u,f),n,u,f,side];
   });
   skin(fin,distant?10:rays*8,distant?4:28,8,(u,w)=>{
     const [length,h]=profile(outline,u);
     const ph=TAU*rays*u;
     const ray=.5+.5*Math.cos(ph);
     const margin=smooth(.0,.08,u)*smooth(1.,.893,u);
     const lengthwise=Math.sin(PI*w);
     const y0=pectY+span*(u-.5);
     const x0=pectX-.00436+tilt*(y0-pectY)-.0036*Math.sin(PI*u);
     const z0=widthAt(x0,y0)+.00126-.0009*(2*u-1)**2;
     // A narrow strip of tissue at the shoulder carries the stiffness
     // of the bases. The separating rays lift the web between them.
     const bevel=.0024*ray+.0019*Math.cos(19.89*u+.384*kind)+.0011*Math.sin(29.7*u+1.969);
     const notch=margin*w*w*w*(bevel-.0027-.0022*(1.-ray)**.37);
     const reach=length*.001*w+notch;
     const flat=Math.sin(PI*u);
     const cup=lengthwise*(.0083+.0098*flat);
     const x=x0-reach*.942+.0063*flat*lengthwise;
     const y=mix(y0,pectY+.001*h,w)+.0121*lengthwise*(u-.534)-.00089*ray*w*w;
     const rib=.00141*(ray**2.87-.227)*smooth(.0,.236,w)*(1.-.641*w);
     const z=z0+reach*(.294+.043*flat)+cup+rib+.006*.7*lengthwise*Math.sin(5.01*u+2.*w);
     const g=v(x,y,z*side);
     return [g,v(.389+.128*Math.cos(w*PI),-.127+.29*u,side).normalize(),u,w,side,null,v(x0,y0,side*z0)];
   });
 }
}

// Rotate a ray about its own insertion. Integrate orientation along
// it at two interior points. Unlike a single hinge this holds the
// shoulder fairly stiff while the softer trailing edge lags and curls.
export const strokes=/*glsl*/`
uniform float finBeat,care,fanReach;
uniform vec2 scull;
attribute vec3 mount;
vec3 feather(vec3 arm,float u,float w,float side,float brake,float speed,float turn,float kind){
 float stroke=finBeat+side*(.118+.291*brake+.946*turn);
 #ifndef SCHOOL
 float adjust=side>0.?scull.x:scull.y;
 stroke+=adjust;
 #endif
 float lever=1.-u,softness=.712+.677*lever;
 float cue=stroke-w*(.747+.449*w)*softness-.143*lever;
 float load=sin(cue);
 float twist=cos(cue-.341);
 float grip=.5+.5*twist;
 float hold=kind==3.?.82:kind==0.?.411:1.;
 float spread=hold*(.043+.341*brake+.073*speed+.026*side+
   (.297+.254*brake+.175*speed)*load+.174*side*turn);
 float cup=(.194+.346*grip)*(u-.537)*twist+.217*sin(cue+u*2.97)*w*w;
 float theta=spread+cup;
 float pitch=.217*twist+.131*sin(cue+1.69*u)+.134*turn*side;
 if(kind==3.){
   // The lower rays are props. A small wave passes along the margin
   // while the upper half fans the gill opening.
   float loose=smoothstep(.07,.88,u);
   theta=.567+.108*loose+(.042+.208*loose)*load+.081*cup+.178*turn*side;
   pitch=-.034+.061*loose+(.014+.107*loose)*twist;
 }
 // Present the gill to the cleaner while holding the other side open.
 if(kind==2.&&side>0.){
   theta=mix(theta,-.129+.117*load+.417*cup,care);
   pitch=mix(pitch,-.601+.109*twist,care);
 }
 #ifndef SCHOOL
 float reverseStroke=brake*brake*smoothstep(-.46,.91,sin(stroke-.63));
 theta+=.24*adjust*(.53+brake)+.12*reverseStroke;
 pitch-=.103*reverseStroke*(.53+.47*w);
 // Cup the fin forward to counter the pull of a strand. Blend
 // angles of the blade directly so the beat can keep its phase.
 theta=mix(theta,1.223+.113*side+.24*cup,fanReach);
 pitch=mix(pitch,-.166+.17*twist,fanReach);
 #endif
 theta=max(-.251,theta);
 float ca=cos(theta),sa=sin(theta),cp=cos(pitch),sp=sin(pitch);
 float dy=arm.y*(1.-w*(1.-grip)*(kind==3.?.092:.32+.33*speed));
 float down=arm.x*sp+dy*cp;
 float run=arm.x*cp-dy*sp;
 return vec3(arm.z*sa-run*ca,down,side*(run*sa+arm.z*ca));
}
void row(inout vec3 p,inout vec3 n,vec4 feature,float side,float brake,float speed,float turn,float kind){
 float w=feature.z,u=feature.y;
 vec3 arm=(p-mount)*vec3(-1.,1.,side);
 vec3 a=feather(arm,u,w*.211324865,side,brake,speed,turn,kind);
 vec3 b=feather(arm,u,w*.788675135,side,brake,speed,turn,kind);
 vec3 blade=.5*(a+b);
 p=mount+blade;
 float scale=max(.009,length(blade.xz));
 vec3 normal=normalize(vec3(side*blade.z/scale,.06+.27*(u-.5),-side*blade.x/scale));
 n=mix(n,normal,smoothstep(.0,.23,w));
}
`;
