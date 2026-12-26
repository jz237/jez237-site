import * as T from 'three';
// Environment of the window booth, in world coordinates. Streaks of the
// cream pendants and three panes move over the turned surfaces as you lean.
const kitchen=`
 vec3 n=normalize((vec4(normal,0.)*viewMatrix).xyz);
 vec3 v=normalize((vec4(vViewPosition,0.)*viewMatrix).xyz);
 vec3 q=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 bool outside=q.x<0.;
 float height=outside?clamp((q.y-.12)*.79,.05,1.):clamp((q.y-1.246)*15.,0.,1.);
 float h=fract(sin(dot(floor(q*1430.),vec3(134.21,614.23,15.72)))*155.31);
 vec3 key=normalize(vec3(outside?.92:-.57,.73,-.48));
 vec3 amber=normalize(vec3(.29,.8,.52));
 float shine=max(0.,dot(n,key));
 float fill=max(0.,dot(n,amber));
 vec3 base=diffuseColor.rgb;
 outgoingLight*=.45+.16*height;
 outgoingLight+=base*(.055+.65*shine*shine+.18*fill*vec3(1.,.68,.32))*(.35+.65*height);
 vec3 r=reflect(-v,n);
 float lip=1.-max(dot(v,n),0.);
 vec2 win=r.zy/max(.12,outside?r.x:-r.x);
 win+=outside?vec2(0.):vec2(q.z+9.15,q.y-1.43)*1.18;
 float field=(1.-smoothstep(1.51,1.61,abs(win.x)))*smoothstep(-.11,-.05,win.y)
            *(1.-smoothstep(1.35,1.47,win.y))*smoothstep(.15,.6,outside?r.x:-r.x);
 float divider=smoothstep(.012,.032,abs(fract(win.x*.91)-.5));
 float sky=field*divider*smoothstep(.0,.79,win.y);
 float street=field*divider-sky;
 vec3 detail=(vec3(.53,.67,.79)*sky+vec3(.24,.19,.146)*street);
 float sunspot=max(0.,dot(r,key));
 float bulb=max(0.,dot(r,amber));
 detail+=vec3(1.,.833,.49)*(.79*pow(bulb,61.)+1.8*pow(bulb,245.));
 detail+=vec3(1.,.975,.948)*(.28*pow(sunspot,24.)+1.8*pow(sunspot,136.));
 detail+=vec3(.31,.062,.028)*smoothstep(.1,.85,r.x)*(1.-smoothstep(.08,.14,abs(r.y+.09)));
 outgoingLight+=detail*gloss*(.33+.53*pow(lip,3.));
 outgoingLight*=1.+(h-.5)*grain;
 if(outside)outgoingLight*=.74+.22*height+.04*sin(852.*q.y);
`;
export function dish(gloss,grain,map=null){
 const ceramic=new T.MeshPhongMaterial({map,vertexColors:true,shininess:52,specular:0x99846c});
 ceramic.onBeforeCompile=s=>{
  s.uniforms.gloss={value:gloss};s.uniforms.grain={value:grain};
  s.fragmentShader='uniform float gloss,grain;\n'+s.fragmentShader
   .replace('#include <opaque_fragment>',kitchen+'\n#include <opaque_fragment>')
 };
 return ceramic
}

// The pie kisses the glaze. The fork touches the rim first, then lifts
// away as the deck drops. Both have small, irregular contact shadows.
export function saucer(map,centre){
 const m=dish(1.027,.032,map),base=m.onBeforeCompile;
 m.onBeforeCompile=s=>{
  base(s);s.uniforms.plate={value:centre};
  s.fragmentShader='uniform vec3 plate;\n'+s.fragmentShader
   .replace('#include <opaque_fragment>',`
    vec2 pt=vec2(q.z-plate.z,plate.x-q.x);
    vec2 d=pt-vec2(.0028,-.0046);
    float x=clamp((d.x+.09)/.157,0.,1.);
    float w=.0054+.056*x;
    float tail=d.x-.054-.012*max(0.,1.-d.y*d.y/.0039);
    float gap=max(abs(d.y)-w,max(tail,-.09-d.x));
    float ao=1.-smoothstep(-.002,.0034,gap);
    float crumb=1.-smoothstep(-.005,.013,gap);
    outgoingLight*=1.-.417*ao-.349*crumb;
    vec2 fork=pt-vec2(.006,.068);
    float line=abs(fork.y-.154*fork.x);
    float dist=line-.0045-.003*smoothstep(.012,.088,abs(fork.x));
    float dim=1.-smoothstep(.0,.0068,dist);
    outgoingLight*=1.-dim*.379*smoothstep(-.078,-.071,fork.x);
    #include <opaque_fragment>`)
 };
 return m
}
