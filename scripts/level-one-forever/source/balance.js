import * as T from 'three'
import {Bake,dataGeo,group,V} from './forms.js'
const {sin,cos,PI}=Math,TAU=PI*2
const amber='#edab41',cream='#ffdd91',ox='#b67427',steel='#a1b5b5',gun='#263344',edge='#12181f',ink='#0d0c14',blue='#365d9d'

// Model the instrument in millimetres. Each machined ring gets its own
// grain centre, independent of the animator and the camera.
function turned(tex){
  const plate=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.31,metalness:.728})
  plate.envMapIntensity=1.28
  plate.onBeforeCompile=h=>{
    h.uniforms.turn={value:tex.foxing}
    h.uniforms.polish={value:tex.lathed}
    h.uniforms.mark={value:tex.scour}
    h.vertexShader='varying vec3 q;\n'+h.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      q=position;
    `)
    h.fragmentShader='varying vec3 q;uniform sampler2D turn,mark,polish;\n'+h.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec2 point=q.xy+.13*q.z;
      // Use only the metal inside the oxidized border of the sample.
      vec2 coupon=.164+.672*(1.-abs(fract(point*.021+.231)*2.-1.));
      vec2 copper=.172+.656*(1.-abs(fract(point*.11+.477)*2.-1.));
      vec3 alloy=texture2D(turn,coupon).rgb;
      float nick=texture2D(mark,point*.088+.03).r;
      float e=length(q.xy);
      float band=sin(e*134.+alloy.r*5.)*(1.-smoothstep(.006,.03,fwidth(e)));
      float g=texture2D(turn,copper).r;
      float contrast=clamp(.357+alloy.r*1.43+g*.432,.419,1.33);
      float lathe=texture2D(mark,vec2(atan(q.y,q.x)*.31831,e*.73)).g-.39;
      vec2 spun=vec2(atan(q.y,q.x)*.636619772,e*.197);
      vec2 metal=.05+.9*(1.-abs(fract(spun*.5)*2.-1.));
      float temper=textureLod(polish,metal,0.).r-textureLod(polish,metal,3.7).r;
      float brush=texture2D(mark,point*.39+.295).r;
      float grain=.117*lathe+.148*(brush-.16)+.719*temper;
      float lobe=clamp(.56+.43*cos(2.*atan(q.y,q.x)+.97+q.z*.73),.16,1.);
      float pits=pow(clamp((g-.307)*6.7,.0,1.),5.);
      vec2 bed=mat2(.576,-.818,.818,.576)*point;
      vec2 brushST=bed*vec2(.026,.113)+.341;
      vec2 cutting=.084+.832*(1.-abs(fract(brushST*.5)*2.-1.));
      float burr=texture2D(polish,cutting).r;
      float pore=texture2D(polish,cutting+vec2(0.,.0011)).r;
      float scar=texture2D(mark,point*.044+.328).g;
      float age=smoothstep(.12,.483,scar+.262*nick+.23*brush);
      vec2 spiral=vec2(.0,.00166);
      float groove=texture2D(polish,metal-spiral).r-texture2D(polish,metal+spiral).r;
      float turned=.093*cos(e*113.+1.372*g)+.091*cos(e*121.+2.927*nick);
      float slopeMask=1.-smoothstep(.015,.046,length(fwidth(point)));
      vec2 trace=(.457*groove+turned*.137)*normalize(point+.00001)+vec2(-.818,.576)*(pore-burr)*.69;
      vec2 distill=vec2(.00096,.0);
      trace+=.148*vec2(texture2D(mark,point*.088+.03+distill).r-nick,
          texture2D(mark,point*.088+.03+distill.yx).r-nick);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.068,.133,.109),age*.32);
      diffuseColor.rgb*=.927+.172*burr+.348*scar;
      diffuseColor.rgb*=contrast+.042*band+.23*nick+grain-.16*pits;
      roughnessFactor=clamp(.332-.24*g+.19*nick+.041*band+.389*grain+.064*pits,.145,.642);
    `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      // A continuous brushed slope avoids a 2 by 2 checker at the
      // polished edges. Derive its frame from the moving part, in mm.
      vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
      vec2 a0=dFdx(q.xy),a1=dFdy(q.xy);
      float z0=dot(a0,trace),z1=dot(a1,trace);
      vec3 hx=cross(dy,normal),hy=cross(normal,dx);
      float det=dot(dx,hx);
      vec3 surf=(hx*z0+hy*z1)*sign(det)*.001;
      normal=normalize(normal-slopeMask*surf/max(1.e-14,max(abs(det),3.17*length(surf))));
    `).replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec3 R=reflect(-normalize(vViewPosition),normal);
      float a=atan(R.x,R.z)+.143*sin(atan(q.y,q.x)*3.);
      float banding=pow(max(0.,cos(a*6.+R.y*9.)),6.);
      float sweep=pow(max(0.,dot(R,normalize(vec3(-.495,.62,.53)))),8.);
      vec2 dir=normalize(point+.001);
      vec2 light=R.xy+vec2(.067,.093)+q.xy*.017;
      float crest=dot(light,vec2(-.417,.909));
      float strip=exp(-168.*crest*crest);
      float bead=dot(light,vec2(.858,.513))+.107;
      float frost=exp(-bead*bead*469.);
      float spindle=pow(abs(dot(dir,normalize(vec2(-.516,.889)))),18.);
      float gild=pow(max(.0,dot(normal,normalize(vec3(-.59,.43,.63)))),16.);
      vec3 hue=diffuseColor.rgb;
      reflectedLight.indirectSpecular+=hue*(.047+.28*banding+.76*sweep)*contrast;
      reflectedLight.indirectSpecular+=(hue+vec3(.057,.066,.087))*
        (.041+.891*strip+.431*frost+spindle*(.27+.64*strip)+gild*1.61)*contrast*contrast;
      // Two opposing windows move independently of the turning wheels.
      float rimshine=pow(max(0.,dot(R,normalize(vec3(-.23,.42,.875)))),31.);
      float catchLight=pow(max(0.,dot(R,normalize(vec3(.28,.75,.92)))),83.);
      reflectedLight.indirectSpecular+=hue*(.69+1.517*lobe)*(rimshine+catchLight*1.37);
    `)
  }
  return plate
}
// A common 0.31 mm module. Both pairs roll along the same line of
// action. Back the tooth flanks off slightly for running clearance.
export function tooth(teeth){
  const pitch=teeth*.155,alpha=25*PI/180
  const base=pitch*cos(alpha),tip=pitch+.274,root=pitch-.35
  const flank=r=>{
    const phi=Math.acos(Math.min(1,base/r))
    return PI/(2*teeth)-.014/pitch+Math.tan(alpha)-alpha-(Math.tan(phi)-phi)
  }
  const to=Math.max(base,root+.067)
  const side=[[flank(tip)-.025/tip,tip],[flank(tip-.017),tip-.017]]
  for(let i=1;i<=7;i++){
    const r=tip-.017+(to-tip+.017)*i/7
    side.push([flank(r),r])
  }
  if(to>root+.074)side.push([flank(to)+.006/pitch,root+.067])
  const a=side.at(-1)[0]
  side.push([a+.017/pitch,root+.028],[a+.057/pitch,root+.003],[a+.076/pitch,root])
  return [[0,tip],...side,[PI/teeth,root],...side.reverse().map(([angle,r])=>[TAU/teeth-angle,r])]
}

const shapes=new Map()
function rim(teeth){
  if(shapes.has(teeth))return shapes.get(teeth)
  const r=teeth*.155,inner=r*(teeth>16?.803:.59)
  const profile=tooth(teeth),count=profile.length
  const p=[],tri=[],uv=[],tint=[],parts=teeth*count
  for(let k=0;k<parts;k++){
    const [offset,R]=profile[k%count]
    const theta=Math.floor(k/count)*TAU/teeth+offset
    const x=cos(theta),y=sin(theta)
    const rows=[[inner,-.147,.36],[R-.038,-.147,.49],[R,-.11,.76],[R,.11,.82],
      [R-.043,.16,1.17],[R-.068,.173,1],[inner+.055,.173,.984],[inner,.128,.847],[inner,-.147,.49]]
    for(let j=0;j<rows.length;j++){
      const [rad,z,c]=rows[j],a=k*rows.length+j,b=(k+1)%parts*rows.length+j
      p.push(x*rad,y*rad,z);uv.push(x,y);tint.push(c,c,c)
      if(j)tri.push(a-1,b-1,b,a-1,b,a)
    }
  }
  const g=dataGeo(p,null,uv,tint,tri)
  shapes.set(teeth,g);return g
}
const wheel=(root,m,x,y,z,n,c,N)=>{
  const b=new Bake(m),g=group(root,x,y,z)
  const r=n*.155
  b.add(rim(n),'turned',c,0,0,0)
  for(let j=0;j<N;j++){
    const a=TAU*j/N
    const span=(n<16?.671:.849)*r
    b.add('tile','turned',c,.5*span*cos(a),.5*span*sin(a),.03,span,Math.max(.245,r*.079),.228,0,0,a)
  }
  const hub=Math.max(.53,.199*r)
  b.add('pipe_48','turned',c,0,0,.014,2*hub,.34,2*hub,PI/2)
  b.add('crown_48_0.04_6','turned',cream,0,0,.174,1.54*hub,1.54*hub,.748)
  // Keep the decorative line inside the root circle, including
  // the smaller eleven-tooth pinion.
  const line=n<16?r*1.384:r*1.666
  b.add('crown_128_0.007_7','turned',cream,0,0,.17,line,line,2)
  b.flush(g,true)
  return g
}
// Mill the slot below the polished, slightly chamfered halves of the
// screw. Both lips carry their own highlight when viewed off-axis.
function screw(){
  const part=new T.Shape()
  const a=Math.asin(.112/.752)
  part.absarc(0,0,.752,a,PI-a,false)
  part.closePath()
  return new T.ExtrudeGeometry(part,{depth:.108,bevelThickness:.041,bevelSize:.035,
    bevelEnabled:true,bevelSegments:4,curveSegments:44})
}
const splitScrew=screw()
function studs(b,x,y,z,r,angle,jewel=false){
  b.add('pipe_48','turned',edge,x,y,z,2.08*r,.31,2.08*r,PI/2)
  b.add('crown_64_0.035_8','turned',jewel?cream:steel,x,y,z+.16,1.92*r,1.92*r,r)
  if(jewel){
    b.add('crown_48_0.058_8','turned',amber,x,y,z+.208,1.46*r,1.46*r,r)
    b.add('orb_62_36','gem','#bb0736',x,y,z+.183,1.21*r,1.21*r,.46)
    b.add('pipe_24','turned',ink,x,y,z+.375,.326*r,.095,.326*r,PI/2)
    b.add('orb_16_8','turned',cream,x,y,z+.417,.21*r,.21*r,.059)
  }else{
    b.add('pipe_64','turned',ink,x,y,z+.16,1.617*r,.057,1.617*r,PI/2)
    b.add('crown_80_0.02_8','turned',steel,x,y,z+.199,1.627*r,1.627*r,.87)
    for(let j of [angle,angle+PI])b.add(splitScrew,'turned',blue,x,y,z+.196,r,r,r,0,0,j)
  }
}
function spring(){
  const curve=[]
  for(let i=0;i<=334;i++){
    const a=i*.151+(2.097-334*.151),r=1.53+2.927*i/334
    curve.push(V(r*cos(a),r*sin(a),0))
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(curve),434,.046,6,false)
}
function assemble(m){
  const root=group(),b=new Bake(m)
  b.add('pipe_96','turned',ink,0,0,0,27.44,.14,27.44,PI/2)
  b.add('pipe_96','turned',gun,0,0,.038,25.7,.191,25.7,PI/2)
  for(const [r,z,c,w] of [[13.49,.19,ox,.012],[13.16,.22,cream,.007],[12.67,.217,ink,.018],[12.42,.39,amber,.007],[12.06,.39,cream,.006]]){
    b.add('crown_128_'+w+'_8','turned',c,0,0,z,2*r,2*r,16)
  }
  for(let i=0;i<82;i++){
    const a=i*TAU/82
    b.add('tile','turned',i%2?steel:ink,12.86*cos(a),12.86*sin(a),.636,.32,.076,.067,0,0,a+.32)
  }
  for(const [x,y,r] of [[-3.2,.43,7.63],[7.34,.43,3.863],[4,-5,5.09],[-2.6,8.3,3.35]]){
    b.add('pipe_56','turned',ink,x,y,.123,2*r,.065,2*r,PI/2)
    b.add('crown_64_0.022_7','turned',ox,x,y,.193,1.948*r,1.948*r,1.23)
  }
  const rotors=[
    wheel(root,m,-3.2,.43,.473,46,amber,6),
    wheel(root,m,7.34,.43,.473,22,cream,5),
    wheel(root,m,7.34,.43,.927,11,steel,6),
    wheel(root,m,4.02,-4.99,.927,30,ox,5)
  ]
  b.add(spring(),'turned','#7da0cc',-3.2,.43,1.046)
  // The inner turn slips beneath the ruby. A pair of brass curb pins
  // restrains the last turn just before the stud fixed to the bridge.
  const sx=-3.2,sy=.43
  b.add('pipe_48','turned',gun,sx,sy,.928,3.146,.477,3.146,PI/2)
  const endX=sx+4.457*cos(2.097),endY=sy+4.457*sin(2.097)
  b.add('cap','turned',cream,endX-.727,endY-.34,1.438,2.35,.864,.293,0,0,.443)
  b.add('pipe_40','turned',amber,endX,endY,1.33,1.08,.732,1.08,PI/2)
  studs(b,endX,endY,1.711,.436,-.19)
  const postX=sx+4.428*cos(1.73),postY=sy+4.428*sin(1.73)
  b.add('cap','turned',ox,(postX+endX)*.5,(postY+endY)*.5,1.412,1.88,.42,.164,0,0,.356)
  b.add('cap','turned',cream,postX,postY,1.415,.958,.42,.198,0,0,1.73)
  for(const sign of [-1,1]){
    const a=postX+.189*sign*cos(1.73),b2=postY+.189*sign*sin(1.73)
    b.add('pipe_22','turned',cream,a,b2,1.195,.203,.69,.203,PI/2)
    b.add('orb_16_8','turned',steel,a,b2,1.537,.141,.141,.084)
  }
  // Bridge and jewel are above the hairspring and below the altimeter hand.
  for(const [x,y,dx,dy,width,c] of [[-9.58,6.53,6.38,-6.1,1.81,amber],[-8.1,-7.81,4.9,8.24,1.28,ox],[8.06,-7.67,-4.04,2.68,1.83,cream],[5.25,9.2,2.09,-8.77,1.43,amber]]){
    const a=Math.atan2(dy,dx)
    const u=x+dx*.5,v=y+dy*.5,length=Math.hypot(dx,dy)
    b.add('cap','turned',c,u,v,1.439,length,width,.392,0,0,a)
    b.add('tile','turned',ox,u,v,1.642,length*.8,width*.72,.059,0,0,a)
    b.add('pipe_36','turned',c,x,y,1.045,width*1.29,1.18,width*1.29,PI/2)
    studs(b,x,y,1.686,.748,a*.543)
  }
  for(const [x,y,r] of [[-3.2,.43,1.81],[7.34,.43,1.28],[4.02,-4.99,1.061]]){
    b.add('pipe_48','turned',ox,x,y,1.383,r*2,.631,r*2,PI/2)
    studs(b,x,y,1.697,r*.871,0,true)
  }
  for(let j=0;j<5;j++){
    const a=j*TAU/5+.227
    studs(b,11.41*cos(a),11.41*sin(a),.296,.562,a+.28)
  }
  b.flush(root,true)
  return {root,rotors}
}
export function mechanism(w){
  const turnedMetal=turned(w.tex)
  const ruby=new T.MeshStandardMaterial({vertexColors:true,metalness:.189,roughness:.103,emissive:'#330307'})
  ruby.onBeforeCompile=h=>{
    h.fragmentShader=h.fragmentShader.replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      vec3 direction=reflect(-normalize(vViewPosition),normal);
      float star=pow(max(.0,dot(direction,normalize(vec3(-.514,.447,.74)))),113.);
      float band=pow(max(.0,dot(direction,normalize(vec3(.61,-.47,.66)))),8.);
      float oblique=1.-clamp(dot(normal,normalize(vViewPosition)),.0,1.);
      vec3 transmitted=refract(-normalize(vViewPosition),normal,.569);
      float fire=pow(max(.0,dot(transmitted,normalize(vec3(-.21,.33,-.91)))),38.);
      float frost=pow(max(.0,dot(direction,normalize(vec3(.287,.106,.956)))),283.);
      float streak=pow(max(.0,cos(atan(direction.x,direction.y)*11.)),9.);
      reflectedLight.indirectSpecular+=vec3(1.45,.021,.097)*band+vec3(3.4,2.52,2.47)*star;
      reflectedLight.indirectSpecular+=vec3(.611,.009,.033)*fire*(.474+1.164*oblique+.42*streak);
      reflectedLight.indirectSpecular+=vec3(.96,.674,.364)*frost;
      reflectedLight.indirectSpecular+=vec3(.216,.031,.116)*oblique;
    `)
  }
  ruby.envMapIntensity=2.38
  const {root,rotors}=assemble({turned:turnedMetal,gem:ruby})
  const centres=rotors.map(k=>root.children.indexOf(k))
  return pod=>{
    const g=root.clone()
    pod.add(g)
    g.scale.setScalar(.001)
    g.position.set(0,-.025,.00931)
    g.visible=false
    const [a,b,c,d]=centres.map(i=>g.children[i])
    w.dynamic.push((s,v)=>{
      g.visible=!!v.fixed&&v.height<2.27
      if(!g.visible)return
      const angle=(s.hero.y*.197+s.time*.14)%TAU
      a.rotation.z=angle
      b.rotation.z=c.rotation.z=PI/22-angle*46/22
      const axis=Math.atan2(-5.42,-3.32)
      d.rotation.z=axis+PI+PI/30+(axis-c.rotation.z)*11/30
    })
  }
}
