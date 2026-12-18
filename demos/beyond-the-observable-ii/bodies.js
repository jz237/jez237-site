// Planet material: equirectangular albedo, local relief, moving weather and ring shadows.
import {meshData,T,V,C,put,sphere,group,loop,curve,place,tube,shader,vertex,surface,vary,texture,U,addBlend,over,flat,gleam,beads,smooth,mix,sat,bump,rng,sin,cos,pi,tau,pow,sqrt,max,min,instances} from './matter.js'
export const bands=`
float bands(float r){
 float a=sp(1.126,1.22,r)*sp(2.315,2.292,r);
 float aa=max(.00004,fwidth(r));
 float q=.715+(n2(vec2(142.*r,6.7))-.5)*.28*sp(.013,.002,aa)+(n2(vec2(540.*r,9.))-.5)*.21*sp(.0041,.0008,aa);
 q+=.2*(n2(vec2(1560.*r,5.))-.5)*sp(.00124,.00032,aa);
 q+=.096*sin(860.*r)*sp(.005,.001,aa);
 q+=.073*sin(43.*r+3.7*n2(vec2(r*16.,.46)));
 q*=1.-.96*gate(1.913,1.922,1.98,1.989,r);
 q*=1.-.79*gate(2.234,2.236,2.246,2.25,r);
 q*=1.-.60*gate(1.473,1.481,1.523,1.53,r);
 q*=1.-.48*gate(1.32,1.324,1.361,1.37,r);
 q*=.18+.80*sp(1.39,1.44,r)-.28*sp(1.983,2.,r);
 return a*q+.27*ringBand(r,2.35,.003)+.17*ringBand(r,2.41,.002);
}
`
const ringMath='float ringBand(float r,float c,float d){float a=fwidth(r);return (1.-sp(d*.4,d+a*.77,abs(r-c)))*min(1.,d/max(.00002,a));}'+bands
const types=['rock','saturn','earth','moon','mars','jupiter','ice','lava','ocean','city','dark','metal','titan','void']
const palette={
 saturn:[0xffdead,0x9ec4ee],jupiter:[0xffdfb4,0xfcd9af],moon:[0xb3aa9d,0],mars:[0xeda17a,0xff9665],
 earth:[0xf1f8ff,0x509fff],rock:[0xab9788,0],ice:[0xb9d2dc,0x94d5fa],lava:[0xffc67e,0xff942d],ocean:[0x0e5f72,0x74cdff],city:[0xc28569,0xc6a1df],metal:[0x74788e,0xf1c689],titan:[0xd4762d,0xff8c32],dark:[0x1c2d39,0x54b5ae],void:[0x010102,0]}
const planetHeader=ringMath+`
uniform int kind;
uniform vec3 albedo,atm,center;
uniform float radius,fill,rim,cloudTime,weather,hasMap,flash,bio,ringed,custom,interior;
uniform sampler2D mapA,mapB,mapC;
`
const planetFS=`
 vec3 d=normalize(p),q=normalize(wp-center);vec2 uv=tc;
 vec3 surf=albedo;vec3 glow=vec3(0.);float lit=1.,specular=.0;
 vec3 fpos=d*12.;float edge=1.-abs(dot(N,V));
 if(interior>.5){N*=-1.;nd=dot(N,L);}
 float n=n3(fpos*3.);
 if(kind==1||kind==5){
   vec3 g=vec3(d.x,d.y*6.,d.z)*4.;
   float turbulence=fb(g+vec3(2.*cloudTime,0.,0.));
   float swirl=n3(g*3.+vec3(turbulence*4.,.0,0.));
   vec2 coord=uv+vec2(.001*sec*sin(uv.y*37.),.002*(swirl-.5)+.004*(turbulence-.5))*weather;
   vec3 map=texture2D(mapA,coord).rgb;
   surf=pow(map,vec3(2.1));
   float lat=uv.y*215.+3.*turbulence+.37*swirl;
   float ribbons=.95+.14*cos(.24*lat)+.055*sin(lat)+.037*cos(lat*4.)+.28*(swirl-.5);
   surf*=ribbons*albedo*(kind==1?.96:1.36);
   if(kind==1){
     // High-altitude ribbons stretch in longitude. Fine structure fades
     // into the lower mip scale as the projected limb becomes subpixel.
     float z=sp(.88,.66,abs(d.y));
     float footprint=max(length(dFdy(d)),length(dFdx(d)));
     float sharp=sp(.009,.001,footprint);
     float shear=sin(d.y*66.+.6*turbulence+cloudTime*.28);
     vec3 cell=vec3(d.x,d.y*5.7,d.z)*28.;
     cell.xz=rot((.092+.048*shear)*cloudTime)*cell.xz;
     float flow=fb(cell+1.73*swirl+.23*n3(d*65.));
     float lace=n3(cell*2.13+2.67*flow);
     float strip=sin(d.y*432.+4.7*flow+.56*lace+.34*sin(181.*d.y+shear));
     float storm=length(vec2((fract(uv.x+.265)-.5)*8.2,(d.y-.235)*5.3));
     float gust=exp(-5.4*storm)*(.6+.4*swirl);
     surf*=1.+(.17*(flow-.46)+.069*strip+.085*(lace-.5))*sharp;
     surf+=vec3(.46,.36,.24)*gust*sharp;
     surf*=mix(vec3(.965,.91,.82),vec3(1.,1.02,1.11),sp(.43,.64,flow+.041*strip));

     surf=mix(vec3(.062,.15,.19),surf,z*.95);
     surf=mix(surf,surf.bgr*vec3(.41,.62,.75),sp(.42,.95,abs(d.y))*.64);
     surf+=.033*vec3(.72,.84,1.)*(.4+swirl);surf*=mix(vec3(.66,.85,1.),vec3(1.),.55+.43*sin(40.*d.y+.39*turbulence));
   }else{
     vec2 storm=vec2((fract(uv.x-custom+.5)-.5)*12.,(uv.y-.386)*24.);
     float r=length(storm);
     storm=rot(4.*exp(-1.8*r)-cloudTime*1.3)*storm;
     float s=fb(vec3(storm*8.,cloudTime));
     float cover=sp(1.04,.68,r+s*.18);
     surf=mix(surf,vec3(.77,.235,.095)*(.33+s*.6+.27*sin(36.*r+8.*s)),cover);
     float plume=fb(vec3(storm.x*38.,storm.y*8.,cloudTime*.27)+2.4*s);
     surf*=.61+.45*plume+.23*n3(d*565.+swirl);
     surf+=vec3(.44,.24,.16)*pow(sp(.38,.84,plume),2.)*cover;
   }
   float lightning=sp(.45,.85,n3(d*42.+vec3(5.,sec*.5,2.)))*flash*exp(-31.*length(d-vec3(.072,.31,.947)));
   glow+=vec3(.42,.59,1.)*lightning*sp(.4,-.12,nd);
 }else if(kind==2){
   // Keep the mapped coasts. On approach, resolve the narrow changes in
   // water depth and winds; stop before their frequency exceeds the pixel.
   float pixel=max(length(dFdx(d)),length(dFdy(d)));
   float sharp=sp(.0036,.00065,pixel),fine=sp(.00125,.00022,pixel);
   vec3 land=texture2D(mapA,uv).rgb;
   vec3 region=textureLod(mapA,uv,2.).rgb;
   land=clamp(land+.63*sharp*(land-region),0.,1.);
   float sea=sp(.015,.128,land.b-land.r);
   float small=n3(d*1410.+.7*n3(d*330.));
   float moss=fb(d*371.+n3(d*78.)*3.7);
   vec3 ground=pow(land,vec3(1.94))*1.52;
   ground*=1.+(1.-sea)*(.75*sharp*(moss-.49)+.41*fine*(small-.5));
   ground*=mix(vec3(1.),vec3(.48,.76,.72),sea);
   // Project the view and sunlight onto an upper weather deck. At sunrise
   // a cloud can still be illuminated over ground far inside the shadow.
   vec3 east=normalize(vec3(q.z,.00001,-q.x)),north=cross(q,east);
   vec2 proj=vec2(1./(TAU*max(.18,length(q.xz))),1./PI);
   vec2 ray=vec2(dot(V,east),dot(V,north))*(.00184/max(.126,dot(V,N)));
   vec2 sunOffset=vec2(dot(L,east),dot(L,north))*(.0024/max(.10,nd));
   vec2 deck=uv+proj*ray;
   vec2 wind=vec2(.0036*cloudTime,.00053*sin(61.*d.y+cloudTime));
   vec2 coord=deck+wind;
   vec2 x=coord*vec2(736.,368.);
   vec2 drift=vec2(f2(x*.71),f2(x*.93+19.))-.5;
   float layer=texture2D(mapC,coord+drift*.00193).r;
   float sh=texture2D(mapC,uv+wind+sunOffset*proj).r;
   // Reconstructed tropical cyclone in the eastern Pacific. Its cellular
   // eyewall, narrow trailing bands and cirrus outflow move at different rates.
   vec2 xy=(deck-vec2(.1983,.5799))*vec2(6.09,PI);
   vec2 shear=xy*vec2(.93,1.16);
   shear.y+=.21*xy.x-.0031*sin(.32*sec);
   float r=length(shear),turn=atan(shear.y,shear.x+.000001);
   float core=sp(.102,.033,r);
   float spin=turn+3.5*log(r+.011)-cloudTime*.84;
   vec2 windward=rot(cloudTime*.19-11.*r)*shear;
   float towers=fb(vec3(windward*179.,sec*.047)+vec3(drift*1.02,0.));
   float outflow=f2(49.*rot(-spin+turn)*xy+drift*.47);
   float band=sin(spin*2.+3.7*towers+sin(spin+turn)+outflow*1.9);
   float sweep=sp(-.52,.89,band)*sp(.096,.024,r);
   float eye=sp(.002,.0041,r+.0023*(towers-.49));
   float wall=sp(.041,.010,r)*eye;
   float storm=eye*(.095+.49*sweep+.32*towers+.72*(outflow-.49))+.55*wall;
   layer=mix(layer,storm,core);
   vec2 h=x+drift*.79;
   float air=f2(h*2.62);
   float ridges=f2(h*6.56+air);
   float grain=n2(h*24.3+ridges);
   float cv=layer+(.31*sharp*(air-.5)+.24*sharp*(ridges-.5)+.175*fine*(grain-.5))*sp(.008,.117,layer);
   float cloud=sp(.084,.75,cv)*weather;
   float cloudLit=clamp(.81+.56*sharp*(ridges-.49)+.28*fine*(grain-.5)+.25*(cv-sh),.43,1.24);
   float shade=sp(.04,.83,sh)*(.33+.39*sp(.52,.08,nd));
   vec3 cover=vec3(.93,1.04,1.18)*cloudLit;
   surf=mix(ground*(1.-shade),cover,cloud);
   specular=sea*(1.-cloud)*1.56*(.68+.6*moss);
   vec3 cities=texture2D(mapB,uv).rgb;
   float warm=sp(.04,-.17,nd);
   float scatter=sp(.09,-.04,nd)*sp(-.135,-.021,nd);
   float dots=.58+.94*small*small;
   glow+=pow(cities,vec3(1.81))*vec3(2.76,1.65,.84)*warm*(1.-.72*cloud)*mix(1.,dots,fine);
   glow+=vec3(1.,.32,.108)*cloud*scatter*cloudLit*.23;
   glow+=vec3(.013,.071,.151)*sp(-.18,.19,nd)*(.16+.79*edge*edge);
   float cells=sp(.64,.89,n3(d*8.+sec*.12));
   glow+=vec3(.62,.74,1.)*sp(.30,-.19,nd)*cloud*flash*(cells*cells*cells+core*sweep*.34);
   float y=abs(d.y)-.887-.035*sin(d.z*9.+sec*.03)-.04*fb(d*6.+cloudTime*.06);
   glow+=vec3(.014,.66,.45)*exp(-58.*abs(y))*(.24+.76*n3(d*85.+sec*.42))*sp(.0,-.6,nd);
 }else if(kind==12){
   float cloud=fb(d*vec3(4.,18.,4.)+cloudTime*.12);
   float sea=sp(.48,.6,fb(d*4.+vec3(0.,2.,0.))+.15*n);
   surf=mix(albedo*(.5+cloud),vec3(.041,.027,.021),sea*custom);
   specular=2.2*sea;
 }else if(kind==9){
   float v=fb(d*4.+2.3),noise=n3(d*97.);
   vec2 grid=uv*vec2(1390.,831.);
   float detailA=step(.64,hash(floor(grid)))*(.55+.45*n);
   float lanes=pow(1.-abs(sin(uv.y*220.+n3(d*9.)*3.+uv.x*98.)),5.);
   float towns=sp(.42,.62,v+.085*n);
   float zone=fract(floor(uv.x*29.+floor(uv.y*19.)*.13)/29.+.52);
   float power=sp(.044,.14,abs(zone-.13-.76*sp(.24,.84,k)));
   float light=(.021+.979*power)*sp(.015,.084,fract(uv.x*5.-sec*.013+.02*noise))*bio;
   surf=vec3(.024,.042,.056)*(.61+v);
   glow+=mix(vec3(.085,.31,.52),albedo*1.72,sp(.36,.60,v))*light*(towns*(detailA+.13*noise)+lanes*(.15+.43*noise));
   specular=.31;
 }else if(kind==8||kind==10){
   float tide=fb(d*8.+cloudTime*.09);
   float streak=n3(d*146.+sec*.05);
   surf=albedo*(.41+.55*tide+.13*streak);specular=1.35;
   float r=length(d-vec3(.22,.052,.97));
   float wave=exp(-16.*abs(r-custom+.03*tide))+.024*sp(.48,.78,tide);
   glow+=vec3(.06,.87,.84)*wave*(.33+.91*streak)*bio;
   if(kind==10){
     float algae=sp(.41,.66,fb(d*43.+cloudTime*.17)+streak*.12);
     float trail=sp(-.25,.0,custom-r)*exp(-.95*abs(r-custom));
     glow+=vec3(.008,.22,.59)*algae*trail*bio*(.16+.9*streak);
   }
 }else if(kind==11){
   vec2 grid=vec2(170.,79.)*uv;
   vec2 g=fract(grid);
   float panel=hash(floor(grid));
   surf=albedo*(.4+panel*.65)*(.54+sp(.0,.09,min(g.x,g.y))*.46);
   glow+=vec3(.91,.39,.11)*step(.94,panel)*step(.75,g.y);
   specular=1.4;
 }else if(kind==13){
   surf=vec3(0.);
 }else{
   vec3 map=texture2D(mapA,uv).rgb;
   float mineral=fb(fpos+.38*n);
   float f=n3(d*142.)*.16+n3(d*360.)*.045+mineral;
   float h=hasMap>.5?dot(map,vec3(.45,.4,.15))+.074*f:f;
   surf=hasMap>.5?pow(map,vec3(1.93))*1.28:albedo*(.22+.94*f);
   if(kind==4)surf*=vec3(1.4,.93,.61);
   if(kind==6){
     float crack=abs(sin(dot(d,vec3(13.,7.,5.))+fb(d*4.)*2.));
     float crack2=abs(sin(dot(d,vec3(-8.,16.,12.))+fb(d*12.)*.71));
     float g=exp(-68.*min(crack,crack2));h-=g*.05;
     surf*=vec3(.66,.84,1.)*(1.-g*.86);specular=.33;
   }
   if(kind==7){
     float hot=sp(.69,.82,mineral+.17*n);
     surf=mix(vec3(.26,.16,.068),albedo,sp(.24,.62,f))*(1.-hot);
     glow+=vec3(2.8,.45,.012)*hot*hot*bio;
   }
   vec3 dx=dFdx(wp),dy=dFdy(wp),rx=cross(dy,N),ry=cross(N,dx);
   float det=dot(dx,rx);
   vec3 grad=(rx*dFdx(h)+ry*dFdy(h))*sign(det);
   N=normalize(N*max(abs(det),1.e-10)-grad*radius*.0053);
   nd=dot(N,L);
 }
 if(ringed>.5&&q.y*L.y<0.){
   vec3 hit=q-L*(q.y/L.y);
   lit=1.-sat(bands(length(hit.xz)))*.91;
 }
 float wrap=kind==1||kind==5||kind==12?.11:.08;
 float diffuse=pow(max(0.,(nd+wrap)/(1.+wrap)),.79);
 vec3 env=vec3(.24,.45,.81)*fill*(.42+.43*max(.0,N.y)+.22*sp(-.5,.06,nd))+.004;
 float sunset=sp(.24,-.06,nd)*sp(-.22,.04,nd);
 vec3 day=mix(vec3(1.05,1.015,.96),vec3(1.1,.56,.21),sunset*.6);
 c=surf*(env+day*(1.34*diffuse*lit));
 c+=specular*(spec(N,L,V,230.)+.095*spec(N,L,V,26.))*day*lit*sp(-.07,.12,nd);
 float rimSun=pow(sat(dot(-V,L)),7.);
 c+=atm*(pow(edge,3.)*.43+pow(edge,11.)*1.21)*rim*(.023+sp(-.31,.49,nd)*(.62+rimSun*1.7));
 c+=glow;
`
export function planet(w,parent,r,kind,x=0,y=0,z=0,opt={}){
 const entry=palette[kind]||palette.rock
 const data=['earth','moon','jupiter','saturn','mars'].includes(kind)?kind:'stars'
 let a={kind:U(types.indexOf(kind)),albedo:U(C(opt.color??entry[0])),atm:U(C(opt.air??entry[1])),center:U(V(x,y,z)),radius:U(r),flatten:U(opt.flatten??1),fill:U(opt.fill??.13),rim:U(opt.rim??.86),ringed:U(opt.ring?1:0),interior:U(opt.inside?1:0),flash:U(0),custom:U(opt.custom??.68),bio:U(opt.bio??1),weather:U(opt.weather??1),cloudTime:U(0),hasMap:U(data==='stars'?0:1),mapA:U(texture(data)),mapB:U(texture(kind==='earth'?'night':'stars')),mapC:U(texture(kind==='earth'?'clouds':'stars'))}
 const m=shader(w,vertex(),vary+planetHeader+'void main(){vec3 c=vec3(0.);vec3 N=normalize(wn),V=normalize(cameraPosition-wp),L=normalize(sun);float nd=dot(N,L);'+planetFS+'gl_FragColor=vec4(max(c,vec3(0.)),1.);}',a,{side:opt.inside?T.BackSide:T.FrontSide})
 let obj=put(parent,sphere(r,opt.q||(kind==='saturn'||kind==='earth'?208:144)),m,x,y,z);obj.fx=a
 if(!opt.inside)w.solids.push([obj,r])
 let start=opt.angle||0
 w.step((u,t,s)=>{a.cloudTime.value=s*.1;obj.rotation.y=start+(opt.spin??.009)*s;obj.getWorldPosition(a.center.value)})
 if((opt.air??entry[1])&&!opt.inside&&opt.halo!==false){
  let halo=surface(w,`
   vec3 squash=vec3(1.,1./flatten,1.);float a=length(cross(normalize((wp-cameraPosition)*squash),(center-cameraPosition)*squash))/radius;
   float gl=sp(.998,1.004,a)*exp(-max(0.,a-1.)*56.);
   vec3 dir=normalize(wp-cameraPosition);
   vec3 edge=normalize(cameraPosition-center-dir*dot(dir,cameraPosition-center));
   c=atm*rim*(.016+.57*sp(-.3,.87,dot(edge,L)))*gl;`,a,{...addBlend,side:T.BackSide},'','uniform vec3 atm,center;uniform float radius,rim,flatten;')
  put(obj,sphere(r*1.105,112),halo)
 }
 return obj
}
export function rings(w,parent,r,opts={}){
 const m=surface(w,`
 float dist=length(p.xy)/rad;
 float density=bands(dist);
 if(density<.006)discard;
 vec3 v=wp-origin;
 float axis=dot(v,L);
 float shadow=1.-sp(.96,1.014,length(v-L*axis)/rad);
 float d=axis<0.?1.-shadow*.91:1.;
 float f=pow(max(.0,dot(-V,L)),8.);
 float incidence=abs(dot(N,V));
 vec3 tanA=mix(vec3(.23,.19,.16),vec3(.79,.65,.53),sp(1.35,1.89,dist));
 tanA=mix(tanA,vec3(.56,.57,.59),sp(1.94,1.99,dist));
 tanA=mix(vec3(.092,.13,.16),tanA,sp(.13,.76,density));
 float pixel=max(length(dFdx(wp)),length(dFdy(wp)));
 float grain=.5+(n3(wp*8.)-.5)*.68*sp(.17,.019,pixel)+(n3(wp*64.)-.5)*.32*sp(.025,.004,pixel);
 float glitter=(grain-.5)*sp(.034,.002,fwidth(dist))*.29;
 c=tanA*(.39+.58*density+glitter)*d*(.28+1.2*abs(L.y)+.85*f)*power;
 c+=vec3(.92,.47,.21)*flare*exp(-.38*length(wp-flareCenter))*density;
 alpha=clamp(density*(1.16+.24*(1.-incidence)),0.,.98)*sp(.075,1.3,length(wp-cameraPosition));`,
 {rad:U(r),origin:U(V()),power:U(opts.power??1),flare:U(0),flareCenter:U(V())},{...over,side:T.DoubleSide},'',ringMath+'uniform float rad,power,flare; uniform vec3 origin,flareCenter;')
 const mesh=put(parent,new T.RingGeometry(r*1.11,r*2.427,384,1),m);mesh.rotation.x=-pi/2;mesh.renderOrder=-4
 mesh.fx=m.uniforms
 w.step(()=>mesh.getWorldPosition(m.uniforms.origin.value))
 return mesh
}
export function lamp(w,parent,rad,tone=0xffdea3,...pos){
 let a=group(parent,...pos)
 put(a,sphere(rad,48),flat(tone,6));let gl=gleam(w,a,rad*17,tone,1.07,.67)
 gl.renderOrder=6
 a.halo=gl;return a
}
export function rockGeometry(seed=3,div=6,rough=.19,soften=0){
 return meshData("rock"+div,()=>{
 const g=new T.IcosahedronGeometry(1,div),v=g.attributes.position,r=rng(seed)
 let h=r(12),j=r(7),k=r(14)
 const table=Float32Array.from({length:1024},()=>r.pm())
 function noise(x,y,z){
   const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),a=i+37*j+113*k
   x-=i;y-=j;z-=k;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z)
   const row=q=>mix(table[q&1023],table[(q+1)&1023],x)
   return mix(mix(row(a),row(a+37),y),mix(row(a+113),row(a+150),y),z)
 }
 for(let i=0;i<v.count;i++){
  let x=v.getX(i),y=v.getY(i),z=v.getZ(i)
  let a=1.+rough*(.84*noise(2*x+h,2*y+j,2*z+k)+.48*noise(4.5*x+j,4.5*y+k,4.5*z+h)+.28*noise(x*10+k,10*y,10*z+j)+.13*noise(23*x,23*y,23*z)+.06*noise(43*x,43*y,43*z))
  v.setXYZ(i,x*a,y*a,z*a)
 }
 g.computeVertexNormals()
 if(soften>0){
   const a=g.attributes.normal,bank=new Map(),q=V(),keys=[]
   for(let i=0;i<v.count;i++){
     const code=Math.round(v.getX(i)*1e4)+'/'+Math.round(v.getY(i)*1e4)+'/'+Math.round(v.getZ(i)*1e4)
     let n=bank.get(code)
     if(!n){n=V();bank.set(code,n)}
     n.add(q.fromBufferAttribute(a,i));keys.push(n)
   }
   for(let i=0;i<v.count;i++){
     q.fromBufferAttribute(a,i).lerp(keys[i].normalize(),soften).normalize()
     a.setXYZ(i,q.x,q.y,q.z)
   }
 }
 return g
 })
}
export function shardMat(w,ice=true){
 return surface(w,`
 vec3 q=p+vec3(.31,.46,.72);
 float n=fb(q*4.1);
 float ridges=abs(fract((q.y-.7*q.x+.35*q.z+n*.39)*4.)-.5);
 float fracture=exp(-ridges*99.)*sp(.62,.35,n);
 vec3 cell=q*12.;vec3 off=floor(cell);
 float air=sp(.185,.061,length(fract(cell)-.5))*sp(.57,.88,hash(off.xy+off.z));
 float r=n3(q*71.)*.15+fb(q*13.+n);
 vec3 base=mix(vec3(.051,.058,.074),vec3(.43,.5,.54),sp(.29,.93,r));
 base=mix(vec3(.32,.245,.184)*(.25+r),base,ice);
 vec3 key=mix(vec3(.84,.88,1.),vec3(1.,.74,.45),warm);
 vec3 shade=vec3(.029,.046,.086)*(.82+.44*wn.y);
 c=base*(shade+key*pow(max(.0,nd),1.55)*1.2);
 float flaw=abs(n3(q*5.)+.093*fb(q*31.)-.5);
 float cracks=exp(-180.*flaw)*sp(.48,.77,r);
 float depth=exp(-69.*abs(n3(q*6.+.12*V)-.42));
 c+=ice*(.034+pow(fres,4.)*.74+fracture*.48+air*.77+cracks*.51+depth*.16)*(.27+r)*(.018+sp(-.45,1.,nd))*key;
 c+=ice*vec3(.037,.051,.065)*pow(fres,1.34)*(.37+n);
 c+=key*pow(sat(dot(V,reflect(-L,N))),55.)*.63;
 float dustTone=fb(p*38.+.47*r)*.88+.4*fb(p*89.+.3*n);
 c*=tint*(1.-ice*.17)*mix(.44+.84*dustTone,.89+.17*dustTone,ice);
 if(ice<.5)c*=vec3(.74,.77,.82)*(.67+.49*sat(dot(wn,V)));`,{warm:U(0),ice:U(ice?1:0)},{},'','uniform float warm,ice;')
}
export function thunder(s,shift=0){
 let a=(s+shift)%13.8
 return .64*bump(1,1.24,1.32,2,a)+bump(8.1,8.34,8.6,9.4,a)
}
