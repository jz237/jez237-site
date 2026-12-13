import {T,V,TAU,PI,U,sin,cos,mesh,group,common,smooth,bell,clamp,wrap,seed,mix} from './core.js'
import {eyeBatch} from './eyes.js'
import {chamberShell} from './cut.js'
import {muscle} from './organs.js'
import {std} from './set.js'
import {Braid} from './water.js'
const anchors=[1.77,3.52,4.98],service=[1.54,2.84,4.12,5.13]
function roll(a,y){
 let rib=.5+.5*cos(24*a-.61*sin(y*3+a*5))
 let p=4.881-.124*rib-.042*sin(54*a+1.5*cos(y*4-a*5))-.029*sin(31*a+7*y+sin(a*29.))
 p+=.024*cos(18*y+6*cos(8*a+y*4))+.013*sin(98*a+sin(y*3)+3*sin(y*6+a))
 p+=.14*bell(Math.abs(y),1.44,.22)
 // Recess fascia at the real electrical panels, fan and structural glazing.
 for(let c of service)p+=.138*bell(wrap(a-c),0,.13)*bell(y,.12,.62)
 p+=.29*bell(wrap(a-3.68),0,.24)*bell(y,.27,.87)
 p+=.063*bell(1.-cos(24*a),2.,.32)
 return p
}
function sites(){
 let rnd=seed(993),out=[]
 for(let i=0;i<2000&&out.length<51;i++){
  let a=.46+rnd()*(TAU-.92),y=-1.284+2.721*rnd(),r=.069+.135*rnd()**1.6
  if(service.some(q=>Math.abs(wrap(a-q))<.106&&Math.abs(y-.14)<.75))continue
  if(anchors.some(q=>Math.abs(wrap(a-q))<.16&&Math.abs(y)<.94))continue
  if(Math.abs(wrap(a-3.68))<.32&&Math.abs(y-.27)<1.1)continue
  if(Math.abs(cos(a*15)-1)<.059)continue
  if(out.some(q=>Math.hypot(wrap(a-q.a)*4.7,q.y-y)<(r+q.r)*1.85))continue
  out.push({a,y,r,tint:rnd(),dir:(rnd()-.5)*.75})
 }
 return out
}
const lip=(x,y,r)=>Math.hypot(x/r,y/(r*.87))
const height=({a,y,r},x,y0)=>{
 let d=lip((x-a)*4.71,y0-y,r)
 return 4.593-.23*r+.058*r*d*d-.215*r*bell(d,1.22,.55)
}
function membrane(sites){
 const width=722,h=107,g=new T.PlaneGeometry(1,1,width,h),p=g.attributes.position
 let mask=new Float32Array(p.count)
 const pitch=.356,span=TAU-2*pitch
 let nearby=Array.from({length:width+1},(_,i)=>sites.filter(o=>Math.abs(o.a-(pitch+i/width*span))<.176))
 for(let i=0;i<=width;i++)for(let j=0;j<=h;j++){
   let a=pitch+i/width*span,y=j/h*3.46-1.506,r=roll(a,y),m=0
   for(let site of nearby[i]){
    let d=lip((site.a-a)*4.71,y-site.y,site.r)
    if(d>3.64)continue
    r=mix(r,height(site,a,y),1.-smooth(1.13,3.55,d))
    m=Math.max(m,clamp(1.-d/3.64))
   }
   for(let l of anchors){
    let d=Math.hypot((l-a)*4.64/.51,y/.774)
    r-=.183*bell(d,.92,.39)
   }
   const k=j*(width+1)+i
   p.setXYZ(k,r*sin(a),y,r*cos(a));mask[k]=m
 }
 g.setAttribute('socket',new T.BufferAttribute(mask,1))
 g.computeVertexNormals();return g
}
const flex=(a,y,t,beat)=>.029*sin(3.3*y+6*a-t*1.71)+.024*beat
export function lining(parent,u){
 const glands=sites(),geometry=membrane(glands)
 const eyes=eyeBatch(parent,u,glands.length,33,1)
 const uniforms={...u,...U({occupation:0,growthPhase:0})}
 const material=new T.ShaderMaterial({uniforms,side:T.DoubleSide,vertexShader:`
  uniform float time,occupation,pulse,growthPhase;
  attribute float socket;
  varying vec3 P,N;varying vec2 st;varying float socketDepth;
  void main(){
    float a=atan(position.x,position.z);float y=position.y;
    float r=mix(5.266,length(position.xz)-.029*sin(3.3*y+6.*a-time*1.71)-.024*pulse,occupation);
    N=normal;socketDepth=socket;
    P=vec3(r*sin(a),y,r*cos(a));st=uv;
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }`,fragmentShader:`
  ${common}
  varying vec3 P,N;varying vec2 st;varying float socketDepth;
  uniform float occupation,growthPhase;
  void main(){
    vec3 n=normalize(N),v=normalize(cameraPosition-P);
    if(dot(n,v)<0.)n=-n;
    vec2 cells=st*vec2(8.6,2.14);float g=socketDepth;
    cells+=vec2(.029*sin(8.*P.y),.057*cos(63.*st.x))+.061*g;
    vec3 a=texture2D(mapBio,cells).rgb,b=texture2D(mapBio,cells*3.6).rgb;
    float fiber=noise(cells*vec2(41.,5.2)+.61*a.rg);
    float ripple=.5+.5*sin(g*94.+a.g+.92*b.g+2.8*fiber);
    float collar=peak((g-.674)*18.);
    n=normalize(n+.085*(b.bgr-.17)+.075*(a.gbr-.18)+vec3(.024,.059,.047)*ripple);
    float damp=noise(cells*21.+.2*fiber);
    float change=smoothstep(.24,.94,occupation);
    vec3 cold=mix(vec3(.084,.077,.061),vec3(.275,.18,.123),.4*damp+.27*fiber+.24*a.g);
    vec3 tissue=mix(cold,vec3(.044,.006,.004),sat(1.1*a.r+.47*b.r+.39*a.b+.3*collar));
    tissue=mix(tissue,vec3(.32,.11,.065),smoothstep(.28,.68,g)*(.43+.32*ripple));
    tissue*=.58+.29*a.g+.18*damp+.23*b.g-.32*collar;
    vec3 base=mix(vec3(.068,.084,.087),tissue,change);
    vec3 r=reflect(-v,n);
    vec3 color=base*(vec3(.135,.21,.27)*(.71+white)+vec3(.69,.55,.421)*sat(dot(n,normalize(lamp-P)))*lit*.55);
    color+=glint(P,n,v,.082)*(.034+.094*ripple*g+.086*fiber)+textureCube(env,vec3(-r.x,r.yz)).rgb*.036;
    color+=vec3(.059,.013,.003)*a.r*(.23+growthPhase);
    color*=.56+.44*smoothstep(.07,.42,abs(dot(n,normalize(vec3(P.x,0.,P.z)))));
    color*=1.-.84*smoothstep(.53,.79,g);
    gl_FragColor=vec4(color,1.);
  }`})
 const wall=mesh(parent,geometry,material);wall.frustumCulled=false
 const M=new T.Matrix4(),R=new T.Matrix4()
 // Each large chamber is a sibling of the three small scanned shells, with
 // vessel arcs attached to its contraction rather than generic orange spheres.
 const pods=anchors.map((angle,i)=>{
   let cradle=group(parent,4.923*sin(angle),-.071,4.923*cos(angle));cradle.rotation.y=angle
   let sac=mesh(cradle,chamberShell(),muscle(u,-1))
   sac.rotation.z=[-.34,.23,-.12][i]
   let branches=new Braid(cradle,18,32,.023,std(0x7b3925,.19,.34,{bumpMap:u.mapBio.value,bumpScale:.006}))
   const uv=new Float32Array(branches.pts.count*2)
   for(let k=0;k<branches.pts.count;k++){uv[k*2]=Math.floor(k/6)%33/32;uv[k*2+1]=k%6/6}
   branches.obj.geometry.setAttribute('uv',new T.BufferAttribute(uv,2))
   return {sac,branches,cradle}
 })
 return {wall,eyes,glands,pods,update(s){
   const {change,beats,t,relief}=s
   wall.visible=eyes.inst.visible=change>.001
   uniforms.occupation.value=change;uniforms.growthPhase.value=beats[0]+beats[1]+beats[2]
   pods.forEach(({cradle})=>cradle.visible=change>.002)
   if(!wall.visible)return
   glands.forEach((site,i)=>{
    let {a,y,r,tint,dir}=site
    let z=mix(5.289,height(site,a,y)+.084*r-flex(a,y,t,beats[0]),change)
    let size=r*smooth(.1,.72,change),opening=smooth(.2+.38*tint,.55+.33*tint,change)
    M.makeRotationY(a+PI).multiply(R.makeRotationZ(dir)).scale(V(size,size*.869,size)).setPosition(z*sin(a),y,z*cos(a))
    eyes.put(i,M,opening*(1.-relief)*(1.-bell((t+i*.17)%6,3,.12)),tint,1,.78)
   })
   eyes.done()
   pods.forEach(({sac,branches,cradle},i)=>{
    let q=beats[i],load=smooth(.18,.94,change)
    cradle.position.y=-.071+.01*sin(t*.87+i*2)
    sac.position.z=.52-load*.675
    sac.scale.set(.39-.082*q,.589+.059*q,.279-.047*q)
    sac.material.uniforms.pump.value=q*.41
    branches.update((p,k,v)=>{
     let j=(k/18)*TAU,off=.117*sin(v*PI)*cos(8*j+v*5+i)
     let a=j+off+.15*sin(v*PI),f=1.-v*.786
     p.set(.634*f*cos(a)+.018*sin(18*v+j),.859*f*sin(a)+.047*v*cos(j),.39-.88*sin(v*PI*.69)+.024*cos(13*v+j)+.67*(1-load)+q*.045*v+.058*v**4)
    },(k,v)=>(k%3===0?1.02:.51)*(1.-v*.61))
   })
 }}
}
