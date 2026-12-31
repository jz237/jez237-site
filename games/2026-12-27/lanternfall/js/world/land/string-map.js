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
// The same number as poly(P, x, z), to the last digit, twenty times quicker: an outline is asked for some hundred thousand times while the country is built. Each field of S metres knows, from its first asking on, the pieces that can be the nearest to a place in it, and whether it lies on one side as a whole
export const quick=(P,S)=>{const N=P.length,X=new Float64Array(N),Z=new Float64Array(N),EX=new Float64Array(N),EZ=new Float64Array(N),W=new Float64Array(N),T=new Array(16384),R=S*.70711+.01;for(let i=0,j=N-1;i<N;j=i++){X[i]=P[i][0];Z[i]=P[i][1];EX[i]=P[j][0]-X[i];EZ[i]=P[j][1]-Z[i];W[i]=EX[i]*EX[i]+EZ[i]*EZ[i]+1e-9;}
 const off=(i,x,z)=>{const wx=x-X[i],wz=z-Z[i],t=clamp((wx*EX[i]+wz*EZ[i])/W[i]),bx=wx-EX[i]*t,bz=wz-EZ[i]*t;return bx*bx+bz*bz;},field=(i,j)=>{const x=(i+.5)*S,z=(j+.5)*S,D=poly(P,x,z),far=Math.pow(Math.abs(D)+2*R,2),l=[];for(let k=0;k<N;k++)if(off(k,x,z)<=far)l.push(k);return{l,side:Math.abs(D)>R?Math.sign(D):0};};
 return(x,z)=>{const i=Math.floor(x/S),j=Math.floor(z/S);if(!(i>=-64&&i<64&&j>=-64&&j<64))return poly(P,x,z);const q=(i+64)*128+j+64,f=T[q]||(T[q]=field(i,j)),l=f.l;let d=1e9;for(let k=0;k<l.length;k++){const e=off(l[k],x,z);if(e<d)d=e;}let s=-f.side;
  if(!s){s=1;for(let i=0,j=N-1;i<N;j=i++){const a=z>=Z[i];if(a!==z<Z[j])continue;if(a===EX[i]*(z-Z[i])>EZ[i]*(x-X[i]))s=-s;}}return -s*Math.sqrt(d);};};
export const body=quick(OUT,16);
export const RIM=-14,TOP=4,THICK=8,DUNE=-28,FLOOR=-62;
export const wood=(x,z,d=body(x,z))=>{const t=clamp(d/84);return RIM+(TOP-RIM)*(1-Math.pow(1-t,2.1))-3*Math.exp(-Math.pow((d-9)/6,2))+ (d<4?-smooth(4,0,d)*2:0);}; // with the channel along the rim
// SCOOP: the wind has dug the dust away from the mended side, along the line of the sun, so that the light can reach it
const SX=.3746,SZ=-.9272; // the way the light runs, and with it the wind: over the ground from the sun's side to the far one
const scoop=(x,z)=>{if(z<190||x>60)return 99;const dx=x+86,dz=z-258,u=-(dx*SX+dz*SZ),v=Math.abs(dx*-SZ+dz*SX);return u<-30?99:-41+Math.max(0,u-8)*.13+Math.pow(Math.max(0,v-17)*.048,2)*9;};
// two slopes that meet: k 0 gives an edge like a knife, more draws it round
const meet=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0);return Math.min(a,b)-(k?h*h/(4*k):0);};
// One train of dunes. len: metres from crest to crest, k: how round the crest. The windward side is long and full, the lee side falls at 32 degrees: steeper than the sun stands, so every crest is an edge between light and shade
const train=(x,z,len,high,k,seed)=>{const l=x*SX+z*SZ,c=x*-SZ+z*SX,w=1.7/len;
 const ph=l/len+1.9*(vn(c*w*.42+seed,l*w*.13)-.5)+.5*(vn(c*w*1.3+seed*3,l*w*.3+9)-.5)+7,f=ph-Math.floor(ph),h=high*(.22+1.05*smooth(.18,.80,vn(l*w*.5+seed*5,c*w*.36)));
 return meet(h*f*f*(1.9-.9*f)*1.18,(1-f)*len*.60,k);};
export const setBody=f=>{near0=f;};let near0=null; // string.js hands in its grid of the outline, a hundred times quicker
// d: metres outside the wood
export const dunes0=(x,z,d=-(near0||body)(x,z))=>{const open=smooth(4,54,d);let y=-38+9*(fbm(x*.0062+3,z*.0062,3)-.44)+train(x,z,96,15.5,.35,3)*(.25+.75*open)+train(x*.94+z*.34,z*.94-x*.34,39,3.4,.2,11)*open;
 if(d<60){ /* what the wind does at the foot of the wood: a ramp of dust on the side it comes from, uneven, up to the rim in places, and a trough in the lee with a tail of dust behind it */const n=near0||body,e=5,a=n(x-e,z)-n(x+e,z),b=n(x,z-e)-n(x,z+e),l=Math.hypot(a,b)||1,face=-(a*SX+b*SZ)/l,v=vn(x*.021+40,z*.021),up=smooth(-.15,.75,face)*(.35+.65*smooth(.28,.62,v));
  y=lerp(y,Math.max(y,-15.2-5.5*vn(x*.05,z*.05+7)-.05*d),up*Math.exp(-Math.max(0,d-2)/(15+20*v)));y-=5*smooth(.2,-.7,face)*Math.exp(-Math.pow((d-9)/9,2));}
 if(z>262&&Math.abs(x)<60)y=Math.max(y,-24.5-Math.pow(Math.max(0,Math.hypot(x,(z-292)*.8)-16)*.075,2)*8); /* the mound over the button, or the first tunnel would lie open */
 if(x>150&&z>-262){const w=232-(z+235)*.135-x,q=Math.abs(w)/(w>0?44:30);if(q<1)y=Math.max(y,lerp(y,-9.5-3.4*vn(z*.03,5),.74*(1-q)*(1-q)*(1+2*q)*smooth(-262,-240,z)*smooth(214,190,z)*smooth(.3,.6,vn(z*.017+3,2))));} /* and against the bow */
 return y;};
// Wind ripples as large as the volume can carry: 13 m apart, a hand high beside the ship, strong where the slope looks into the wind
export const ripples=(x,z,d)=>{const l=x*SX+z*SZ,c=x*-SZ+z*SX,p=l/12.6+1.5*vn(c*.021,l*.013+4)+.35*vn(c*.07+5,l*.05),f=p-Math.floor(p);return(.62*(f<.68?f/.68:(1-f)/.32)-.31)*smooth(.30,.62,vn(x*.014+7,z*.014))*smooth(6,26,d);};
export const dunes=(x,z,d)=>Math.min(dunes0(x,z,d),scoop(x,z));
// f-holes: distance to the slot, negative inside. s: -1 west, 1 east
export const F=(x,z)=>{const s=x<0?-1:1,u=x*s,q=z-70;let d=1e9;const c=u2=>58+6*Math.sin(u2/52*1.35);for(let k=-10;k<=10;k++){const a=k/10*40;d=Math.min(d,Math.hypot(u-c(a)-0,q-a)-lerp(10.5,8.5,Math.abs(k)/10));}d=Math.min(d,Math.hypot(u-48,q+44)-11,Math.hypot(u-70,q-46)-14);for(const e of[-1,1])d=Math.min(d,Math.hypot(u-60,q-e*0)-11.5);return d;};
export const BR={z:70,base:2,top:90,heart:40};
// inside the outline of the bridge, looked at along z: [x, y] -> metres of wood (positive solid)
// Half of it, from the foot round to the shoulder: a toe, an ankle, a leg that opens into a wing, the bay beside the heart, the horn over it, the flank. A point said twice is a corner
const BH=[[22,-3],[22,-3],[42,-3],[42,-3],[43.4,.6],[42.4,3],[38,4.8],[34.6,7.2],[32.2,10.8],[31.7,15.2],[33,19.4],[35.4,22.8],[37.9,26.3],[38.4,28.8],[36.8,29.9],[32.6,28.4],[27.6,27.4],[23.2,29.2],[20.5,33.2],[19.7,38],[20.5,42.8],[23.2,46.6],[27.4,48.4],[31.2,47.4],[33.8,45.3],[35.8,45.6],[36.7,48.6],[36.6,55],[35.2,62],[33.2,69],[31.6,75],[30.4,78.4],[28.2,80.6]],BO=(()=>{const p=[],n=BH.length;for(let i=0;i<n-1;i++){const b=BH[i],c=BH[i+1];if(b===c||b[0]===c[0]&&b[1]===c[1])continue;const w=(q,o)=>q&&(q[0]!==o[0]||q[1]!==o[1])?q:o,a=w(BH[i-1],b),d=w(BH[i+2],c);for(let k=0;k<5;k++){const t=k/5;p.push([cr(a[0],b[0],c[0],d[0],t),cr(a[1],b[1],c[1],d[1],t)]);}}for(let x=28.2;x>.5;x-=3.13)p.push([x,BR.top-8*(x/27)*(x/27)-.7*smooth(25,28.2,x)]);return[...p,[0,BR.top],...p.reverse().map(([x,y])=>[-x,y])];})();
const flank=quick(BO,6);
export const bridge=(x,y)=>{const a=Math.abs(x);let d=flank(a,y);
 const arch=1-Math.hypot(a/22,(y-BR.base)/15);if(y<20)d=Math.min(d,(y>BR.base?-arch:(a-22)/18)*18);                              // the low arch between the feet
 const hx=a/10.6,hy=(y-BR.heart)/10.2;const heart=Math.pow(hx*hx+hy*hy-1,3)-hx*hx*hy*hy*hy;return Math.min(d,heart>0?Math.min(6,Math.cbrt(heart)*8):-3);}; // the heart
export const bridgeHalf=y=>lerp(4.4,2.6,clamp((y-6)/78)); // half its thickness: a bridge thins toward the strings
// The tailpiece, from its broad end by the bridge down to the button: half its width, the middle of its upper face (it is arched, its sides lie lower), and how far down it goes
export const tail=z=>{const t=clamp((z-152)/110);return{half:lerp(27.5,13.5,Math.pow(t,.82))+1.6*smooth(.16,0,t)-2.2*smooth(.94,1,t),top:lerp(47,10,t),low:lerp(37,0.5,t)};};
export const PEGS=[[1,-242],[-1,-248],[1,-256],[-1,-262]]; // which side, z. They lie at y 8 from the pegbox out to 57
// The scroll, looked at from the side along x: a band that rolls in by nine metres a turn, from underneath, round the back, over the top. r: metres from its eye (y 26, z -290)
const turn=(y,z)=>{const t=-.25-Math.atan2(y-26,z+290)/6.28318;return t-Math.floor(t);};
export const scroll=(z,y)=>32-9*turn(y,z)-Math.hypot(y-26,z+290);
// half its width: every turn stands out further than the one outside it, as on the real thing
export const scrollWide=(r,y,z)=>9.5+2.8*Math.max(0,Math.floor((32-9*turn(y,z)-r)/9));
// The rain cup: a black bowl, its foot in the wood. cup(r): the height of its inside
export const CUP={x:86,z:222,r:27,top:10,water:6.2};export const cup=r=>r>24.2?CUP.top:CUP.top-6*(1-Math.pow(r/24.2,2.6));
// The crack: metres into it, below 0 in the wood. It follows the grain, wide where the way goes through, and runs out in two points
export const crack=(x,z)=>{const t=z-166,a=Math.abs(t),w=a<24?8.6+.9*Math.sin(z*.23)*Math.sin(z*.61+1):8.6*(1-(a-24)/(t<0?22:46)),c=-52+1.1*Math.sin(z*.13+1)*smooth(10,34,a);return Math.min(w-Math.abs(x-c),(t<0?46:70)-a);};
export const nut=[0,20,-222],strX=[-15,-5,5,15],strN=[-7.5,-2.5,2.5,7.5];
export const string=(i,t)=>[lerp(strX[i],strN[i],t),lerp(BR.top-1-(i===0||i===3?2.4:0),nut[1]+1.5,t),lerp(70,-222,t)];
export const board=z=>{const t=clamp((-10-z)/212);return{half:lerp(20,13,t),top:lerp(62,19,t),th:7};}; // the fingerboard, z -10 .. -262
export const SUN=[20,15,12,9.6,4.5],AZ=22;export const sunDir=e=>{const r=e*Math.PI/180,a=AZ*Math.PI/180;return[-Math.sin(a)*Math.cos(r),Math.sin(r),Math.cos(a)*Math.cos(r)];};
export const HILL={x:66,z:-94,l:32,w:24,h:30};
// the sleeping moth: a steep face toward the bridge, a ridge that sinks away from it. u along the light, v across
export const hill=(x,z)=>{const a=AZ*Math.PI/180,dx=x-HILL.x,dz=z-HILL.z,u=dx*Math.sin(a)-dz*Math.cos(a),v=dx*Math.cos(a)+dz*Math.sin(a);if(u<-HILL.l||u>HILL.l)return-1;const t=(u+HILL.l)/(2*HILL.l),top=HILL.h*(smooth(0,.16,t)*(1-.62*smooth(.2,1,t)))*(1-smooth(.94,1,t)*.5),w=HILL.w*(1-.45*t);const q=1-Math.abs(v)/w;return q>0?top*Math.min(1,q*4):-1;};
export const ground=(x,z)=>body(x,z)>0?wood(x,z):dunes(x,z);
export const PLACES={button:[0,-44,262],belly:[0,-34,60],west:[-58,8,70],bridge:[0,42,70],grove:[-66,12,-60],cup:[-78,8,205],page:[84,14,190],post:[34,-36,48],pegs:[0,36,-300],bow:[215,-12,20],rosin:[-212,-8,110],hill:[75,12,-95]};

// Far off: great slow dunes, and to the west the same stone as in the canyon, standing about as tables. r: metres from the middle
export const far=(x,z,r,y)=>{const k=smooth(400,800,r);y=lerp(y,-34+22*(fbm(x*.0021+5,z*.0021,3)-.45)*(1+r/1400)+train(x,z,235,30,7,21)*(.7+.3*smooth(600,1500,r)),k);
 const w=mesaLand(x,z);if(w>0){const e=26*(vn(x*.019,z*.019)-.5)+78*(vn(x*.0068+3,z*.0068)-.5);let t=-1e9;for(const m of MESAS){const q=Math.hypot((x-m[0])*m[5]+(z-m[1])*m[6],((z-m[1])*m[5]-(x-m[0])*m[6])*m[4])+e*(m[2]/110)-m[2];if(q>m[3]*2)continue;const f=q/m[3],h=m[3]*(f<0?1+f*.04:f<.15?1-2.4*f:f<.30?.64-.2*(f-.15):f<.42?.61-2.3*(f-.30):.334*Math.pow(1-Math.min(1,(f-.42)/1.1),1.7));t=Math.max(t,h);}if(t>0)y=Math.max(y,-30+t*w);}return y;};
// how much of a place belongs to the stone in the far west
export const mesaLand=(x,z)=>x>-420?0:smooth(1.25,1.0,Math.abs(z-60)/-x);
// x, z, radius of the top, height, how narrow, the way it lies
export const MESAS=[[-760,-250,92,104,1.5,.5],[-900,130,120,132,1.25,-.3],[-1180,-120,64,150,1,.0],[-690,420,60,78,1.3,1.1],[-1240,420,170,118,1.5,.2],[-1500,-620,210,150,1.3,-.5],[-1650,120,140,190,1.2,.6],[-1010,760,110,120,1.4,.9],[-1880,-240,120,170,1,.3],[-1960,700,240,160,1.4,.1],[-560,40,34,58,1.1,.4],[-1000,-560,80,96,1.7,-.9]].map(m=>[m[0],m[1],m[2],m[3],m[4],Math.cos(m[5]),Math.sin(m[5])]);

// THE STONE COUNTRY, west of the wood: a table of layered rock with a canyon in it, a crater that breathes. Heights only, but for the arch and the cave
export const CANYON=[[-150,238],[-184,206],[-206,160],[-214,110],[-226,58],[-214,4],[-186,-44],[-150,-84]];
const near=(x,z)=>{let d=1e9,run=0,at=0;for(let i=0;i<CANYON.length-1;i++){const p=CANYON[i],q=CANYON[i+1],dx=q[0]-p[0],dz=q[1]-p[1],t=clamp(((x-p[0])*dx+(z-p[1])*dz)/(dx*dx+dz*dz)),e=Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t);if(e<d){d=e;at=(i+t)/(CANYON.length-1);}}return[d,at];};
export const CRATER={x:-152,z:14,r:24};
export const stone=(x,z,y0)=>{ // y0: the dust without it
 if(x>-112||x<-342||z<-205||z>345)return y0;const w=4*(vn(x*.045+9,z*.045)-.5)+7*(vn(x*.016,z*.016+4)-.5),[d,at]=near(x+w,z+w*.6);
 const table=smooth(112,78,d+w*2)*smooth(-112,-140,x);let y=y0+table*Math.max(0,-13+5*vn(x*.02,z*.02+30)-y0);                 // the table: flat, sixty metres to each side of the canyon
 const ends=smooth(0,.10,at)*smooth(1,.90,at),k=d/18;y=lerp(y,Math.min(y,-56+3*vn(x*.05,z*.05)),ends*(1-(smooth(.62,.96,k)*.55+smooth(1.06,1.24,k)*.45)));
 {const q=Math.hypot(x-CRATER.x,z-CRATER.z)/CRATER.r;if(q<2)y=q<1?lerp(-36,-11,smooth(.35,1,q)):Math.max(y,lerp(y,-11,Math.exp(-(q-1)*4)*smooth(2,1.6,q)));}
 return y;};
