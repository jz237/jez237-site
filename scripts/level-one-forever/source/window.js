import {standard} from './forms.js'

// The visible outer surface and the panel behind it have different optical
// paths. A ray bends on entry, travels through glass and meets the emitters
// on a plane inside the port. The reflected ray turns with the curved shell.
export function portGlass(w){
  const glass=standard('#02131b',.112,.28)
  glass.envMapIntensity=.34
  glass.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{dialTime:w.time,harborLight:w.sea.params.night,detailWeight:w.tex.close,
      portScene:w.lookout.reflection,portStrength:w.lookout.strength,
      windowSky:{value:w.tex.sound},weather:{value:w.tex.bronze},
      scratches:{value:w.tex.scour},brine:{value:w.tex.brine},saltFilm:{value:w.tex.saltline}})
    shader.vertexShader='varying vec3 platePoint,windowEye,portX,portY,portZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      platePoint=position;
      portX=normalMatrix[0];portY=normalMatrix[1];portZ=normalMatrix[2];
      vec3 eyeLine=cameraPosition-modelMatrix[3].xyz;
      windowEye=vec3(dot(eyeLine,modelMatrix[0].xyz)/dot(modelMatrix[0].xyz,modelMatrix[0].xyz),
        dot(eyeLine,modelMatrix[1].xyz)/dot(modelMatrix[1].xyz,modelMatrix[1].xyz),
        dot(eyeLine,modelMatrix[2].xyz)/dot(modelMatrix[2].xyz,modelMatrix[2].xyz));`)
    shader.fragmentShader=`
      varying vec3 platePoint,windowEye,portX,portY,portZ;
      uniform float dialTime,harborLight,detailWeight;
      uniform samplerCube portScene;
      uniform float portStrength;
      uniform sampler2D windowSky,weather,scratches,brine,saltFilm;
      vec2 randomGlass(vec2 k){
        vec3 p=fract(k.xyx*vec3(.1031,.1092,.121));
        p+=dot(p,p.zxy+33.33);
        return fract((p.xx+p.yz)*p.zy);
      }
      // Drop normal, rim and footprint. Small drops rest on the rounded
      // gasket, where the brass frame shields the glass from the wind.
      vec4 rain(vec2 uv){
        vec2 cell=floor(uv),j=randomGlass(cell),k=randomGlass(cell+234.17);
        float r=.077+.211*pow(k.x,3.8);
        vec2 a=(fract(uv)-.5-(j-.5)*(.908-2.*r))/r;
        float tail=.24*smoothstep(.112,.29,r);
        a.y*=.82+.16*k.y-tail*.51;
        a.x+=.073*(j.x-.5)*sin(a.y*3.2);
        a.x*=clamp(1.+tail*a.y,.81,1.23);
        a*=1.+.034*sin(a.y*6.3+j.x)*sin(a.x*4.63+j.y);
        float t=length(a);
        float z=max(.0,1.-t*t);
        float aa=clamp(.65*fwidth(t),.035,.47);
        float cover=(1.-smoothstep(1.-aa,1.+aa,t))*step(.755,k.y);
        float rim=clamp(1.-abs(t-.85)/(.13+aa),0.,1.);
        return vec4(a*.9,1.-sqrt(z),rim)*cover;
      }
      `+shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`
        #include <roughnessmap_fragment>
        vec2 p=platePoint.zy;
        vec2 centered=abs(p)/vec2(.345,.190);
        float outward=pow(dot(pow(centered,vec2(4.6)),vec2(1.)),1./4.6);
        float wipe=smoothstep(.70,.995,outward);
        vec2 tangent=sign(p)*pow(centered,vec2(3.6))*pow(max(.001,outward),-2.6)*vec2(.33043,.6);
        vec2 domeN=mix(p*vec2(.95,3.16),tangent,.515);
        vec3 portN=normalize(vec3(1.,domeN.y,domeN.x));
        float wear=texture2D(weather,p*2.95+.347).r;
        float etch=texture2D(scratches,p*1.9-.312).r*detailWeight*.71;
        float salt=texture2D(brine,vec2(1.21-outward*1.19,p.x*2.4+p.y*.39)).r;
        salt*=detailWeight*smoothstep(.71,1.,outward);
        vec4 water=rain(p*32.+vec2(.1,.39))+.74*rain(p*83.+vec2(.92,.19));
        water*=detailWeight*smoothstep(.28,.87,outward)*(1.-smoothstep(.006,.009,fwidth(p.x)));
        vec2 coastDrop=vec2(abs(p.x)-.224,p.y-.083);
        float clearSpot=length(coastDrop);
        water*=smoothstep(.019,.028,clearSpot);
        vec2 trail=coastDrop*vec2(35.37,31.32)+vec2(.48,.436);
        float remnant=texture2D(saltFilm,clamp(trail,.002,.998)).r;
        vec2 stains=p*18.97+vec2(.34,.87);
        float old=texture2D(saltFilm,stains*.7+.76*randomGlass(floor(stains*.7))).r;
        salt+=detailWeight*(remnant*.65+old*wipe*.48);
        float fine=1.-smoothstep(.000075,.00023,fwidth(p.x));
        float fogging=texture2D(scratches,p*31.38+vec2(.08,.43)).r;
        float scratch=clamp(etch*1.91+salt+.245*fogging*fine,.0,1.);
        roughnessFactor=clamp(roughnessFactor+wear*.19+wipe*.136+scratch*.36-.27*water.z,.065,.59);
      `)
      .replace('#include <normal_fragment_maps>',`
        #include <normal_fragment_maps>
        vec3 outer=normalize(portX+portY*(domeN.y+.64*water.y)+portZ*(domeN.x+.64*water.x));
        normal=normalize(mix(normal,outer,.965*detailWeight));
      `)
      .replace('#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        vec3 v=normalize(vViewPosition);
        vec3 ray=refract(normalize(platePoint-windowEye),portN,.67114);
        vec2 panel=p+ray.zy*(platePoint.x-.523)/max(.31,-ray.x)+water.xy*.021;
        vec2 d=vec2(abs(panel.x)-.138,panel.y+.005);
        float blink=smoothstep(.051,.109,abs(mod(dialTime,4.3)-.121));
        vec2 point=abs(d)-vec2(.009,.009+.048*blink);
        float dist=length(max(point,0.))+min(0.,max(point.x,point.y))-.021;
        float aa=max(.00051,fwidth(dist)*.66);
        float light=1.-smoothstep(-aa,aa,dist);
        // Glazed ceramic cells behind the pressure window. A micro-lens
        // casts light on the backplate and the dies vary slightly in output.
        vec2 cell=panel*261.,loc=fract(cell)-.5;
        vec2 seed=randomGlass(floor(cell)+393.);
        float res=detailWeight*(1.-smoothstep(.28,.97,max(fwidth(cell.y),fwidth(cell.x))));
        float fillet=length(max(abs(loc)-.238,.0));
        float pixels=smoothstep(.105,.262,fillet);
        vec2 chip=abs(loc)-vec2(.179,.172);
        float beadLight=1.-smoothstep(.0,.114,length(max(chip,0.)));
        float rail=exp(-abs(loc.y+.368)*26.);
        float prism=.5+.5*sin(13.64*loc.x+.52*seed.x);
        vec3 rgb=vec3(.84*beadLight+.22*prism,.86+.591*beadLight,.79+.62*prism);
        rgb*=.993+.192*(seed.y-.5);
        rgb+=vec3(.51,.253,.161)*rail;
        float edge=1.-smoothstep(.64,.896,outward);
        float sensor=exp(-abs(dist-.004)*615.)*.122+exp(-abs(dist-.011)*566.)*.033;
        vec3 led=mix(vec3(.123,1.54,1.91),vec3(.435,2.,2.27),smoothstep(.0,.019,-dist));
        vec3 dots=led*mix(vec3(1.49),rgb*(1.287-1.063*pixels),res);
        vec3 radial=led*(.237*exp(-max(.0,dist)*66.)+sensor);
        // Recessed black seal. Its inside glimmer is offset from the emitter.
        float innerRim=smoothstep(.001,.01,dist)*(1.-smoothstep(.012,.014,dist))*res;
        totalEmissiveRadiance+=edge*(dots*light+radial);
        totalEmissiveRadiance+=vec3(.036,.181,.227)*innerRim*(.6-.52*loc.y);
        totalEmissiveRadiance+=vec3(.053,.184,.156)*res*exp(-abs(dist-.0143)*1412.);
        vec3 sight=inverseTransformDirection(reflect(-v,normal),viewMatrix);
        float fres=pow(1.-max(0.,dot(normal,v)),3.);
        float skyBand=smoothstep(.35,1.,normal.y*1.98+p.y*1.63+.11*normal.x);
        vec2 coast=vec2(.49+.471*sin(atan(sight.x,sight.z)*1.28+.52),.193+.653*abs(sight.y));
        float lod=.44+2.16*wipe;
        vec3 ridge=textureLod(windowSky,coast,lod).rgb;
        float line=smoothstep(-.162,.074,sight.y+.06*p.y);
        vec3 dawn=mix(vec3(.041,.097,.119),vec3(.148,.311,.479),line);
        ridge*=mix(vec3(1.19,1.25,1.28),vec3(.115,.27,.5),harborLight);
        vec3 reflected=mix((dawn+ridge)*vec3(.075,.123,.163),ridge+dawn*.19,line);
        float sheen=(.128+.511*fres+.081*skyBand)*(.94+.46*wear)*(1.-.59*wipe);
        float liveCoast=portStrength*detailWeight; // Inspect holds the current pose.
        if(liveCoast>.001){
          // The physical position is fixed while the reflected ray turns.
          // Read the world at the outer surface and a fainter displaced
          // return from the silvered inner surface.
          float focusLod=.27+1.87*wipe+scratch*2.16;
          vec3 glassView=textureLod(portScene,sight,focusLod).rgb;
          vec3 ghost=textureLod(portScene,sight+vec3(.007,.019,-.013),focusLod+1.21).rgb;
          float edging=smoothstep(.44,.99,outward);
          reflected=mix(reflected,(glassView*1.06+ghost*.114)*vec3(.836,.951,1.09)*(1.-innerRim*.71),liveCoast*.925);
          sheen+=liveCoast*(.048+.123*edging+.113*water.z);
          // Fresnel splitting along the chamfered edge and local distortion.
          float rimLight=clamp(dot(outer,normalize(vec3(-.336,.812,.401))),.0,1.);
          totalEmissiveRadiance+=vec3(.094,.385,.564)*rimLight*exp(-abs(outward-.951)*219.);
        }
        totalEmissiveRadiance+=reflected*sheen;
        // Second, weaker internal reflection in the rear face of the glass.
        totalEmissiveRadiance+=textureLod(windowSky,coast+vec2(-.012,.028),2.7).rgb*line*.042*(1.-harborLight);
        float glint=max(0.,dot(sight,normalize(vec3(.48,.357,-.794))));
        float blue=max(0.,dot(sight,normalize(vec3(-.41,.54,.67))));
        totalEmissiveRadiance+=vec3(1.,.836,.64)*(pow(glint,264.)*.25+2.84*pow(glint,6301.))*(1.-.92*harborLight);
        totalEmissiveRadiance+=vec3(.26,.515,.83)*(pow(blue,44.)*.113+.328*pow(blue,442.));
        float seal=exp(-abs(outward-.909)*340.);
        totalEmissiveRadiance+=vec3(.273,.596,.667)*seal*(.033+skyBand*.51);
        totalEmissiveRadiance+=vec3(.18,.33,.47)*(.081*skyBand+fres*.369)*(1.-wipe*.73);
        float lamp=exp(-length(vec2(p.x,p.y-.157))*17.);
        float scratchLight=scratch*(.074+.52*lamp+skyBand*.38+1.17*exp(-abs(dist)*57.));
        totalEmissiveRadiance+=vec3(.6,.763,.849)*scratchLight+.16*lamp*vec3(1.,.617,.26);
        float bead=pow(max(0.,1.-length(water.xy-vec2(-.387,.52))),7.);
        float beadRim=water.w*max(.0,.143-water.y*.457);
        float focusSpot=pow(max(.0,1.-length(water.xy-vec2(.143,-.62))),6.);
        float pinLight=pow(max(.0,1.-length(water.xy-vec2(-.391,.577))),21.);
        totalEmissiveRadiance*=1.-.57*water.z*(1.-water.w*.46);
        totalEmissiveRadiance+=vec3(.756,.869,1.)*(bead*2.43*water.z+beadRim+pinLight*3.1);
        totalEmissiveRadiance+=vec3(1.,.728,.419)*(focusSpot*1.63+water.w*max(0.,-water.y)*.42);
        if(detailWeight>.001&&clearSpot<.024){
          float shell=length((coastDrop-vec2(.00033,-.00045))/vec2(.00727,.00867));
          float drape=exp(-abs(shell-1.053)*7.5);
          float split=clamp(-coastDrop.y*116.+coastDrop.x*46.,0.,1.);
          totalEmissiveRadiance+=vec3(.36,.34,.29)*remnant*(.49+2.*fogging);
          totalEmissiveRadiance*=.24+.76*smoothstep(1.,1.283,shell);
          totalEmissiveRadiance+=vec3(.072,.092,.097)*drape*split*split;
          totalEmissiveRadiance+=vec3(.89,.688,.49)*drape*pow(split,9.)*.239;
        }
        totalEmissiveRadiance*=1.-.37*smoothstep(.917,1.,outward);
      `)
  }
  return glass
}
