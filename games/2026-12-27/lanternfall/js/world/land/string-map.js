// The Open String: the map as numbers. x east, y up, z south. Used by the mock picture and by check.mjs
export const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const h2=(i,j)=>{let n=(i*374761393+j*668265263)|0;n=(n^(n>>>13))*1274126177|0;return((n^(n>>>16))>>>0)/4294967296;};
export const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,g=y-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return lerp(lerp(h2(i,j),h2(i+1,j),u),lerp(h2(i,j+1),h2(i+1,j+1),u),v);};
export const fbm=(x,y,o=4)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+7.1;y=y*2.03+3.7;a*=.5;}return s;};
// half the outline, east side, from the neck round to the tail [x,z]; corners marked by repeating a point
const H=[[20,-138],[50,-137],[88,-120],[112,-88],[118,-52],[112,-18],[104,6],[100,14],[100,14],[88,28],[84,50],[84,72],[90,94],[108,112],[108,112],[122,122],[138,150],[145,182],[138,214],[116,242],[80,262],[40,270],[0,272]];
const cr=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
export const OUT=(()=>{const p=[],n=H.length;for(let i=0;i<n-1;i++){const a=H[Math.max(0,i-1)],b=H[i],c=H[i+1],d=H[Math.min(n-1,i+2)];if(b[0]===c[0]&&b[1]===c[1])continue;const same=(u,v)=>u[0]===v[0]&&u[1]===v[1];const A=same(a,b)?b:a,D=same(c,d)?c:d;for(let k=0;k<6;k++){const t=k/6;p.push([cr(A[0],b[0],c[0],D[0],t),cr(A[1],b[1],c[1],D[1],t)]);}}p.push([0,272]);const q=[...p,...p.slice(0,-1).reverse().map(([x,z])=>[-x,z])];return q;})();
export function poly(P,x,z){let d=1e9,s=1;const N=P.length;for(let i=0,j=N-1;i<N;j=i++){const ex=P[j][0]-P[i][0],ez=P[j][1]-P[i][1],wx=x-P[i][0],wz=z-P[i][1],t=clamp((wx*ex+wz*ez)/(ex*ex+ez*ez+1e-9)),bx=wx-ex*t,bz=wz-ez*t;d=Math.min(d,bx*bx+bz*bz);const a=z>=P[i][1],b=z<P[j][1],c=ex*wz>ez*wx;if((a&&b&&c)||(!a&&!b&&!c))s*=-1;}return -s*Math.sqrt(d);} // positive inside
export const body=(x,z)=>poly(OUT,x,z);
export const RIM=-14,TOP=4,THICK=8,DUNE=-28,FLOOR=-62;
export const wood=(x,z)=>{const d=body(x,z);const t=clamp(d/84);return RIM+(TOP-RIM)*(1-Math.pow(1-t,2.1))-3*Math.exp(-Math.pow((d-9)/6,2))+ (d<4?-smooth(4,0,d)*2:0);}; // with the channel along the rim
// SCOOP: the wind has dug the dust away from the mended side, along the line of the sun, so that the light can reach it
const scoop=(x,z)=>{const a=AZ*Math.PI/180,dx=x+86,dz=z-258,u=-dx*Math.sin(a)+dz*Math.cos(a),v=Math.abs(dx*Math.cos(a)+dz*Math.sin(a));return u<-30?99:-41+Math.max(0,u-8)*.13+Math.pow(Math.max(0,v-24)*.09,2)*9;};
export const dunes=(x,z)=>Math.min(dunes0(x,z),scoop(x,z));
export const dunes0=(x,z)=>{const d=-body(x,z),w=smooth(0,60,d);const c=.927,sn=.375,lx=x*sn-z*c,ac=x*c+z*sn,rg=vn(lx*.017+1.5*vn(ac*.008,3),ac*.0045);let y=DUNE-4+13*(fbm(x*.009+3,z*.009,4)-.47)*(.5+w)+19*Math.pow(1-Math.abs(2*rg-1),1.6)*(.25+.75*w); if(x<0)y+=9*smooth(26,0,d)*smooth(-60,60,z);return y;};
// f-holes: distance to the slot, negative inside. s: -1 west, 1 east
export const F=(x,z)=>{const s=x<0?-1:1,u=x*s,q=z-70;let d=1e9;const c=u2=>58+6*Math.sin(u2/52*1.35);for(let k=-10;k<=10;k++){const a=k/10*40;d=Math.min(d,Math.hypot(u-c(a)-0,q-a)-lerp(10.5,8.5,Math.abs(k)/10));}d=Math.min(d,Math.hypot(u-48,q+44)-11,Math.hypot(u-70,q-46)-14);for(const e of[-1,1])d=Math.min(d,Math.hypot(u-60,q-e*0)-11.5);return d;};
export const BR={z:70,base:2,top:90,heart:40};
// inside the outline of the bridge, looked at along z: [x, y] -> metres of wood (positive solid)
export const bridge=(x,y)=>{const a=Math.abs(x),t=clamp((y-BR.base)/(BR.top-BR.base)),half=lerp(38,27,smooth(0,.75,t))-7*Math.exp(-Math.pow((t-.42)/.12,2));let d=Math.min(half-a,BR.top-8*(a/27)*(a/27)-y,y-BR.base);
 const arch=1-Math.hypot(a/22,(y-BR.base)/15);d=Math.min(d,-arch*18);                              // the low arch between the feet
 const hx=a/10.6,hy=(y-BR.heart)/10.2;const heart=Math.pow(hx*hx+hy*hy-1,3)-hx*hx*hy*hy*hy;d=Math.min(d,heart>0?Math.min(6,Math.cbrt(heart)*8):-3); // the heart
 for(const e of[1])d=Math.min(d,Math.hypot((a-21)/1,(y-58)/1.5)-6.2);return d;};
export const nut=[0,20,-222],strX=[-15,-5,5,15],strN=[-7.5,-2.5,2.5,7.5];
export const string=(i,t)=>[lerp(strX[i],strN[i],t),lerp(BR.top-1-(i===0||i===3?2.4:0),nut[1]+1.5,t),lerp(70,-222,t)];
export const board=z=>{const t=clamp((-10-z)/212);return{half:lerp(20,13,t),top:lerp(62,19,t),th:7};}; // the fingerboard, z -10 .. -262
export const SUN=[20,15,12,9.6,4.5],AZ=22;export const sunDir=e=>{const r=e*Math.PI/180,a=AZ*Math.PI/180;return[-Math.sin(a)*Math.cos(r),Math.sin(r),Math.cos(a)*Math.cos(r)];};
export const HILL={x:66,z:-94,l:32,w:24,h:30};
// the sleeping moth: a steep face toward the bridge, a ridge that sinks away from it. u along the light, v across
export const hill=(x,z)=>{const a=AZ*Math.PI/180,dx=x-HILL.x,dz=z-HILL.z,u=dx*Math.sin(a)-dz*Math.cos(a),v=dx*Math.cos(a)+dz*Math.sin(a);if(u<-HILL.l||u>HILL.l)return-1;const t=(u+HILL.l)/(2*HILL.l),top=HILL.h*(smooth(0,.16,t)*(1-.62*smooth(.2,1,t)))*(1-smooth(.94,1,t)*.5),w=HILL.w*(1-.45*t);const q=1-Math.abs(v)/w;return q>0?top*Math.min(1,q*4):-1;};
export const ground=(x,z)=>body(x,z)>0?wood(x,z):dunes(x,z);
export const PLACES={button:[0,-44,262],belly:[0,-34,60],west:[-58,8,70],bridge:[0,42,70],grove:[-66,12,-60],cup:[-78,8,205],page:[84,14,190],post:[34,-36,48],pegs:[0,36,-300],bow:[215,-12,20],rosin:[-212,-8,110],hill:[75,12,-95]};

// THE STONE COUNTRY, west of the wood: a table of layered rock with a canyon in it, a crater that breathes. Heights only, but for the arch and the cave
export const CANYON=[[-150,238],[-184,206],[-206,160],[-214,110],[-226,58],[-214,4],[-186,-44],[-150,-84]];
const near=(x,z)=>{let d=1e9,run=0,at=0;for(let i=0;i<CANYON.length-1;i++){const p=CANYON[i],q=CANYON[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=clamp(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz)),e=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t);if(e<d){d=e;at=(i+t)/(CANYON.length-1);}}return[d,at];};
export const CRATER={x:-152,z:14,r:24};
export const stone=(x,z,y0)=>{ // y0: the dust without it
 if(x>-112||x<-330||z<-150||z>290)return y0;const w=4*(vn(x*.045+9,z*.045)-.5)+7*(vn(x*.016,z*.016+4)-.5),[d,at]=near(x+w,z+w*.6);
 const table=smooth(112,78,d+w*2)*smooth(-112,-140,x);let y=y0+table*Math.max(0,-13+5*vn(x*.02,z*.02+30)-y0);                 // the table: flat, sixty metres to each side of the canyon
 const ends=smooth(0,.10,at)*smooth(1,.90,at),k=d/18;y=lerp(y,Math.min(y,-56+3*vn(x*.05,z*.05)),ends*(1-(smooth(.62,.96,k)*.55+smooth(1.06,1.24,k)*.45)));
 {const q=Math.hypot(x-CRATER.x,z-CRATER.z)/CRATER.r;if(q<2)y=q<1?lerp(-36,-11,smooth(.35,1,q)):Math.max(y,lerp(y,-11,Math.exp(-(q-1)*4)*smooth(2,1.6,q)));}
 return y;};
