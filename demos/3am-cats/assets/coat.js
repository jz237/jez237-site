import * as T from './three.module.min.js';
import {vec,cos,sin,mesh,clamp,damp} from './shapes.js';
import {model,step} from './shapes.js';
import {glowLevel,sensitivity} from './optics.js';

// Short hairs are stitched into the same draw as their hinge. For the
// undercoat a tiny mipmapped field keeps distant fur from sparkling.
function sequence(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
const rand=sequence(301);
export const nap=new T.DataTexture(Uint8Array.from({length:16384},()=>rand()*256),128,128,T.RedFormat);
nap.wrapS=nap.wrapT=T.RepeatWrapping;nap.magFilter=T.LinearFilter;
nap.generateMipmaps=true;nap.minFilter=T.LinearMipmapLinearFilter;nap.needsUpdate=true;
export const satin=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x0a0c14,shininess:7});
satin.onBeforeCompile=s=>{
  s.uniforms.nap={value:nap};s.uniforms.heat=glowLevel;s.uniforms.exposureLevel=sensitivity;
  const vary='varying vec3 napP,napN,napWorld;\n';
  s.vertexShader=vary+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    napP=position; napN=normal; napWorld=(modelMatrix*vec4(position,1.)).xyz;`);
  s.fragmentShader=vary+'uniform sampler2D nap;uniform float heat,exposureLevel;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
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
    vec3 fireRay=vec3(3.108,.48,-2.55)-napWorld;
    if(napWorld.z<0.&&napWorld.x> -3.8){
      float warm=heat*max(0.,dot(normal,normalize(mat3(viewMatrix)*fireRay)))*3.6/(1.98+dot(fireRay,fireRay));
      outgoingLight+=vec3(1.67,.55,.185)*(.015+diffuseColor.rgb)*warm;
    }
    outgoingLight*=exposureLevel;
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
// The lids travel over the cornea, not through it. Keep the corners
// fixed. The upper lid travels farther; both follow the same closing arc.
const sweep=`
  uniform float opening,spacing;
  vec3 slide(vec3 p,float open){
    float s=sign(p.x),u=clamp((abs(p.x)-spacing)/.01555,-1.,1.);
    float r=sqrt(max(0.,1.-u*u))*(1.-.328*u*u);
    float base=.00331*u-.00088*u*r-s*.00052;
    float line=base-.00228*r;
    float a=p.y-base;
    float y=mix(line,p.y,open);
    float ry=y-base;
    float v=a/(a<0.?.00891:.0113),w=ry/(ry<0.?.00891:.0113);
    p.z+=.0054524*(v*v-w*w);
    p.y=y;
    return p;
  }`;
// Eye-space coordinates remain fixed to the iris through a blink. The
// highlights are projections of the room's lights into the curved cornea.
const eyeVS=`
${sweep}
uniform float side;
varying vec2 where,windowAt,fireAt;
varying float rim,returnLight;
uniform vec3 windowPos;
vec2 glint(vec3 light,vec3 view){
  vec3 h=normalize(view+light*.81);
  return vec2(dot(h,normalize(modelMatrix[0].xyz)),dot(h,normalize(modelMatrix[1].xyz)));
}
void main(){
  vec3 pivot=vec3(spacing*side,-side*.00052,0.);
  vec3 cornea=slide(position+pivot,opening)-pivot;
  where=vec2(uv.x,cornea.y/.01485);
  cornea.y/=opening;
  rim=abs(normal.x);
  vec3 centre=modelMatrix[3].xyz;
  vec3 v=normalize(cameraPosition-centre),w=normalize(windowPos-centre);
  vec3 front=normalize(modelMatrix[2].xyz);
  // Retroreflection: unlike a specular glint, the tapetum sends light
  // almost directly back towards its source. Both angles have to agree.
  returnLight=smoothstep(.972,.9978,dot(w,v))*smoothstep(.47,.91,dot(front,w));
  // A cat at floor level sees the weaker return from the lowest pane.
  // Use the real sill height rather than turning the pupils into lamps.
  float sill=centre.x< -3.8?1.22:centre.z>0.?.909:.789;
  vec3 low=normalize(vec3(windowPos.x,sill,windowPos.z)-centre);
  float reflex=smoothstep(.984,.9967,dot(low,v))*smoothstep(.46,.92,dot(front,low));
  returnLight=max(returnLight,.517*reflex);
  windowAt=glint(w,v);
  fireAt=glint(normalize(vec3(3.108,.44,-2.55)-centre),v);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(cornea,1.);
}`;
const eyeFS=`
varying vec2 where,windowAt,fireAt;
varying float rim,returnLight;
uniform float dilation,warmth,side,embers,exposure,opening;
uniform vec3 iris;
uniform sampler2D cells;
uniform vec2 look;
void main(){
  vec2 w=where;
  vec2 pupilAt=w-look+vec2(.052*side,.026);
  float r=length(pupilAt);
  float aa=max(.012,fwidth(r)*.42);
  float a=atan(pupilAt.y,pupilAt.x)+.067*sin(r*7.);
  float spokes=sin(a*53.+sin(a*17.)*2.)*.193+cos(a*95.+.68*sin(23.*a))*.18;
  float vein=spokes*(1.-smoothstep(.012,.08,aa))+.097*sin(19.*a+sin(a*11.));
  // Short pigment flecks between the radial crypts. Sample the
  // tangent in Cartesian space so no stripe appears at the seam.
  vec2 shaft=vec2(cos(a),sin(a));
  float mote=texture2D(cells,shaft*(.219+.047*r)+.121*pupilAt+side*.029).r-.5;
  float cloud=texture2D(cells,shaft*.062+pupilAt*.013).r-.5;
  float pigment=.403+.083*sin(a*8.+cos(5.*a))+.051*cos(31.*r+sin(13.*a));
  pigment+=.322*mote+.233*cloud;
  vec3 colour=mix(iris,iris*vec3(1.12,.79,.55),.53*exp(-7.*abs(r-.56)));
  colour*=mix(vec3(.93,1.096,.821),vec3(1.1,.80,.762),smoothstep(-.25,.31,cloud+.16*vein));
  colour*=max(.021,pigment-.333*w.y+vein*.48);
  colour*=1.-.58*smoothstep(.56,.85,r);
  float pupil=length(vec2(pupilAt.x/(dilation+.009*mote),pupilAt.y/.826));
  pupil+=.28*(1.-smoothstep(.2,.56,dilation))*abs(pupilAt.y);
  colour=mix(vec3(.018,.024,.019),colour,1.-smoothstep(.768,.945,r));
  colour+=vec3(.087,.058,.019)*exp(-12.*abs(1.13-pupil));
  float fw=max(.019,fwidth(pupil)*.56);
  vec3 tapetum=mix(iris,vec3(.319,.924,.331),.72);
  float sheen=returnLight*(1.-.524*pupil*pupil)*(.793+.161*vein);
  vec3 dark=vec3(.002,.004,.006)+tapetum*sheen*1.57;
  colour=mix(dark,colour,smoothstep(1.-fw,1.+fw,pupil));
  colour*=1.-.67*smoothstep(.59,.986,rim);
  colour*=.71+.29*opening-.144*smoothstep(.023,.52,w.y);
  colour+=vec3(.046,.074,.094)*smoothstep(.048,.765,w.y);
  colour*=1.-.43*smoothstep(.35,.95,rim)*smoothstep(-.14,.55,w.y);
  colour+=vec3(.022,.034,.058)*exp(-9.*pow(abs(w.y-.17+.185*w.x),1.86));
  vec2 q=w-vec2(-.174,.169)-windowAt*.556;
  q.y+=.168*q.x;
  vec2 glass=abs(q);
  float pane=1.-smoothstep(.094-aa,.143+aa,max(glass.x,glass.y*.891));
  float bars=.47+.53*smoothstep(.002,.022+aa,min(glass.x,glass.y));
  colour+=vec3(.57,.71,.86)*pane*bars*.72+vec3(.09,.16,.25)*exp(-15.*dot(q,q));
  vec2 hot=w-fireAt*.615-vec2(.179,-.151);
  colour+=vec3(1.,.56,.178)*(.233+.83*warmth)*embers*(1.-smoothstep(.045-aa,.096+aa,length(hot)));
  colour+=vec3(.72,.91,1.)*(1.-smoothstep(.036-aa,.071+aa,length(q+vec2(.098,-.065))));
  float tear=smoothstep(.878,.99,rim)*smoothstep(.11,.57,-w.y);
  colour+=vec3(.216,.332,.376)*tear*(.4+.49*cos(w.x*8.));
  colour=mix(vec3(.006,.003,.004),colour,smoothstep(.047,.213,opening));
  gl_FragColor=vec4(colour*exposure,1.);
  #include <colorspace_fragment>
}`;
function aperture(u,v,s){
  const r=Math.sqrt(Math.max(0,1-u*u))*(1-.328*u*u);
  const y=r*(v<0?.00891:.0113)*v+.00331*u-.00088*u*r;
  return [s*.01555*u,y,.00634*(1.-u*u-.86*r*r*v*v)-.00586*u];
}
function lens(s){
  const pos=[],uv=[],rim=[],idx=[];
  for(let j=0;j<=16;j++)for(let i=0;i<=32;i++){
    const u=i/16-1,v=j/8-1,p=aperture(u,v,s);
    pos.push(...p);uv.push(p[0]/.0158,p[1]/.01485);
    rim.push(Math.max(Math.abs(u)**3,Math.abs(v)),0,0);
    if(i<32&&j<16){const a=j*33+i;idx.push(a,a+1,a+33,a+1,a+34,a+33)}
  }
  const geo=new T.BufferGeometry();
  for(let [key,a,n]of [['position',pos,3],['uv',uv,2],['normal',rim,3]])geo.setAttribute(key,new T.Float32BufferAttribute(a,n));
  geo.setIndex(idx);
  return geo;
}
const rimMaterial=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,shininess:65,specular:0x69635f});
export function eyes(head,blink,colour,cosmo){
  const centre=vec(),front=vec(),win=vec(),fire=vec(),delta=vec(),local=vec();
  const spacing=cosmo?.03295:.0322;
  const shared={cells:{value:nap},opening:{value:1},spacing:{value:spacing},iris:{value:new T.Color(colour)},dilation:{value:.55},warmth:{value:0},windowPos:{value:win},exposure:sensitivity,embers:glowLevel};
  const lids=rimMaterial.clone();
  lids.onBeforeCompile=s=>{
    s.uniforms.opening=shared.opening;s.uniforms.spacing=shared.spacing;
    s.vertexShader=sweep+'\n'+s.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=slide(position,opening);
      transformed.y/=opening;
    `);
  };
  const gaze=[];
  for(let x of [-1,1]){
    const look=new T.Vector2();gaze.push(look);
    const uniforms={...shared,side:{value:x},look:{value:look}};
    const finish=new T.ShaderMaterial({uniforms,vertexShader:eyeVS,fragmentShader:eyeFS,side:T.DoubleSide});
    const mid=x*spacing,z=.0643;
    const eye=mesh(blink,lens(x),finish,mid,0,z);eye.name='Iris';eye.position.y=-x*.00052;
    model(blink,({add,cord,ball})=>{
      for(let j of [-1,1]){
        const rim=Array.from({length:29},(_,k)=>{
          const [X,Y,Z]=aperture(-cos(k*Math.PI/28),j,x);
          return [X+mid,Y-x*.00052,Z+z+.00043];
        });
        const path=new T.CatmullRomCurve3(rim.map(p=>vec(...p)));
        const arc=new T.TubeGeometry(path,42,j===1?.00126:.00096,7);
        const point=vec(),vertex=vec(),p=arc.attributes.position;
        for(let i=0;i<p.count;i++){
          const k=Math.floor(i/8)/42;
          path.getPointAt(k,point);
          const f=.19+.81*Math.pow(Math.max(0,sin(Math.PI*k)),.39);
          vertex.fromBufferAttribute(p,i).sub(point).multiplyScalar(f).add(point);
          p.setXYZ(i,vertex.x,vertex.y,vertex.z);
        }
        add(arc,j===1?'#21151a':'#36282c');
        if(j===-1)cord('#907671',rim.slice(4,18).map(([X,Y,Z])=>[X,Y+.00048,Z+.00122]),.00038,16,4);
      }
      ball('#542e31',x*.01703,-.00326-x*.00052,.07051,.00127,.00086,.00106);
    },lids);
  }
  let first=true;
  return (dt,time=0,attention=0,cam=null)=>{
    shared.opening.value=clamp(blink.scale.y,.025,1.02);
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
    const width=(cosmo?.628:.605)-.471*light;
    shared.warmth.value=heat;
    const u=shared.dilation;
    u.value=first?width:damp(u.value,width,width<u.value?6.42:3.38,dt);
    // Paired saccades, small independent vergence and a head-relative fix.
    const glance=Math.tanh(6*sin(2.19*time+.62*sin(5.71*time)));
    let dx=.089*glance+.046*cos(time*1.07),dy=.041*sin(2.37*time);
    if(cam){
      head.worldToLocal(local.copy(cam.position)).normalize();
      const notice=step(.243,.844,local.z)*(.52+.48*attention);
      dx+=notice*(clamp(local.x*.57,-.284,.284)-dx);
      dy+=notice*(clamp(local.y*.47,-.193,.193)-dy);
    }
    for(let i=0;i<2;i++){
      const g=gaze[i],s=i*2-1;
      g.x=damp(g.x,dx+s*(.016*sin(3.74*time+i)-.022*attention),14+2*i,dt);
      g.y=damp(g.y,dy+.011*sin(time*2.664+i),15,dt);
    }
    first=false;
  };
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
