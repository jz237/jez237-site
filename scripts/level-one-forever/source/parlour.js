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
      fjord:{value:tex.sound},weather:{value:tex.chalk},night},
    vertexShader:`
      varying vec3 eye;
      varying vec2 pane;
      varying vec3 room;
      void main(){
        room=color;
        pane=uv;
        eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz-position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      uniform sampler2D hearth,study,kitchen,fjord,weather;
      uniform float night;
      varying vec3 eye,room;
      varying vec2 pane;
      void main(){
        vec3 look=normalize(eye);
        vec2 slope=look.xy/max(.29,look.z);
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
        float film=texture2D(weather,vec2(.361,.589)+pane*.78+room.rb*.56).g;
        vec2 angle=vec2(atan(look.x,look.z),look.y);
        vec2 st=vec2(.51,.352)-angle*vec2(.368,.41)+vec2(.011,.018)*film;
        vec3 reflection=texture2D(fjord,st).rgb;
        float glint=.178*pow(max(0.,dot(look,normalize(vec3(.3,-.27,1.)))),67.);
        float fres=.131+.789*pow(1.-max(.0,look.z),3.);
        vec3 view=reflection*(.68+.64*smoothstep(.51,.9,pane.y))*(1.-.81*night);
        view+=vec3(.036,.061,.105)*(1.23-.93*night)+vec3(glint);
        vec3 scene=mix(lit*strength*1.74+.018*vec3(1.,.32,.092),view,fres);
        float grain=smoothstep(.77,.94,film)*.038;
        float white=exp(-abs(.79-pane.x*.53-pane.y+.06*(film-.81))*31.);
        scene+=vec3(.122,.157,.21)*(grain+white*(.9-.71*night)+.12)*smoothstep(.39,.86,pane.y);
        gl_FragColor=vec4((scene+grain)*inset,1.);
      }`
  })
}
