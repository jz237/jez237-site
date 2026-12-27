import * as T from 'three'
import {group,Bake,tint,lathe,mesh} from './forms.js'
import {seedRandom} from './world.js'

const {cos,sin,PI}=Math,tau=2*PI
const brass='#df9f47',light='#ffe199',dark='#704729',cut='#331b12'
const sea='#165975',dusk='#0b273b',wake='#51a092',ivory='#fff0c1'

// Rolled brass has long scratches and shorter, deeper pits. The positions
// of both are fixed in the workpiece. With the lens down at the level of
// the stamp they catch a moving edge of the sky independently of the ink.
const engraved=`
        // The stock is a scan, with a darker rim outside the useful metal.
        // Fold its interior back at the edge. The tool marks and flakes
        // live in millimetres even when this relief fills a 4K screen.
        vec2 rolled=uvMetal*vec2(.033,.081)+vec2(.49,.557);
        vec2 sheet=.046+.908*(1.-abs(fract(rolled*.5)*2.-1.));
        float burnish=texture2D(lathed,sheet).r;
        float track=uvMetal.y*22.13+.24*sin(2.58*uvMetal.x+.26*uvMetal.y)+.419*burnish;
        float fade=1.-smoothstep(.24,.48,fwidth(track));
        float score=sin(6.283185*track)*fade;
        vec2 wire=uvMetal*.076+.361;
        vec3 damage=texture2D(wear,wire).rgb;
        vec3 patina=texture2D(seaAir,uvMetal*.043+.286).rgb;
        float pit=smoothstep(.026,.41,patina.r);
        float scratch=smoothstep(.073,.51,damage.r);
        float tooth=clamp((burnish-.416)*1.42,-.33,.78);
        diffuseColor.rgb*=clamp(.914+.497*tooth+.053*score-.221*pit+.272*scratch,.46,1.24);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.125,.197,.119),.29*pit*pit);
        // Centred samples of the brushed finish give a continuous slope.
        // Differencing 8-bit heights in adjacent screen pixels had a
        // visible 2 x 2 staircase when the camera was this close.
        float brush=texture2D(lathed,sheet+vec2(0.,.00113)).r-texture2D(lathed,sheet-vec2(0.,.00113)).r;
        float cut=texture2D(wear,wire+vec2(.00098,0.)).r-texture2D(wear,wire-vec2(.00098,0.)).r;
        float oxid=texture2D(seaAir,uvMetal*.043+.2874).r-texture2D(seaAir,uvMetal*.043+.2846).r;
        vec2 slope=vec2(.243*cut,.721*brush+.033*fade*cos(6.283185*track))-.227*oxid;
        slope=clamp(slope,vec2(-.227),vec2(.227));
        // Rolled shoulder and fine cross-hatching on the stamped whale.
        float whale=smoothstep(1.756,1.87,strike.z)*(1.-smoothstep(2.33,2.49,strike.z))
          *(1.-smoothstep(.07,.485,strike.y));
        vec2 p=vec2((strike.x-1.11)*.142,(strike.y+1.879-.073*strike.x)*.431);
        float lobe=1.-smoothstep(.58,1.47,length(p));
        float fin=smoothstep(2.141,2.189,strike.z);
        float reliefWidth=1.-smoothstep(.041,.133,length(fwidth(strike.xy)));
        vec2 shoulder=vec2(-.135*p.x,-.308*p.y)*lobe;
        float ripple=sin(26.31*strike.y-9.17*strike.x+5.71*sin(1.43*strike.x+.82*strike.y));
        shoulder+=vec2(.147,-.237)*fin;
        slope+=whale*(shoulder+.063*vec2(.13,1.)*ripple*reliefWidth);
        diffuseColor.rgb*=1.+whale*(.062*ripple*reliefWidth-.169*(1.-lobe)-.061*fin);
        diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.871,.544,.336),.57*whale*pit);
`
const profileNormal=`
        vec3 h=-dFdx(vViewPosition)*1000.,v=-dFdy(vViewPosition)*1000.;
        vec3 dh=cross(v,normal),dv=cross(normal,h);
        float jacobian=dot(h,dh);
        vec3 relief=dh*dot(slope,dFdx(uvMetal))+dv*dot(slope,dFdy(uvMetal));
        normal=normalize(normal-relief*sign(jacobian)/max(abs(jacobian),1.e-10));`
function worn(m,tex,mm){
  m.envMapIntensity=.57
  m.customProgramCacheKey=()=>mm?'engraver':'plaque'
  m.onBeforeCompile=s=>{
    s.uniforms.lathed={value:tex.lathed}
    s.uniforms.seaAir={value:tex.brine}
    s.uniforms.wear={value:tex.scour}
    s.vertexShader='varying vec3 strike;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      strike=position*${mm?'1.':'1000.'};`)
    s.fragmentShader='uniform sampler2D lathed,seaAir,wear;varying vec3 strike;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 uvMetal=(mat2(.911,-.239,.239,.911)*strike.xy+vec2(.27,.14)*strike.z);
        ${mm?engraved:`
        vec3 surface=texture2D(lathed,uvMetal*vec2(.027,.146)+.071).rgb;
        vec3 temper=texture2D(seaAir,uvMetal*.051+.612).rgb;
        vec3 scratches=texture2D(wear,uvMetal*.029+.541).rgb;
        float pit=clamp(2.9*(temper.r-.453)+.36*scratches.b,0.,1.);
        float tooth=clamp((surface.r-.43)*1.53,-.53,.83);
        float scratch=smoothstep(.48,.96,scratches.r);
        diffuseColor.rgb*=clamp(.891+.453*tooth-.241*pit+.24*scratch+.174*scratches.g,.41,1.23);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.093,.153,.093),.24*pit*pit);
        float depth=.024*tooth+.079*scratch-.06*pit;`}`)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(roughnessFactor+.141*pit-.068*tooth-.095*scratch,.195,.72);`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        ${mm?profileNormal:`
        vec3 h=-dFdx(vViewPosition)*1000.,v=-dFdy(vViewPosition)*1000.;
        vec3 dh=cross(v,normal),dv=cross(normal,h);
        float jacobian=dot(h,dh);
        vec3 slope=(dh*dFdx(depth)+dv*dFdy(depth))*sign(jacobian);
        normal=normalize(normal-.67*slope/max(1.e-10,max(abs(jacobian),3.91*length(slope))));`}`)
      .replace('#include <opaque_fragment>',`
        // Restrict the broad reflection under the lamp without clipping
        // the smaller specular marks on the cut edge of the relief.
        outgoingLight*=.79/(1.+.29*max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)));
        #include <opaque_fragment>`)
  }
}

// A tiny kiln-fired image set in the centre of the maker's plate. The five
// star settings fill with light as the keeper finds the five memories.
export function guild(w,plate,mat){
  worn(mat,w.tex,false)
  const frame=group(plate,0,0,.536)
  frame.scale.setScalar(.001)
  const gold=new T.MeshStandardMaterial({vertexColors:true,metalness:.83,roughness:.399})
  worn(gold,w.tex,true)
  const vitreous=new T.MeshStandardMaterial({vertexColors:true,metalness:.31,roughness:.226})
  vitreous.envMapIntensity=.41
  vitreous.onBeforeCompile=s=>{
    s.uniforms.stain={value:w.tex.granules}
    s.uniforms.nacre={value:w.tex.pearl}
    s.uniforms.grain={value:w.tex.foxing}
    s.vertexShader='varying vec2 dial; varying float setting;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      dial=position.xy*.048;setting=position.z;`)
    s.fragmentShader='varying vec2 dial; varying float setting;uniform sampler2D stain,grain,nacre;\n'+s.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 cut=.126+.748*dial;
        vec3 minerals=texture2D(stain,cut+.378).rgb;
        float pigment=texture2D(grain,cut+.377).g;
        // Individual inlays come from different bands of shell. Restrict
        // each cut to the interior so no edge of the stock can enter a wave.
        float stripe=clamp(floor((setting-1.105)/.059),.0,8.);
        float ground=step(1.108,setting);
        vec2 uvPearl=vec2(.497,.492)+.853*dial;
        vec2 ocean=vec2(mix(.473,.527,mod(stripe,2.))+.837*dial.x,
          .496+.284*sin(stripe*2.47)+(dial.y+.049+.0427*stripe)*2.39);
        vec2 lamella=mix(uvPearl,clamp(ocean,.067,.933),ground);
        vec3 V=normalize(vViewPosition);
        vec3 layers=texture2D(nacre,lamella).rgb;
        vec3 slip=texture2D(nacre,clamp(lamella+.0082*V.xy+vec2(.0037,.0044),.057,.946)).rgb;
        float detail=layers.g-textureLod(nacre,lamella,3.8).g;
        float fire=clamp(dot(layers,vec3(.24,.59,.17)),.0,.91);
        float phase=4.53*fire+4.21*slip.g+1.411*stripe+3.7*V.y+2.74*V.x+2.*minerals.g;
        float bubble=pow(smoothstep(.24,.63,minerals.g),3.);
        vec3 dye=.756+.244*cos(vec3(.0,2.094,4.188)+phase);
        vec3 glaze=mix(layers,slip,.237)*dye;
        vec3 sea=mix(vec3(.074,.225,.292),vec3(.162,.362,.325),ground);
        float pearl=1.-smoothstep(1.68,1.751,setting);
        diffuseColor.rgb*=.521+.89*pigment+.114*minerals.b+.361*fire;
        diffuseColor.rgb+=vec3(.009,.019,.02)*bubble;
        diffuseColor.rgb+=(glaze*(sea+.074)+vec3(.019,.032,.041)*detail)*pearl;
        float tiltX=texture2D(nacre,lamella+vec2(.000963,.0)).g-texture2D(nacre,lamella-vec2(.000963,.0)).g;
        float tiltY=texture2D(nacre,lamella+vec2(.0,.000963)).g-texture2D(nacre,lamella-vec2(.0,.000963)).g;
        vec2 relief=clamp(vec2(tiltX,tiltY),vec2(-.4),vec2(.4))*.42*pearl;
        `)
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        roughnessFactor=clamp(.237-.097*fire+.118*bubble-.074*detail,.136,.39);`)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 dx=-dFdx(vViewPosition),dy=-dFdy(vViewPosition);
        vec3 hx=cross(dy,normal),hy=cross(normal,dx);
        float det=dot(dx,hx);
        vec3 drift=(hx*dot(dFdx(dial),relief)+hy*dot(dFdy(dial),relief))*.02083;
        normal=normalize(normal-sign(det)*drift/max(max(1.e-14,abs(det)),4.*length(drift)));`)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        totalEmissiveRadiance+=glaze*pearl*(.112+.161*ground+.257*max(.0,detail));`)
      .replace('#include <opaque_fragment>',`
        outgoingLight=outgoingLight*vec3(.69,.76,.91)/(1.+.192*length(outgoingLight));
        #include <opaque_fragment>`)
  }
  const b=new Bake({gold,vitreous})
  const r=seedRandom(3145)
  // All dimensions below are in millimetres.
  const ring=(diameter,width,z,color,x=0,y=0)=>b.add('crown_144_'+width+'_9','gold',color,x,y,z,diameter,diameter,diameter)
  const disk=(d,height,z,c,key='gold',x=0,y=0)=>b.add('pipe_112',key,c,x,y,z,d,height,d,PI/2)
  const line=(pts,z,diameter,color,finish='gold')=>{
    for(let i=1;i<pts.length;i++)b.beam(finish,color,[...pts[i-1],z],[...pts[i],z],diameter,'pipe_6')
  }
  const seal=(outline,z,depth,color,finish='gold',bevel=.042)=>{
    const g=new T.ExtrudeGeometry(outline,{depth,bevelEnabled:true,bevelThickness:bevel,
      bevelSize:bevel,bevelSegments:2,steps:1,curveSegments:14})
    b.add(g,finish,color,0,0,z)
    g.dispose()
  }
  for(const sign of [-1,1]){
    const x=sign*72
    const z=Math.sqrt(536*536-x*x)-536
    disk(7.66,.96,z+.19,dark,'gold',x)
    ring(7.153,.047,z+.721,brass,x)
    disk(6.01,1.01,z+.61,light,'gold',x)
    ring(5.64,.023,z+1.122,brass,x)
    const a=sign*.36+.24
    b.box('gold',cut,x,0,z+1.12,5.64,.617,.104,0,0,a)
    b.box('gold',light,x-.19*sin(a),.19*cos(a),z+1.162,5.54,.094,.103,0,0,a)
  }
  disk(22.8,.853,.175,dark)
  disk(22.316,.668,.653,brass)
  disk(20.583,.663,.732,cut)
  disk(19.927,.213,.982,dusk,'vitreous')
  ring(22.29,.013,.944,light)
  ring(20.16,.017,1.164,light)
  ring(19.49,.008,1.189,brass)
  for(let i=0;i<138;i++){
    const t=tau*i/138,short=i%3!==0
    const radius=short?10.714:10.637
    const x=cos(t)*radius,y=sin(t)*radius
    b.box('gold',short?tint(brass,.54+r()*.47):light,x,y,1.011,short?.327:.677,.151,.089,0,0,t+.19)
  }
  // Roll waves into the lower arc, each one higher than its neighbour.
  for(let i=0;i<9;i++){
    const y=-1.1-i*.89,diameter=Math.sqrt(9.64**2-y*y)
    const wave=new T.Shape()
    wave.moveTo(-diameter,y)
    const path=[]
    for(let k=0;k<=72;k++){
      const x=diameter*(k/36-1)
      const h=y+sin(PI*k/72)*(.193*sin(x*2.63-i*1.736)+.126*cos(x*1.29-i*2.01))
      wave.lineTo(x,h);path.push([x,h])
    }
    wave.absarc(0,0,9.64,Math.atan2(y,diameter),Math.atan2(y,-diameter),true)
    wave.closePath()
    const z=1.097+.059*i
    seal(wave,z,.041,tint([wake,sea,dusk][i%3],1.13-i*.046),'vitreous',.014)
    line(path,z+.037,.094,i%3===0?light:brass)
  }
  const whale=new T.Shape()
  whale.moveTo(-6.74,-1.16)
  whale.bezierCurveTo(-7.59,-.15,-8.56,.51,-8.92,1.98)
  whale.bezierCurveTo(-7.61,1.48,-6.69,1.42,-6.36,.47)
  whale.bezierCurveTo(-5.9,1.71,-5.13,1.51,-4.01,1.87)
  whale.bezierCurveTo(-4.64,.76,-5.14,-.21,-5.93,-.56)
  whale.bezierCurveTo(-4.63,-1.74,-3.24,-.033,-.97,.13)
  whale.bezierCurveTo(3.9,.519,8.08,-.436,8.36,-1.627)
  whale.bezierCurveTo(7.77,-4.13,1.182,-5.442,-2.38,-3.92)
  whale.bezierCurveTo(-5.03,-2.97,-6.043,-2.32,-6.74,-1.16)
  seal(whale,1.585,.342,brass)
  const fin=new T.Shape()
  fin.moveTo(.635,-2.994)
  fin.bezierCurveTo(-.41,-4.55,-2.66,-5.8,-4.341,-5.639)
  fin.bezierCurveTo(-3.172,-4.51,-2.797,-2.94,-1.027,-2.554)
  fin.bezierCurveTo(-.11,-2.21,.51,-2.41,.635,-2.994)
  seal(fin,1.962,.226,light)
  for(let i=0;i<8;i++){
    const pts=[]
    for(let j=0;j<=15;j++){
      const t=j/15
      pts.push([.974+i*.754+.692*t*t,-3.032+.018*i*i-.121*i*t-.835*t+.191*t*t+.028*i*t])
    }
    line(pts,1.942,.069,dark)
  }
  const mouth=[]
  for(let k=0;k<=29;k++){
    const t=k/29
    mouth.push([3.795+4.22*t,-2.262+.639*t*t])
  }
  line(mouth,1.968,.127,cut)
  disk(.86,.125,1.955,dark,'gold',3.003,-1.811)
  disk(.493,.178,2.014,dusk,'vitreous',3.003,-1.811)
  disk(.165,.087,2.109,ivory,'gold',2.931,-1.708)
  for(let j=0;j<4;j++){
    const groove=[]
    for(let i=0;i<16;i++){
      const u=i/15
      groove.push([-.068-3.15*u-.087*j,-3.083-.176*j-2.057*u+.361*u*u+j*u*.106])
    }
    line(groove,2.191,.047,dark)
  }
  for(let j=0;j<71;j++){
    const x=-3.849+11.015*r(),y=-.261-.098*(x-1.45)**2*r()-r()*1.35
    if(y< -2.34||x<-.92&&y>-.842||x>5.86&&y>-.934)continue
    const d=.027+.146*r()**2
    b.add('orb_7_5','gold',r()>.35?light:dark,x,y,1.973,d*1.33,d,d*.43)
  }

  // The landmark on the whale's back is the same tower as the lantern.
  const tower=new T.Shape()
  tower.moveTo(-.631,.089);tower.lineTo(.204,3.954);tower.lineTo(1.83,3.954)
  tower.lineTo(2.529,.123);tower.closePath()
  seal(tower,1.41,.186,ivory)
  b.box('gold',dark,1,.718,1.632,.503,1.04,.13)
  b.box('gold',cut,1,2.693,1.632,.316,.472,.139)
  for(const y of [3.79,4.09,5.44])b.box('gold',brass,1,y,1.69,y===3.79?3.29:2.83,.236,.27)
  for(let i=-1;i<=1;i++)b.box('gold',light,1+i*1.096,4.805,1.58,.135,1.373,.227)
  b.add('orb_32_18','gold',brass,1,5.558,1.556,2.407,1.339,.866)
  b.add('orb_16_11','gold',light,1,6.372,1.711,.279,.45,.367)
  b.add('orb_16_12','vitreous',ivory,1,4.82,1.69,.711,1.057,.529)
  for(const sign of [-1,1])for(let j=-1;j<=1;j++){
    const ray=sign>0?4.18:5.91
    line([[1+sign*1.42,4.82+.301*j],[1+sign*ray,4.82+j*.853]],1.199,.075,light)
  }

  const studs=[]
  for(const [x,y,radius] of [[-7.417,3.465,.585],[-4.94,6.212,.808],[-1.011,7.947,.55],[4.18,6.631,.741],[7.02,2.83,.93]]){
    const star=new T.Shape()
    for(let i=0;i<=8;i++){
      const a=i*PI*.25,f=radius*(i%2?.266:1.07)
      star[i?'lineTo':'moveTo'](x+cos(a)*f,y+sin(a)*f*1.15)
    }
    seal(star,1.17,.136,light,'gold',.021)
    const gem=new T.MeshStandardMaterial({color:'#ffe8bf',roughness:.19,metalness:.5,emissive:'#fff4c5'})
    const node=new T.Mesh(new T.OctahedronGeometry(.274,1),gem)
    node.position.set(x,y,1.394);frame.add(node)
    studs.push(gem)
  }
  // At a full running distance the 22 mm seal covers about two pixels.
  // Keep the brass plate and its lettering. Only raise the inlaid metal
  // and all five stones once the lens can separate them.
  w.dynamic.push((s,v)=>{
    frame.visible=!!v.fixed||v.height<13
    if(frame.visible)for(let i=0;i<5;i++)studs[i].emissiveIntensity=s.stars&(1<<i)?2.128:.022
  })
  b.flush(frame)
  glaze(w,frame)
}

// The crown sits just above the embossed fin. Its edge rolls into the
// surrounding brass seat. Sample a different part of the actual coast as
// the viewer moves. The small highlights are in the surface of the glass.
function glaze(w,frame){
  const profile=[[9.946,1.067],[9.931,1.663],[9.86,2.004],[9.66,2.233],[9.41,2.329]]
  for(let i=0;i<=24;i++){
    const r=9.21*(1-i/24)
    profile.push([r,3.291-.01046*r*r])
  }
  const finish=new T.ShaderMaterial({
    uniforms:{bubbles:{value:w.tex.saltline},wear:{value:w.tex.scour},night:w.sea.params.night},
    transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 N,V; varying vec2 span;
      void main(){
        N=normalMatrix*normal;
        span=position.xz;
        vec4 p=modelViewMatrix*vec4(position,1.);
        V=-p.xyz;gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`
      uniform samplerCube coastProbe;
      uniform sampler2D bubbles,wear;
      uniform float exposure,night;
      varying vec3 N,V; varying vec2 span;
      void main(){
        vec3 n=normalize(N),v=normalize(V);
        vec2 p=span*.05+.5;
        float powder=texture2D(bubbles,p).r;
        float scratch=texture2D(wear,p*.557+.027).r;
        n=normalize(n+vec3(.0021,-.0014,.0)*(powder+scratch));
        vec3 reflectance=normalize((vec4(reflect(-v,n),0.)*viewMatrix).xyz);
        vec3 bay=textureLod(coastProbe,reflectance,1.19+.531*powder).rgb;
        float fres=pow(1.-clamp(dot(v,n),0.,1.),4.);
        float r=length(span);
        float rim=exp(-abs(r-9.577)*10.);
        float sparkle=pow(max(0.,dot(reflectance,normalize(vec3(.053,.087,1.)))),2284.);
        float sweep=pow(max(0.,dot(reflectance,normalize(vec3(-.421,-.167,.932)))),169.);
        float cloud=smoothstep(.19,.61,reflectance.y);
        vec3 light=mix(vec3(.042,.109,.192),min(vec3(3.),bay),exposure);
        light+=vec3(.293,.631,1.)*(.54*cloud+.667*sweep);
        light+=vec3(1.,.84,.57)*(12.*sparkle+.536*rim)*(1.-.697*night);
        float dust=smoothstep(.662,.974,powder)*(.29+.51*scratch);
        light+=vec3(.62,.71,.83)*dust;
        gl_FragColor=vec4(light,clamp(.051+.387*fres+.093*rim+.047*scratch+.084*sweep+.079*cloud+.166*sparkle,.03,.53));
      }`
  })
  const crystal=mesh(frame,lathe(profile,152),finish,0,0,0,1,1,1,PI/2)
  crystal.castShadow=crystal.receiveShadow=false
  crystal.renderOrder=5
  w.lookout.register(2,finish)
}
