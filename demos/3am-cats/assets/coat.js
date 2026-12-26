import * as T from './three.module.min.js';
import {vec,cos,sin,mesh,clamp,damp} from './shapes.js';

// Short hairs are stitched into the same draw as their hinge. For the
// undercoat a tiny mipmapped field keeps distant fur from sparkling.
function sequence(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const rand=sequence(301);
const nap=new T.DataTexture(Uint8Array.from({length:16384},()=>rand()*256),128,128,T.RedFormat);
nap.wrapS=nap.wrapT=T.RepeatWrapping;nap.magFilter=T.LinearFilter;
nap.generateMipmaps=true;nap.minFilter=T.LinearMipmapLinearFilter;nap.needsUpdate=true;
export const satin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x0a0c14,shininess:7});
satin.onBeforeCompile=s=>{
  s.uniforms.nap={value:nap};
  const vary='varying vec3 napP,napN,napWorld;\n';
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    napP=position; napN=normal; napWorld=(modelMatrix*vec4(position,1.)).xyz;`);
  s.fragmentShader=vary+'uniform sampler2D nap;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    // A loose fibre can show either side; use the coat's outward normal.
    if(dot(normal,vViewPosition)<0.)normal=-normal;
  `).replace('#include <opaque_fragment>',`
    // Comb away from the centreline with a slight backwards sweep.
    vec3 p=napP;
    vec3 blend=pow(abs(napN),vec3(4.));blend/=max(.00001,blend.x+blend.y+blend.z);
    vec3 fibre=vec3(
      texture2D(nap,vec2(6.8*(p.y-.26*p.z-.004*sin(54.*p.z)),p.z*.99)).r,
      texture2D(nap,vec2(6.2*(p.x+.123*p.z+.002*cos(61.*p.z)),p.z*.85)).r,
      texture2D(nap,vec2(6.7*(p.x+p.x*p.y*2.32),p.y*1.18)).r);
    float silk=dot(fibre,blend)-.5;
    float fur=1.-smoothstep(.56,.86,max(vColor.r,max(vColor.g,vColor.b)));
    vec3 win=napWorld.x< -3.8?vec3(-7.94,1.92,-2.94):napWorld.z>0.?vec3(3.52,1.77,3.11):vec3(.38,1.8,-5.23);
    vec3 L=normalize(mat3(viewMatrix)*(win-napWorld));
    vec3 V=normalize(vViewPosition);
    float edge=pow(1.-clamp(dot(normal,V),0.,1.),2.4);
    float back=smoothstep(-.47,.48,dot(L,normal)-.275*dot(L,V));
    outgoingLight*=1.+fur*silk*.884;
    outgoingLight+=fur*(.6+silk*.87)*edge*(.27+.73*back)*vec3(.051,.103,.169);
    #include <opaque_fragment>`);
};

// A pointed lock: rounded normals at the root, light grazing the tip.
function brush(){
  const p=[],n=[],v=vec(),across=vec();
  function lock(root,normal,dir,len,width){
    across.crossVectors(normal,dir).normalize().multiplyScalar(width);
    v.copy(root).addScaledVector(normal,-.0013);
    p.push(...v.add(across).toArray(),...v.addScaledVector(across,-2).toArray(),
      ...v.copy(root).addScaledVector(dir,len).toArray());
    for(let j=0;j<3;j++)n.push(...normal.toArray());
  }
  function sew(add,color,paint){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    add(g,color,0,0,0,1,1,1,[0,0,0],paint);
  }
  return {lock,sew};
}
export function cheeks(add,color,paint){
  const {lock,sew}=brush(),r=sequence(4545),p=vec(),n=vec(),d=vec();
  for(const s of [-1,1])for(let i=0;i<845;i++){
    const h=r()*1.23-.804,a=r()*1.68-.94,R=Math.sqrt(1-h*h);
    p.set(s*.105*cos(a)*R,h*.092,.098*sin(a)*R);
    n.set(p.x/.105**2,p.y/.092**2,p.z/.098**2).normalize();
    d.set(s*(.55+.36*r()),-.2-r()*.71,.16*r()-.43).addScaledVector(n,.095).normalize();
    lock(p,n,d,(.0042+.0077*r())*(1-.39*Math.abs(h)),.00059+r()*.0014);
  }
  sew(add,color,paint);
}

// Eye-space coordinates remain fixed to the iris through a blink. The
// highlights are projections of the room's lights into the curved cornea.
const cornea=new T.SphereGeometry(1,32,22);
const eyeVS=`
varying vec2 where,windowAt,fireAt;
uniform vec3 windowPos;
vec2 glint(vec3 light,vec3 view){
  vec3 h=normalize(view+light*.81);
  return vec2(dot(h,normalize(modelMatrix[0].xyz)),dot(h,normalize(modelMatrix[1].xyz)));
}
void main(){
  where=position.xy;
  vec3 centre=modelMatrix[3].xyz;
  vec3 v=normalize(cameraPosition-centre);
  windowAt=glint(normalize(windowPos-centre),v);
  fireAt=glint(normalize(vec3(3.108,.44,-2.55)-centre),v);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const eyeFS=`
varying vec2 where,windowAt,fireAt;
uniform float dilation,warmth;
uniform vec3 iris;
void main(){
  vec2 w=where;
  float r=length(w);
  float aa=max(.012,fwidth(r)*.52);
  float a=atan(w.y,w.x)+.092*sin(r*7.);
  float spokes=sin(a*53.+sin(a*17.)*2.)*.14+cos(a*95.+.68*sin(23.*a))*.16;
  float vein=spokes*(1.-smoothstep(.012,.08,aa))+.103*sin(19.*a+sin(a*11.));
  vec3 colour=iris*(.866-.378*w.y+vein);
  float pupil=length(vec2(w.x/dilation,w.y/.869));
  float edge=1.-smoothstep(.765,.966,r);
  colour=mix(vec3(.021,.025,.017),colour,edge);
  colour+=vec3(.15,.102,.032)*exp(-13.*abs(1.16-pupil));
  float fw=max(.022,fwidth(pupil)*.61);
  colour=mix(vec3(.003,.006,.012),colour,smoothstep(1.-fw,1.+fw,pupil));
  colour+=vec3(.067,.099,.135)*smoothstep(.088,.885,w.y);
  vec2 q=w-vec2(-.17,.347)-windowAt*.485;
  q.y+=.215*q.x;
  vec2 glass=abs(q);
  float pane=1.-smoothstep(.134-aa,.172+aa,max(glass.x,glass.y*.88));
  float frame=mix(.41,1.,smoothstep(.004,.025+aa,min(glass.x,glass.y)));
  colour+=vec3(.72,.94,1.)*pane*frame+vec3(.16,.23,.29)*exp(-16.*dot(q,q));
  vec2 hot=w-fireAt*.57-vec2(.203,-.15);
  float tint=.25+.75*warmth;
  colour+=vec3(1.,.58,.178)*tint*(1.-smoothstep(.053-aa,.106+aa,length(hot)));
  colour+=vec3(.81,.94,1.)*(1.-smoothstep(.041-aa,.078+aa,length(q+vec2(.109,-.085))));
  gl_FragColor=vec4(colour,1.);
  #include <colorspace_fragment>
}`;
export function eyes(head,blink,colour,cosmo){
  const centre=vec(),front=vec(),win=vec(),fire=vec(),delta=vec();
  const uniforms={iris:{value:new T.Color(colour)},dilation:{value:.55},warmth:{value:0},windowPos:{value:win}};
  const finish=new T.ShaderMaterial({uniforms,vertexShader:eyeVS,fragmentShader:eyeFS});
  for(let x of [-1,1]){
    const lens=mesh(blink,cornea,finish,x*.049,.002,.012);
    lens.name='Iris';
    lens.rotation.set(.091,x*.422,x*(cosmo?.282:.159),'YXZ');
    lens.scale.set(.0275,.0235,.015);
  }
  let first=true;
  return dt=>{
    head.getWorldPosition(centre);head.getWorldDirection(front);
    const {x,z}=centre;
    if(x< -3.8)win.set(-7.94,1.92,-2.94);
    else if(z>0)win.set(3.52,1.77,3.11);
    else win.set(.38,1.8,-5.23);
    function exposure(point,range){
      delta.subVectors(point,centre);
      const fall=1/(1+delta.lengthSq()/range);
      return fall*(.227+.773*clamp(.32+.71*front.dot(delta.normalize())));
    }
    const heat=x< -3.8||z>0?.032:exposure(fire.set(3.108,.439,-2.55),6.5);
    const light=clamp(heat*1.32+exposure(win,8)*1.42);
    const width=(cosmo?.711:.672)-.476*light;
    uniforms.warmth.value=heat;
    const u=uniforms.dilation;
    u.value=first?width:damp(u.value,width,width<u.value?6.42:3.38,dt);
    first=false;
  };
}
export function tips(add,color,s){
  const {lock,sew}=brush(),r=sequence(7128),a=vec(.028*s,.099,-.024);
  const p=vec(),n=vec(),d=vec();
  for(let j of [-1,1])for(let i=0;i<121;i++){
    const t=r(),h=j===1;
    p.set((h?.045:-.052)*s,.002,h?.008:.03).lerp(a,t);
    n.set(s*j,.26,.52).normalize();
    d.set(.34*j*s,.95,-.22+r()*.32).normalize();
    lock(p,n,d,.004+r()*.008,.001+r()*.001);
  }
  sew(add,color);
}
export function plumeHair(add,color,paint,tube,fluff){
  const {lock,sew}=brush(),r=sequence(7124);
  const position=tube.attributes.position,normal=tube.attributes.normal;
  const p=vec(),n=vec(),d=vec(),a=vec(),b=vec();
  for(let i=0;i<2160;i++){
    const j=Math.floor(r()*59),k=Math.floor(r()*10),h=j*11+k,f=r(),u=r();
    p.fromBufferAttribute(position,h).lerp(a.fromBufferAttribute(position,h+1),f);
    b.fromBufferAttribute(position,h+11).lerp(a.fromBufferAttribute(position,h+12),f);
    n.fromBufferAttribute(normal,h).lerp(a.fromBufferAttribute(normal,h+1),f).normalize();
    d.subVectors(b,p).normalize().addScaledVector(n,.39+r()*.42).normalize();
    p.lerp(b,u);
    lock(p,n,d,(.006+r()*.006)*(fluff?1.2:.98),.001+r()*.00135);
  }
  sew(add,color,paint);
}
