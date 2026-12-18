import {T,V,PI,TAU,seed,clamp,mix,sin,cos,smooth,mesh,group,common} from './core.js'
import {Pool} from './fauna.js'
// Virtual scanning electron optics. Units on the specimen stage are 100 μm.
// There is no camera feed or photographed slide. All surfaces have depth;
// the second pass estimates detector occlusion in specimen coordinates.
const X=V(1,0,0),Y=V(0,1,0),Z=V(0,0,1)
function material(u,kind=0){
 return new T.ShaderMaterial({uniforms:{...u,typeID:{value:kind}},side:T.DoubleSide,
 vertexShader:`
  uniform float typeID,clock;
  varying vec3 pos,norm,base,here,materialPoint,weights;
  varying vec2 coords;
  void main(){
   vec3 p=position;coords=uv;
   here=p;
   #ifdef USE_INSTANCING
    base=instanceColor;
    mat3 B=mat3(instanceMatrix);
    // Keep fine relief in the local frame of each moving carrier and hair.
    vec3 lengths=vec3(length(B[0]),length(B[1]),length(B[2]));
    materialPoint=p*lengths+base.zyx*.31;
    weights=normalize(normal/max(lengths,vec3(.00001)));
    vec3 n=normal/max(vec3(1.e-12),vec3(dot(B[0],B[0]),dot(B[1],B[1]),dot(B[2],B[2])));
    pos=(instanceMatrix*vec4(p,1.)).xyz;
    norm=normalize(normalMatrix*B*n);
   #else
    base=vec3(.34,.16,.062);materialPoint=p;weights=normal;
    pos=p;norm=normalize(normalMatrix*normal);
   #endif
   gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
  }`,
 fragmentShader:`
  ${common}
  uniform float typeID,detector,clock,microtype;
  varying vec3 pos,norm,base,here,materialPoint,weights;
  varying vec2 coords;
  vec2 relief(vec2 skin,float fine,vec3 J,float scales,float micro){
     vec2 q=skin*vec2(182.,245.)*(microtype>2.5?.83:1.)+vec2(.49*micro,.68*scales);
     q+=.23*vec2(noise(q*.72+3.),noise(q*.83+12.));
     vec2 root=floor(q),off=fract(q);float best=8.,other=8.,seed=0.;
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
        vec2 k=vec2(float(i),float(j));
        vec2 drift=vec2(hash(root+k),hash(root+k+17.86));
        vec2 delta=k+.12+.76*drift-off;
        float d=dot(delta,delta);
        if(d<best){other=best;best=d;seed=drift.x;}else other=min(d,other);
     }
     float radius=sqrt(best),ridge=sqrt(other)-radius;
     float ridgeWall=peak(ridge*13.);
     float ostium=peak(radius/(.064+.145*seed));
     float lip=peak((radius-.104-.136*seed)*16.);
     float rib=sin((skin.x+skin.y*.34)*3162.+8.*micro+4.2*scales+.31*radius);
     float salts=noise(1162.*skin+J.gr);
     float dust=(noise(3870.*skin+.5*salts)-.5)*fine;
     float h=.29*ridgeWall-.65*ostium+.23*lip+.18*rib+.42*salts+.2*dust;
     float contrast=(.22*ridgeWall-.54*ostium+.19*lip+.083*rib+.34*(salts-.5)+.41*dust+.17*(seed-.5));
     if(microtype>.5&&microtype<1.5){
       // Suspension: a soft pellet with shallow folds, no rigid cell wall.
       float fold=sin((skin.y+.26*skin.x)*1303.+8.71*micro+5.*scales+1.35*salts);
       float bud=peak((radius-.22)*11.)*smoothstep(.51,.66,seed);
       h=.195*fold-.29*ostium+.32*bud+.63*salts+.37*dust;
       contrast=.13*fold-.39*ostium+.15*bud+.31*(salts-.5)+.62*dust;
     }else if(microtype>1.5&&microtype<2.5){
       // Scutes split into parallel, cross-linked strips around the hairs.
       float slat=sin(2093.*skin.x+253.*skin.y+2.7*micro+.54*salts);
       float bridge=peak(3.*slat)*pow(.5+.5*rib,3.);
       h=.28*slat+.17*bridge-.31*ostium+.33*salts+.25*dust;
       contrast=.126*slat+.14*bridge-.48*ostium+.24*(salts-.5)+.41*dust;
     }else if(microtype>2.5){
       // Fertile shell: reinforced, reticulated perforations.
       float cup=peak(6.*radius);
       h=.48*ridgeWall+.31*lip-.43*cup+.31*salts+.25*dust;
       contrast=.44*ridgeWall+.21*lip-.62*cup-.094+.3*(salts-.5)+.41*dust;
     }
     return vec2(h,contrast);
  }
  void main(){
   vec3 n=normalize(norm);
   if(!gl_FrontFacing)n=-n;
   vec2 skin=materialPoint.xy+materialPoint.z*vec2(.37,.196);
   vec3 H=texture2D(mapBio,skin*1.44).rgb,J=texture2D(mapBio,skin*.35).rgb;
   float scales=noise(skin*46.+.6*J.gb);
   float micro=noise(skin*138.+H.gb+.36*scales);
   vec2 warp=skin*vec2(82.,55.)+1.3*J.bg+.45*H.gb;
   float bead=max(0.,1.-length(fract(warp)-.5)*2.2);
   float rift=sin(3.7*J.g+here.y*36.+here.x*2.+2.6*scales+H.r);
   float cut=pow(sat(.52+.48*rift),5.);
   float wrinkle=(typeID==1.?cut*.78:.125*cut)+H.g*.49+J.r*.34+micro*.27;
   vec3 shift=vec3(dFdx(wrinkle),dFdy(wrinkle),0.);
   n=normalize(n-.56*shift+vec3(H.r-.04,J.g-.14,H.b-.09)*.23);
   // Below a micron the detector resolves an irregular mosaic with
   // recessed pores, raised lips, pleats and two scales of surface grain.
   float pixel=max(length(dFdx(materialPoint)),length(dFdy(materialPoint)));
   float microView=(1.-smoothstep(.00032,.00142,pixel));
   float etch=0.;
   if(microView>.001){
     vec3 blendN=pow(abs(weights),vec3(6.));blendN/=max(.00001,dot(blendN,vec3(1.)));
     float fine=1.-smoothstep(.000089,.00041,pixel);
     vec2 e=vec2(0.);
     if(blendN.x>.001)e+=blendN.x*relief(materialPoint.zy,fine,J,scales,micro);
     if(blendN.y>.001)e+=blendN.y*relief(materialPoint.xz,fine,J,scales,micro);
     if(blendN.z>.001)e+=blendN.z*relief(materialPoint.xy,fine,J,scales,micro);
     float h=e.x;
     vec2 grad=vec2(dFdx(h),dFdy(h));
     n=normalize(n-vec3(grad,0.)*microView*min(4.,.00072/max(.00001,pixel)));
     etch=microView*e.y;
   }
   float key=sat(.16+.83*dot(n,normalize(vec3(-.53,.64,.49))));
   float rim=pow(sat(1.-abs(n.z)),1.45);
   float detail=.76+.25*scales+micro*.14-.41*H.r+wrinkle*.22+.18*bead;
   float charge=.18+.54*key+.39*rim+.078*dot(n,vec3(-.71,.12,.31));
   float shade=dot(base,vec3(.3,.52,.18));
   vec3 c=charge*detail*(.37+.81*sqrt(max(0.,shade)))*vec3(.85,.938,.923);
   if(detector>.5){
    float shine=pow(sat(dot(n,normalize(vec3(-.44,.32,.82)))),45.);
    c=base*charge*detail+vec3(.54,.87,1.)*(.17*rim+.21*shine);
    c+=vec3(.14,.038,.003)*H.r;
    if(detector>1.5)c=(.032+.28*shade)*vec3(.15,.2,.45)+vec3(.031,.83,.48)*(H.r*2.1+J.b*.42+rim*.27+base.g*.5)*detail+vec3(.39,.046,.006)*base.r*key;
   }
   gl_FragColor=vec4(c*max(.24,1.+etch),1.);
  }`})
}
function grainBed(){
 const g=new T.PlaneGeometry(13,13,215,215),p=g.attributes.position
 for(let i=0;i<p.count;i++){
   let x=p.getX(i),y=p.getY(i),a=sin(x*5+y*2)+.6*cos(7*y+2*x)
   p.setZ(i,-.29+.069*a+.021*sin(y*18+x*13+a*3)+.0091*sin(y*48+a*13))
 }
 g.computeVertexNormals();return g
}
function redCell(hi=false){
 const g=new T.SphereGeometry(1,hi?142:42,hi?98:28),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  p.setXYZ(i,x,y,z*(.29+1.54*(x*x+y*y))+.086*sin(x*4.5+y))
 }
 g.computeVertexNormals();return g
}
function ribbed(hi=false){
 const g=new T.SphereGeometry(1,hi?176:68,hi?218:66),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(z,x)
  let r=1.+.048*sin(y*54.+sin(a*6.))+.034*cos(18*a+y*4.)
  p.setXYZ(i,x*r,y,z*r)
 }
 g.computeVertexNormals();return g
}
function cilia(hi=false){
 const g=new T.CylinderGeometry(.22,1,2,hi?28:8,hi?32:8,false),p=g.attributes.position
 for(let i=0;i<p.count;i++)p.setX(i,p.getX(i)+.81*(p.getY(i)**2))
 g.computeVertexNormals();return g
}
// Negative curvature gives the shell a curled edge and a deep, ribbed cup.
function husk(hi=false){
 const g=new T.PlaneGeometry(1,1,hi?69:18,hi?72:18),p=g.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)*2,v=.5-p.getY(i),flute=cos(14*u+3*v)
  const width=(.12+.87*Math.pow(sin(v*PI*.88),.73))*(1.-.8*v*v)
  p.setXYZ(i,u*width,v*(1+.027*flute),(.44*u*u+.059*flute)*width+.15*sin(v*5)-.8*v*v*v)
 }
 g.computeVertexNormals();return g
}
export class Scope{
 constructor(w){
  this.w=w;this.scene=new T.Scene()
  this.scene.background=new T.Color(0x070b0c)
  this.cam=new T.OrthographicCamera(-1,1,1,-1,.01,24)
  this.target=new T.WebGLRenderTarget(2,2,{depthTexture:new T.DepthTexture(2,2)})
  this.uniforms={mapBio:w.u.mapBio,clock:{value:0},detector:{value:0},microtype:{value:0}}
  const mat=material(this.uniforms),ridges=material(this.uniforms,1)
  this.bed=mesh(this.scene,grainBed(),material(this.uniforms,2))
  this.body=new Pool(this.scene,ribbed(),ridges,140)
  this.cell=new Pool(this.scene,redCell(),mat,226)
  this.bulbs=new Pool(this.scene,new T.SphereGeometry(1,12,9),mat,3240)
  this.spikes=new Pool(this.scene,cilia(),mat,3400)
  this.husks=new Pool(this.scene,husk(),ridges,364)
  this.pools=[this.body,this.cell,this.bulbs,this.spikes,this.husks]
  this.macroMeshes=[ribbed(true),redCell(true),new T.SphereGeometry(1,52,39),cilia(true),husk(true)]
  this.normalMeshes=this.pools.map(p=>p.obj.geometry)
  for(let geo of this.macroMeshes)geo.computeBoundingSphere()
  this.sphere=new T.Sphere();this.pose=new T.Matrix4()
  this.post=new T.Scene();this.screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
  this.screenU={albedo:{value:this.target.texture},depth:{value:this.target.depthTexture},aspect:{value:1},field:{value:2},pixels:{value:new T.Vector2(1,1)}}
  mesh(this.post,new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:this.screenU,depthWrite:false,depthTest:false,vertexShader:`
   varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}
  `,fragmentShader:`
   varying vec2 st;
   uniform sampler2D albedo,depth;uniform float aspect,field;uniform vec2 pixels;
   void main(){
     vec3 c=texture2D(albedo,st).rgb;
     float z=texture2D(depth,st).r;
     float shade=0.,lip=0.;
     vec2 ray=vec2(1.,0.);
     for(int i=0;i<20;i++){
      ray=mat2(-.737,.675,-.675,-.737)*ray;
      float r=.0016+float(i*i)*.000136;
      vec2 p=st+ray*vec2(1./aspect,1.)*r;
      float d=(z-texture2D(depth,p).r)*23.99;
      float unit=r*field;
      shade+=smoothstep(.09*unit,.83*unit,d)*(1.-smoothstep(5.*unit,18.*unit,d));
      lip+=smoothstep(.002,.035,-d)*(1.-smoothstep(.0,.014,r));
     }
     c=c*exp(-shade*.103)+lip*.039;
     vec2 coord=st-.5;
     c*=1.-.37*dot(coord,coord);
     gl_FragColor=vec4(max(c,vec3(0.)),1.);
     #include <colorspace_fragment>
   }`}))
  this.reset()
 }
 reset(){this.az=-.31;this.el=.38;this.zoom=1;this.offset=V();this.mode=0;this.pick=0;this.pan=false}
 orbit(dx,dy,pan=false){
  if(this.pan||pan){
   let k=this.range/innerHeight
   this.offset.addScaledVector(X.clone().applyQuaternion(this.cam.quaternion),-dx*k)
   this.offset.addScaledVector(Y.clone().applyQuaternion(this.cam.quaternion),dy*k)
   this.offset.clampScalar(-2.63,2.63);this.offset.z=clamp(this.offset.z,-.18,1.18)
  }else{
   this.az=clamp(this.az-dx*.008,-1.25,1.25)
   this.el=clamp(this.el+dy*.008,-1.25,1.25)
  }
 }
 scale(v){this.zoom=clamp(this.zoom*v,1,55)}
 // Orthographic calipers hit the *rendered* triangle surfaces, not the
 // screen plane. Test on contact only; avoid per-frame synchronous readback.
 surface(x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera(new T.Vector2(2*x/innerWidth-1,1-2*y/innerHeight),this.cam)
  const list=this.scene.children.filter(o=>o.visible)
  for(let o of list)if(o.isInstancedMesh)o.computeBoundingSphere()
  const hits=ray.intersectObjects(list,false)
  return hits.length?hits[0].point:null
 }
 build(sample,time){
  const {bulbs,spikes,cell,body}=this,rand=seed(sample.seed),t=time*(.67+.44*sample.motion)
  const dot=(p,w,h,d,c)=>bulbs.add(p,X,Y,Z,w,h,d,c)
  const egg=(p,w,h,d,c)=>body.add(p,X,Y,Z,w,h,d,c)
  const hair=(a,b,r,c)=>spikes.segment(a,b,r,r,Math.abs(a.x-b.x)>.001?Z:X,c)
  const fringe=(p,r,count,length,col,slope=1,phase=0)=>{
    for(let j=0;j<count;j++){
     let theta=j*TAU/count+.1*sin(j*7),u=cos(theta),v=sin(theta)
     const s=p.clone().add(V(u*r,v*r,0)),L=length*(.61+.39*rand())
     let w=s.clone().add(V((.5*u*slope+.27*sin(j*.31+3*t+phase))*L,(.5*v*slope+.16*cos(.14*j+t*2.2))*L,L))
     hair(s,w,.0107*L+.0031,col)
    }
  }
  this.bed.visible=sample.kind!==1
  if(sample.kind===0){
   // Ciliate rosettes with a nested throat, paired feeding cilia and spores.
   for(let k=0;k<49;k++){
    let a=k*2.3979,r=.52*Math.sqrt(k),w=k?.165+rand()*.139:.39
    let p=V(r*cos(a),r*sin(a),-.09)
    let l=.47*w+.041*cos(t*2.31-k)
    egg(p,w,w,w*1.61,0xc78c53)
    let q=p.clone().addScaledVector(Z,1.55*w)
    dot(q,w*.59,w*.59,.09,0x552514)
    dot(q.clone().addScaledVector(Z,.063),w*.32,w*.32,.041,0x281415)
    fringe(q,w*.61,k?24:94,w*1.28+l,0xe0cc96,1.11,a)
    for(let j=0;j<18;j++){
      let b=j*TAU/18,h=q.clone().add(V(.681*w*cos(b),.681*w*sin(b),-.012))
      dot(h,.044,.044,.056,0xe8b376)
    }
   }
  }else if(sample.kind===1){
   // Free-moving biconcave carriers and star-shaped coagulum in the collected drop.
   for(let i=0;i<184;i++){
    let k=rand(),a=rand()*TAU,f=rand(),w=(i?.084+.183*k:.56)
    let p=i?V(((f*8+t*(.21+k*.12))%8)-4,rand()*5.7-2.85+.19*sin(t*.71+a),-.34+rand()*.74):V(.026*sin(t),0,.56)
    let m=new T.Euler(.47*sin(t*.46+a),i?sin(a)*1.23:.32*cos(t*.94),a+t*.21)
    cell.add(p,X.clone().applyEuler(m),Y.clone().applyEuler(m),Z.clone().applyEuler(m),w,w*.91,w*.56,k>.9?0xe19634:0xaf391c)
    if(i%11===0&&i>0){
     egg(p,w*.81,w*.86,w*.82,0xcb965d)
     fringe(p,w*.581,36,.28,0xffd28c,1.6)
    }
   }
  }else if(sample.kind===2){
   // The same ten-plate animal, including alternating leg phases.
   const length=1.977+sample.size*.27
   for(let k=0;k<10;k++){
    let f=k/9,w=.138+.316*(sin(f*PI)**.58),p=V(.062*sin(3.1*t+f*6)*f,(f-.51)*length,.076+.036*sin(f*PI+t))
    egg(p,w,.217,w*.78,k%2?0xbb804c:0x8d442b)
    for(let j=0;j<32;j++){
     let a=.13+2.86*j/31,r=w*(1+.056*rand()),v=p.clone().add(V(r*cos(a),-.069,r*sin(a)*.76))
     dot(v,.022,.041,.023,0xe3bc75)
     hair(v,v.clone().add(V(.113*cos(a),-.104,.127*sin(a))),.009,0xecd691)
    }
    for(let j of [-1,1]){
     let phase=k*1.56-j*2+t*3.71
     let a=p.clone().add(V(w*j*.62,.023,0))
     let b=p.clone().add(V(w*j*1.62,.151+.104*sin(phase),.133))
     let c=p.clone().add(V(w*j*2.37,-.097+.084*cos(phase),-.165+.114*sin(phase)))
     bulbs.segment(a,b,.047,.059,Z,0x8f5631)
     bulbs.segment(b,c,.034,.042,Z,0xddae60)
     dot(b,.067,.069,.072,0xb38047)
     hair(c,c.clone().add(V(.116*j,.011,-.096)),.022,0xc8873b)
     if(k===9){fringe(b,.083,29,.336,0xf3d299,1.48)}
    }
   }
  }else{
   // Individual spore cases split along six or seven crimped sutures.
   // The husk and the spiral packed within it move in one local frame.
   for(let i=0;i<43;i++){
    const a=i*2.39996,r=i?.42+.488*Math.sqrt(i):0
    const w=i?.119+.16*rand():.491+.072*sample.size
    const o=V(r*cos(a),r*sin(a),-.32)
    const p=o.clone().add(V(.077*sin(2.4*a+t*.37),.079*cos(3*a+t*.51),i?.17+.25*rand():.398))
    bulbs.segment(o,p,w*.213,w*.17,X,0x695231)
    egg(p,w*.69,w*.69,w*.72,0x794126)
    const Y0=V(.22*sin(a+t*.51),.21*cos(a+1.6*t*.31),1).normalize()
    const A=V().crossVectors(Y0,Y).normalize(),B=V().crossVectors(Y0,A)
    const n=6+i%2
    const split=.79+.42*sin(1.21*t+i*1.618)
    for(let j=0;j<n;j++){
      const ring=a+j*TAU/n,splay=split+.167*sin(3*j+1.27*t)
      const side=A.clone().multiplyScalar(-sin(ring)).addScaledVector(B,cos(ring))
      const out=A.clone().multiplyScalar(cos(ring)).addScaledVector(B,sin(ring))
      const long=Y0.clone().multiplyScalar(cos(splay)).addScaledVector(out,sin(splay))
      const curl=V().crossVectors(side,long).normalize()
      const foot=p.clone().addScaledVector(out,w*.56)
      this.husks.add(foot,side,long,curl,w*.56,w*1.28,w*.59,j%2?0x986b40:0xb68c60)
      for(let l=0;l<3;l++){
       const edge=foot.clone().addScaledVector(side,(l-1)*.098*w).addScaledVector(long,1.28*w).addScaledVector(curl,-.53*w)
       hair(edge,edge.clone().addScaledVector(long,w*(.256+.126*l)).addScaledVector(curl,-.31*w),w*.019,0xffd089)
      }
    }
    const count=i?28:47
    for(let j=0;j<count;j++){
     const arc=j*2.39996,q=(j+.38)/count,d=.63*w*Math.sqrt(q)
     const bud=p.clone().addScaledVector(A,d*cos(arc)).addScaledVector(B,d*sin(arc))
       .addScaledVector(Y0,w*(1.29-.65*q+.029*sin(6*arc+t)))
     const size=w*(i?.163:.122)*(.77+.26*rand())
     bulbs.add(bud,A,B,Y0,size,size,size*1.28,j%7?0xeda532:0x9d3623)
     bulbs.add(bud.clone().addScaledVector(Y0,size*1.17),A,B,Y0,size*.49,size*.49,size*.23,0x583622)
    }
   }
  }
  for(let i=0;i<560;i++){
    let a=rand()*TAU,d=rand()*2.93,r=.003+.016*rand()**2
    dot(V(d*cos(a),d*sin(a),-.17+rand()*.71+.033*sin(t*.9+i)),r,r,r*1.41,0xb09462)
  }
  for(let p of this.pools)p.flush()
 }
 // Narrow the instance buffers to an orthographic, conservative bounding
 // volume before using high resolution parametric meshes. The uncut pool is
 // regenerated from the sample seed next frame; no accumulating lists.
 fieldOfView(){
  const c=this.cam,m=this.pose,b=this.sphere
  c.updateMatrixWorld()
  for(let j=0;j<this.pools.length;j++){
    const o=this.pools[j].obj,close=this.zoom>4.4
    o.geometry=close?this.macroMeshes[j]:this.normalMeshes[j]
    if(!close||!o.count)continue
    const matrices=o.instanceMatrix.array,colors=o.instanceColor.array
    let keep=0
    for(let i=0;i<o.count;i++){
      o.getMatrixAt(i,m)
      b.copy(o.geometry.boundingSphere).applyMatrix4(m)
      const p=b.center.applyMatrix4(c.matrixWorldInverse),r=b.radius
      if(Math.abs(p.x)>c.right+r||Math.abs(p.y)>c.top+r)continue
      if(keep!==i){
        matrices.copyWithin(16*keep,16*i,16*i+16)
        colors.copyWithin(3*keep,3*i,3*i+3)
      }
      keep++
    }
    o.count=keep;o.visible=keep>0
  }
 }
 render(sample,t){
  this.uniforms.microtype.value=sample.kind;this.uniforms.clock.value=t;this.uniforms.detector.value=this.mode
  const cam=this.cam,r=this.w.renderer,u=this.screenU
  r.getDrawingBufferSize(u.pixels.value)
  const {x:w,y:h}=u.pixels.value
  if(w!==this.target.width||h!==this.target.height)this.target.setSize(w,h)
  const ar=w/h
  const range=this.range=(3.33/Math.min(1,ar))/this.zoom
  const b=range*.5
  this.cam.left=-b*ar;this.cam.right=b*ar;this.cam.top=b;this.cam.bottom=-b
  const aim=V(0,0,[.49,.51,.22,.55][sample.kind]).add(this.offset)
  cam.position.set(sin(this.az)*cos(this.el),sin(this.el),cos(this.az)*cos(this.el)).multiplyScalar(9).add(aim)
  cam.lookAt(aim);cam.updateProjectionMatrix()
  this.build(sample,t);this.fieldOfView()
  u.field.value=range;u.aspect.value=ar
  r.setRenderTarget(this.target);r.render(this.scene,cam)
  r.setRenderTarget(null);r.render(this.post,this.screen)
 }
}
