import * as T from 'three'

// Window frames, sills, dividers and flowers are geometry. The glazing looks
// into a shallow room with a separate curtain layer and a silvered reflection.
export function parlour(world){
  const {tex,m}=world
  const night={value:0}
  world.dynamic.push(s=>night.value=s.night)
  m.pane=new T.ShaderMaterial({
    vertexColors:true,
    uniforms:{hearth:{value:tex.hearth},study:{value:tex.study},kitchen:{value:tex.kitchen},
      fjord:{value:tex.sound},weather:{value:tex.brine},scratches:{value:tex.scour},night},
    vertexShader:`
      varying vec3 eye;
      varying vec2 pane;
      varying vec3 room;
      void main(){
        room=color.rgb;
        pane=uv;
        eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D hearth,study,kitchen,fjord,weather,scratches;
      uniform float night,exposure;
      uniform samplerCube coastProbe;
      uniform mat4 modelMatrix;
      varying vec3 eye,room;
      varying vec2 pane;
      void main(){
        vec3 look=normalize(eye);
        // Each of the six blown panes has its own small slope. The
        // reflected horizon breaks slightly across the wooden muntins.
        vec2 v=pane*vec2(2.,3.);
        vec2 cell=floor(v);
        vec2 local=fract(v)-.5;
        float wobble=room.z*8.9+4.765*cell.x+7.177*cell.y;
        vec2 bevel=pow(abs(local)*2.,vec2(12.))*sign(local);
        vec2 warp=vec2(.017*sin(wobble*3.8),.039*cos(wobble))+.121*bevel;
        warp+=local*.033+vec2(.004*cos(pane.x*157.),.0016*sin(pane.y*319.));
        // The old blown panes are thickest just around the muntins.
        float broad=texture2D(weather,pane*.618+room.rb).r;
        float seed=texture2D(scratches,pane*1.21+.217).g;
        float wave=sin(17.*pane.x+6.*pane.y+1.86*cell.y+11.*broad);
        float run=sin(pane.y*98.+wave*.44+4.*pane.x+seed);
        warp+=exposure*vec2(.014*wave+.026*broad,.0038*run+.027*seed);
        vec2 slope=look.xy/max(.29,look.z)-.32*warp;
        vec2 p=(pane-.5)*vec2(.538,.902);
        float offset=(room.b-.5)*.39;
        float id=floor(3.*room.r);
        float strength=room.g;
        // Side wall and ceiling intersections keep the room inside the frame.
        vec2 toWall=(.498+sign(slope)*p)/max(vec2(.0001),abs(slope));
        float depth=min(toWall.x,toWall.y);
        float far=.322+.099*room.b;
        vec2 b=p-min(far,depth)*slope;
        float side=max(.0,far-depth);
        b+=vec2(offset,.034);
        b=mix(b,vec2(sign(b.x)*.431,clamp(b.y,-.45,.45)),smoothstep(.08,.3,side));
        b=clamp(b+.5,vec2(.003),vec2(.997));
        if(offset<0.)b.x=1.-b.x;
        vec3 back;
        if(id<.5)back=texture2D(hearth,b).rgb;
        else if(id<1.5)back=texture2D(study,b).rgb;
        else back=texture2D(kitchen,b).rgb;
        float lamp=clamp(back.r*back.r*2.75,0.,1.);
        vec3 lit=(.247*sqrt(back)+1.57*back+lamp*back*.76)*vec3(1.,.857,.72);
        lit*=.69+.26*room.b;
        lit*=1.-smoothstep(.005,.36,side)*.91;
        // Slack curtains are just behind the sash, nearer than the furnishings.
        vec2 drape=pane-slope*vec2(.066,.038);
        float phase=room.b*31.;
        float hem=abs(drape.x-.512)-.391+.025*sin(phase)+.081*cos(3.7*drape.y+1.2);
        float fold=sin(131.*hem+2.3*sin(drape.y*4.5+phase));
        float scrim=smoothstep(-.039,.0,hem+.007*fold)*(1.-smoothstep(.42,.67,side));
        vec3 cloth=mix(vec3(.53,.116,.023),vec3(1.,.697,.344),room.b)*(.69+.23*fold+back.r*.4);
        lit=mix(lit,cloth,scrim*.83);
        float border=min(min(pane.x,1.-pane.x),min(pane.y,1.-pane.y));
        float inset=.63+.37*smoothstep(.0,.092,border);
        vec2 map=vec2(.07,.63)+pane*vec2(.84,1.43)+room.bg*1.9;
        float dust=texture2D(weather,map).g;
        float nick=texture2D(scratches,map*.82).g;
        vec2 angle=vec2(atan(look.x,look.z),look.y);
        vec2 st=vec2(.577,.371)-angle*vec2(.413,.492)+warp;
        st+=vec2(-.012,.081)*(pane.y-.5);
        vec3 reflection=texture2D(fjord,st).rgb;
        vec3 second=texture2D(fjord,st+vec2(.007,.006)).rgb;
        float fres=.127+.71*pow(1.-clamp(look.z,0.,1.),2.5);
        float sliver=pow(clamp(dot(normalize(look+vec3(warp,0.)),normalize(vec3(-.43,.095,1.))),0.,1.),178.);
        float wax=max(abs(bevel.x),abs(bevel.y));
        float rim=max(abs(local.x),abs(local.y));
        float edge=smoothstep(.44,.494,rim);
        vec3 view=mix(reflection,second,.28)*vec3(.84,1.13,1.35);
        view*=(.5+.69*smoothstep(.11,.83,pane.y))*(1.-.86*night);
        view+=vec3(.034,.056,.073)*(1.-.88*night);
        if(exposure>.001){
          vec3 travel=reflect(-look,normalize(vec3(warp+vec2(.21*bevel.x,.123*bevel.y),1.)));
          vec3 dir=normalize(mat3(modelMatrix)*travel);
          vec3 cloud=textureLod(coastProbe,dir,1.42+.67*nick).rgb;
          vec3 echo=textureLod(coastProbe,dir+vec3(.009,.027,-.01),2.64).rgb;
          vec3 reflected=min(vec3(2.93),cloud+echo*.164)*vec3(.707,.888,1.04);
          view=mix(view,reflected,exposure*.84);
          lit*=vec3(.911,.986,.999)-vec3(.183,.096,.012)*wax;
        }
        float wash=smoothstep(.22,.83,pane.y)*(.364+.23*sliver);
        vec3 scene=mix(lit*strength*1.36+.005*vec3(1.,.62,.18),view,fres);
        scene+=wash*view+.014*vec3(.3,.62,.97)*(.83-night*.61);
        scene+=vec3(1.,.831,.58)*pow(sliver,2.2)*.179;
        scene*=1.-.47*edge;
        float crescent=1.-smoothstep(.0,.017,abs(.442-rim));
        scene+=(crescent*.067+wax*.015)*vec3(.47,.79,.81);
        scene+=vec3(.231,.263,.297)*(dust*.326+nick*.41)*(1.+edge+.67*sliver);
        gl_FragColor=vec4(scene*inset,1.);
      }`
  })
  world.lookout.register(3,m.pane)
}
