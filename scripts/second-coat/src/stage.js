import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
export {T}
export const V=(...a)=>new T.Vector3(...a), clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,x)=>a+(b-a)*x, frac=x=>x-Math.floor(x),s=(a,b,x)=>{let u=clamp((x-a)/(b-a)); return u*u*(3-2*u)},tau=Math.PI*2
export function rng(seed=2126){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.025,1400),tex={},U={},animation=[],dates=[]
export const uniform=(name,value)=>U[name]={value}
for(let n of ['year','time','sun','wet','flood','tramX','repair','pull','light','lens','power','layer','brush','old','tube','gold','lampX','inspect','speed','shade','foggy','clean','flash','door','river','shadowOn','focusDist','focusAmount','safety'])uniform(n,0)
uniform('mouse',new T.Vector2(.5,.5))
uniform('pixel',new T.Vector2(1,1))
uniform('cutterX',0)
uniform('van',V(1000,0,0))
uniform('lamp',V())
uniform('touch',new T.Vector4())
uniform('brushAxis',V())
uniform('stockShift',V())
uniform('paintLine',0)
uniform('onLift',0)
uniform('lightDir',V())
uniform('shadowVP',new T.Matrix4())
uniform('shadowTex',null)
uniform('mirror',null)
uniform('refracted',null)
uniform('throughGlass',0)
uniform('waterfront',0)
uniform('windowMap',null)
uniform('riverMap',null)
uniform('inGlass',0)
uniform('inWater',0)
uniform('reflectivity',0)
uniform('skyColor',V())
export function group(parent=scene,x=0,y=0,z=0,ry=0){const g=new T.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);return g}
export function dated(g,a,b=3000){dates.push([g,a,b]);return g}
export function setupTextures(assets){
 let jobs=[]
 for(let [key,url] of Object.entries(assets))jobs.push(new Promise((ok,no)=>{
  let t=tex[key]=new T.TextureLoader().load(url,ok,undefined,no)
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=key.includes('brick')?8:4
 }))
 return Promise.all(jobs)
}
export function canvas(w,h,draw,repeat=false){
 let el=document.createElement('canvas');el.width=w;el.height=h
 draw(el.getContext('2d'),w,h)
 let t=new T.CanvasTexture(el);t.anisotropy=8
 if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping
 return t
}
export function copy(c,str,x,y,w,h,color='#fff',font='700 100px Barlow',align='center'){
 c.save();c.translate(x,y);c.font=font;c.textBaseline='alphabetic';c.textAlign=align
 let m=c.measureText(str);c.scale(w/m.width,h/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));c.fillStyle=color;c.fillText(str,0,0);c.restore()
}
export function label(str,bg='#201d19',fg='#fee2a0',ratio=4,font='700 100px Barlow',margin=.1,border=true){
 return canvas(1024,Math.floor(1024/ratio),(c,w,h)=>{
 if(bg){c.fillStyle=bg;c.fillRect(0,0,w,h)}
 if(border){c.strokeStyle=fg;c.lineWidth=3;c.strokeRect(13,12,w-26,h-24)}
 copy(c,str,w/2,h*.79,w*(1-2*margin),h*.6,fg,font)
 })
}

export const vert=`
attribute vec3 tint;
varying vec3 P,N,C;
varying vec2 st;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 mat3 m=mat3(modelMatrix);
 mat3 co=mat3(cross(m[1],m[2]),cross(m[2],m[0]),cross(m[0],m[1]));
 P=p.xyz;N=normalize(co*normal);C=tint;st=uv;
 gl_Position=projectionMatrix*viewMatrix*p;
}`
export const common=`
varying vec3 P,N,C;
varying vec2 st;
uniform float inGlass,inWater,reflectivity,year,time,sun,wet,flood,tramX,repair,pull,light,lens,layer,brush,old,tube,gold,lampX,inspect,speed,shade,foggy,clean,flash,door,river,shadowOn;
uniform vec2 mouse,pixel;
uniform vec3 lamp,lightDir,skyColor;
uniform float cutterX,waterfront;
uniform vec3 van;
uniform mat4 shadowVP;
uniform sampler2D shadowTex;
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float noise(vec2 p){vec2 b=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(h(b),h(b+vec2(1,0)),u.x),mix(h(b+vec2(0,1)),h(b+vec2(1,1)),u.x),u.y);}
float drop(vec2 p){return 1./(1.+dot(p,p));}
float shadow(vec3 n){
 if(shadowOn<.5)return 1.;
 vec3 q=(shadowVP*vec4(P+n*(.019+waterfront*.013),1.)).xyz*.5+.5;
 if(max(abs(q.x-.5),abs(q.y-.5))>.499)return 1.;
 float k=0.;
 // Integrate a quadratic filter over the texel footprint. The weights go to zero
 // at the window boundary, so slow close-ups do not resolve a hard grid on the skin.
 vec2 f=fract(q.xy*2048.)-.5;
 vec2 w0=(.5-f)*(.5-f)*.5,w2=(.5+f)*(.5+f)*.5,w1=.75-f*f;
 vec3 wx=vec3(w0.x,w1.x,w2.x),wy=vec3(w0.y,w1.y,w2.y);
 vec2 tap=q.xy-f/2048.;
 for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++){
  float z=textureLod(shadowTex,tap+vec2(float(a),float(b))/2048.,0.).r;
  k+=wx[a+1]*wy[b+1]*smoothstep(-.00016,.00007,z-q.z+.000341+waterfront*.000103);
 }
 return k;
}
vec3 fog(vec3 a){
 if(inGlass>.5&&P.z>7.97)discard;
 if(inWater>.5&&P.y<(inWater>1.5?-1.148:flood+.002))discard;
 float d=distance(P,cameraPosition);
 float haze=mix(.0042+wet*.0042+foggy*.002,.00186+wet*.0021,smoothstep(13.,35.,cameraPosition.y));
 // Keep the first few bays of the mills distinct at street level. Haze builds
 // over the freight yard, with the river beyond the foreground structures.
 haze*=mix(1.,.386+.554*smoothstep(30.,172.,d),waterfront);
 // A second band of humidity softens the far bank. The moving ship and
 // the cranes on this bank retain contrast against that layer.
 float veil=smoothstep(239.,405.,-P.z);
 float corridor=waterfront*smoothstep(78.,368.,abs(P.x));
 float v=clean>.5?0.:1.-exp(-pow(d*haze,1.18)-veil*veil*1.32-corridor*3.2);
 return mix(a,skyColor,clamp(v,0.,.998));
}
vec3 normalTex(vec3 n,vec2 uv,vec3 map){
 vec3 dx=dFdx(P),dy=dFdy(P);
 vec2 tx=dFdx(uv),ty=dFdy(uv);
 vec3 u=cross(dy,n),v=cross(n,dx);
 vec3 t=u*tx.x+v*ty.x,b=u*tx.y+v*ty.y;
 float sc=inversesqrt(max(max(dot(t,t),dot(b,b)),1.e-15));
 return normalize(t*(map.x*sc)+b*(map.y*sc)+n*map.z);
}
vec3 warm=vec3(1.,.54,.22);
vec3 lightAt(vec3 n){
 float day=sun;
 float direct=max(dot(n,lightDir),0.)*shadow(n);
 float ground=smoothstep(0.,4.8,P.y);
 float ao=mix(.58,1.,ground)*(.8+.2*n.y);
 vec3 skylight=mix(vec3(.065,.119,.197),vec3(.64,.75,.92),day);
 vec3 lit=skylight*ao+mix(vec3(.05,.094,.14),mix(vec3(1.4,.62,.26),vec3(1.4,1.18,.94),day),day)*direct*(1.-wet*.73);
 if(waterfront>.0){
  // Indirect light falls off in the narrow service alley and under the elevated road.
  float rear=1.-smoothstep(2.95,6.82,abs(P.z+22.71));
  float canyon=rear*(1.-smoothstep(5.,13.,P.y))*smoothstep(-14.,-6.,P.x);
  vec3 indirect=skylight*ao;
  lit-=indirect*waterfront*(.24+.298*canyon);
  lit+=vec3(.083,.058,.043)*canyon*day*max(0.,-n.z);
 }
 if(P.z>7.97&&P.z<17.1&&P.x>-4.&&P.x<8.&&P.y<3.87){
  // Two rows of pendants and a cool opening along the north wall.
  vec3 d=vec3(clamp(2.+3.*floor((P.x-.5)/3.),-1.,5.),3.09,10.3)-P;
  vec3 d2=d+vec3(0.,0.,4.65);
  float nearLight=(.28+.88*max(0.,dot(n,normalize(d))))/(1.+.167*dot(d,d));
  float farLight=(.25+.881*max(0.,dot(n,normalize(d2))))/(1.+.17*dot(d2,d2));
  vec3 windowLight=vec3(.48,.55,.72)*day*exp(-.369*(P.z-8.))*(.46+.68*max(0.,-n.z));
  lit=vec3(.192,.153,.128)+vec3(.93,.747,.53)*(nearLight+farLight)+windowLight;
  if(year>=1987.&&P.x>1.012&&P.x<2.985&&P.z>12.41&&P.z<14.52&&P.y<1.194){
   vec2 point=P.xz-vec2(cutterX,13.308);
   float diffuse=exp(-dot(point*vec2(7.,9.),point*vec2(7.,9.)));
   float nib=exp(-dot(point,point)*3100.);
   float valley=exp(-pow(abs(P.z-13.46)*6.4,2.));
   lit*=1.-.27*diffuse-.29*nib-.277*valley;
   lit*=1.-.48*exp(-dot(point,point)*80000.);
  }
 }
 float x=mod(P.x+19.,20.)-10.;
 vec3 dl=vec3(x,P.y-4.8,abs(P.z)-5.7);
 float lamps=(1.-smoothstep(.24,.8,day));
 float pool=lamps*(8./(1.+dot(dl,dl)))*(.35+.65*max(0.,dot(n,-normalize(vec3(dl.xy,dl.z*sign(P.z))))));
 lit+=warm*pool;
 vec3 tr=vec3(P.x-tramX,P.y-1.5,P.z-1.65);
 vec3 w=P-vec3(3.,2.,7.85);
 lit+=lamps*warm*(6./(4.+dot(w*vec3(.5,1.,1.),w))+1.45/(1.+dot(tr*vec3(.28,1.,1.),tr)));
 vec3 spot=lamp-P;
 lit+=vec3(1.,.73,.43)*light*(.12+.88*max(0.,dot(n,normalize(spot))))*18./(1.+dot(spot,spot));
 lit+=vec3(.67,.29,.11)*gold*exp(-.22*pow(abs(P.x-lampX),2.))*max(0.,P.y*.25);
 return lit;
}
float aperture(){return length((gl_FragCoord.xy*pixel-mouse)/pixel)*max(pixel.x,pixel.y);}
`
const mats=new Map()
export function shader(frag,vars={},params={}){
 let uniforms={...U}
 for(let [k,v] of Object.entries(vars))uniforms[k]={value:v}
 return new T.ShaderMaterial({vertexShader:vert,fragmentShader:common+frag,uniforms,side:T.DoubleSide,...params})
}
export function surface(type='base',map=null,level=1){
 if(type?.isMaterial)return type
 let id=type+'-'+(map?.uuid||'')+'-'+level
 if(mats.has(id))return mats.get(id)
 let iswall=['row','brick','plaster','cement','oak'].includes(type),nm=tex[type+'-n'],glow=type.startsWith('lit'),flat=type==='unlit',glass=type==='glass'
 let mat=shader(`
 uniform sampler2D img,nrm;
 uniform float energy;
 void main(){
 vec3 n=gl_FrontFacing?normalize(N):-normalize(N);
 vec3 al=C;
 float alpha=1.;
 ${iswall?`vec2 uv=abs(n.y)>.65?P.xz:vec2(abs(n.x)>.65?P.z:P.x,P.y);
 uv/=${({row:'2.38',brick:'1.08',cement:'3.9',plaster:'2.85',oak:'2.'})[type]};
 al*=pow(texture2D(img,uv).rgb,vec3(2.2));
 ${nm?'n=normalTex(n,uv,texture2D(nrm,uv).xyz*2.-1.);':''}
 float grime=noise(P.xz*vec2(4.,3.)+P.y*.09)*.17+noise(uv*.32)*.19;
 al*=.76+grime;
 al*=1.-wet*.28*(1.-smoothstep(0.,9.,P.y));
 `:map?`vec4 samp=texture2D(img,st);
 if(samp.a<.37)discard;
 al*=pow(samp.rgb,vec3(2.2));`:''}
 ${type==='panel'?'if(lens>0.&&aperture()<.225&&layer<4.5)discard;':''}
 vec3 color=al*lightAt(n);
 ${glow?`color+=al*energy*(${type==='litTube'?'tube':type==='litAlways'?'1.':'1.-sun*.9'});`:''}
 ${type==='panel'?'color+=al*(1.-sun)*2.2;':''}
 ${flat?'color=al*energy;':''}
 ${type==='metal'||glass?`vec3 r=reflect(normalize(P-cameraPosition),n);color+=mix(vec3(.015,.022,.035),skyColor,smoothstep(-.2,.35,r.y))*.45; color+=vec3(1.,.78,.6)*pow(max(dot(r,lightDir),0.),45.)*sun;`:''}
 ${['cloth','glove','apron'].includes(type)?`
 vec3 v=normalize(cameraPosition-P);
 float grazing=pow(1.-clamp(dot(n,v),0.,1.),3.);
 float fold=noise(st*vec2(12.,33.))-.43;
 float stitch=sin(3.1416*(st.y*117.+st.x*74.))*sin(3.1416*(st.y*148.-st.x*125.));
 float grain=noise(st*vec2(456.,360.))-.5;
 float fine=1.-smoothstep(.4,2.1,distance(P,cameraPosition));
 color*=.92+fold*.19+fine*(.12*stitch+grain*.22);
 color+=vec3(.027,.026,.023)*(.09+.54*sun+.41*light)*(1.+fold)*(.53+grazing*1.85+.46*max(n.y,0.));
 color+=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.5,.8,.33)))),8.)*vec3(.031,.029,.024);
 `:''}
 ${['enamel','stock','rubber'].includes(type)?`
 vec3 view=normalize(cameraPosition-P);
 vec3 reflected=reflect(-view,n);
 float edge=pow(1.-max(0.,dot(n,view)),4.);
 float fine=1.-smoothstep(1.,7.,distance(P,cameraPosition));
 float speck=noise(st*vec2(487.,708.))-.52;
 color*=.976+.024*noise(st*37.)+fine*.039*speck;
 vec3 panelSky=mix(vec3(.015,.022,.025),skyColor*.56,smoothstep(.01,.45,reflected.y));
 vec3 bulb=normalize(vec3(2.,3.09,14.95)-P);
 float pool=pow(max(0.,dot(reflected,bulb)),36.);
 if(P.z>8.&&P.y<4.){
  float strip=exp(-pow(abs(reflected.y-.48)*17.,2.))*.05;
  panelSky=vec3(.135,.106,.073)+vec3(.82,.771,.67)*(pool*.67+strip);
 }else panelSky+=.65*sun*pow(max(0.,dot(reflected,lightDir)),50.);
 color+=panelSky*((.125+edge*.53)*energy);
 `:''}
 ${type==='skin'?`
 vec3 v=normalize(cameraPosition-P);
 color+=vec3(.088,.032,.015)*(.24+sun*.37+light*.48)*(.7+.3*max(0.,dot(n,v)));
 color+=pow(max(0.,dot(reflect(-v,n),normalize(vec3(.25,.8,.42)))),22.)*vec3(.046,.028,.024);
 `:''}
 ${type==='nickel'?`
 vec3 dir=reflect(normalize(P-cameraPosition),n);
 float stripe=smoothstep(.09,.23,dir.y)*(1.-smoothstep(.34,.42,dir.y));
 float groove=noise(vec2(st.x*17.,st.y*1531.));
 color=al*(.17+smoothstep(-.32,.58,dir.y)*.84+stripe*.97+.072*groove);
 color+=vec3(.833,.62,.41)*exp(-pow(abs(dir.y+.4)*7.,2.));
 color+=vec3(1.21,1.15,1.)*pow(max(0.,dot(dir,normalize(lamp-P))),16.);
 `:''}
 ${glass?'color*=vec3(.082,.131,.173);alpha=energy;':''}
 ${type==='leaf'?'color+=al*.46*(sun+.09);':''}
 gl_FragColor=vec4(fog(color),alpha);
 }`,{img:map||tex[type]||null,nrm:nm||null,energy:level},glass?{transparent:true,depthWrite:false}: {})
 mats.set(id,mat);return mat
}
const cube=new T.BoxGeometry(),quad=new T.PlaneGeometry(),ball=new T.SphereGeometry(1,14,10),cyl=new T.CylinderGeometry(1,1,1,12)
export function mesh(g,geometry,mat,col,x,y,z,sx=1,sy=1,sz=1,ry=0){
 let geo=geometry.clone(),c=new T.Color(col),f=new Float32Array(geo.attributes.position.count*3)
 for(let i=0;i<f.length;i+=3){f[i]=c.r;f[i+1]=c.g;f[i+2]=c.b}
 geo.setAttribute('tint',new T.BufferAttribute(f,3))
 const o=new T.Mesh(geo,surface(mat));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=ry;g.add(o);return o
}
export const box=(g,x,y,z,w,h,d,col=0xffffff,mat='base',ry=0)=>mesh(g,cube,mat,col,x,y,z,w,h,d,ry)
export const board=(g,x,y,z,w,h,mat,ry=0,col=0xffffff)=>mesh(g,quad,mat,col,x,y,z,w,h,1,ry)
export const orb=(g,x,y,z,w,h,d,col,mat='base')=>mesh(g,ball,mat,col,x,y,z,w,h,d)
export function rod(g,a,b,r,col,mat='base',r2=r,segments=10){
 let u=V(...a),v=V(...b),p=u.clone().lerp(v,.5)
 let o=mesh(g,r===r2&&segments===10?cyl:new T.CylinderGeometry(r2/r,1,1,segments),mat,col,...p.toArray(),r,u.distanceTo(v),r)
 o.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize())
 return o
}
export function line(g,coords,r,col,mat='base',steps=16,smooth=true){
 let points=coords.map(p=>V(...p)),curve
 if(smooth)curve=new T.CatmullRomCurve3(points)
 else{curve=new T.CurvePath();for(let i=1;i<points.length;i++)curve.add(new T.LineCurve3(points[i-1],points[i]))}
 return mesh(g,new T.TubeGeometry(curve,steps,r,6,false),mat,col,0,0,0)
}
export function bake(g){
 // Merge static parts in the group's coordinate system, leaving timed children independent.
 const batches=new Map()
 for(let o of [...g.children]){
  if(!o.isMesh||o.userData.keep)continue
  o.updateMatrix();o.geometry.applyMatrix4(o.matrix)
  let key=o.material
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(o.geometry)
  g.remove(o)
 }
 for(let [m,list] of batches){
  if(list.some(a=>!a.index))list=list.map(a=>a.index?a.toNonIndexed():a)
  let geo=mergeGeometries(list,false)
  let o=new T.Mesh(geo,m);g.add(o)
 }
 return g
}
export function glow(g,x,y,z,r,color=0xffa351,strength=1){
 if(!tex.halo)tex.halo=canvas(128,128,c=>{let a=c.createRadialGradient(64,64,0,64,64,64);[1,.34,.13,.04,0].forEach((b,i)=>a.addColorStop([0,.08,.23,.56,1][i],'rgba(255,255,255,'+b+')'));c.fillStyle=a;c.fillRect(0,0,128,128)})
 let o=new T.Sprite(new T.SpriteMaterial({map:tex.halo,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color,opacity:strength}))
 o.scale.setScalar(r);o.position.set(x,y,z);g.add(o);return o
}
export function animate(f){animation.push(f)}
export function update(e){
 U.van.value.set(1000,0,0)
 for(let [o,a,b] of dates)o.visible=e.year>=a&&e.year<b
 for(let n in e)if(U[n]&&typeof e[n]==='number')U[n].value=e[n]
 for(let fn of animation)fn(e)
}
