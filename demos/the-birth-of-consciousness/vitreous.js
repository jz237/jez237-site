// Layered optics at the two termini. The second pass only runs when near.
// Use the opaque scene's focus channel so refraction doesn't flatten the lens.
import {T,V,U,tau} from './fiber.js'
export function chambers(world,cores){
 const skin=new T.Scene(),cut=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType})
 let seed=644,rng=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296)
 let size=new T.Vector2(),facade={...U,pic:{value:cut.texture},bounds:{value:size}}
 let points=[],axes=[],indices=[],uv=[],base=[],inclusions=[]
 for(let side of [-1,1]){
  let curve=cores[side<0?0:1].path,prior=V(0,0,1),cols=64,rows=240
  for(let i=0;i<=rows;i++){
   let s=i/rows,x=side<0?1-s:s,t=curve.getTangent(s),p=curve.getPoint(s)
   let lat=t.clone().cross(prior).normalize();prior=lat.clone().cross(t).normalize()
   let r=.092*(.68+.28*Math.exp(-Math.pow((x-.085)*13,2))+.08*Math.sin(x*16))*Math.sqrt(1-Math.max(0,1-x*11)**2)
   let swell=Math.exp(-((x-.04)**2)*200)
   for(let j=0;j<=cols;j++){
    let a=j/cols*tau,n=prior.clone().multiplyScalar(Math.cos(a)).addScaledVector(lat,Math.sin(a)),k=points.length/3
    axes.push(...n.toArray());points.push(...p.toArray())
    base.push(side,r*(1.21+.065*swell+.016*Math.sin(a*7+s*18)),swell)
    uv.push(x,j/cols)
    if(i&&j){let h=k-cols-1;indices.push(h-1,h,k-1,h,k,k-1)}
   }
   if(i%2===0&&x>.022&&x<.79)for(let j=0;j<9;j++){
    let a=rng()*tau,rr=r*(1.11+rng()*.1)
    let n=prior.clone().multiplyScalar(Math.cos(a)).addScaledVector(lat,Math.sin(a))
    inclusions.push(...p.clone().addScaledVector(n,rr).toArray(),rng(),side)
   }
  }
 }
 let g=new T.BufferGeometry()
 for(let [k,v,n] of [['position',points,3],['normal',axes,3],['uv',uv,2],['base',base,3]])g.setAttribute(k,new T.Float32BufferAttribute(v,n))
 g.setIndex(indices)
 let membrane=new T.Mesh(g,new T.ShaderMaterial({uniforms:facade,vertexShader:`
 uniform float time,left,right,signal,bridge,recoil;attribute vec3 base;
 varying vec3 P,N;varying vec2 st;varying float Z;
 void main(){
 float hot=base.x<0.?left:right;
 float pressure=hot*.085+exp(-abs(position.x-signal)*13.)*.05;
 float flutter=.004*sin(31.*uv.x+time*1.34+uv.y*18.85);
 P=position+normal*base.y*(1.+pressure+flutter);
 if(base.x>0.)P.x+=recoil*.03*pow(1.-uv.x,9.);P.x-=base.x*base.z*(pressure*.1+bridge*.003);
 N=normal;st=uv;vec4 q=modelViewMatrix*vec4(P,1.);
 Z=-q.z;gl_Position=projectionMatrix*q;
 }`,fragmentShader:`
 varying vec3 P,N;varying vec2 st;varying float Z;
 uniform vec2 bounds;uniform sampler2D pic,grain;uniform float time,film,signal,left,right,stop,focus,flash,trial;
 void main(){
 vec2 uv=gl_FragCoord.xy/bounds;
 vec3 v=normalize(cameraPosition-P),n=normalize(N);
 float ripple=texture2D(grain,vec2(st.y*1.5,st.x*9.)).r-.78;
 float bubbles=texture2D(grain,vec2(st.y*8.,st.x*21.)+vec2(.02,time*.019)).r-.78;
 n=normalize(n+vec3(ripple*.14,bubbles*.12,.046*sin(st.y*56.55+2.*sin(st.x*53.))));
 float b=clamp(dot(v,n),0.,1.),edge=pow(1.-b,2.1);
 vec3 R=reflect(-v,n);
 vec2 d=(mat3(viewMatrix)*n).xy*(.009+.027*edge)*min(2.,.65/max(Z,.12))*vec2(bounds.y/bounds.x,1.);
 vec4 behind=texture2D(pic,uv-d);
 behind.r=texture2D(pic,uv-d*1.065).r;
 behind.b=texture2D(pic,uv-d*.93).b;
 float incident=exp(-abs(P.x-signal)*12.)+(P.x<0.?left:right)*exp(-abs(P.x)*9.);
 float light=(.075+.925*smoothstep(1.,9.,film))*(1.-.93*smoothstep(370.,380.,film)*(1.-smoothstep(388.,397.,film)));
 float band=pow(max(0.,1.-abs(R.y+.18*R.x-.47)),49.)*smoothstep(-.42,.6,R.z);
 float spec=pow(max(0.,dot(R,normalize(vec3(-.46,.71,.55)))),100.);
 float glint=pow(max(0.,dot(R,normalize(vec3(.64,-.49,.4)))),48.);
 float glancing=pow(max(0.,1.-abs(b-.29)),37.);
 vec3 c=behind.rgb*vec3(.94,.92,.96)*(1.-edge*.48);
 c+=light*(vec3(.47,.78,.93)*(.23*edge+.23*band+.95*spec+.11*glancing)+vec3(.87,.54,.32)*.59*glint);
 c+=vec3(1.,.45,.124)*incident*(.27*edge+.55*glancing+.16*bubbles)*(1.-.6*flash);
 float depth=clamp(stop*abs(Z-focus)/max(.04,focus),0.,1.);
 gl_FragColor=mix(vec4(c,mix(depth,behind.a,.41)),texture2D(pic,uv),trial);
 }`}))
 membrane.frustumCulled=false;skin.add(membrane)
 let grit=new T.InstancedBufferGeometry(),ball=new T.IcosahedronGeometry(1,1)
 grit.setIndex(ball.index);grit.setAttribute('position',ball.attributes.position)
 let ib=new T.InstancedInterleavedBuffer(new Float32Array(inclusions),5,1)
 grit.setAttribute('at',new T.InterleavedBufferAttribute(ib,3,0));grit.setAttribute('seed',new T.InterleavedBufferAttribute(ib,2,3));grit.instanceCount=inclusions.length/5
 let beads=new T.Mesh(grit,new T.ShaderMaterial({uniforms:U,vertexShader:`
 uniform float time;attribute vec3 at;attribute vec2 seed;varying vec3 N,P;varying float Z;
 void main(){N=position;
 P=at+position*(.00052+.0028*pow(seed.x,5.))*vec3(1.21,1.,1.);
 P.x+=.014*sin(time*(.36+seed.x)+seed.x*160.);
 P.z+=.0018*cos(seed.x*44.+time);
 vec4 q=modelViewMatrix*vec4(P,1.);Z=-q.z;gl_Position=projectionMatrix*q;}`,
 fragmentShader:`varying vec3 N,P;varying float Z;uniform float focus,stop,signal,left,right,film;
 void main(){float l=pow(max(0.,dot(normalize(N),normalize(vec3(.14,.49,1.)))),12.);
 float p=exp(-abs(P.x-signal)*12.)+exp(-abs(P.x)*7.)*(P.x<0.?left:right);
 vec3 c=vec3(.09,.16,.21)*(.28+4.*l)*smoothstep(2.,8.,film)+vec3(1.,.51,.12)*p*(.4+1.8*l);
 gl_FragColor=vec4(c,clamp(stop*abs(Z-focus)/focus,0.,1.));}`}))
 beads.frustumCulled=false;world.add(beads)
 let pass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:{...facade,src:{value:null}},depthTest:false,depthWrite:false,vertexShader:'void main(){gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'uniform vec2 bounds;uniform sampler2D src;void main(){gl_FragColor=texture2D(src,gl_FragCoord.xy/bounds);}'}))
 let eye=new T.Camera()
 return (renderer,camera,target)=>{
  let active=camera.position.length()<3.4&&U.trial.value<1
  beads.visible=active
  if(!active)return
  if(cut.texture.type!==target.texture.type)cut.texture.type=target.texture.type
  size.set(target.width,target.height);cut.setSize(size.x,size.y)
  pass.material.uniforms.src.value=target.texture
  renderer.setRenderTarget(cut);renderer.render(pass,eye)
  renderer.autoClear=false;renderer.setRenderTarget(target);renderer.render(skin,camera);renderer.autoClear=true
 }
}
