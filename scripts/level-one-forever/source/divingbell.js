import {Hardware} from './hardware.js'
import {mesh,standard,tint,V,dataGeo,halo} from './forms.js'
const {sin,cos,abs,PI,pow}=Math
const TAU=PI*2
const jet='#282425',brass='#ffcc78',nickel='#eee1bd',bronze='#9a4b23',black='#151618'

// Lathe a gently squared port along the keeper's line of sight. Rings give
// the cast hood, turned brass, neoprene lip and a convex window separate edges.
function port(profile,power=4.6,sides=80){
  const pos=[],uv=[],color=[],idx=[]
  for(let i=0;i<profile.length;i++){
    const [x,h,w,tone=1]=profile[i]
    for(let j=0;j<=sides;j++){
      const angle=(j%sides)/sides*TAU
      const y=cos(angle),z=sin(angle)
      const r=pow(pow(abs(y),power)+pow(abs(z),power),-1/power)
      pos.push(x,h*r*y,w*r*z)
      uv.push(i/(profile.length-1),j/sides);color.push(tone,tone,tone)
      const k=i*(sides+1)+j
      if(j<sides&&i<profile.length-1)idx.push(k,k+1,k+sides+1,k+1,k+sides+2,k+sides+1)
    }
  }
  const g=dataGeo(pos,null,uv,color,idx)
  const n=g.attributes.normal
  for(let i=0;i<profile.length;i++){
    const start=i*(sides+1),end=start+sides
    const a=V().fromBufferAttribute(n,start).add(V().fromBufferAttribute(n,end)).normalize()
    n.setXYZ(start,a.x,a.y,a.z);n.setXYZ(end,a.x,a.y,a.z)
  }
  g.userData.grid=[sides,profile.length-1,3,1,false]
  return g
}
function portGlass(w){
  const glass=standard('#041923',.114,.36)
  glass.envMapIntensity=.48
  glass.onBeforeCompile=shader=>{
    shader.uniforms.dialTime=w.time
    shader.uniforms.harborLight=w.sea.params.night
    shader.uniforms.windowSky={value:w.tex.sound}
    shader.uniforms.weather={value:w.tex.bronze}
    shader.vertexShader='varying vec3 platePoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nplatePoint=position;')
    shader.fragmentShader='uniform float dialTime;uniform float harborLight;uniform sampler2D windowSky;uniform sampler2D weather;varying vec3 platePoint;\n'+shader.fragmentShader
    .replace('#include <roughnessmap_fragment>',`
      #include <roughnessmap_fragment>
      vec2 p=platePoint.zy;
      vec2 centered=abs(p)/vec2(.34,.186);
      float outward=pow(pow(centered.x,4.6)+pow(centered.y,4.6),.21739);
      float wear=texture2D(weather,p*2.95+.347).r;
      float wipe=smoothstep(.73,.99,outward);
      float abrasion=texture2D(weather,p*8.4-.162).r;
      roughnessFactor+=wear*.21+wipe*.23+(abrasion-.216)*.24;
    `)
    .replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 v=normalize(vViewPosition);
      float blink=smoothstep(.053,.115,abs(mod(dialTime,4.3)-.121));
      vec2 d=vec2(abs(p.x)-.138,p.y+.003);
      vec2 point=abs(d)-vec2(.009,.008+.048*blink);
      float dist=length(max(point,0.))+min(0.,max(point.x,point.y))-.021;
      float aa=max(.0015,fwidth(dist)*.65);
      float light=1.-smoothstep(-aa,aa,dist);
      float pitch=sin(p.y*1250.)*sin(p.x*1250.);
      float cell=1.-smoothstep(.001,.006,fwidth(p.x));
      vec3 led=vec3(.35,1.66,1.91);
      totalEmissiveRadiance+=led*(light*(1.99+.75*pitch*cell)+.29*exp(-max(.0,dist)*72.));
      float fres=pow(1.-clamp(dot(normal,v),.0,1.),2.8);
      float skyBand=smoothstep(.5,.94,normal.y*1.85+p.y*1.71+.09*normal.x);
      // The image rolls across the visor as its curved normal turns.
      vec3 sight=inverseTransformDirection(reflect(-v,normal),viewMatrix);
      vec2 coast=vec2(.49+.471*sin(atan(sight.x,sight.z)*1.28+.52),.226+.562*sight.y);
      vec3 ridge=textureLod(windowSky,coast,1.11+2.61*wipe).rgb;
      float line=smoothstep(-.18,.18,sight.y+.069*p.y);
      vec3 dawn=mix(vec3(.061,.127,.164),vec3(.14,.279,.422),line);
      ridge=ridge*mix(vec3(1.04,1.12,1.15),vec3(.115,.27,.5),harborLight);
      vec3 reflected=mix(dawn*.13,ridge+dawn*.25,line);
      float clearcoat=(.133+.36*fres+.09*skyBand)*(.92+.46*wear)*(1.-.72*wipe);
      totalEmissiveRadiance+=reflected*clearcoat;
      float glint=max(0.,dot(sight,normalize(vec3(.48,.357,-.794))));
      totalEmissiveRadiance+=vec3(1.,.836,.64)*(pow(glint,264.)*.25+2.84*pow(glint,6301.))*(1.-.92*harborLight);
      float seal=exp(-abs(outward-.886)*170.);
      totalEmissiveRadiance+=vec3(.273,.596,.667)*seal*skyBand*.326;
      totalEmissiveRadiance+=vec3(.18,.33,.47)*(.12*skyBand+fres*.48)*(1.-wipe*.67);
      totalEmissiveRadiance+=vec3(.016,.062,.074)*exp(-pow(abs(outward-.96)*27.,2.));
    `)
  }
  return glass
}
function bolt(b,x,y,z,s,rad,angle){
  b.add('pipe_10','solid',black,x,y,z,rad*1.14,.012,rad*1.14,PI/2)
  b.add('pipe_8','copper',nickel,x,y,z+.006*s,rad,.011,rad,PI/2,0,angle)
  b.box('solid','#3a2a1f',x,y,z+.012*s,rad*.67,.003,.003,0,0,angle)
}
export function buildHelmet(w,shell,bag){
  const b=new Hardware(w),neck=.12
  // Rolled lower rim and the riveted meridian holding the two halves together.
  b.add('orb_64_46','enamel','#ffb21e',0,neck,0,.858,.812,.865)
  for(const [x,d,r,col] of [[-.145,.82,.014,bronze],[-.13,.829,.008,brass],[-.124,.842,.004,black]]){
    b.add('crown_66_'+r+'_7','copper',col,x,neck,0,d,d*.948,d,0,PI/2)
  }
  for(let i=0;i<25;i++){
    const a=TAU*i/25
    b.add('pipe_9','copper',i%3?nickel:bronze,-.103,neck+.393*cos(a),.421*sin(a),.017,.014,.017,a)
  }
  b.add(port([[-.034,.238,.378,.54],[.028,.274,.438,.75],[.134,.288,.449,1],[.319,.268,.435,1],[.417,.257,.418,.94],[.445,.246,.404,.74]]),'enamel','#db8028',0,neck,0)
  b.add(port([[.31,.268,.435,.75],[.342,.271,.435],[.349,.266,.432,.63]]),'copper','#b06b37',0,neck,0)
  b.add(port([[.383,.255,.418,.2],[.398,.266,.426,.93],[.425,.265,.426],[.44,.256,.418,.61],[.441,.237,.403,.38]]),'copper',brass,0,neck,0)
  b.add(port([[.422,.247,.41,.57],[.435,.255,.416],[.464,.247,.406],[.47,.233,.397,.28],[.47,.217,.384,.54]]),'solid','#1c2125',0,neck,0)
  b.add(port([[.445,.228,.39,.5],[.466,.236,.397],[.485,.24,.401],[.498,.234,.398],[.503,.21,.375,.88],[.506,.204,.369,.52]]),'copper','#efbb68',0,neck,0)
  b.add(port([[.496,.214,.375,.5],[.519,.209,.369],[.533,.198,.355],[.532,.185,.341,.57],[.511,.174,.331]]),'solid','#10191d',0,neck,0)
  const glass=[]
  for(let i=0;i<=16;i++){
    const f=1-i/16*.99996
    glass.push([.575-.057*f*f,.19*f,.345*f])
  }
  mesh(shell,port(glass),portGlass(w),0,neck,0)
  for(let j=0;j<22;j++){
    const a=TAU*j/22,r=pow(abs(cos(a))**4.6+abs(sin(a))**4.6,-1/4.6)
    const y=neck+cos(a)*r*.22,z=sin(a)*r*.386
    b.add('pipe_8','solid',black,.505,y,z,.017,.006,.017,0,0,-PI/2)
    b.add('pipe_6','copper',nickel,.509,y,z,.012,.006,.012,0,0,-PI/2)
    b.box('solid','#372b1f',.512,y,z,.001,.003,.009,a*3.21)
  }
  for(let s of [-1,1]){
    const x=-.052
    // The diver's screw-on radio cup, engraved outer dial and slotted fasteners.
    for(const [z,r,h,col,key] of [[.427,.334,.084,'#182329','solid'],[.457,.306,.053,'#9a5426','copper'],[.484,.297,.021,brass,'copper'],[.496,.258,.023,'#452719','copper'],[.504,.183,.022,brass,'copper'],[.517,.158,.017,black,'solid'],[.53,.113,.03,'#ad5422','copper'],[.543,.087,.012,nickel,'copper']]){
      b.add('pipe_42',key,col,x,neck,z*s,r,h,r,PI/2)
    }
    b.add('crown_40_0.023','copper',brass,x,neck,.502*s,.246,.246,.151)
    b.add('crown_40_0.05','solid','#322621',x,neck,.536*s,.102,.102,.072)
    b.box('solid',black,x,neck,.55*s,.062,.012,.006,0,0,.67*s)
    for(let j=0;j<32;j++){
      const a=j*TAU/32
      b.box('copper',j%4?brass:nickel,x+.138*cos(a),neck+.138*sin(a),.498*s,j%4?.009:.021,.004,.009,0,0,a)
      if(j%4===0)bolt(b,x+.103*cos(a),neck+.103*sin(a),.513*s,s,.024,a*6.35)
    }
    for(let j=0;j<7;j++){
      const x=.155+j*.022
      b.add('cap','solid',black,x,.099,.445*s,.013,.09-j*.002,.019,0,.086*s,-.24)
      b.add('cap','copper',brass,x+.005,.097,.448*s,.004,.081-j*.002,.015,0,.086*s,-.24)
    }
    for(let j=0;j<6;j++)bolt(b,.141+j*.033,.227,(.444-.0031*j)*s,s,.015,j)
    // Flex conduit with bronze ferrules at both ends.
    const tube=t=>[-.247-.242*sin(PI*t)+.059*t,-.076-.225*t-.048*sin(PI*t),s*(.18+.058*cos(t*3.08))]
    for(let j=0;j<28;j++){
      const end=j<3||j>24
      b.beam(end||j%4===1?'copper':'solid',end?brass:j%4===1?bronze:jet,tube(j/28),tube((j+1)/28),end?.059:j%2?.046:.05,'pipe_10')
    }
    const nipple=tube(0)
    b.add('orb_16','copper',brass,...nipple,.085,.085,.085)
  }
  for(let i=-3;i<=3;i++){
    b.add('cap','solid',black,-.424,.132+i*.03,0,.024,.018,.117)
    b.add('cap','copper',bronze,-.434,.14+i*.03,0,.011,.009,.144)
  }
  // Warm working light, ridged glass element, threaded rim and a top bail.
  for(const [x,d,h,color,metal] of [[.212,.184,.22,'#372d26',0],[.274,.193,.075,brass,1],[.308,.171,.047,'#283033',0],[.33,.168,.022,'#d27d36',1]]){
    b.add('pipe_32',metal?'copper':'solid',color,x,.454,0,d,h,d,0,0,PI/2)
  }
  for(let j=0;j<36;j++){
    let a=j*PI/18
    b.box('copper',brass,.27,.454+cos(a)*.097,.097*sin(a),.051,.007,.005,a)
  }
  for(let j of [-1,1])b.add('pipe_16','copper',brass,.2,.402,.091*j,.051,.032,.051,PI/2)
  b.add('orb_28_20','lit',tint('#ffad42',1.65),.338,.454,0,.024,.132,.132)
  b.add('orb_24_16','lit',tint('#fff3a1',4.7),.348,.454,0,.013,.077,.077)
  for(let i=0;i<6;i++){
    const k=.051+i*.014
    b.add('crown_32_0.022','lit',tint('#ffe5ac',1.95),.356,.454,0,k,k,k,0,PI/2)
  }
  b.flush(shell)
  halo(shell,.377,.454,0,.61,'#ffca70',.73)
}
