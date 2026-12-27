import * as T from 'three'
import {tungsten} from './tungsten.js'
import {smooth} from './world.js'
import {mesh,halo,lathe} from './forms.js'

// Pressed glass with concentric steps around a small yellow filament. The
// silvered cup is recessed, so the catchlight and the projection move apart.
export function headlamp(w,b,shell){
  const {PI,cos,sin}=Math
  for(const [x,d,h,c,m] of [[.202,.182,.216,'#302929',0],[.264,.194,.071,'#d49042',1],[.303,.185,.016,'#271f1a',0],[.314,.176,.011,'#bd7534',1]]){
    b.add('pipe_56',m?'copper':'solid',c,x,.454,0,d,h,d,0,0,PI/2)
  }
  for(let j=0;j<62;j++){
    const a=j*PI/31
    b.add('pipe_6','copper',j%2?'#f1bc73':'#d1934c',.262,.454+cos(a)*.097,.097*sin(a),.006,.05,.006,0,0,PI/2)
  }
  const ring=lathe([[.084,-.019],[.091,-.018],[.093,-.014],[.093,.013],[.091,.017],[.086,.019],[.073,.018],[.07,.014],[.07,.009],[.074,.008]],80)
  b.add(ring,'copper','#ffc17d',.333,.454,0,1,1,1,0,0,-PI/2)
  b.add('crown_72_0.012_8','solid','#28191a',.348,.454,0,.159,.159,.159,0,PI/2)
  for(const j of [-1,1]){
    b.add('pipe_24','copper','#bb7734',.198,.416,.091*j,.047,.022,.047,PI/2)
    b.add('pipe_9','copper','#ebcf94',.198,.416,.108*j,.041,.012,.041,PI/2)
    b.add('tile','solid','#30241b',.198,.416,.115*j,.028,.005,.002,.03,0,.79)
  }
  const bulb=tungsten(w,shell),transmission={value:0}
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{transmission,field:{value:w.tex.sound},dust:{value:w.tex.scour},close:w.tex.close,bay:w.lookout.reflection,strength:w.lookout.strength},
    vertexShader:`
       varying vec3 N,V,axis;
       varying vec2 pt;
       void main(){
         vec4 eye=modelViewMatrix*vec4(position,1.);
         V=-eye.xyz;
         N=normalMatrix*normal;
         axis=vec3(dot(V,normalize(modelViewMatrix[2].xyz)),dot(V,normalize(modelViewMatrix[0].xyz)),dot(V,normalize(modelViewMatrix[1].xyz)));
         pt=position.zx;
         gl_Position=projectionMatrix*eye;
       }`,
    fragmentShader:`
       varying vec3 N,V,axis;
       varying vec2 pt;
       uniform sampler2D field,dust;
       uniform float close,strength,transmission;
       uniform samplerCube bay;
       float wire(vec2 p,vec2 a,vec2 end){
         vec2 arm=end-a;
         return length(p-a-arm*clamp(dot(p-a,arm)/dot(arm,arm),0.,1.));
       }
       void main(){
         vec2 p=pt/.072;
         vec3 normal=normalize(N);
         vec3 v=normalize(V);
         float r=length(p);
         vec3 reflection=normalize((vec4(reflect(-v,normal),0.)*viewMatrix).xyz);
         float line=dot(v,normal);
         float dusting=texture2D(dust,p*.31+.5).r;
         float ridges=sin(55.*r+line*4.33)*.5+.5;
         float roundel=smoothstep(.975,.985,r);
         float beam=exp(-14.*r*r)*(3.6+2.4*line);
         float glass=pow(.5+.5*cos(28.*r-.89),2.);
         vec3 gold=vec3(1.,.591,.239);
         vec3 cup=mix(vec3(.051,.035,.021),gold, (.87-.83*roundel)*(.2+.92*glass)*(.26+1.51*ridges)*(.55+.45*line));
         vec3 reflected=textureLod(field,vec2(.5+.5*reflection.x,.23+reflection.y*.65),1.7).rgb;
         float falloff=smoothstep(.13,.52,r);
         vec3 color=mix(vec3(.91,.632,.239),cup,falloff);
         color+=beam*vec3(1.,.868,.554);
         color+=gold*pow(max(0.,cos(r*51.+.2)),11.)*.76;
         color+=reflected*(.127+.52*(1.-line));
         color+=vec3(.92,.61,.27)*dusting*1.46;
         color+=vec3(1.,.751,.385)*(1.-close)*1.06;
         if(close>.001){
           // The glass is in front of the filament, which in turn is
           // in front of the socket. Deflect at each pressed step.
           vec3 eye=normalize(axis);
           vec2 slope=eye.xy/max(.402,eye.z);
           float stepBand=fract((.9861-r)*11.804);
           float fluting=(stepBand-.42)*smoothstep(.17,.41,r);
           vec2 bend=p*(.19*fluting-.01)+.006*vec2(sin(p.y*56.),sin(197.*p.x));
           vec2 lamp=p-.241*slope+bend;
           vec2 deep=p-.467*slope+bend*1.71;
           float d=length(deep);
           float theta=atan(deep.y,deep.x);
           float trough=1.-smoothstep(.211,.273,d);
           float center=1.-smoothstep(.089,.195,d);
           float rim=1.-smoothstep(.87,.984,r);
           float lf=length(lamp);
           float tube=exp(-abs(lf-.344)*201.)+.59*exp(-abs(lf-.365)*117.);
           float narrow=pow(max(.0,cos(theta*38.+d*2.7)),31.);
           float caustic=pow(.5+.5*cos((d-r*.5)*31.+.75),3.);
           vec3 filament=vec3(1.,.56,.136);
           vec3 honey=vec3(.87,.43,.13);
           float striae=.54+.187*cos(37.*theta+3.*d)+.145*cos(theta*14.+1.);
           vec3 silver=mix(vec3(.098,.047,.024),vec3(.942,.741,.513),striae);
           vec3 bowl=silver*(.231+.651*caustic+.89*narrow+.14*cos(74.*r));
           // A dark return below the rim of the spun reflector.
           bowl*=.58+.41*smoothstep(-.72,.12,sin(theta*2.+.23)+r*.37);
           bowl=mix(bowl,honey*.074,trough);
           bowl+=vec3(.76,.47,.22)*(.61*exp(-abs(d-.237)*150.)+.82*exp(-abs(d-.145)*96.));
           bowl=mix(bowl,vec3(.246,.121,.059),center*.75);
           bowl*=.21+.79*rim;
           vec2 arms=vec2(abs(lamp.x),lamp.y);
           float support=min(wire(arms,vec2(.038,.282),vec2(.161,.19)),wire(arms,vec2(.161,.19),vec2(.187,-.038)));
           float mount=1.-smoothstep(.008,.025,support);
           bowl=mix(bowl,vec3(.068,.047,.019)+vec3(.47,.29,.118)*exp(-abs(support-.006)*317.),mount);
           float core=lamp.y+.038-.015*cos(lamp.x*13.);
           float coil=length(vec2(max(0.,arms.x-.19),core-.032*sin(155.*lamp.x)));
           float glow=length(vec2(max(0.,arms.x-.16),core*1.32));
           float ember=.47+pow(max(0.,cos(lamp.x*155.)),2.1);
           bowl+=filament*(.346*exp(-lf*2.4)+1.41*exp(-glow*16.)+11.*exp(-coil*88.)*ember);
           bowl+=vec3(1.,.883,.626)*(1.-smoothstep(.004,.021,coil))*8.;
           bowl+=tube*(.23+.36*lamp.y)*vec3(.91,.812,.494);
           vec3 bounce=mix(reflected,textureLod(bay,reflection,1.2).rgb,strength);
           float grazing=1.-abs(dot(normal,v));
           float edge=pow(max(0.,cos(stepBand*6.28318-.32)),8.)*smoothstep(.195,.32,r);
           bowl*=1.-.431*edge;
           bowl+=(.059+.67*grazing*grazing)*bounce+vec3(.91,.64,.31)*edge*(.17+.71*grazing);
           bowl+=vec3(.94,.783,.443)*(.024+dusting*(.93+.71*edge));
           color=mix(color,bowl,smoothstep(.18,.94,close));
         }
         float passage=transmission*(1.-smoothstep(.265,.404,r));
         if(passage>.0){
           float ridge=pow(.5+.5*cos(641.*r+.624),3.)*smoothstep(.176,.29,r);
           float x=reflection.x*.73+reflection.z*.51+reflection.y*.38;
           vec3 bayLight=mix(reflected,textureLod(bay,reflection,.86).rgb,strength);
           vec3 sheen=bayLight*.93+vec3(.76,.593,.358)*ridge;
           sheen+=vec3(1.,.62,.27)*pow(max(.0,cos(14.*x)),12.)*.074;
           sheen+=vec3(1.,.89,.721)*dusting*2.42;
           color=mix(color,sheen,passage);
         }
         gl_FragColor=vec4(color,1.-passage*.91);
       }`
  })
  const profile=[[.0719,0],[.072,.004]]
  for(let j=0;j<9;j++){
    const r=.071-j*.0061,y=.0052+(1.-(r/.071)**2)*.009
    profile.push([r,y],[r-.0034,y+.0012],[r-.0046,y-.00063])
  }
  profile.push([.014,.014],[.009,.0145],[.004,.0148],[0,.015])
  const lamp=mesh(shell,lathe(profile,72),mat,.34,.454,0,1,1,1,0,0,-PI/2)
  lamp.castShadow=false;lamp.renderOrder=8
  const glow=halo(shell,.382,.454,0,.59,'#ffb745',.68)
  w.dynamic.push((s,v)=>{
    transmission.value=v.fixed?smooth((1.63-v.height)/.94):0
    bulb.visible=transmission.value>0
    glow.material.opacity=(.68-w.tex.close.value*.589)*(1.-transmission.value*.91)
  })
}
