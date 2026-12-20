// Banked course geometry. All structures and moving actors use the same local frame.
import * as T from '../../vendor/three.module.min.js?v=21';
import { CITADEL, clamp } from '../arcade.js?v=21';
import { MAT, Kit, box, cyl, torus, lamp } from './kit.js?v=21';
import { natural, rockGeometry, windows } from './surface.js?v=21';

const {cos,sin,PI}=Math, V=T.Vector3, smooth=T.MathUtils.smoothstep;
const island=(s,l,r,t)=>smooth(s,l,l+t)*(1-smooth(s,r-t,r));
function center(s,route){
  const ridge=island(s,760,1730,220);
  const bend=(1-island(s,2420,3350,190))*(1-smooth(s,3370,3590));
  const x=(27*sin(s*0.018)+15*sin(s*0.009+2.8))*bend+route*ridge*48+island(s,3240,3730,225)*63;
  const y=(12*cos(s*0.021)+10*sin(s*0.011))*bend+island(s,2180,3530,420)*43+route*ridge*9;
  return new V(x,y,-s);
}
export function frame(s,route){
  const at=center(s,route), back=center(s-1,route).sub(center(s+1,route)).normalize();
  const right=new V(0,1,0).cross(back).normalize();
  const up=back.clone().cross(right), bank=clamp((center(s+4,route).x+center(s-4,route).x-2*at.x)*1.85,-0.4,0.4);
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,back));
  q.multiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),bank));
  return {at,q,point:(x=0,y=0,z=0)=>new V(x,y,z).applyQuaternion(q).add(at)};
}

export function createCourse(scene,noise,lite=false){
  const light=new T.DirectionalLight(0xffdfb6,3.2);light.position.set(-55,75,-45);
  const hemi=new T.HemisphereLight(0xffeee0,0x617298,1.95);
  scene.add(light,hemi);
  scene.fog=new T.FogExp2(0xf5c2a0,0.008);
  const time={value:0},night={value:0},fog={value:scene.fog.color},tex={value:noise};
  const sky=new T.Mesh(new T.SphereGeometry(450,32,20),new T.ShaderMaterial({
    uniforms:{time,night,fog,tex},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 dir; void main(){dir=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 dir;uniform float time,night;uniform vec3 fog;uniform sampler2D tex;
    void main(){
      vec3 d=normalize(dir);float h=max(d.y,0.);
      vec2 uv=d.xz/(.21+h)*.125+vec2(time*.003,0.);
      float f=texture2D(tex,uv).r*.54+texture2D(tex,uv*2.2).r*.29+texture2D(tex,uv*5.2).r*.17;
      vec3 zen=mix(vec3(.028,.17,.43),vec3(.003,.006,.043),night);
      vec3 c=mix(fog,zen,smoothstep(.0,.62,h));
      c=mix(c,mix(vec3(1.6,1.,.63),vec3(.105,.15,.36),night),smoothstep(.47,.72,f)*smoothstep(.01,.18,h));
      float sun=max(0.,dot(d,normalize(vec3(-.42,.24,-1.))));
      c+=mix(vec3(1.,.46,.19),vec3(.26,.62,1.),night)*(smoothstep(.9983,.9988,sun)*5.+pow(sun,70.)*.75+pow(sun,9.)*.22);
      vec2 star=floor(d.xy*460.);
      c+=step(.9987,fract(sin(dot(star,vec2(92.3,51.9)))*43758.545))*night*smoothstep(.01,.3,h);
      gl_FragColor=vec4(c,1.);
    }`
  })); sky.renderOrder=-5;scene.add(sky);
  const lava={value:0};
  const water=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time,tex,fog,night,lava},
    vertexShader:`attribute float edge;varying vec3 w;varying float e;void main(){w=position;e=edge;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec3 w;varying float e;uniform float time,night,lava;uniform vec3 fog;uniform sampler2D tex;
    void main(){
      vec2 uv=w.xz*vec2(.017,.05);float f=texture2D(tex,uv+vec2(time*.019,-time*.092)).r*.56+texture2D(tex,uv*2.9+time*.04).r*.44;
      float g=texture2D(tex,uv*7.3+vec2(-time*.05,time*.21)).r;
      vec3 c=mix(vec3(.009,.1,.15),vec3(.04,.58,.68),smoothstep(.22,.79,f));
      // v5.5: sky in the ripples, a sun glint path and foam where the river meets the banks
      vec3 v=normalize(w-cameraPosition),nrm=normalize(vec3((f-.5)*.5,1.,(g-.5)*.5));
      float fr=pow(1.-max(0.,dot(-v,nrm)),4.);
      c=mix(c,mix(vec3(.62,.5,.42),vec3(.12,.18,.34),night),fr*.4);
      float sun=max(0.,dot(reflect(v,nrm),normalize(vec3(-.42,.24,-1.))));
      c+=mix(vec3(1.6,1.,.55),vec3(.5,.7,1.2),night)*(pow(sun,120.)*1.6+pow(sun,16.)*.05);
      float foam=smoothstep(.6,.66,abs(e)+(g-.5)*.08)*(.55+.45*g);
      c=mix(c,vec3(.95,1.,1.)*(1.-night*.6),foam*(1.-step(.5,lava))*.8);
      c+=vec3(1.1,.9,.65)*smoothstep(.7,.86,f);
      if(lava>.5 && -w.z>803. && -w.z<1680.) {
          float seam=abs(f-.49);
          float crust=texture2D(tex,uv*6.+vec2(time*.04,0.)).r;
          c=mix(vec3(.12,.018,.026),vec3(1.34,.12,.009),1.-smoothstep(.04,.22,seam+.14*crust));
          c+=vec3(2.,.82,.089)*(1.-smoothstep(.0,.065,seam))*(.4+crust);
        }
        c*=1.-night*.77;gl_FragColor=vec4(mix(c,fog,smoothstep(48.,204.,distance(cameraPosition,w))),1.);
    }`});
  // The cliff strata, moss and bump are mapped in world space (gfx/surface.js), continuous across chunks.
  const stone=natural(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide,roughness:.9}),noise,{kind:'rock',scale:1.2,bump:1.3,top:0x56743f,topAmount:.55});
  const solids=natural(new T.MeshStandardMaterial({roughness:.62,metalness:.4}),noise,{kind:'metal',scale:1.3,bump:.5}), lights=new T.MeshBasicMaterial();
  const crag=natural(new T.MeshStandardMaterial({roughness:.88}),noise,{kind:'rock',scale:1.5,top:0x587a44,topAmount:.6});
  const needles=natural(new T.MeshStandardMaterial({roughness:.92}),noise,{kind:'leaf',scale:3.2,top:0x86c46a});
  const lit=windows(new T.MeshStandardMaterial({roughness:.35,metalness:.6}),{size:1.5,lit:0x8fdcff,warm:0xffb04a});
  // Wisps use a single instanced layer per visible section. Noise in the feathered
  // edge and two drifting octaves keep their profiles soft in the broadside view.
  const clouds=new T.ShaderMaterial({
    uniforms:{time,tex,fog,night},transparent:true,depthWrite:false,
    vertexShader:`varying vec2 u;varying vec3 w;
      void main(){
        u=uv*2.-1.;w=instanceMatrix[3].xyz;
        vec4 p=viewMatrix*vec4(w,1.);
        p.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying vec2 u;varying vec3 w;uniform float night,time;uniform sampler2D tex;uniform vec3 fog;
      void main(){
        vec2 q=w.xz*.03+u*vec2(.74,.42)+vec2(.009*time,0.);
        float f=.67*texture2D(tex,q).r+.33*texture2D(tex,q*3.1-time*.012).r;
        float a=1.-smoothstep(.18,.88,dot(u,u)+.8*(.5-f));
        float d=distance(cameraPosition,w);
        vec3 c=mix(vec3(1.,.65,.33),vec3(.24,.4,.87),night)*(.28+.42*f+.35*u.y);
        c+=vec3(.2,.26,.48)*smoothstep(.4,.96,u.y+f-.5);
        gl_FragColor=vec4(mix(c,fog,smoothstep(40.,160.,d)),a*.88*smoothstep(14.,38.,d));
      }`
  });
  const shapes={cloud:new T.PlaneGeometry(2,2),box:box(1,1,1),tower:box(1,1,1),rock:rockGeometry(lite?1:2,4.2),pine:new T.ConeGeometry(1,1,lite?6:10),lamp:box(1,1,1)};
  const shapeMat={cloud:null,box:solids,tower:lit,rock:crag,pine:needles,lamp:null};
  const chunks=[];
  const hash=n=>{const t=sin(n*213.43+6.32)*352.35;return t-Math.floor(t);};
  const ice=0x4cfbff,gold=0xffaf32;
  function chunk(start,end,route){
    const group=new T.Group();scene.add(group);chunks.push({start,end,route,group});
    const all={cloud:[],box:[],tower:[],pine:[],rock:[],lamp:[]};
    const tri=[],colors=[],river=[],edges=[];
    function put(type,b,x,y,z,w,h,d,c,tilt=0,yaw=0){
      const q=b.q.clone().multiply(new T.Quaternion().setFromEuler(new T.Euler(0,yaw,tilt)));
      all[type].push([new T.Matrix4().compose(b.point(x,y,z),q,new V(w,h,d)),new T.Color(c).multiplyScalar(type==='lamp'?2.3:1)]);
    }
    function quad(a,b,c,d,col){
      const arr=col?tri:river;
      for(const v of [a,b,c,a,c,d]){arr.push(v.x,v.y,v.z); if(col)colors.push(col.r,col.g,col.b);}
      if(!col)edges.push(-1,1,1,-1,1,-1);
    }
    for(let s=start;s<end;s+=4){
      const b=frame(s,route),next=frame(s+4,route),fire=route===1 && s>825 && s<1660;
      const tube=(s>=1740&&s<2240)||(s>=3820&&s<4280);
      const city=s>=2240 && s<2620 || s>=3180 && s<3530;
      const open=s>=2620 && s<3180 || s>=3530 && s<3820 || s>=4280;
      const depth=-8;
      const fluid=tube?new T.Color(0x214258):null;
      if(!open)quad(b.point(-20,depth),b.point(20,depth),next.point(20,depth),next.point(-20,depth),fluid);
      for(const side of [-1,1]){
        const rand=hash(s+side), m=side;
        if(!open&&!tube){
          // Wide, terraced rock faces with a continuous lip at each sample.
          const profile=(f,d)=>{
            const h=city?1:15+8*sin(d*.027+m*3)+3*sin(d*.08)+2*hash(d+m);
            return [[13,-11],[15,-4],[18+2*hash(d+m),-3],[20,h*.48],[24,h*.51],[27,h],[38,h-2],[49,h+3],[66,h+4],[71,h+12+6*sin(d*.066)],[116,h+18],[135,17]].map(([x,y])=>f.point(x*m,y));
          };
          const v=profile(b,s),w=profile(next,s+4);
          for(let i=0;i<v.length-1;i++){
            const col=new T.Color(city?0x274258:fire?0x63364a:route===-1?0x425975:[1,3,5,7].includes(i)?0x537457:i===4?0xb27052:0x99513c);
            col.multiplyScalar(.87+.22*hash(s*5+i+m));quad(v[i],w[i],w[i+1],v[i+1],col);
          }
          if(city){
            const h=6+hash(s+m*2)*38;
            put('tower',b,m*23,h*.5-4,0,7,h,4,0x3a4a78);
            for(let j=0;j<h-2;j+=6.6)put('lamp',b,m*19.4,j-3,0,.16,.38,3.25,j%3>1?ice:gold);
            put('tower',b,m*37,h-6,0,13,h*2,6,0x2a3566);
            put('lamp',b,m*30.4,h-6,0,.4,h*1.7,.35,rand>.5?0xff4289:ice);
          } else {
            put('rock',b,m*(18+rand*2),-4+rand,0,2.5,1+rand*5,3.5,fire?0x652843:0x835344,.2,rand);
            if(!fire && rand>.16)for(let k=0;k<4;k++){
              const size=hash(s+k*14+m)*4.2+1.5;
              const x=m*(15.1+hash(s*2+k*17+m)*3.2), z=k+rand-2;
              put('box',b,x,-2.3,z,.22,1.9,.22,0x463030);
              for(let j=0;j<3;j++){
                const rad=size*(.29-j*.056);
                put('pine',b,x,-2.9+size*(.35+j*.205),z,rad,size*.56,rad,[0x0c403c,0x196055,0x2f8162][j]);
              }
              if(k===0){
                const y=15+8*sin(s*.027+m*3)+3*sin(s*.08);
                put('pine',b,m*31,y+2,0,2.3,size*1.9,2.3,0x1f5447);
              }
            }
            if(route===-1 && s%76<12)for(let j=0;j<5;j++)
              put('lamp',b,m*(16+rand),4,j-.5,.28,20+rand*7,.7,j%2?0x4499ae:0x67e4f5,m*.08);
            if(fire)put('lamp',b,m*(15+rand),-4.6,0,1.2,2.2*rand,1.1,0xff5208,.3,rand);
          }
        }
        // Service decks trace the true banking spline. Both sides have distinct running lights.
        if(!open){
          put('box',b,m*13.8,-6.9,0,2,2.4,5.5,0x314457);
          put('lamp',b,m*12.78,-5.8,0,.14,.18,4.7,fire?0xff7115:ice);
        }
        if(s%16===0 && !tube && !open){
          const x=m*12.9;
          put('box',b,x,-6.1,0,.46,5.6,.55,0x243144);
          put('lamp',b,x,-3,0,.5,1.2,.6,m===1?gold:ice);
          if(!open){
            put('box',b,x,-4,0,.75,.23,.84,0xffa43c);
            put('box',b,x,-5,0,.75,.23,.84,0xffa43c);
          }
        }
        if(tube){
          const rim=s%12===0, tone=s>3800?0xff532c:ice;
          put('box',b,m*15,0,0,1.5,22,6,0x182b44);
          put('box',b,m*7.6,10,0,16,1.5,6,0x1b233a);
          put('box',b,m*13,7.8,0,1.4,6,6,0x475669,m*.74);
          put('lamp',b,m*9,-7.89,0,.24,.12,5,tone);
          put('lamp',b,m*14.18,-1.8,0,.2,.2,5,tone);
          put('box',b,m*4,-7.94,0,.8,.15,2.7,0xffc446);
          if(rim){
            put('box',b,m*13.92,0,0,.9,20,1.4,0x556974);
            put('lamp',b,m*13.42,0,0,.2,17,.26,tone);
            put('lamp',b,m*6.7,8.75,0,13.6,.28,.37,tone);
            put('box',b,m*6.7,9.2,0,13.6,.6,2,0x394c55);
          }
        }else if(open){
          if(s%12===0) {
            const xx=m*(32+rand*42);
            for(let k=0;k<4;k++){
              const h=hash(s+k+m);
              put('cloud',b,xx+8*k,-32+h*16,k*5-6,19+h*14,8+h*11,16,0xb1c9f5);
            }
          }
          if(s%16===0){
            put('box',b,m*16,-9,0,.6,.7,17.8,0x192b44);
            put('lamp',b,m*16,-8.65,0,.18,.12,17.8,ice);
            put('box',b,m*16,-8,0,.95,2.2,1,0x364154);
            put('lamp',b,m*16,-6.85,0,.65,.6,.66,gold);
          }
        }
      }
    }
    for(const [type,list] of Object.entries(all))if(list.length){
      const obj=new T.InstancedMesh(shapes[type],type==='cloud'?clouds:type==='lamp'?lights:shapeMat[type],list.length);
      list.forEach(([matrix,col],i)=>{obj.setMatrixAt(i,matrix);obj.setColorAt(i,col);});
      group.add(obj);
    }
    for(const data of [tri,river])if(data.length){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(data,3));
      if(data===tri){g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();}
      else g.setAttribute('edge',new T.Float32BufferAttribute(edges,1));
      group.add(new T.Mesh(g,data===tri?stone:water));
    }
  }
  for(const [l,r,m] of [[-80,760,0],[760,1732,-1],[760,1732,1],[1732,4600,0]]){
    for(let s=l;s<r;s+=100)chunk(s,Math.min(r,s+100),m);
  }
  // The night skyline turns into a row of high-altitude power stations.
  const stations=[], pylons=new Kit(), fan=new Kit();
  for(let j=0;j<6;j++) {
    pylons.add(cyl(4+j*.52,4.8+j*.52,8,10),MAT.steelDark,0,-8*j,0);
    pylons.add(cyl(4.42+j*.52,4.42+j*.52,.28,10),j%2?MAT.amber:MAT.cyan,0,2-8*j,0);
  }
  pylons.add(torus(7.5,.74,32),MAT.steel,0,11,0,0,PI/2);
  pylons.add(torus(6.9,.12,32),MAT.cyan,0,11,0,0,PI/2);
  fan.add(cyl(1,1.45,3),MAT.brass,0,0,0,0,0,PI/2);
  for(let j=0;j<7;j++){
    const t=j*PI*2/7;
    fan.add(box(.46,5.5,1.2),MAT.bone,0,3.7*cos(t),3.7*sin(t),t,.33);
  }
  const station=pylons.build(), rotor=fan.build();
  for(let d=2640;d<3160;d+=49){
    const tower=station.clone(),blades=rotor.clone();tower.add(blades);blades.position.y=11;
    tower.position.copy(frame(d,0).point(-47-18*hash(d),-14+sin(d)*10));
    scene.add(tower);stations.push({tower,blades,d});
  }
  const towers=[],towerKit=new Kit();
  towerKit.add(box(6,29,7),MAT.steelDark,0,14.5,0);
  for(let i=0;i<14;i++){
    towerKit.add(box(6.3,.7,7.3),MAT.plate,0,1+i*2,0);
    towerKit.add(box(6.08,.24,7.08),i%3?MAT.cyan:MAT.amber,0,1.6+i*2,0);
  }
  towerKit.add(cyl(.22,.45,8),MAT.chrome,0,31,0);
  towerKit.add(cyl(.27,.3,.4),MAT.glassRed,0,35,0);
  const building=towerKit.build();
  for(const d of [2310,2490,3270,3440]){
    const obj=building.clone(),m=d%4===2?-1:1; scene.add(obj);towers.push({obj,m,d});
  }
  const bridges=[];
  const kit=new Kit();
  kit.add(box(17.8,1.1,4),MAT.steelDark,8.9,0,0);
  for(const z of [-2,2]){
    kit.add(box(17.8,.2,.25),MAT.amber,8.9,.5,z);
    for(let i=0;i<9;i++)kit.add(box(.27,2.6,.26),MAT.plate,1+i*1.97,1.5,z,0,0,i%2?.81:-.81);
    kit.add(box(17.8,.25,.3),MAT.steel,8.9,2.4,z);
  }
  const base=kit.build();
  for(const d of [324,1270,2360,3340,3920,4080,4230])for(const m of [-1,1]){
    const obj=base.clone();scene.add(obj);bridges.push({obj,d,m});
  }
  const dusk=new T.Color(0xf8b493), blue=new T.Color(0x4760a3),dark=new T.Color(0x101936);
  function update(a,camera){
    lava.value=a.branch===1?1:0;
    for(const c of chunks)c.group.visible=c.end>a.s-70&&c.start<a.s+245&&(!a.branch||!c.route||a.branch===c.route);
    for(const {tower,blades,d} of stations){
      tower.visible=Math.abs(a.s-d)<165;
      if(tower.visible)blades.rotation.x=a.time*(1.6+hash(d));
    }
    for(const {obj,m,d} of towers){
      obj.visible=Math.abs(a.s-d)<195;
      if(!obj.visible)continue;
      const f=frame(d,a.branch),t=clamp((a.s-d+49)/55,0,1);
      obj.position.copy(f.point(m*16,-7-12*t*t,0));
      obj.quaternion.copy(f.q);obj.rotateX(-1.2*t*t);obj.rotateZ(m*.54*t*t);
    }
    for(const {obj,m,d} of bridges){
      obj.visible=Math.abs(d-a.s)<194;
      if(!obj.visible)continue;
      const f=frame(d,a.branch),t=clamp((a.s-d+13)/33,0,1);
      obj.position.copy(f.point(-m*(17.8+7*t),7.9-20*t*t,6*t*m));
      obj.quaternion.copy(f.q);obj.scale.x=m;obj.rotateZ(-m*t*1.7);
    }
    time.value=a.time; sky.position.copy(camera.position);
    const n=clamp(smooth(a.s,1450,2390)+0.62*(a.branch<0?island(a.s,760,1700,150):0),0,1)*(1-smooth(a.s,4200,4375));
    night.value=n;
    scene.fog.color.copy(dusk).lerp(blue,n).lerp(dark,n*n*.82);
    const tunnel=island(a.s,1710,2280,65)+island(a.s,3800,4320,54);
    scene.fog.color.lerp(dark,tunnel);
    scene.fog.density=.0086+tunnel*.006;
    light.intensity=(3.2-n*1.55)*(1-.65*tunnel);
    light.color.set(0xffdba2).lerp(new T.Color(0xa9cfff),n);
    hemi.intensity=1.85-n*.78;hemi.color.set(0xfff0de).lerp(new T.Color(0x8dafff),n);
    hemi.groundColor.set(a.branch===1&&a.s<1760?0xff4520:0x6586b4);
  }
  return update;
}
