import * as T from 'three';
import {suspension} from './east-span.js';
import {townClock} from './civic-time.js';
import {extensions} from './outboard.js';
import {random,smooth} from './grain.js';
import {texture,paint,particle} from './batch.js';
export async function distance(scene){
 const [sky,city,river,tower,rivets]=await Promise.all([texture('scene/sky.webp',true),texture('scene/skyline.webp'),texture('scene/river.webp'),texture('scene/belfry.webp',false,4),
  texture('scene/rivets.webp',false,4),extensions(scene)]);
 const crossing=suspension(scene,rivets);
 const tick=townClock(scene,tower);
 const vault=new T.Mesh(new T.SphereGeometry(202,64,32),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{sky:{value:sky},clock:{value:0}},
  vertexShader:`varying vec3 aim;
   void main(){aim=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D sky;uniform float clock;varying vec3 aim;
   void main(){
    vec3 d=normalize(aim);vec2 uv=vec2(atan(d.x,-d.z)/6.2831853*3.+.52+clock*.00047,clamp(d.y*.95+.07,.01,.985));
    // Derivatives straddle a three-turn longitude jump at due east.
    // Use the shortest periodic step, not the blurriest mip on that seam.
    vec2 dx=dFdx(uv),dy=dFdy(uv);
    dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
    vec3 c=textureGrad(sky,uv,dx,dy).rgb;
    // Avoid radial streaking around the pole where longitude is undefined.
    vec2 cap=vec2(.52+clock*.00047,.851)+vec2(.24,.183)*d.xz;
    c=mix(c,texture2D(sky,cap).rgb,smoothstep(.664,.975,d.y));
    float glow=pow(max(0.,dot(d,normalize(vec3(-.41,.53,-1.)))),12.);
    c=mix(vec3(.88,.81,.67),c,smoothstep(-.02,.42,d.y));
    c+=vec3(.53,.36,.155)*glow;
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
   }`}));
 vault.renderOrder=-50;vault.frustumCulled=false;scene.add(vault);
 for(const [map,z,w,y,x] of [[city,-168,228,22.3,6.65],[river,127,223,14,-18.7]]){
  const backdrop=new T.MeshBasicMaterial({map,fog:false,transparent:true,depthWrite:false});
  backdrop.customProgramCacheKey=()=>z>0?'delaware':'civic';
  backdrop.onBeforeCompile=s=>{
   s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float edge=${z>0?'1.-smoothstep(.71,.94,vMapUv.y)':'1.'};
    diffuseColor.a*=edge*.97*smoothstep(.015,.139,vMapUv.x)*(1.-smoothstep(.816,.994,vMapUv.x));
    outgoingLight=mix(outgoingLight,vec3(.82,.74,.626),${z>0?'.23':'.136'});
    #include <opaque_fragment>`);
  };
  const panel=new T.Mesh(new T.PlaneGeometry(w,w*.5),backdrop);
  panel.renderOrder=-10;panel.position.set(x,y,z);panel.rotation.y=z>0?Math.PI:0;
  // The city plate begins 448 rows into the original 1024-line panorama.
  if(z<0){panel.scale.y=576/1024;panel.position.y-=w*.25*448/1024}
  scene.add(panel);
 }
 const r=random(6474),motes=new T.BufferGeometry(),pts=[],tones=[];
 for(let n=0;n<1510;n++){
  pts.push((r()-.5)*22,r()*8,r()*108-90);
  tones.push(...new T.Color(r()>.52?0xffedaa:0xfae3c6).toArray())
 }
 motes.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 motes.setAttribute('color',new T.Float32BufferAttribute(tones,3));
 const dust=new T.Points(motes,new T.PointsMaterial({map:particle(),vertexColors:true,size:.033,opacity:.57,transparent:true,depthWrite:false}));
 scene.add(dust);
 const plume=paint(128,128,g=>{
  const grad=g.createRadialGradient(62,66,0,64,64,64);
  grad.addColorStop(0,'#fff6eaba');grad.addColorStop(.35,'#fffaee8a');grad.addColorStop(1,'#ffffff00');
  g.fillStyle=grad;g.fillRect(0,0,128,128)
 });
 const mist=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:plume,transparent:true,opacity:.21,depthWrite:false,side:T.DoubleSide}),42);
 mist.frustumCulled=false;scene.add(mist);
 const wings=new T.BufferGeometry();wings.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.38,0,.1,.12,0,-.16],3));
 const flock=new T.InstancedMesh(wings,new T.MeshBasicMaterial({color:0x3c3026,side:T.DoubleSide}),30);
 flock.frustumCulled=false;scene.add(flock);
 const dummy=new T.Object3D();
 let age=0,last=0;
 return {update(t,r,eye,reduce,elapsed,heals){
  tick(elapsed);
  crossing(Math.max(0,t-last)*(reduce?.35:1),heals);
  age+=Math.max(0,t-last)*smooth(.05,.5,r)*(reduce?.3:1);last=t;
  vault.position.copy(eye);vault.material.uniforms.clock.value=age;
  dust.position.set(Math.sin(t*.123)*1.6,Math.sin(t*.17)*.4,Math.cos(t*.12)*2.8);
  dust.material.opacity=.62-.48*r;
  for(let j=0;j<42;j++){
   const u=j%14,k=Math.floor(j/14),f=(u/14+age*.074)%1;
   dummy.position.set([-12.9,13.4,-14.3][k]+f*5+.49*Math.sin(j),[15,17,19][k]+f*10,[-8,-40,-74][k]+Math.sin(j*34.1)*2);
   dummy.scale.setScalar(2.5+5*f);dummy.rotation.set(0,Math.atan2(eye.x-dummy.position.x,eye.z-dummy.position.z),0);dummy.updateMatrix();mist.setMatrixAt(j,dummy.matrix);
  }
  mist.instanceMatrix.needsUpdate=true;
  for(let i=0;i<15;i++){
   const a=age*.18+i*.28;
   dummy.position.set(15*Math.sin(a)+Math.sin(3*i)*3.5,18.5+Math.sin(i*331)*2+Math.sin(a)*3.1,-44+Math.cos(a)*19+i*.31);
   for(let s=0;s<2;s++){
    dummy.rotation.set(0,a+Math.PI*(s+.5),Math.sin(age*9.15+i)*.68+.24,'YXZ');
    dummy.scale.setScalar(.89+Math.sin(i*33)*.22);dummy.updateMatrix();flock.setMatrixAt(i*2+s,dummy.matrix)
   }
  }
  flock.instanceMatrix.needsUpdate=true
 }}
}
