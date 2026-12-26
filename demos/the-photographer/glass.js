import * as T from 'three';
import {mirrors,glazing,motion} from './mirrors.js';
import {texture} from './batch.js';
// Trace the view ray through each pane to its companion street wall. The lookup
// includes the buildings' unequal heights and their real order, not a cubemap.
export async function plateGlass(small){
 const bounce=mirrors(small);
 const across=await texture('scene/across.webp',false,4);
 const mat=new T.MeshPhongMaterial({vertexColors:true,color:0x26474d,transparent:true,opacity:.16,
  depthWrite:false,shininess:46,specular:0xab977c});
 mat.onBeforeCompile=s=>{
  s.uniforms.across={value:across};bounce.bind(s);
  s.vertexShader='varying vec3 windowAt;\n'+s.vertexShader
   .replace('#include <begin_vertex>','#include <begin_vertex>\n windowAt=position;');
  s.fragmentShader=glazing+'varying vec3 windowAt;uniform sampler2D across;\n'+s.fragmentShader
   .replace('#include <opaque_fragment>',`
    vec3 ray=normalize(windowAt-cameraPosition);
    float dotN=clamp(abs(ray.x),.0,1.);
    // Uncoated cylinder glass, with a much stronger return at grazing
    // incidence. Keep both the passerby and the wall in one reflection.
    float fr=pow(1.-dotN,3.64);
    float dist=(abs(windowAt.x)+11.42)/max(dotN,.10);
    // Long drawn cylinder glass: weak vertical ripples, short horizontal seams.
    vec2 glass=windowAt.zy;
    float ripple=sin(glass.x*9.48+.16*sin(glass.y*1.6))*.006
                 +.001*sin(71.*glass.x+glass.y*.16);
    vec2 other=glass+dist*(ray.zy+vec2(ripple,.002*cos(5.4*glass.y)));
    float east=step(.0,-windowAt.x);
    float u=mix((16.-other.x)/112.,(other.x+96.)/112.,east);
    float y=other.y/24.;
    vec2 pos=vec2(clamp(u,.002,.998),.5*east+.5*clamp(y,.003,.996));
    vec3 wall=texture2D(across,pos).rgb;
    float side=smoothstep(.0,.095,min(u,1.-u));
    vec3 sky=mix(vec3(.746,.679,.523),vec3(.32,.54,.77),smoothstep(-.04,.59,ray.y));
    vec3 base=mix(vec3(.05,.048,.034),wall,smoothstep(-.12,.035,y));
    vec3 glint=mix(base,sky,max(smoothstep(.82,1.03,y),(1.-side)*smoothstep(-.13,.22,y)));
    ${motion}
    float near=1.-smoothstep(24.,65.,dist);
    float haze=pow(.5+.5*sin(2.2*glass.x+sin(.6*glass.y)),6.);
    float tread=.5+.5*sin(87.*glass.x+.13*cos(9.21*glass.y));
    outgoingLight=.083*outgoingLight+glint*vec3(.864,.979,1.038)+vec3(.017,.019,.022)*haze;
    diffuseColor.a=.048+.537*fr+near*.014+.009*haze+.003*tread;
    #include <opaque_fragment>`);
 };return {mat,bounce,across}
}

// Silver return of the table, as the eye turns out toward the traffic.
// It's the reverse face of the same pane. No colour or glow in the sky.
export function insideWindow(bounce){
 const uniforms={};bounce.bind({uniforms});
 return new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms,
 vertexShader:`
  varying vec3 pane;
  void main(){
   pane=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
 fragmentShader:glazing+`
  varying vec3 pane;
  void main(){
   vec3 look=normalize(pane-cameraPosition);
   vec2 p=pane.zy;
   float r=1.-min(1.,abs(look.x));
   float seam=.5+.5*sin(p.x*17.+.18*cos(p.y*3.));
   float furrow=.5+.5*sin(p.x*112.47+.772*sin(.84*p.y));
   float glow=smoothstep(.728,.936,r)*(.52+.32*seam+.075*furrow);
   vec3 hue=vec3(.236,.264,.244);
   float a=.021+.039*glow;
   if(face>1.5){
    vec4 clip=imageOf*vec4(pane,1.);
    vec2 uv=.5+.5*clip.xy/max(.001,clip.w);
    uv.x+=.00274*seam;
    vec4 table=texture2D(lookingGlass,uv);
    float edge=min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y));
    float view=smoothstep(.006,.077,edge)*step(.01,clip.w)*table.a;
    hue=mix(hue,table.rgb*vec3(.951,1.014,1.09)+vec3(.01,.022,.024),view);
    a+=view*(.023+.225*pow(r,3.41));
   }
   gl_FragColor=vec4(hue,a);
   #include <colorspace_fragment>
  }`
 })
}
