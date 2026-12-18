import {T,V,group,rod,line,box,bake,mesh,board,shader,surface,canvas} from './stage.js'

import {noTubes,noShadow} from './renderer.js'

// The seven runs of the projecting sign are held at a fixed physical depth.
// Stand-offs and ties take their location and orientation from each run.
export function bendSign(cabinet,paths){
 const body=group(cabinet)
 const bronze=0x835f3d,carbon=0x191a1b
 const mounts=[],boots=[]
 const ceramic=shader(`
  void main(){
   vec3 n=normalize(N),v=normalize(cameraPosition-P),r=reflect(-v,n);
   float gloss=pow(max(0.,dot(r,normalize(vec3(.33,.91,-.24)))),46.);
   float catchLight=pow(max(0.,dot(r,normalize(vec3(-.74,.64,.25)))),25.);
   vec3 color=C*lightAt(n)*(.81+.11*noise(st*74.));
   color+=vec3(.24,.251,.26)*(gloss+catchLight*.68);
   color+=tube*C*vec3(.911,.126,.041);
   gl_FragColor=vec4(fog(color),1.);
  }`)
 const iron=shader(`
 void main(){
   vec3 n=normalize(N);
   vec3 v=normalize(cameraPosition-P);
   vec3 r=reflect(-v,n);
   float worn=noise(st*vec2(54.,231.))*.27;
   float cut=pow(abs(r.y),3.);
   vec3 m=vec3(.152,.145,.14)*(.6+cut*.74);
   m+=vec3(.65,.64,.61)*smoothstep(.52,.68,r.y)+.28*vec3(1.,.6,.35)*smoothstep(.56,.84,r.z);
   m+=vec3(1.,.87,.71)*exp(-pow(abs(r.y+.13)*12.,2.));
   vec3 c=m*C*(.81+worn)+tube*vec3(.62,.077,.02)*C;
   gl_FragColor=vec4(fog(c),1.);
 }`)
 const tubeGlass=shader(`
 uniform sampler2D refracted;
 uniform float throughGlass;
 void main(){
  vec3 n=normalize(N),eye=normalize(cameraPosition-P);
  vec3 r=reflect(-eye,n);
  float face=clamp(abs(dot(n,eye)),0.,1.);
  float rim=pow(1.-face,3.);
  // Tall shop windows, a dark ceiling and the thin reflection of the work lamp.
  float glint=exp(-pow(abs(r.y-.29)*18.,2.))*(.45+.55*abs(r.x));
  float catch2=exp(-pow(abs(r.y+.69)*30.,2.));
  float sky=smoothstep(-.06,.179,r.y)*(1.-smoothstep(.86,.96,r.y));
  float haze=.58+.14*noise(st*vec2(543.,29.));
  float edge=.069+.81*rim;
  vec3 inside=mix(vec3(.114,.064,.047),vec3(.021,.024,.029),face);
  float farEdge=exp(-pow(abs(face-.65)*15.,2.));
  vec3 reflected=mix(vec3(.026,.032,.038),vec3(.44,.52,.54),sky);
  vec3 color=inside*(.93+.114*haze)+reflected*(edge+.094);
  color+=vec3(.84,.79,.68)*(.884*glint+.471*catch2+farEdge*.056);
  color+=vec3(.157,.131,.11)*pow(abs(r.x),14.)*max(0.,-r.y);
  float weak=step(.45,C.b);
  float trial=step(174.,time)*step(time,195.)*step(year,1952.01)*step(1947.9,year);
  float blink=1.-.86*weak*step(.2,sin(time*43.))*step(203.62,time)*step(time,204.51)*step(1951.,year)*step(year,1960.);
  float power=tube*blink;
  if(trial>.5){
   power*=.46+.54*smoothstep(182.67+st.x*.48,183.12+st.x*.48,time);
   power*=1.-.74*step(182.86,time)*step(time,182.926);
  }
  if(throughGlass>.5){
   // The near and far walls of the curved tube bend a view of the backing
   // in opposite directions. The largest displacement is just inside the rim.
   vec3 tangent=normalize(mat3(viewMatrix)*eye);
   vec3 projected=mat3(viewMatrix)*n-tangent*face;
   vec2 bend=projected.xy*vec2(pixel.x/pixel.y,1.)*min(.06,.016/length(cameraPosition-P));
   vec2 uv=gl_FragCoord.xy*pixel;
   vec3 sceneBehind=texture2D(refracted,clamp(uv-bend*(.37+rim*.76),vec2(.002),vec2(.998))).rgb;
   vec3 inner=texture2D(refracted,clamp(uv+bend*.54,vec2(.002),vec2(.998))).rgb;
   vec3 silver=vec3(.67,.73,.69)*(.62*glint+.26*catch2+farEdge*.077);
   vec3 transmitted=(sceneBehind*.83+inner*.139)*vec3(.92,.977,.956);
   vec3 clearGlass=transmitted*(1.-.65*rim)+reflected*(.034+.76*rim)+silver;
   clearGlass+=.104*exp(-pow(abs(face-.82)*35.,2.))*smoothstep(-.5,.51,n.y);
   color=mix(clearGlass,color,smoothstep(.08,.89,power));
  }
  float core=smoothstep(.27,.69,face);
  vec3 gas=mix(vec3(1.,.073,.014),vec3(1.,.424,.033),step(.301,C.g));
  color+=gas*power*(.752+4.38*core)+vec3(.56,.36,.262)*power*pow(face,7.);
  gl_FragColor=vec4(fog(color),1.);
 }`)
 function terminal(x,y,z){
  boots.push([x,y])
  const r=(a,b,c,d,e,m=iron)=>rod(body,[x,y,a],[x,y,b],c,e,m,d,24)
  r(.101,.106,.024,.024,bronze)
  r(.105,.109,.021,.02,carbon,'rubber')
  r(.108,z-.024,.016,.0125,carbon,'rubber')
  r(z-.037,z-.028,.0141,.0141,0xa39c83)
  r(z-.029,z-.021,.0125,.0107,0x42261e,'base')
  r(z-.022,z-.015,.0107,.0106,0x333535)
 }
 function tie(x,y,z,angle){
  const post=group(body,x,y,0)
  mounts.push([x,y]);post.rotation.z=angle
  const r=(a,b,h,k,col,mat=iron)=>rod(post,[0,0,a],[0,0,b],h,col,mat,k,20)
  r(.102,.105,.0208,.0208,0x8c7a60)
  r(.105,.107,.0186,.0186,0x504c47)
  r(.107,.111,.014,.013,0xdbcbae,ceramic)
  r(.11,z-.015,.0114,.0081,0xd6ceb3,ceramic)
  for(let j=0;j<3;j++){
   const a=.111+(z-.134)*j/3
   r(a,a+.0027,.0111,.0146,0xe4dfd3,ceramic)
   r(a+.0027,a+.005,.0146,.0136,0xe9decb,ceramic)
  }
  r(z-.021,z-.016,.0111,.0102,0x958567)
  r(z-.016,z-.011,.0093,.0094,0x7d724a)
  box(post,0,0,z-.0106,.017,.016,.0032,0x514139,'rubber')
  for(const k of [-1,1]){
    // Two pieces of annealed copper strap fold over the glass, in the plane normal to the run.
    let coords=[]
    for(let j=0;j<=18;j++){
     const th=Math.PI*(j/18)*1.3-.45
     coords.push([.002*k+.0014*Math.cos(th),.00986*Math.cos(th),z+.00986*Math.sin(th)])
    }
    line(post,coords,.00081,0xb5865c,iron,23)
  }
  for(let k of [-1,1]){
    rod(post,[k*.016,0,.106],[k*.016,0,.11],.0033,0xc8c2a5,iron,.0033,14)
    box(post,k*.016,0,.1102,.0056,.0007,.00042,0x10100e).rotation.z=.46
  }
  // Flatten the static assembly into its parent to keep the sign inexpensive to draw.
  post.updateMatrix()
  for(let part of [...post.children]){
   part.applyMatrix4(post.matrix)
   body.add(part)
  }
  body.remove(post)
 }
 for(let [j,path] of paths.entries()){
  const z=j===2||j===5?.157:.181
  const stroke=new T.CurvePath()
  let first=V(...path[0],z),last=V(...path.at(-1),z)
  const start=first.clone().sub(V(...path[1],z)).normalize()
  const end=last.clone().sub(V(...path.at(-2),z)).normalize()
  let pin=first.clone().addScaledVector(start,.012),finish=last.clone().addScaledVector(end,.012)
  if(j===6){pin.x=.758;pin.y=.208;finish.x=.702;finish.y=.204}
  const radius=.017
  const begin=pin.clone().addScaledVector(start,-radius),stop=finish.clone().addScaledVector(end,-radius)
  const base=V(pin.x,pin.y,z-.018),top=V(finish.x,finish.y,z-.018)
  stroke.add(new T.QuadraticBezierCurve3(base,pin,begin))
  let prev=begin
  for(let i=1;i<path.length-1;i++){
    const node=V(...path[i],z)
    let bend=j<2?.072:.037
    const a=V(...path[i-1],z).sub(node).normalize().multiplyScalar(bend).add(node)
    const b=V(...path[i+1],z).sub(node).normalize().multiplyScalar(bend).add(node)
    stroke.add(new T.LineCurve3(prev,a))
    stroke.add(new T.QuadraticBezierCurve3(a,node,b))
    prev=b
  }
  stroke.add(new T.LineCurve3(prev,stop))
  stroke.add(new T.QuadraticBezierCurve3(stop,finish,top))
  for(let q of [base,top])terminal(q.x,q.y,z)
  const length=stroke.getLength(),count=Math.max(48,Math.ceil(length/.005))
  const path3=new T.TubeGeometry(stroke,count,.00925,20,false)
  mesh(body,path3,tubeGlass,j===6?0xffbc43:j===4||j===5?0xff36c7:0xff461b,0,0,0)
  const supports=[[.135,.356,.62,.888],[.127,.341,.662,.873],[.5],[.133,.48,.902],[.122,.346,.661,.864],[.5],[.17,.365,.625,.83]][j]
  for(let k of supports){
   const mid=stroke.getPointAt(k),d=stroke.getTangentAt(k)
   tie(mid.x,mid.y,z,Math.atan2(d.y,d.x))
  }
 }
 bake(body)
 for(let part of body.children)if(part.material===tubeGlass){
  noTubes.push(part);noShadow.push(part)
 }
 const wet=canvas(2048,764,(c,w,h)=>{
  c.fillStyle='#000';c.fillRect(0,0,w,h)
  for(let path of paths){
   c.beginPath();c.lineCap='round';c.lineJoin='round'
   for(let [x,y] of path)c.lineTo((.5+x/2.36)*w,(.5-y/.88)*h)
   for(let [a,r] of [[.23,38],[.43,16],[.69,5]]){
    c.filter='blur('+r+'px)'
    c.strokeStyle='rgba(255,0,0,'+a+')'
    c.lineWidth=r+9;c.stroke()
   }
   c.filter='none'
  }
  c.shadowBlur=0
  c.globalCompositeOperation='lighter'
  for(let [x,y] of [...boots,...mounts]){
   const px=w*(.5+x/2.36),py=h*(.5-y/.88)
   const g=c.createRadialGradient(px,py,5,px,py,51)
   g.addColorStop(0,'#00ff00');g.addColorStop(.35,'#00bd00');g.addColorStop(1,'#00000000')
   c.fillStyle=g;c.fillRect(px-52,py-52,104,104)
  }
 })
 const obscured=shader(`
 uniform sampler2D enamel;
 void main(){
  vec2 mask=texture2D(enamel,st).rg;
  vec3 v=normalize(cameraPosition-P);
  float knurl=noise(st*vec2(944.,316.))-.5;
  float small=noise(st*vec2(380.,143.))-.5;
  float coat=noise(st*vec2(54.,21.))-.5;
  vec3 n=normalize(N+vec3(knurl*.016,small*.024,0.));
  vec3 r=reflect(-v,n);
  float gloss=smoothstep(-.13,.27,r.y)*(1.-smoothstep(.42,.79,r.y));
  float scratch=smoothstep(.932,.955,noise(st*vec2(7.,650.)));
  vec3 base=vec3(.046,.015,.014)*(1.+knurl*.16+small*.15+coat*.094);
  vec3 c=base*lightAt(n)+vec3(.013,.018,.021)*gloss+.026*scratch;
  c*=1.-.62*mask.g;
  c*=1.-.42*texture2D(enamel,st+vec2(.003,-.027)).r;
  vec3 glow=mix(vec3(1.,.069,.019),vec3(1.,.42,.021),smoothstep(.682,.73,st.x));
  c+=glow*tube*(.31*mask.r+.119*mask.g);
  gl_FragColor=vec4(fog(c),1.);
 }`,{enamel:wet})
 board(cabinet,0,0,.1016,2.36,.88,obscured)
 return body
}
