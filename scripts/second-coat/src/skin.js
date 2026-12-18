// Offline glTF packets compiled by pack-actors.mjs. Rest space is Y up, +Z forward.
import {T,V,shader,group} from './stage.js'
import {sculpt,comb} from './handcraft.js'
import {refine,patterns,shopUniforms,underLoad,handTint,sleeveTint} from './workwear.js'
const models={},maps={}
const crew=['iris','vic','nick']
const m4=()=>new T.Matrix4()
const identity=m4()
const attr=(array,n=3,normalized=false)=>new T.BufferAttribute(array,n,normalized)
const kinds=['skin','eye','hair','brow','beard','lash','glove','clothes','shoe','hat','pants']
async function unpack(name,model){
 let {packet,pieces,rig,details}=model
 const data=atob(packet),bytes=new Uint8Array(data.length)
 for(let i=0;i<data.length;i++)bytes[i]=data.charCodeAt(i)
 let binary=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const decode=(addr,size,count,mul,format=Int16Array)=>{
  let values=new format(binary,addr,count*size),out=new Float32Array(count*size)
  for(let c=0;c<size;c++){
   let v=0
   for(let j=c;j<out.length;j+=size){
    v+=values[j]
    v=format===Int8Array?v<<24>>24:v<<16>>16
    out[j]=v/mul
   }
  }
  return attr(out,size)
 }
 for(let p of pieces){
  const g=p.geometry=new T.BufferGeometry(),n=p.count
  g.setIndex(attr(new Uint16Array(binary,p.tri,p.length),1))
  g.setAttribute('position',decode(p.pos,3,n,15600))
  g.setAttribute('normal',decode(p.normal,3,n,127,Int8Array))
  g.setAttribute('uv',decode(p.uv,2,n,30000))
  g.setAttribute('skinIndex',attr(new Uint8Array(binary,p.joints,n*4),4))
  g.setAttribute('skinWeight',attr(new Uint8Array(binary,p.weights,n*4),4,true))
  const ao=p.occlusion>=0?new Uint8Array(binary,p.occlusion,n*4):new Uint8Array(n*4).fill(255)
  g.setAttribute('shade',attr(ao,4,true))
  if(Object.keys(p.shapes).length){
   // Half-mm movement on the brow matters in an insert. Keep full floating point keys.
   for(let key of ['blinkL','blinkR','smile','brow']){
    let a=new Float32Array(n*3),s=p.shapes[key]
    if(s){
     let [ct,at,values]=s,ix=new Uint16Array(binary,at,ct),v=new Float32Array(binary,values,ct*3)
     for(let i=0;i<ct;i++)for(let c=0;c<3;c++)a[3*ix[i]+c]=v[3*i+c]
    }
    g.setAttribute(key,attr(a))
   }
  }
  if(crew.includes(name)&&['skin','clothes'].includes(p.kind))refine(g)
  if(name==='bea'&&p.kind==='glove'){refine(g);refine(g)}
 }
 const rest={},offset={},end={},parent={}
 function joint(i){
  let [k,par,r,tip]=rig[i]
  if(rest[k])return rest[k]
  offset[k]=V(...r)
  if(tip)end[k]=V(...tip)
  parent[k]=par>=0?rig[par][0]:null
  return rest[k]=offset[k].clone().add(par>=0?joint(par):V())
 }
 rig.forEach((_,i)=>joint(i))
 if(crew.includes(name))for(const p of pieces)if(p.kind==='skin')sculpt(p.geometry,rig.map(b=>b[0]),rest,end,refine)
 models[name]={rest,offset,end,parent,details,pieces,names:rig.map(r=>r[0])}
}
export async function dress(){
 const loader=new T.TextureLoader()
 const files=Object.entries(window.wardrobe).map(async([key,value])=>{
  const t=maps[key]=await loader.loadAsync(value)
  t.flipY=false;t.anisotropy=4
  t.wrapS=t.wrapT=T.RepeatWrapping
 })
 await Promise.all([...files,...Object.entries(window.players).map(([k,m])=>unpack(k,m))])
 window.players=window.wardrobe=null
}

// Unit dual quaternions keep elbows, cuff volumes and wrists round while twisting.
// The standard attached skeleton is also populated for Three's depth pass.
const vertexShader=`
attribute vec4 shade;
#ifdef HANDS
 attribute vec4 cuticle;
 varying vec4 fingerUV;
#endif
uniform float kind;
#ifdef SHOP
 uniform vec3 knuckles[10];
 uniform vec4 gripLines[4];
#endif
${shopUniforms}
uniform vec4 rot[55],offsetQ[55],face;
#ifdef FEATURES
 attribute vec3 blinkL,blinkR,smile,brow;
#endif
varying vec3 P,N,C,restP,posed,skinN;
varying vec2 st;
vec3 spin(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
void main(){
 #ifdef HANDS
  fingerUV=cuticle;
 #endif
 ivec4 j=ivec4(skinIndex);
 vec4 w=skinWeight;
 vec4 a=rot[j.x],b=rot[j.y],c=rot[j.z],d=rot[j.w];
 if(dot(a,b)<0.)w.y=-w.y;
 if(dot(a,c)<0.)w.z=-w.z;
 if(dot(a,d)<0.)w.w=-w.w;
 vec4 realQ=a*w.x+b*w.y+c*w.z+d*w.w;
 vec4 dualQ=offsetQ[j.x]*w.x+offsetQ[j.y]*w.y+offsetQ[j.z]*w.z+offsetQ[j.w]*w.w;
 float scale=inversesqrt(max(1.e-8,dot(realQ,realQ)));
 realQ*=scale;dualQ*=scale;
 vec3 shift=2.*(realQ.w*dualQ.xyz-dualQ.w*realQ.xyz+cross(realQ.xyz,dualQ.xyz));
 vec3 rest=position;
 #ifdef FEATURES
  rest+=blinkL*face.x+blinkR*face.y+smile*face.z+brow*face.w;
 #endif
 vec3 at=spin(realQ,rest)+shift;
 skinN=spin(realQ,normal);
 ${underLoad}
 P=(modelMatrix*vec4(at,1.)).xyz;
 posed=at;
 N=normalize(mat3(modelMatrix)*skinN);
 C=shade.rgb;st=uv;restP=position;
 gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
}`
const fragment=`
#ifdef HANDS
 varying vec4 fingerUV;
#endif
varying vec3 restP,posed,skinN;
uniform sampler2D cloth,bump;
uniform float kind,useBump,cut,style,stature;
uniform vec3 dye,eyeLine;
uniform vec3 eyeL,eyeR,headUp;
uniform mat4 modelMatrix;
uniform float beard,brim,signals;
uniform mat4 mitten;
uniform vec3 knuckles[10];
uniform vec4 gripLines[4];
${shopUniforms}
void main(){
 vec4 src=texture2D(cloth,st);
 vec3 n=(gl_FrontFacing?1.:-1.)*normalize(N);
 if(useBump>.5){
  vec3 nm=texture2D(bump,st).xyz*2.-1.;
  nm.y=-nm.y;
  n=normalTex(n,st,normalize(vec3(nm.xy*.76,max(.28,nm.z))));
 }
 float coverage=1.;
 #ifdef WISPS
  // Two passes let the silhouette taper without sorting the opaque scalp.
  // Use local density for the fine strands crossing the temple.
  if(src.a>=.59)discard;
  vec2 tap=vec2(.0022,0.);
  float density=.25*(texture2D(cloth,st+tap).a+texture2D(cloth,st-tap).a+
    texture2D(cloth,st+tap.yx).a+texture2D(cloth,st-tap.yx).a);
  coverage=smoothstep(.018,.57,src.a*.76+density*.24);
  if(coverage<.012)discard;
 #else
  if(src.a<cut)discard;
 #endif
 vec3 view=normalize(cameraPosition-P);
 float dist=distance(cameraPosition,P);
 float close=1.-smoothstep(1.3,3.7,dist);
 float rim=pow(1.-clamp(dot(view,n),0.,1.),3.5);
 float grain=(noise(st*1024.)-.53)*close;
 vec3 rgb=pow(max(src.rgb,vec3(.001)),vec3(2.2));
 float grey=dot(rgb,vec3(.245,.625,.13));
 vec3 key=lightAt(n);
 vec3 b=normalize(vec3(.44,.78,.37));
 if(P.y<3.78&&P.z>7.94)b=normalize(vec3(clamp(2.+3.*floor((P.x-.5)/3.),-1.,5.),3.09,P.z>12.62?14.95:10.3)-P);
 vec3 r=reflect(-view,n);
 float gloss=clamp(dot(b,r),0.,1.);
 vec3 glint=vec3(0.);
 if(kind<.5){
  // Soft, warm terminator over the cheeks. The eye sockets and finger webs carry vertex AO.
  vec3 bounce=mix(vec3(.058,.05,.045),vec3(.35,.26,.195),sun);
  key=key*.747+(.57-.35*n.y)*bounce+vec3(.07,.023,.016)*smoothstep(-1.,.28,dot(n,lightDir));
  float sheen=.14*pow(gloss,18.)+.16*pow(max(0.,dot(r,lightDir)),46.)*sun;
  glint=vec3(1.,.86,.71)*(key+.1)*(.008+.075*rim+sheen*.69)*(.80+grain*.39);
  float warmShade=.77+.29*smoothstep(-.76,.9,n.y+.3*n.z);
  rgb*=vec3(.921,.86,.821)*(1.+grain*.139)*warmShade;
  // Small-scale warm shadowing around the joints. The broad, cooler rim
  // comes from the open sky and fades in the interior.
  float softKey=clamp(dot(n,lightDir)*.5+.5,0.,1.);
  key*=.84+.24*softKey+.083*n.y;
  vec3 ambient=vec3(.032,.044,.066)*max(0.,dot(n,normalize(vec3(.67,.53,-.63))))*sun;
  glint=glint*.69+ambient*rim*.41;
  rgb*=1.+.024*(noise(st*1883.)-.55);
  #ifdef SHOP
   float reflection=clamp(dot(n,normalize(vec3(.47,.33,-.81))),0.,1.);
   key+=vec3(.093,.13,.184)*reflection;
   key*=.72+.32*clamp(dot(n,b)+.44,0.,1.);
   glint+=vec3(.052,.039,.033)*pow(gloss,11.);
  #endif
  float web=smoothstep(.35,.56,abs(restP.x));
  if(web>.04){
   float join=smoothstep(.05,.74,1.-C.r);
   rgb*=mix(vec3(1.),vec3(.98,.781,.706),join*web);
  }
  ${handTint}
  if(style==1.&&abs(restP.x)>.33){
   float paint=noise(st*237.+9.);
   float stain=noise(st*625.+29.)*.68+.32*noise(st*189.);
   rgb=mix(rgb,vec3(.818,.537,.073),.57*smoothstep(.839,.919,paint)*smoothstep(.42,.67,stain));
  }
  vec3 d=restP-eyeLine;
  float head=1.-smoothstep(.107,.14,abs(d.x));
  float x=abs(d.x);
  #ifdef SHOP
   float skinArea=head*smoothstep(-.04,.011,d.z)*close;
   if(skinArea>.01){
    vec2 around=vec2(x-.032,d.y);
    float socket=length(around*vec2(.79,1.2));
    float warmth=exp(-dot(d.xy-vec2(sign(d.x)*.041,-.035),d.xy-vec2(sign(d.x)*.041,-.035))*1470.);
    float lidLine=around.y+.012-6.*around.x*around.x;
    float crease=(1.-smoothstep(.0003,.0018,abs(lidLine)))*(1.-smoothstep(.006,.022,abs(around.x)));
    float lips=1.-smoothstep(.003,.009,abs(d.y+.064+.002*sin(x*237.)));
    lips*=1.-smoothstep(.014,.026,x);
    float localGrain=noise(vec2(d.x+d.z*.6,d.y)*971.)-.5;
    rgb*=1.-skinArea*(.21*(1.-smoothstep(.009,.029,socket))+.093*crease-.09*localGrain);
    rgb*=1.+skinArea*(warmth*vec3(.135,-.023,-.041)+lips*vec3(.138,-.167,-.116));
    float outer=smoothstep(.009,.022,around.x)*(1.-smoothstep(.027,.042,around.x));
    float corners=abs(around.y+.004+.24*around.x);
    float furrow=outer*(1.-smoothstep(.00023,.0014,min(corners,abs(corners-.003))));
    float cheekFold=abs(x-.014+(.034+d.y)*.54);
    float smileLine=(1.-smoothstep(.0003,.002,cheekFold))*smoothstep(.025,.039,-d.y)*(1.-smoothstep(.062,.08,-d.y));
    float pore=noise(st*vec2(2135.,1867.));
    float fine=(noise(st*487.)-.5)*.152+(pore-.5)*.102;
    rgb*=1.+skinArea*(fine-.19*furrow-.15*smileLine);
    glint*=1.+skinArea*(lips*.54+localGrain*.47-.24*warmth+fine*1.46);
    key+=vec3(.105,.136,.17)*skinArea*max(0.,-n.z);
    key*=1.-.16*skinArea*(1.-smoothstep(-.129,-.074,d.y));
   }
  #endif
  if(brim>0.)key*=1.-head*.47*smoothstep(-.045,.05,d.y);
  if(beard>0.&&d.y<.041&&d.y>-.146&&head>.01){
   float side=smoothstep(.045,.067,x);
   float join=smoothstep(-.09,-.044,d.z)*(1.-smoothstep(-.025,.025,d.z));
   float cheek=smoothstep(.01,.031,-d.y)*smoothstep(.051,.067,x);
   float jaw=smoothstep(.069,.089,-d.y+.44*x);
   float lip=1.-smoothstep(.005,.012,abs(d.y+.061-.012*pow(x/.023,2.)));
   lip*=1.-smoothstep(.017,.029,x);
   float thin=smoothstep(.018,.029,x)+smoothstep(.077,.091,-d.y);
   float mask=max(max(cheek,jaw*clamp(thin,0.,1.)),max(.82*lip,side*join));
   mask*=head*smoothstep(-.104,-.049,d.z)*(1.-smoothstep(.002,.023,d.y))*(1.-smoothstep(.102,.13,-d.y));
   float stubble=noise(st*1321.)*.71+noise(st*513.)*.29;
   rgb*=1.-clamp(mask,0.,1.)*beard*(.19+.25*smoothstep(.26,.84,stubble));
   glint*=1.-.39*mask;
  }
 }else if(kind<1.5){
  // The eyelid casts a soft shadow across the sclera. A highlight on the curved
  // tear film follows the viewing direction and a second, dimmer one tracks the key.
  vec3 radial=posed-(restP.x>0.?eyeL:eyeR);
  float h=dot(radial,headUp);
  float lid=1.-.61*smoothstep(-.00076,.0042,h)-.36*(1.-smoothstep(-.006,-.0026,h));
  float limbus=clamp(1.19-length(radial)*22.,.37,.91);
  rgb=mix(vec3(grey),rgb,.70)*vec3(.56,.507,.487);
  key=key*.85+vec3(.058,.049,.042);
  if(brim>0.)key*=.78;
  rgb*=max(.09,lid)*limbus;
  vec3 cornea=normalize(mat3(modelMatrix)*normalize(radial));
  vec3 cameraX=vec3(viewMatrix[0].x,viewMatrix[1].x,viewMatrix[2].x);
  vec3 cameraY=vec3(viewMatrix[0].y,viewMatrix[1].y,viewMatrix[2].y);
  vec3 plane=normalize(view-.31*cameraX+.28*cameraY);
  vec3 gleam=normalize(plane+view);
  float pin=pow(max(0.,dot(gleam,cornea)),519.);
  float soft=pow(max(0.,dot(gleam,cornea)),62.);
  float second=pow(max(0.,dot(cornea,normalize(b+view))),292.);
  glint=vec3(.74,.885,1.)*(.018+1.12*pin+.073*soft+.322*second+.071*rim)*(.33+.72*sun)*max(.3,lid);
 }else if(kind<5.5){
  float value=clamp(.5+1.8*sqrt(grey),.52,2.1);
  rgb=dye*value*(.8+src.a*.2)+.16*rgb;
  if(kind>2.5&&kind<3.5)rgb+=vec3(.043,.024,.016)*(1.3-src.a);
  if(kind>4.5)rgb+=vec3(.035,.016,.008);
  glint=(key+.07)*(.027*pow(gloss,7.)+rim*.068)*(.53+value*.33);
  if(kind>2.5){
   glint*=.32;
   if(kind<3.5||kind>4.5)coverage=smoothstep(.077,.936,src.a)*(.81+.146*noise(st*256.));
  }
  else {
   float strand=noise(st*vec2(526.,57.))-.5;
   #ifdef SHOP
    float flow=st.x+.004*sin(st.y*51.+st.x*36.)+.0013*sin(st.y*112.);
    float shortHair=noise(vec2(flow*1086.,st.y*81.))-.5;
    float part=noise(vec2(flow*79.,st.y*9.))-.5;
    strand+=shortHair*.81+.87*part;
    vec3 fiber=normalize(mat3(modelMatrix)*headUp);
    float silk=1.-abs(dot(fiber,normalize(view+b)));
    glint+=vec3(.031,.024,.019)*pow(silk,9.)*(1.+strand)*smoothstep(.14,.87,src.a);
    rgb*=.82+.18*smoothstep(.22,.9,src.a);
   #endif
   rgb*=1.+strand*.35;
   glint+=key*(.085+.084*strand)*pow(gloss,9.);
  }
 }else{
  float weave=sin(st.x*3621.)*sin(st.y*4097.)*(1.-smoothstep(.24,1.1,dist));
  if(kind<6.5){
   float wear=noise(st*53.)-.44;
   float hide=noise(st*vec2(491.,191.))-.45;
   rgb=dye*(.77+min(1.4,grey*2.3)+grain*.26+.39*hide+.31*wear);
   rgb*=.81+.37*smoothstep(-.33,.7,n.y+.32*n.z);
   // Back panel, rolled welt, twin rows of thread and grain in millimetres.
   // Bound to the rest pose so the stitching follows each knuckle.
   vec3 g=(mitten*vec4(abs(restP.x),restP.yz,1.)).xyz;
   float y=g.z-1.7*sin(g.x*.078)-.13*g.x;
   float line=abs(abs(g.x)-27.+.107*max(0.,45.-y));
   float back=max(abs(y-54.)-31.,abs(g.x)-27.);
   float hem=max(min(line,abs(y-85.)),max(y-85.,abs(g.x)-27.));
   float top=smoothstep(1.5,8.,g.y)*smoothstep(4.,17.,y);
   float pad=top*(1.-smoothstep(.06,2.1,back));
   float edge=max(abs(y-23.),abs(g.x)-26.);
   float D=min(hem,min(edge,abs(y-9.)));
   float aa=clamp(fwidth(D)*.5,.05,1.7);
   float belt=1.-smoothstep(2.-aa,2.4+aa,D);
   float pitch=hem==line?y:g.x;
   float seam=smoothstep(.13,.31,fract(pitch*.281))*(1.-smoothstep(.8,.99,fract(pitch*.281)));
   float thread=(1.-smoothstep(.03,.51+aa,abs(D-.97)))*seam;
   rgb=mix(rgb,vec3(.188,.143,.086)*(.66+.28*hide+grain*.31+.36*wear),pad*.77);
   rgb*=1.-top*belt*.63;
   rgb+=top*thread*vec3(.167,.122,.073);
   float rib=exp(-.074*pow(abs(y-74.+2.7*sin(g.x*.088)),2.));
   rgb*=1.-rib*pad*.19;
   glint=(key+.09)*(.108*pow(gloss,16.)+rim*.153)*(.87+hide*.42);
   key=key*.876+vec3(.061,.05,.042);
  }else if(kind<7.5){
   // Preserve painted folds, piping, buttons and the darker value of the trousers.
   float fracY=restP.y/stature;
   float sleeves=smoothstep(.16,.28,abs(restP.x));
   float above=max(sleeves,smoothstep(.50,.58,fracY));
   float level=clamp(grey*3.15,.18,2.1);
   vec3 fabric=dye*level;
   if(style==1.){
    float denim=smoothstep(.06,.21,src.b-src.r);
    fabric=mix(rgb*vec3(.91,.84,.71),dye*level*.55,denim);
    float spatter=noise(st*205.);
    fabric=mix(fabric,vec3(.82,.44,.046),smoothstep(.927,.984,spatter)*denim*.95);
   }else if(style==2.){
    fabric=mix(vec3(.042,.055,.070)*level,fabric,above);
   }else if(style==3.){
    fabric=mix(rgb*.36+dye*level*.67,fabric,.68);
   }else{
    fabric=mix(rgb*vec3(.55,.59,.62),fabric,above);
   }
   rgb=mix(fabric,rgb,style==1.?0.:.145);
   #ifdef SHOP
    // Wash down the chalk stripe along the shoulder seam.
    float stripe=smoothstep(.11,.38,grey);
    rgb=mix(rgb,dye*(.23+.44*sqrt(grey)),above*(.18+.48*stripe));
    key*=.79+.35*max(0.,dot(n,b));
    key+=vec3(.041,.065,.083)*max(0.,-n.z);
   #endif
   if(signals>.5){
    float h=restP.y/stature;
    float vest=1.-smoothstep(.145,.202,abs(restP.x));
    float stripe=max(1.-smoothstep(.009,.012,abs(h-.667)),1.-smoothstep(.009,.012,abs(h-.541)));
    float v=1.-smoothstep(.021,.031,abs(abs(restP.x)-.104));
    if(h>.64&&h<.846)v*=smoothstep(.023,.104,abs(restP.z));else v=0.;
    float bandMask=max(stripe*mix(1.,vest,step(.60,h)),v);
    rgb=mix(rgb,vec3(.55,.62,.473)*(.66+.8*level),bandMask);
    rgb+=vec3(.276,.275,.217)*bandMask*(1.-sun)*.53;
   }
   glint=(key+.11)*(.014*pow(gloss,5.)+rim*.075);
   ${sleeveTint}
  }else if(kind<8.5){
   glint=key*(rim*.076+.064*pow(gloss,7.));
  }else{
   rgb=dye*clamp(.24+grey*1.66,.2,1.85);
   glint=key*(rim*.054+.009);
  }
  rgb*=1.+.068*weave+grain*.15;
 }
 float foot=mix(.48,1.,smoothstep(-.035,.146,restP.y));
 vec3 lighted=(rgb*key+glint)*C*foot;
 if((kind<.5||abs(kind-6.)<.1)&&abs(restP.x)>.31&&dist<2.65){
  // Local self-occlusion between the finger pads. Shadows stay attached as the wrist rolls.
  float contact=0.;
  vec3 facing=gl_FrontFacing?normalize(skinN):-normalize(skinN);
  for(int i=0;i<10;i++){
   vec3 d=knuckles[i]-posed;
   float rr=dot(d,d);
   contact+=max(0.,dot(facing,d)*inversesqrt(rr+.00001)-.07)*.00022/(rr+.00014);
  }
  // The leather or skin darkens where a handle meets the finger pads.
  for(int i=0;i<2;i++){
   vec4 center=gripLines[2*i],shaft=gripLines[2*i+1];
   if(center.w>.0001){
    vec3 d=center.xyz-posed;
    vec3 reach=d-shaft.xyz*clamp(dot(d,shaft.xyz),-shaft.w,shaft.w);
    float gap=length(reach);
    float facingTool=smoothstep(-.26,.47,dot(facing,reach)/(gap+.0001));
    contact+=.79*facingTool*(1.-smoothstep(center.w,center.w+.012,gap));
   }
  }
  lighted*=mix(1.,clamp(1.-.646*contact,.312,1.),1.-smoothstep(1.47,2.64,dist));
 }
 gl_FragColor=vec4(fog(lighted),coverage);
}`
function plusPiece(g,skeleton,p,geometry,pose,height,style,fringe=false){
 const wisps=fringe||['brow','lash'].includes(p.kind)
 let mat=shader(fragment,{...pose,cloth:maps[p.map],bump:maps[p.relief]||maps[p.map],kind:kinds.indexOf(p.kind),cut:({brow:.095,lash:.12,hair:pose.cuff?.59:.31,beard:.34})[p.kind]||0,useBump:p.relief?1:0,dye:new T.Color(parseInt(p.tint,16)),stature:height,style},
  {vertexShader,transparent:wisps,depthWrite:!wisps,defines:{...(geometry.hasAttribute('cuticle')?{HANDS:1}:{}),...(fringe?{WISPS:1}:{}),...(geometry.hasAttribute('blinkL')?{FEATURES:1}:{}),...(pose.cuff?{SHOP:1}:{})}})
 const model=new T.SkinnedMesh(geometry,mat)
 model.name=p.name;model.bindMode=T.DetachedBindMode
 model.bind(skeleton,identity)
 model.boundingSphere=new T.Sphere(V(0,height*.53,0),1.3)
 g.add(model)
 return model
}
function armCrop(p,names,side){
 // Insets use the very same fitted costume and bind pose as the speaking-scale cast.
 let pick=side==='both'||side==='pov'?['l','r']:[side]
 if(p['crop'+side]!==undefined)return p['crop'+side]
 if(!['skin','glove','clothes'].includes(p.kind))return null
 const include=names.map(n=>pick.includes(n.slice(-1))&&(side!=='pov'||!n.startsWith('upperarm'))&&/^(upperarm|lowerarm|hand|index|middle|thumb|ring|pinky)/.test(n))
 const a=p.geometry.attributes.skinIndex,index=p.geometry.index.array,tris=[]
 for(let i=0;i<index.length;i+=3){
  if(include[a.getX(index[i])]||include[a.getX(index[i+1])]||include[a.getX(index[i+2])])tris.push(index[i],index[i+1],index[i+2])
 }
 if(!tris.length)return null
 const geometry=new T.BufferGeometry()
 for(const [k,v] of Object.entries(p.geometry.attributes))geometry.setAttribute(k,v)
 geometry.setIndex(tris)
 return p['crop'+side]=geometry
}
export function outfit(parent,name,armsOnly=''){
 const model=models[name],{details,pieces,names,rest}=model
 const g=group(parent);g.name=name
 const bones=names.map(k=>{let b=new T.Bone();b.name=k;return b})
 const skeleton=new T.Skeleton(bones,names.map(k=>m4().makeTranslation(-rest[k].x,-rest[k].y,-rest[k].z)))
 const rot=new Float32Array(4*names.length),offsetQ=new Float32Array(rot.length),face=new T.Vector4(0,0,0,0)
 const digits=['thumb','index','middle','ring','pinky'].flatMap(k=>[k+'_03_l',k+'_03_r'])
 const knuckles=digits.map(()=>V())
 const gripLines=Array.from({length:4},()=>new T.Vector4(0,0,0,0))
 const axis=rest.middle_01_l.clone().sub(rest.hand_l).normalize()
 const edge=rest.index_01_l.clone().sub(rest.pinky_01_l).normalize()
 const dorsum=edge.clone().cross(axis).normalize()
 edge.crossVectors(dorsum,axis)
 const mitten=new T.Matrix4().makeBasis(edge,dorsum,axis).setPosition(rest.hand_l).invert().premultiply(new T.Matrix4().makeScale(1000,1000,1000))
 const pose={mitten,rot,offsetQ,face,knuckles,gripLines,eyeL:V(),eyeR:V(),headUp:V(),signals:details.safety?1:0,eyeLine:rest.eye_l.clone().lerp(rest.eye_r,.5),beard:name==='vic'?.44:details.stubble?(name==='miles'?.926:.713):0,brim:details.hat||details.safety||details.bike?1:0}
 const style=['miles','ben'].includes(name)?1:['vic','artie','otto','dara','finn','nick','runner','iris'].includes(name)?2:name==='jack'?3:0
 const pair=()=>[new T.Vector4(0,0,0,0),new T.Vector4(0,0,0,0)]
 if(crew.includes(name))Object.assign(pose,patterns(rest,model.end),{flexion:new T.Vector2(),
  shoulderAt:pair(),hingeAt:pair(),handAt:pair(),planeAt:pair()})
 const nodes=[],hair=[]
 for(let p of pieces){
  let geometry=armsOnly?armCrop(p,names,armsOnly):p.geometry
  if(geometry){
   const m=plusPiece(g,skeleton,p,geometry,pose,details.height,style)
   nodes.push([p,m,geometry])
   if(p.kind==='hair'&&pose.cuff){
    let strands=comb(p,rest.head,maps[p.map],pose.eyeLine,name)
    hair.push(strands);g.add(strands)
    const edges=plusPiece(g,skeleton,p,geometry,pose,details.height,style,true)
    nodes.push([p,edges,geometry])
   }
   if(armsOnly)m.frustumCulled=false
  }
 }
 // An eye-level insert uses the same bones, placement and grips. Suppress only
 // the pieces that would cover the lens when it is inside the wearer's helmet.
 let worn=false
 function firstPerson(flag){
  if(flag===worn)return
  worn=flag
  for(const strand of hair)strand.visible=!flag
  for(let [p,m,original] of nodes){
   const view=flag?armCrop(p,names,'pov'):original
   if(view)m.geometry=view
   m.visible=!!view
  }
 }
 const v=V(),scale=V(1,1,1)
 function gripShade(side,center,axis,q,radius,span,h){
  const k=side==='l'?0:2
  gripLines[k].set(center.x,center.y,center.z,radius)
  if(pose.flexion){
   const i=k/2,plane=pose.planeAt[i]
   pose.shoulderAt[i].w=h.pressure??(radius?.57*(h.close??1):0)
   pose.hingeAt[i].w=h.roll||0
   plane.set(0,0,0,0)
   if(h.type==='card'||h.type==='sheet'){
    v.set(1,0,0).applyQuaternion(q)
    plane.set(v.x,v.y,v.z,h.type==='card'?.0035:.00042)
   }else if(h.type==='support')plane.set(0,1,0,0)
   else if(h.type==='point'){
    plane.set(0,0,-1,0)
    gripLines[k].set(h.screen.x,h.screen.y,h.screen.z,0)
   }
  }
  if(radius){
   v.copy(axis).applyQuaternion(q)
   gripLines[k+1].set(v.x,v.y,v.z,span)
  }
 }
 function publish(at,orientation){
  if(pose.flexion)for(let k of ['l','r']){
   const a=at['upperarm_'+k],b=at['lowerarm_'+k],c=at['hand_'+k]
   const i=k==='l'?0:1
   pose.shoulderAt[i].set(a.x,a.y,a.z,pose.shoulderAt[i].w)
   pose.hingeAt[i].set(b.x,b.y,b.z,pose.hingeAt[i].w)
   pose.handAt[i].set(c.x,c.y,c.z,0)
   pose.flexion[k==='l'?'x':'y']=1.-a.distanceTo(c)/(a.distanceTo(b)+b.distanceTo(c)+.00001)
  }
  for(const strand of hair){
   strand.position.copy(at.head);strand.quaternion.copy(orientation.head)
  }
  pose.eyeL.copy(at.eye_l);pose.eyeR.copy(at.eye_r);pose.headUp.set(0,1,0).applyQuaternion(orientation.head)
  for(let i=0;i<digits.length;i++){
   const d=digits[i]
   knuckles[i].copy(model.end[d]).sub(rest[d]).multiplyScalar(.426).applyQuaternion(orientation[d]).add(at[d])
  }
  for(let i=0;i<names.length;i++){
   const k=names[i],q=orientation[k],p=at[k]
   bones[i].matrixWorld.compose(p,q,scale)
   v.copy(rest[k]).applyQuaternion(q).sub(p).multiplyScalar(-.5)
   const j=i*4,x=q.x,y=q.y,z=q.z,w=q.w
   rot[j]=x;rot[j+1]=y;rot[j+2]=z;rot[j+3]=w
   offsetQ[j]=v.x*w+v.y*z-v.z*y
   offsetQ[j+1]=v.y*w+v.z*x-v.x*z
   offsetQ[j+2]=v.z*w+v.x*y-v.y*x
   offsetQ[j+3]=-v.x*x-v.y*y-v.z*z
  }
 }
 return {...model,g,publish,face,skeleton,firstPerson,gripShade}
}
