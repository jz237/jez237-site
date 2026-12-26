// The two dials are on adjoining planes, with differently sloping hour lines.
// Set the corner out from the skyline but keep its projection in the print.
import * as T from 'three';

function stone(){
 const g=new T.PlaneGeometry(1,1,40,64);
 const {position:p,uv}=g.attributes;
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),v=uv.getY(i);
  const x=957+230*u,y=-9+486*(1-v);
  const radius=Math.min(1,Math.abs(1024*u-484)/354);
  const arch=1-T.MathUtils.smoothstep(v,.43,.87);
  const dz=6.4*(arch*(1-radius)+(1-arch)*.53*Math.sqrt(1-radius*radius))
     *T.MathUtils.smoothstep(v,.01,.19);
  const k=1-dz/172;
  p.setXYZ(i,(6.65+228*(x/2048-.5))*k,1.615+(22.3+114*(.5-y/1024)-1.615)*k,-168+dz)
 }
 g.computeBoundingBox();g.computeBoundingSphere();
 return g
}

const pointers=`
 uniform vec4 clockHands;
 float iron(vec2 q,vec2 dir,float h,float scale,float aa){
  vec2 a=vec2(dot(q,dir),dot(q,vec2(-dir.y,dir.x)));
  float shaft=abs(a.y)-.022*scale;
  // Spear tips, tapered stems and the counterbalancing poise.
  float spear=abs(a.y)-.052*scale+abs(a.x-h+.124)*.389;
  float blade=max(min(spear,shaft),max(-a.x-.17,a.x-h+.042));
  float tail=length(a-vec2(-.174,0.))-.041*scale;
  return 1.-smoothstep(-aa,aa,min(blade,tail));
 }
`;
export function townClock(scene,map){
 const hands={value:new T.Vector4()};
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,fog:false});
 mat.customProgramCacheKey=()=>'townClock';
 mat.onBeforeCompile=s=>{
  s.uniforms.clockHands=hands;
  s.fragmentShader=pointers+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 pos=vec2(vMapUv.x,1.-vMapUv.y)*vec2(1024.,2048.);
   bool leftFace=pos.x<492.;
   vec2 q=pos-(leftFace?vec2(318.39,1453.74):vec2(666.94,1443.23));
   q.x/=leftFace?66.97:73.75;
   q.y=(q.y-q.x*(leftFace?-36.04:33.06))/(leftFace?98.62:100.38);
   float aa=clamp(.51*max(length(dFdx(q)),length(dFdy(q))),.003,.19);
   float radius=length(q);
   if(radius<1.04&&(pos.x<375.||pos.x>599.)){
    float h=iron(q,clockHands.xy,.595,1.52,aa);
    float m=iron(q,clockHands.zw,.817,1.,aa);
    float stem=max(max(h,m),1.-smoothstep(.086-aa,.086+aa,radius));
    outgoingLight=mix(outgoingLight,vec3(.009,.016,.019),stem*min(1.,.061/aa));
    outgoingLight=mix(outgoingLight,vec3(.48,.285,.107),
     (1.-smoothstep(.045-aa,.045+aa,radius))*min(1.,.033/aa));
   }
   diffuseColor.a*=.99*smoothstep(.014,.025,vMapUv.y);
   outgoingLight=mix(outgoingLight,vec3(.82,.74,.626),.136);
   #include <opaque_fragment>`)
 };
 const tower=new T.Mesh(stone(),mat);
 tower.name='The town clock';tower.renderOrder=-9;scene.add(tower);
 return age=>{
  const day=(9*3600+4*60+23+age)*Math.PI*2;
  const h=day/43200,m=day/3600;
  hands.value.set(Math.sin(h),-Math.cos(h),Math.sin(m),-Math.cos(m))
 }
}
