import * as T from './three.module.min.js';
import {copySight} from './lens.js';
import {vec,sin,cos,mesh,model,PI} from './shapes.js';
import {glowLevel,sensitivity} from './optics.js';

export const turbulence=`
float seed2(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float field2(vec2 p){
  vec2 u=floor(p),w=fract(p);w=w*w*(3.-2.*w);
  return mix(mix(seed2(u),seed2(u+vec2(1.,0.)),w.x),
    mix(seed2(u+vec2(0.,1.)),seed2(u+1.),w.x),w.y);
}`;
export const charGLSL=turbulence+`
// Split ends and axial cracks run around the actual logs, not over the
// fireplace surround. Char flakes are dark even opposite an orange core.
vec3 charcoal(vec3 p,float time,float source){
  vec2 q=vec2(p.z*11.7,(p.y+1.31*p.x)*38.5);
  float fissure=field2(q*.56),kindling=field2(q*vec2(.72,1.15)+fissure*.57);
  float scar=field2(q*vec2(2.64,1.99)+.347*kindling);
  float ash=field2(q*vec2(8.37,4.9));
  float chill=mix(kindling,fissure,.37)+.136*(ash-.5);
  float heat=field2(vec2(q.x*1.263+time*.278,q.y*.41-time*.817));
  float fibre=field2(q*vec2(2.98,8.26)+vec2(.65*scar,2.13*fissure));
  float crumb=field2(q*vec2(16.6,6.9)+fibre*1.63);
  float crack=1.-smoothstep(.012,.079,abs(scar-.536+.162*(crumb-.5)));
  float line=1.-smoothstep(.009,.049,abs(kindling-.419+.066*(fibre-.5)));
  float crosscut=1.-smoothstep(.026,.107,abs(fibre-.467));
  float gap=max(crack*mix(.23,.907,ash),line*(.527+.66*crumb));
  gap=max(gap,crosscut*smoothstep(.46,.8,ash)*.73);
  float charge=smoothstep(.14,.692,chill+.2*heat-.067);
  float live=charge*(.137+.863*gap)*(.67+.51*heat)*source;
  vec3 crust=vec3(.083,.065,.061)*(.297+.92*ash+.53*scar);
  crust*=.361+.71*fibre+.667*crumb;
  crust+=vec3(.251,.213,.189)*smoothstep(.57,.87,scar)*ash*(.163+1.32*crumb);
  return crust*(1.-gap*.62)+vec3(1.29,.163,.021)*live+
    vec3(.84,.637,.086)*smoothstep(.407,.995,live);
}
`;
export function charcoal(scene,clock){
  const material=new T.ShaderMaterial({
    uniforms:{clock,embers:glowLevel,exposure:sensitivity},
    vertexShader:`varying vec3 world,n;
      void main(){
        world=position;n=normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
      }`,
    fragmentShader:charGLSL+`
      varying vec3 world,n;
      uniform float clock,embers,exposure;
      void main(){
        vec3 N=normalize(n);
        vec3 heat=charcoal(world,clock,embers);
        vec3 coal=heat*(.79+.31*N.y)+vec3(.287,.063,.024)*max(.0,N.y);
        gl_FragColor=vec4(coal*sqrt(exposure),1.);
      }`
  });
  const clinker=new T.DodecahedronGeometry(1,0);
  const pile=model(scene,({add})=>{
    let s=52;
    const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
    for(let i=0;i<136;i++){
      const r=.011+rand()*.029;
      const x=2.994+.229*rand(),z=-2.55+.829*(rand()-.5);
      const y=.118+.119*rand()*(1.-Math.abs(z+2.55));
      add(clinker,'#5b3527',x,y,z,r,r*(.47+rand()*.41),r*1.34,[rand()*2,rand()*5,.473*rand()]);
    }
  },material);pile.name='Coal bed';
}
export function ribbons(scene,clock){
  const position=[],uv=[],embers=[],index=[];
  for(let j=0;j<23;j++){
    const x=3.051+.147*(.5+.5*sin(67*j+1));
    const z=-2.926+.747*((j*.618034)%1);
    const y=.286+.031*cos(83.17*j)+.052*(j%3);
    const id=j*13.297;
    const edge=Math.abs(z+2.55)/.376;
    const h=(.343+.161*cos(3.63*j))*(1.-.395*edge)+.02;
    const w=.038+.055*(.5+.5*sin(4.3*j+.353));
    for(let k=0;k<=22;k++){
      const i=position.length/3;
      for(let a of [-1,1]){
        position.push(x,y,z);uv.push(a,k/22);embers.push(w,h,id);
      }
      if(k<22)index.push(i,i+2,i+1,i+1,i+2,i+3);
    }
  }
  const geo=new T.BufferGeometry();
  for(let [name,src,k]of [['position',position,3],['uv',uv,2],['wick',embers,3]])geo.setAttribute(name,new T.Float32BufferAttribute(src,k));
  geo.setIndex(index);geo.boundingSphere=new T.Sphere(vec(3.11,.56,-2.55),.72);
  const flames=mesh(scene,geo,new T.ShaderMaterial({
    uniforms:{clock,embers:glowLevel},transparent:true,depthWrite:false,forceSinglePass:true,
    side:T.DoubleSide,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 wick;uniform float clock,embers;
      varying vec2 q;varying float id;
      void main(){
        q=uv;id=wick.z;
        float h=q.y,t=clock;
        float drift=.86+.106*sin(3.93*t+id)+.122*sin(t*6.789+id*2.64);
        float wave=sin(h*7.21-4.52*t+id)+.63*sin(h*11.63-t*8.12+id*.37);
        float angle=sin(id)*.817+.44*wave;
        float width=wick.x*pow(1.-h,.58)*(.87+.223*wave);
        vec3 p=position;
        p.y+=h*wick.y*drift*(.752+.23*embers);
        p.x+=.021*h*wave+q.x*width*sin(angle);
        p.z+=.014*h+.057*wave*h+q.x*width*cos(angle)+.024*sin(id+3.02*t);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:turbulence+`
      varying vec2 q;varying float id;
      uniform float clock,embers;
      void main(){
        float t=clock;
        vec2 p=vec2(q.x+id,5.2*q.y-2.37*t);
        float one=field2(p*vec2(1.423,.96));
        float two=field2(p*2.665+vec2(one*1.53,-1.35*t));
        float fold=.75*one+.25*two;
        float body=1.-abs(q.x+.34*(fold-.5));
        float inner=body*.55+.49*fold-.544*q.y;
        float sheet=smoothstep(.06,.25,inner)*(1.-smoothstep(.716,.988,q.y));
        float skirt=smoothstep(0.,.22,q.y)*smoothstep(.0,.45,body);
        float lip=smoothstep(.195,.535,inner);
        float fireHeart=smoothstep(.411,.834,inner)*smoothstep(.085,.211,q.y);
        vec3 radiant=mix(vec3(.86,.083,.009),vec3(1.,.389,.019),lip);
        radiant=mix(radiant,vec3(1.,.829,.34),fireHeart);
        gl_FragColor=vec4(radiant,sheet*skirt*(.31+.14*embers)*(.44+.56*fold));
      }`
  }));
  flames.name='Flame';flames.renderOrder=.22;
}

// Capture only the hot column, after the fire and before the tumbler.
// Solid foreground silhouettes continue to win the depth test.
export function convection(scene,clock){
  const size=new T.Vector2(),origin=new T.Vector2(),span=new T.Vector2(),focus=vec();
  const u={clock,origin:{value:origin},span:{value:span},column:{value:null},density:{value:0}};
  let frame;
  const heat=mesh(scene,new T.PlaneGeometry(.951,.64),new T.ShaderMaterial({
    uniforms:u,depthWrite:false,transparent:true,
    vertexShader:`varying vec2 q;
      void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:turbulence+`
      uniform float clock,density;uniform vec2 origin,span;
      uniform sampler2D column;varying vec2 q;
      void main(){
        vec2 point=gl_FragCoord.xy-origin;
        vec2 edge=min(point,span-point);
        if(min(edge.x,edge.y)<3.)discard;
        vec2 coord=vec2(q.x*17.,q.y*6.18-clock*3.92);
        float warp=field2(coord)-.5;
        float flutter=field2(coord*1.84+1.39*warp)-.5;
        float draft=field2(vec2(q.x*6.81+warp*.235,q.y*3.87-clock*1.24));
        float narrow=abs(q.x-.5+.035*sin(clock*1.86-7.2*q.y));
        float window=(1.-smoothstep(.356,.492,narrow))*smoothstep(.01,.233,q.y)*(1.-smoothstep(.774,1.,q.y));
        float w=window*density*smoothstep(3.,11.,min(edge.x,edge.y));
        vec2 offset=vec2(warp+flutter*.426,flutter*.39)*w*4.19;
        vec3 image=texture2D(column,(point+offset)/span).rgb;
        float curl=field2(vec2((q.x+.118*draft+.043*warp)*12.14,q.y*4.2-clock*1.39));
        float veil=smoothstep(.414,.841,.38*draft+.62*curl)*smoothstep(.161,.835,q.y);
        image=mix(image,vec3(.482,.411,.395),.29*veil);
        gl_FragColor=vec4(image,min(.89,w*1.49));
      }`
  }),3.006,.596,-2.55);
  heat.rotation.y=-PI*.5;heat.name='Heat and smoke';heat.renderOrder=.64;
  heat.onBeforeRender=(renderer,scene,cam)=>{
    renderer.getDrawingBufferSize(size);
    focus.copy(heat.position).applyMatrix4(cam.matrixWorldInverse);
    const px=.53*size.y*cam.projectionMatrix.elements[5]/Math.max(.09,-focus.z);
    const bound=px<=225?256:px<=445?512:1024;
    const w=Math.min(size.x,bound),h=Math.min(size.y,bound);
    if(!frame||span.x!==w||span.y!==h){
      frame?.dispose();
      frame=new T.FramebufferTexture(w,h);
      frame.minFilter=frame.magFilter=T.LinearFilter;
      u.column.value=frame;span.set(w,h);
    }
    u.density.value=Math.min(1,px/239);
    focus.applyMatrix4(cam.projectionMatrix);
    origin.set(Math.round((focus.x+1)*.5*size.x-w*.5),Math.round((focus.y+1)*.5*size.y-h*.5));
    origin.x=T.MathUtils.clamp(origin.x,0,size.x-w);
    origin.y=T.MathUtils.clamp(origin.y,0,size.y-h);
    copySight(renderer,frame,origin);
  };
}
