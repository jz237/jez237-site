import * as T from './three.module.min.js';
import {vec,mesh,PI,sin,cos} from './shapes.js';
import {windGLSL} from './squall.js';
import {stragglers} from './late.js';
import {sensitivity} from './optics.js';
import {nap} from './coat.js';

// The outside is in world space, with the same moon through every opening.
// The sky stays at infinity; the tree, snow and houses have real parallax.
function firmament(scene,clock){
  const dome=mesh(scene,new T.SphereGeometry(31,34,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,
    uniforms:{clock,grain:{value:nap},sensitivity},
    vertexShader:`
      varying vec3 sight;
      void main(){
        sight=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`
      uniform float clock,sensitivity;
      uniform sampler2D grain;
      varying vec3 sight;
      float field(vec2 a){return texture2D(grain,a/128.).r;}
      float cloud(vec2 p){
        mat2 turn=mat2(1.64,1.17,-1.17,1.64);
        float h=0.,w=.518;
        for(int j=0;j<6;j++){
          h+=w*field(p);
          w*=.497;p=turn*p+vec2(27.3,14.2);
        }
        return h;
      }
      vec2 stellar(vec2 p){
        vec2 i=floor(p);
        vec2 pos=vec2(textureLod(grain,(i+.5)/128.,0.).r,textureLod(grain,(i.yx+.5)/128.+.576,0.).r);
        float energy=textureLod(grain,(i+.5)/128.+.32,0.).r;
        vec2 off=fract(p)-.18-.64*pos;
        float aa=clamp(length(fwidth(p))*.437,.021,.36);
        float point=1.-smoothstep(.003,aa+.014,dot(off,off)/aa);
        return vec2(point*.039/(.021+aa)*smoothstep(.792,.997,energy),energy);
      }
      void main(){
        vec3 d=normalize(sight);
        float h=clamp(d.y,0.,1.);
        vec3 moon=normalize(vec3(.307,.426,-1.));
        float dist=length(moon-d);
        vec2 p=d.xz/(abs(d.y)+.189);
        float mist=cloud(p*vec2(1.78,3.61)+vec2(.0041*clock,1.3));
        float filament=cloud(p*vec2(3.2,10.7)+vec2(9.+.006*clock,mist));
        float blanket=smoothstep(.337,.791,.74*mist+.37*filament-.119*h);
        float haze=exp(-5.84*h);
        vec3 sky=mix(vec3(.026,.059,.114),vec3(.137,.279,.462),exp(-1.58*h));
        sky+=haze*vec3(.127,.096,.071);
        vec2 atlas=d.xz/(d.y+1.18);
        vec2 stars=stellar(atlas*65.);
        sky+=stars.x*mix(vec3(.7,.821,1.),vec3(1.,.894,.684),stars.y)*(1.-blanket);
        float aureole=.127*exp(-dist*3.21)+.472*exp(-dist*13.13)+.236*exp(-dist*48.);
        vec3 glow=vec3(.664,.829,1.);
        sky+=glow*aureole;
        vec3 cirrus=vec3(.245,.414,.612)*(.324+.554*filament+.815*haze);
        cirrus+=glow*aureole*(.768+.88*filament)+.14*mist;
        sky=mix(sky,cirrus,blanket*.87);
        float lunar=1.-smoothstep(.0229,.0242+fwidth(dist),dist);
        vec2 disc=vec2(dot(d,normalize(vec3(1.,.0,.307))),dot(d,normalize(cross(moon,vec3(1.,0.,.307)))))/.024;
        float maria=cloud(2.65*disc+3.3);
        float soil=.736+.284*maria+.152*field(disc*18.);
        vec3 sea=vec3(.961,.992,1.)*soil-.174*pow(min(length(disc),1.),7.);
        sky=mix(sky,sea,lunar*(1.-.52*blanket));
        gl_FragColor=vec4(max(vec3(0.),sky*sqrt(sensitivity)),1.);
      }`
  }));
  dome.frustumCulled=false;dome.name='Cold clearings';dome.renderOrder=5;
}

// An original block of rowhouses. Ridge, cornice, porch and snow caps
// are distinct surfaces rather than a panorama pasted behind the sash.
function street(scene,clock,zone,x0,z0,yaw){
  let key=358872+zone*713;
  const rand=()=>((key=Math.imul(1664525,key)+1013904223>>>0)/4294967296);
  const p=[],tone=[],kind=[],indices=[];
  const add=(points,color,k=0)=>{
    const id=kind.length;
    const r=(color>>>16)/255,g=((color>>8)&255)/255,b=(color&255)/255;
    for(const point of points){
      p.push(point[0],point[1],point[2]);tone.push(r,g,b);kind.push(k);
    }
    indices.push(id,id+1,id+2);
    if(points.length===4)indices.push(id,id+2,id+3);
  };
  const panel=(x,y,z,w,h,c,k=0)=>add([[x-w/2,y,z],[x+w/2,y,z],[x+w/2,y+h,z],[x-w/2,y+h,z]],c,k);
  const snow=0x688397,drift=0x587088,shale=0x1c2637,night=0x0e1929,iron=0x111a21;
  const brick=[0x292539,0x26313e,0x273643,0x342e39,0x313440,0x303a43];
  const choose=items=>items[Math.floor(rand()*items.length)];
  function box(x,y,z,w,h,d,c,cap=false,side=0x1a2330){
    panel(x,y,z,w,h,c);
    for(let s of [-1,1]){
      const a=x+s*w/2;
      add([[a,y,z],[a,y,z-d],[a,y+h,z-d],[a,y+h,z]],side);
    }
    if(cap)add([[x-w/2,y+h,z],[x+w/2,y+h,z],[x+w/2,y+h,z-d],[x-w/2,y+h,z-d]],snow,1);
  }
  function staff(a,b,r,c,t=r,k=0){
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    const point=([x,y,z],w)=>[x+w*sin(angle),y-w*cos(angle),z];
    add([point(a,-r),point(a,r),point(b,t),point(b,-t)],c,k);
  }
  function casement(x,y,z,w,h,warm,close){
    box(x,y-.05,z+.021,w+.149,h+.13,.068,night);
    const frame=choose([0x314053,0x262f3c,0x303b46,0x44546a]);
    panel(x,y,z+.033,w,h,frame);
    const pane=warm?choose([0xfbba69,0xc08351,0x977459,0xe6a979]):choose([0x152238,0x111a28,0x1e2e42]);
    panel(x,y+.04,z+.051,w-.083,h-.081,pane,warm?2:3);
    if(warm&&rand()<.76){
      const blind=.14+.49*rand();
      panel(x,y+h*(1-blind),z+.06,w-.07,h*blind,0x5c514e);
    }
    panel(x,y,z+.063,.033,h,frame);
    panel(x,y+h*.543,z+.066,w,.043,frame);
    if(close){
      box(x,y-.077,z+.164,w+.21,.113,.176,shale,true);
      panel(x,y+.022,z+.169,w+.187,.049,drift,1);
      panel(x,y+h+.012,z+.092,w+.113,.068,shale);
      if(warm)for(let s of [-1,1]){
        const a=x+s*w*.424;
        add([[a,y+.03,z+.067],[a-s*.14,y+.03,z+.067],
          [a-s*.073,y+h-.045,z+.067],[a,y+h-.045,z+.067]],0x80554a);
      }
    }
  }
  function roof(x,wall,z,w,depth,rise,front,near){
    const ridge=wall+rise,a=x-w/2-.16,b=x+w/2+.16,ledge=z+.249;
    const eave=wall+.04;
    if(front){
      add([[a,wall-.018,z+.011],[b,wall-.018,z+.011],[x,ridge,z+.011]],0x273144,4);
      for(let s of [-1,1]){
        const v=s<0?a:b;
        add([[v,eave,ledge],[x,ridge+.052,ledge],[x,ridge+.052,z-depth],[v,eave,z-depth]],s<0?snow:drift,1);
        staff([v,eave-.047,ledge+.021],[x,ridge+.015,ledge+.021],.094,iron);
        staff([v,eave+.054,ledge+.027],[x,ridge+.116,ledge+.028],.048,s<0?0x8fa6b8:drift);
      }
      if(near&&rise>1.31)casement(x,wall+.206,z+.04,.61,.643,rand()<.176,false);
    }else{
      add([[a,eave,ledge],[b,eave,ledge],[b,ridge,z-depth*.526],[a,ridge,z-depth*.526]],snow,1);
      for(let v of [a,b])add([[v,wall,z+.012],[v,ridge,z-depth*.526],[v,wall,z-depth]],shale);
      panel(x,eave-.126,ledge+.031,w+.337,.142,night);
      panel(x,eave+.012,ledge+.049,w+.338,.054,drift,1);
      if(near&&w>4.4){
        const j=x+.191*w;
        box(j,eave+.265,z-.397,1.113,1.01,1.61,0x2b3944);
        casement(j,eave+.412,z-.386,.682,.746,rand()<.218,false);
        box(j,eave+1.266,z-.295,1.34,.084,1.59,drift,true);
      }
    }
    const c=x+w*(rand()-.5)*.667;
    const h=rise+.378+.709*rand();
    box(c,wall,z-1.625,.561,h,.689,0x2f2b32);
    box(c,wall+h-.13,z-1.596,.657,.172,.727,night,true);
    panel(c,wall+h+.03,z-1.564,.659,.056,drift,1);
    for(let k of [-1,1]){
      box(c+.149*k,wall+h+.037,z-1.67,.132,.28,.137,shale);
      panel(c+.149*k,wall+h+.267,z-1.661,.168,.074,iron);
    }
  }
  for(let row=0;row<2;row++){
    const near=!row;
    let at=-23-rand()*2;
    for(let i=0;i<11&&at<23;i++){
      const w=3.942+rand()*2.326,x=at+w/2;
      const z=-(near?10.53+rand()*3.187:21+rand()*3);
      const h=(near?3.54:4.74)+(near?1.05:2.433)*rand();
      const depth=4.55+2.07*rand();
      // Leave an opening in the nearest roofline to the north.
      if(near&&zone===0&&x>1.6&&x<6.4){at+=w;continue}
      box(x,-1.72,z,w,h+1.72,depth,choose(brick),false,0x151d2b);
      add([[at,-1.719,z],[at+w,-1.719,z],[at+w,h-.153,z],[at,h-.153,z]],choose(brick),4);
      const cols=w>5.37?3:2;
      for(let j=0;j<cols;j++)for(let level=0;level<(near?2:3);level++)
        casement(at+w*(j+.5)/cols,h-1.678-2.385*level,z,.828,1.284,rand()<(near?.217:.106)||(near&&!level&&j===0&&Math.abs(x)<3.5),near);
      panel(x,h-.218,z+.082,w+.056,.124,night);
      if(near){
        panel(x,h-2.149,z+.042,w+.08,.082,shale);
        panel(at+.067,-1.1,z+.103,.094,h+1.073,iron);
        if(rand()<.693){
          box(x,.173,z+1.073,w*.92,.142,1.12,shale,true);
          panel(x,.296,z+1.094,w*.919,.065,drift,1);
          for(let j of [-1,1])panel(x+j*.407*w,-1.332,z+1.054,.123,1.577,0x202d3a);
        }
      }
      roof(x,h,z,w,depth,1.13+rand()*.99,rand()<.48,near);
      at+=w+.252+rand()*.68;
    }
  }
  // Fences and snowbanks below the line of sight from the floor.
  add([[-21,-1.18,-.23],[21,-1.18,-.23],[21,-1.18,-26],[-21,-1.18,-26]],drift,1);
  for(let i=-28;i<=28;i++){
    const h=.115+.067*rand(),x=i*.211;
    panel(x,-1.2,-4.93,.201,h+1.2,0x1b293e);panel(x,h,-4.907,.207,.038,drift,1);
  }
  for(let i of [-5.37,3.65])box(i,-1.19,-4.842,.176,1.521,.172,night,true);
  // A stand of bare sycamores between the two sides of the street.
  function branch(x,y,z,a,len,r,depth){
    let root=[x,y,z];
    for(let j=0;j<3;j++){
      a+=(rand()-.5)*.431;
      x+=cos(a)*len/3;y+=sin(a)*len/3;z+=len*(rand()-.5)*.174;
      const next=[x,y,z],w=r*(1-j*.117);
      staff(root,next,w,0x101821,w*.908,5);
      if(depth>=3&&Math.abs(cos(a))>.423)
        staff([root[0],root[1]+w,root[2]+.012],[x,y+w*.943,z+.012],w*.159,0x42556b,w*.316,6);
      root=next;
    }
    if(!depth)return;
    for(let j of [-1,1]){
      const f=rand();
      branch(x,y,z,a+j*(.139+.423*rand()),len*(.517+.292*f),r*(.52+.263*f),depth-1);
    }
  }
  for(const b of [-4.44,zone===0?3.78:1.976,7.073]){
    const z=-3.05-rand()*4.913;
    branch(b,-1.2,z,1.64+.182*(rand()-.5),2.516,.134,7);
    branch(b+.127,-.663,z-.187,1.48+.116*(rand()-.5),2.19,.074,6);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(tone,3));
  g.setAttribute('detail',new T.Float32BufferAttribute(kind,1));
  g.setIndex(indices);
  const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexColors:true,
    uniforms:{clock,sensitivity,weathering:{value:nap}},
    vertexShader:`
      uniform float clock;
      ${windGLSL}
      attribute float detail;
      varying vec3 albedo,local;varying float surface,range;
      void main(){
        local=position;surface=detail;albedo=color;
        vec3 p=position;
        if(detail>4.5){
          float weight=smoothstep(.132,6.484,p.y);
          float bow=crosswind(clock+.06*p.z-.025*p.y);
          float bend=weight*(.171*bow+.041*sin(clock*.82+p.z)+.033*sin(clock*1.3+p.x*.73));
          p.x+=bend;p.y-=.218*abs(bend);
        }
        vec4 view=modelViewMatrix*vec4(p,1.);
        range=length(view.xyz);
        gl_Position=projectionMatrix*view;
      }`,
    fragmentShader:`
      uniform sampler2D weathering;uniform float sensitivity;
      varying vec3 albedo,local;varying float surface,range;
      float dust(vec2 p){return texture2D(weathering,p/128.).r;}
      void main(){
        vec3 colour=albedo;
        vec2 a=local.xy;
        float fleck=dust(a*17.3);
        float mist=1.-exp(-.022*max(0.,range-.45));
        if(surface>3.5&&surface<4.5){
          float course=1.-smoothstep(.027,.11+fwidth(a.y)*5.3,abs(fract(a.y*9.25)-.5));
          colour*=.81+.215*fleck+.214*course;
        }else if(surface>2.5&&surface<3.5){
          colour*=.75+.482*dust(a*vec2(2.207,.556));
        }else if(surface>1.5&&surface<2.5){
          mist*=.546;
          colour*=.786+.279*dust(a*vec2(5.151,.487));
        }else if(surface>.5&&surface<1.5){
          colour*=.866+.218*dust(local.xz*1.28)+.096*fleck;
        }
        float lamp=exp(-.164*dot(a-vec2(2.8,.9),a-vec2(2.8,.9)));
        colour+=vec3(.119,.042,.009)*lamp;
        colour=mix(colour,vec3(.207,.337,.482),mist);
        gl_FragColor=vec4(colour*sqrt(sensitivity),1.);
      }`
  });
  mat.forceSinglePass=true;
  const block=mesh(scene,g,mat,x0,0,z0);
  block.rotation.y=yaw;block.name='Rowhouses · '+zone;
}
export function outside(scene,clock){
  firmament(scene,clock);
  scene.userData.street=stragglers(scene);
  street(scene,clock,0,.38,-5.6,0);
  street(scene,clock,1,3.8,3.11,-PI/2);
  street(scene,clock,2,-8.2,-2.99,PI/2);
}
