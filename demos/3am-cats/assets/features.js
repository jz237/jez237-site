import * as T from './three.module.min.js';
import {group,model,mesh,vec,sin,cos,PI,step} from './shapes.js';
import {eyes,nap} from './coat.js';

function grid(w,h,at){
  const p=[],ix=[],uv=[];
  for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
    const u=2*i/w-1,v=j/h;
    p.push(...at(u,v));uv.push(u,v);
    if(i<w&&j<h){const a=j*(w+1)+i;ix.push(a,a+1,a+w+1,a+1,a+w+2,a+w+1)}
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  return g;
}
import {glowLevel,sensitivity} from './optics.js';
const membrane=new T.MeshPhongMaterial({side:T.DoubleSide,vertexColors:true,specular:0x1d1015,shininess:22});
membrane.onBeforeCompile=s=>{
  s.uniforms.heat=glowLevel;s.uniforms.sight=sensitivity;s.uniforms.grain={value:nap};
  s.vertexShader='varying vec3 ear,world;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    ear=position;world=(modelMatrix*vec4(position,1.)).xyz;`);
  s.fragmentShader='uniform float heat,sight;uniform sampler2D grain;varying vec3 ear,world;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 windowAt=world.x< -3.8?vec3(-7.94,1.92,-2.94):world.z>0.?vec3(3.52,1.77,3.11):vec3(.38,1.8,-5.23);
    vec3 V=normalize(cameraPosition-world),F=vec3(3.08,.47,-2.55)-world;
    float farSide=smoothstep(.04,.95,-dot(V,normalize(windowAt-world)));
    float bonfire=heat*smoothstep(.01,.93,-dot(V,normalize(F)))/(1.+dot(F,F));
    float thin=smoothstep(.001,.038,ear.y)*(1.-smoothstep(.048,.066,ear.y));
    float vein=texture2D(grain,vec2(ear.x-.37*ear.y,ear.y)*vec2(6.,1.1)).r;
    outgoingLight*=.81+vein*.36;
    outgoingLight+=vec3(1.,.137,.066)*(.046*farSide+.245*bonfire)*thin*(.58+.58*vein);
    outgoingLight*=sight;
    #include <opaque_fragment>`);
};
function pinna(head,s,id,base){
  const g=group(head,s*.0452,.0347,-.005);
  g.name='Pinna';
  const tips=id==='cosmo'?.081:id==='luca'?.079:.074;
  const fur=id==='taco'&&s>0?'#98522f':base;
  const lining=new T.Color(id==='taco'?'#985f54':'#845753'),margin=new T.Color(fur),shade=new T.Color();
  function surface(u,v,back=false){
    const taper=Math.pow(1-v,.784);
    const x=s*(.019*v+.040*u*taper+.005*sin(PI*v)+.0033*v*v*s);
    const y=-.018+(tips+.018)*v-.012*(1-v)*u;
    const z=.014-.033*v-.012*u*(1-v)+(back?-.031:-.019)*(1-u*u)*taper;
    return [x,y,z];
  }
  model(g,({add,cord})=>{
    add(grid(20,19,(u,v)=>surface(u,v,true)),fur);
    add(grid(29,24,surface),fur,0,0,0,1,1,1,[0,0,0],q=>{
      const v=(q.y+.018)/(.018+tips);
      const off=(Math.abs(q.x)-.019*v-.005*sin(PI*v))/.04;
      const bare=step(.05,.43,v)*step(.92,.67,v)*step(.75,.25,Math.abs(off)/(1.07-v)**.57);
      return shade.copy(margin).lerp(lining,bare*.78);
    });
    for(const a of [-1,1]){
      cord(fur,Array.from({length:11},(_,i)=>surface(a,i/10)),.00234,18,6);
      cord('#503536',Array.from({length:7},(_,i)=>surface(a*(.76-.04*i),.12+i*.074)),.00123,10,5);
    }
    // Fine pale furnishings grow across the opening, not through the back.
    for(let j=0;j<94;j++){
      const v=.079+.00577*j,u=sin(67*j)*.193+(j%2?.63:-.68);
      const [x,y,z]=surface(u,v);
      const l=.0067+.013*(.5+.5*cos(j*33.42));
      cord(j%4===0?'#ba937d':j%3?'#80625a':fur,[[x,y,z],[x-u*s*l*.32,y+.6*l,z+.004],[x-u*s*l*.79,y+l,z+.006]],.000139+(j%3)*.00007,4,3);
    }
  },membrane);
  return g;
}
const nose=new T.MeshPhongMaterial({vertexColors:true,color:0xffffff,shininess:26,specular:0x51413c,side:T.DoubleSide});
nose.onBeforeCompile=s=>{
  s.uniforms.detail={value:nap};
  s.vertexShader='varying vec3 hide;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nhide=position;');
  s.fragmentShader='varying vec3 hide;uniform sampler2D detail;\n'+s.fragmentShader.replace('#include <normal_fragment_begin>',`
    #include <normal_fragment_begin>
    // Pebbled rhinarium: furrows catch light differently to each island.
    vec2 uv=(hide.xy+hide.zz*vec2(.037,-.27))*8.5;
    float pore=texture2D(detail,uv).r-.5;
    float wet=smoothstep(.098,.105,hide.z);
    vec2 pits=vec2(texture2D(detail,uv+vec2(.007,0.)).r,texture2D(detail,uv+vec2(0.,.007)).r)-.5-pore;
    normal=normalize(normal+vec3(pits,0.)*.26*wet);
    diffuseColor.rgb*=1.+wet*(pore*.52-.21*exp(-1700.*abs(hide.x)));
  `);
};
export function face(head,id,{base,iris}){
  const ears=[pinna(head,-1,id,base),pinna(head,1,id,base)];
  model(head,({add,ball,cord})=>{
    const leather=id==='taco'?'#92554c':'#45343a';
    const dark='#170f18';
    const spot=grid(42,23,(u,v)=>{
      const width=.0019+.0103*Math.sin(v*1.897);
      const x=u*width,y=-.027+.0138*v+.00185*u*u-.00126*v**8*Math.exp(-u*u*7);
      const z=.102+.0058*(1-u*u)*sin(.65+v*2.15)+.00036*cos(u*8)*v-.00072*Math.exp(-u*u*101);
      return [x,y,z];
    });
    add(spot,leather);
    for(let s of [-1,1]){
      ball(leather,s*.00854,-.0179,.1021,.00442,.00385,.00338);
      ball(dark,s*.00757,-.0184,.10553,.00345,.00132,.00042,[.08,s*.41,s*-.34]);
      cord(dark,[[s*.009,-.01785,.106],[s*.01172,-.01742,.105],[s*.01284,-.0166,.103]],.00043,6,4);
      cord('#24171c',[[0,-.038,.0937],[s*.009,-.042,.0891],[s*.022,-.044,.0873],[s*.029,-.041,.0857]],.00088,12,5);
      ball('#473237',s*.0096,-.0202,.1054,.00134,.00052,.0003);
      for(let j=0;j<3;j++){
        const x=s*(.021+.007*j);
        cord('#756456',[[x,.037,.071],[x*1.5,.054,.077],[x*1.67,.073+.005*j,.065]],.000219,5,3);
      }
    }
    cord('#24161b',[[0,-.026,.105],[0,-.031,.0946],[0,-.038,.0937]],.00074,6,4);
  },nose);
  const blink=group(head,0,.0074,0);
  const light=eyes(head,blink,iris,id==='cosmo');
  return {blink,ears,light};
}
