import * as T from 'three'
import {V,Bake,group,mesh,dataGeo,lathe} from './forms.js'
const {sin,cos,PI}=Math

// A light bulb built in millimetres. Two resistance welds hold a spring of
// coiled tungsten wire in front of the blackened back of the reflector.
function coil(){
  const turns=10,curve=[]
  for(let i=0;i<=480;i++){
    const u=i/480,t=u*PI*2*turns-.45
    const x=23.8*(u-.5),fall=-(1.-x*x/142)*.77
    const r=2.38*(.91+.09*sin(u*PI))*(1.+.024*cos(4*t/turns+.154))
    curve.push(V(x,fall+sin(t)*r,cos(t)*r+.213*x))
  }
  return new T.CatmullRomCurve3(curve)
}
// A second winding around the first. Follow the arc length of the big
// spring so that the wire pitch stays constant between the two welds.
// Sweep with a radial reference, avoiding Frenet frame flips at inflections.
function wireCoil(path){
  path.arcLengthDivisions=1440
  path.updateArcLengths()
  const turns=407,count=turns*13,edges=9,stride=edges+1
  const centers=[],radials=[],x=V(1,0,0),y=V(),z=V(),axis=V()
  for(let i=0;i<=count;i++){
    const u=i/count
    const phase=u*turns*2*PI
    path.getTangentAt(u,axis)
    y.crossVectors(axis,x).normalize()
    z.crossVectors(axis,y)
    const radial=V().addScaledVector(y,cos(phase)).addScaledVector(z,sin(phase))
    const radius=.181+.008*cos(36.27*u)
    centers.push(path.getPointAt(u).addScaledVector(radial,radius))
    radials.push(radial)
  }
  const p=new Float32Array((count+1)*stride*3),n=new Float32Array(p.length)
  const uv=new Float32Array((count+1)*stride*2),index=new Array(count*edges*6)
  const dir=V(),v=V()
  let k=0
  for(let i=0;i<=count;i++){
    axis.subVectors(centers[Math.min(count,i+1)],centers[Math.max(0,i-1)]).normalize()
    y.crossVectors(axis,radials[i]).normalize()
    z.crossVectors(y,axis)
    for(let j=0;j<=edges;j++){
      const a=j/edges*2*PI,h=i*stride+j
      dir.copy(z).multiplyScalar(cos(a)).addScaledVector(y,sin(a))
      v.copy(centers[i]).addScaledVector(dir,.106)
      v.toArray(p,h*3);dir.toArray(n,h*3)
      uv[h*2]=i/count;uv[h*2+1]=j/edges
      if(i===count||j===edges)continue
      index[k++]=h;index[k++]=h+1;index[k++]=h+stride
      index[k++]=h+1;index[k++]=h+stride+1;index[k++]=h+stride
    }
  }
  return dataGeo(p,n,uv,null,index)
}
function glowing(halo){
  return new T.ShaderMaterial({
    transparent:halo,depthWrite:!halo,blending:halo?T.AdditiveBlending:T.NormalBlending,
    vertexShader:`
      varying vec3 norm,eye,local;
      varying vec2 spring;
      void main(){
        spring=uv;
        local=position;
        vec4 p=modelViewMatrix*vec4(position,1.);
        eye=-p.xyz;
        norm=normalMatrix*normal;
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 norm,eye,local;
      varying vec2 spring;
      void main(){
        float nv=clamp(dot(normalize(norm),normalize(eye)),.0,1.);
        float occlusion=.5+.5*cos(6.2831853*spring.y);
        float jacket=.607+.361*occlusion+.053*sin(spring.x*159.93);
        float temper=1.-.63*pow(abs(spring.x-.5)*2.,5.);
        temper*=.993+.036*sin(spring.x*18.56);
        // Each steel support conducts some heat out of the spring.
        temper*=1.-.182*exp(-.99*abs(local.x-4.33))-.143*exp(-.99*abs(local.x+5.19));
        float forward=dot(normalize(eye),vec3(.0,.0,1.));
        float emitted=.63+.32*cos(spring.x*62.832-.45)+.05*forward;
        float heat=temper*(.362+.677*nv)*jacket*(.616+.535*emitted);
        vec3 amber=vec3(1.,.172,.019);
        vec3 core=vec3(1.,.773,.37);
        vec3 spectrum=mix(amber,core,smoothstep(.13,.92,heat));
        vec3 metal=vec3(.071,.024,.014);
        `+(halo?`
        gl_FragColor=vec4(amber*temper, (.095+.089*emitted)*nv*nv);
        `:`
        gl_FragColor=vec4(metal+spectrum*(.032+8.41*pow(heat,2.91))*temper,1.);
        `)+`
      }`
  })
}
// Seat the retaining wire on the *curved* lead. It shares the lead's
// centre line, with both ends turned inward below the metal surface.
function wrap(path,sign){
  const find=y=>{
    let a=.45,b=.811
    for(let i=0;i<18;i++){
      const mid=(a+b)/2
      if(path.getPoint(mid).y<y)a=mid
      else b=mid
    }
    return (a+b)/2
  }
  const from=find(-5.43),to=find(-4.02)
  const sample=[]
  for(let i=0;i<=154;i++){
    const f=i/154,u=from+f*(to-from)
    const t=path.getTangent(u)
    const a=V(0,0,1).cross(t).normalize(),b=t.clone().cross(a)
    const r=.484-.213*(Math.max(0,1-Math.min(f,1-f)*15)**2)
    const angle=(f*4.49+.074)*sign*2*PI
    sample.push(path.getPoint(u).addScaledVector(a,r*cos(angle)).addScaledVector(b,r*sin(angle)))
  }
  return new T.TubeGeometry(new T.CatmullRomCurve3(sample),192,.086,12,false)
}
// A rounded alumina collar, glazed except where the contact is crimped in.
function socket(){
  const knots=[[.297,-16.8],[2.46,-16.8],[2.61,-16.7],[2.69,-15.8],[2.66,-9.19]]
  for(let j=0;j<4;j++){
    const z=-8.7+1.31*j
    knots.push([2.58,z-.394],[2.86,z-.242],[2.99,z],[2.89,z+.196],[2.61,z+.351],[2.51,z+.57])
  }
  knots.push([2.482,-3.539],[2.383,-3.22],[2.127,-3.087],[1.88,-3.021],[1.64,-3.092],[1.49,-3.23],[1.475,-3.977],[.392,-4.06])
  const curve=new T.CatmullRomCurve3(knots.map(([r,z])=>V(r,z,0)))
  return lathe(curve.getPoints(82).map(p=>[p.x,p.y]),88)
}
export function tungsten(w,shell){
  const cage=group(shell,.34,.4561,0)
  cage.scale.setScalar(.001)
  cage.rotation.y=PI*.5
  const body=new T.MeshStandardMaterial({vertexColors:true,metalness:.621,roughness:.264})
  const ceramic=new T.MeshStandardMaterial({vertexColors:true,metalness:.057,roughness:.297})
  ceramic.onBeforeCompile=shader=>{
    shader.uniforms.clay={value:w.tex.chalk}
    shader.uniforms.heatMap={value:w.tex.brine}
    shader.vertexShader='varying vec3 p;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n p=position;')
    shader.fragmentShader='varying vec3 p;uniform sampler2D clay,heatMap;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 at=(p.xy+vec2(.427,.237)*p.z)*.18;
        float raw=texture2D(clay,at).r;
        float pit=texture2D(heatMap,at*.821+.575).r;
        float rim=length(vec2(abs(p.x)-13.84,p.y+12.64));
        float scorch=1.-smoothstep(1.54,2.29,rim+raw*.076);
        diffuseColor.rgb*=clamp(.49+.81*raw-.71*pit,.236,1.17)*(1.-.69*scorch);
        diffuseColor.rgb+=vec3(.131,.071,.045)*smoothstep(.41,.919,raw);
      `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.348-.191*raw+.246*pit+.31*scorch,.132,.636);
      `)
      .replace('#include <lights_fragment_end>',`
        #include <lights_fragment_end>
        float curve=max(0.,dot(normal,normalize(vec3(-.52,.631,.542))));
        reflectedLight.indirectSpecular+=vec3(.657,.267,.094)*pow(curve,4.)*(1.-.74*scorch);
      `)
  }
  body.onBeforeCompile=h=>{
    h.uniforms.score={value:w.tex.scour}
    h.uniforms.oxide={value:w.tex.brine}
    h.vertexShader='varying vec3 spout;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n spout=position;')
    h.fragmentShader='varying vec3 spout;uniform sampler2D score,oxide;\n'+h.fragmentShader
      .replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 stock=(spout.xy+vec2(.515,.24)*spout.z);
      float salt=texture2D(oxide,stock*.147+.534).r;
      float cut=texture2D(score,stock*vec2(.104,.261)+.277).r;
      float grain=texture2D(score,stock*.591).r;
      float shade=smoothstep(.062,.371,salt+.143*cut);
      float temper=sin(spout.y*2.37+1.97*salt-.67*spout.x);
      float joint=smoothstep(8.12,10.62,abs(spout.x))*(1.-smoothstep(1.3,3.3,abs(spout.y)));
      diffuseColor.rgb*=max(.23,.847+.197*grain+.337*cut-.266*shade);
      diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.341,.701,.793),(.233+.196*temper)*joint);
      `)
      .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      roughnessFactor=clamp(.229+.151*shade+.33*grain-.12*cut+.031*temper,.127,.534);
      `)
      .replace('#include <lights_fragment_end>',`
      #include <lights_fragment_end>
      float fire=exp(-.127*length(vec3(max(0.,abs(spout.x)-11.),spout.y,spout.z*.7)));
      float key=pow(max(0.,dot(normal,normalize(vec3(.519,-.5,.737)))),11.);
      vec3 dir=reflect(-normalize(vViewPosition),normal);
      float cosinus=dot(dir,normalize(vec3(-.527,.439,.731)));
      float bounce=exp(-34.*dir.y*dir.y)*pow(max(0.,-sign(spout.x)*dir.x),4.);
      float flare=.447+.43*cos((dir.z+spout.y*.062)*31.+1.21*grain);
      reflectedLight.indirectSpecular+=vec3(1.,.391,.081)*fire*(.156+2.94*key+2.443*bounce*flare);
      reflectedLight.indirectSpecular+=vec3(1.,.766,.531)*pow(max(0.,cosinus),20.)*(.519+.66*cut+.39*grain);
    `)
  }
  const b=new Bake({body,ceramic}),collar=socket()
  for(const sign of [-1,1]){
    const x=sign*13.84
    // The wire starts at the contact, which sits at the far end of a
    // small ceramic insulator, then bends around to the corresponding lead.
    b.add(collar,'ceramic','#c7a884',x,-12.64,0,1,1,1,PI/2)
    b.add('pipe_68','body','#311c18',x,-12.64,-3.19,3.17,1.07,3.17,PI/2)
    b.add('crown_92_0.048_10','body','#b66931',x,-12.64,-2.637,2.508,2.508,3)
    b.add('crown_68_0.092_10','body','#e3a654',x,-12.64,-2.64,1.916,1.916,2)
    const end=V(sign*11.9,-.945,1.931+.213*11.9*sign)
    const control=[V(x,-12.64,-3),V(x,-11.4,.63),V(x,-7.8,1.49+.13*x),V(x,-2.31,end.z),end]
    const path=new T.CatmullRomCurve3(control)
    b.add(new T.TubeGeometry(path,76,.414,33,false),'body','#8a6c52',0,0,0)
    b.add('orb_44_30','body','#7a4223',end.x+sign*.07,end.y,end.z,1.22,1.38,1.42)
    b.add('pipe_24','body','#b36c31',end.x+.557*sign,end.y-.21,end.z,1.188,1.03,1.18,0,0,1.237*sign)
    b.add(wrap(path,sign),'body','#b76731',0,0,0)
  }
  // Offset strut in the rear of the bulb. Two physical loops hang from it.
  b.add('pipe_28','ceramic','#624536',0,-15.17,-16.5,3.5,6.3,3.5,1.2)
  b.add('pipe_24','body','#a97743',0,-14.31,-14,1.56,1.42,1.56,1.2)
  for(let j of [-1,1]){
    const phase=PI*(j>0?13.5:5.5),u=(phase+.45)/(20*PI)
    const tie=coil().getPoint(u)
    const arm=[V(0,-14,-14),V(0,-8,-7),V(j*4.36,-4.3,-4.3),tie.clone().add(V(0,-.421,0))]
    b.add(new T.TubeGeometry(new T.CatmullRomCurve3(arm),35,.109,8,false),'body','#86574a',0,0,0)
    b.add('crown_36_0.105_9','body','#de9054',tie.x,tie.y,tie.z,.855,.855,1.19,0,.156,0)
  }
  b.flush(cage,false)
  const line=coil()
  for(const luminous of [false,true]){
    const geometry=luminous?new T.TubeGeometry(line,672,1.11,8,false):wireCoil(line)
    const wire=mesh(cage,geometry,glowing(luminous))
    wire.renderOrder=luminous?3:0;wire.castShadow=wire.receiveShadow=false
  }
  const back=mesh(cage,new T.CircleGeometry(43,112),new T.ShaderMaterial({
    uniforms:{wear:{value:w.tex.foxing},dust:{value:w.tex.scour}},
    vertexShader:`varying vec2 p;varying vec3 eye;
      void main(){
        vec4 a=modelViewMatrix*vec4(position,1.);
        p=position.xy;eye=-a.xyz;
        gl_Position=projectionMatrix*a;
      }`,
    fragmentShader:`
     uniform sampler2D wear,dust;
     varying vec2 p;
     varying vec3 eye;
     void main(){
       vec2 u=p+vec2(.0,2.1);
       float r=length(u),t=atan(u.y,u.x);
       float v=normalize(eye).x;
       float nickel=texture2D(wear,u*.017+.5).r;
       float scored=texture2D(dust,u*.018+.5).r;
       float pinstripes=cos(r*15.+2.3*nickel);
       float light=cos(t*2.+.07*r+v);
       vec3 brass=vec3(.42,.22,.105)*(.191+nickel*.328+.11*pinstripes);
       vec3 bowl=brass*(.59+.47*light+.42*sin(r*1.19+.67));
       float ring=exp(-abs(r-21.12)*3.9)+.32*exp(-abs(r-18.43)*3.1);
       float crest=pow(max(.0,cos(t*39.+.1*r+v*6.)),12.)*(.39+.37*nickel);
       float recess=smoothstep(12.67,14.18,r);
       vec3 steel=vec3(.782,.638,.4);
       bowl+=steel*(.215+nickel*.65)*(crest*recess*.49+ring)*(1.+light);
       bowl+=vec3(.67,.46,.21)*pow(.5+.5*cos(16.*t+8.*r),3.)*exp(-abs(r-18.2)*.261)*.106;
       bowl+=vec3(.35,.18,.05)*scored*.74;
       bowl*=.24+.81*recess;
       vec2 q=p+vec2(.0,.76);
       float distanceToCoil=length(vec2(max(.0,abs(q.x)-9.97),q.y));
       float heat=exp(-distanceToCoil*.243);
       bowl+=vec3(1.,.33,.044)*(.068+.031*nickel+.043*scored+.394*heat)*(.47+.64*heat);
       gl_FragColor=vec4(bowl,1.);
     }`
  }),0,0,-19.73)
  back.castShadow=back.receiveShadow=false
  cage.visible=false
  return cage
}
