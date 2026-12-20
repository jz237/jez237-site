import * as T from '../../vendor/three.module.min.js?v=21';
import { Kit, MAT, box, cyl, sph, torus, lamp } from './kit.js?v=21';
import { skyAndSea } from './horizonSky.js?v=21';
import { natural, rockGeometry, windows } from './surface.js?v=21';
const {sin,cos,PI}=Math,V=T.Vector3,smooth=T.MathUtils.smoothstep;
const ease=(s,l,r,w)=>smooth(s,l,l+w)*(1-smooth(s,r-w,r));
const hash=n=>{const t=sin(n*81.08+17.34)*23872.51;return t-Math.floor(t);};

// Integrate the climb by arc length. The mirrored descent returns to sea level.
const elevation=[0],north=[0];
for(let s=1;s<=5600;s++){
  const pitch=(ease(s,1720,2600,235)-ease(s,4230,5110,235))*1.5;
  elevation.push(elevation[s-1]+sin(pitch));north.push(north[s-1]+cos(pitch));
}
const sample=(v,s)=>s<=0?0:T.MathUtils.lerp(v[Math.floor(s)],v[Math.floor(s)+1],s%1);
function path(s,a){
  if(a.loop){
    const f=a.seed%371;
    return new V(18*sin(s*.021+f)+26*sin(s*.009+f),2+sin(s*.022+f)*2,-s);
  }
  const k=ease(s,100,1660,180),c=ease(s,2600,3550,230);
  const port=ease(s,815,1640,126);
  const x=k*(20*sin(s*.017)+11*sin(s*.029))+port*a.branch*26+c*31*sin(s*.015)+ease(s,3680,3970,144)*21;
  const y=sample(elevation,s)+k*1.4*cos(s*.026)-(a.branch<0?port*31:0)+c*15*cos(s*.022)
    -ease(s,3700,3970,130)*21+ease(s,370,650,100)*4;
  return new V(x,y,-(s<0?s:sample(north,s)));
}
export function basis(s,a){
  const at=path(s,a),back=path(s-1,a).sub(path(s+1,a)).normalize();
  const right=new V(0,1,0).cross(back).normalize(),up=back.clone().cross(right);
  const bank=T.MathUtils.clamp((path(s+4,a).x+path(s-4,a).x-2*at.x)*1.4,-.31,.31);
  const twist=a.loop?0:PI*(smooth(s,3000,3130)+smooth(s,3280,3410));
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,back));
  q.multiply(new T.Quaternion().setFromAxisAngle(new V(0,0,1),bank+twist));
  return {at,q,point:(x=0,y=0,z=0)=>new V(x,y,z).applyQuaternion(q).add(at)};
}
function deck(){
  const k=new Kit();
  const bridgeGlass=lamp(0x54bed3,.73);
  k.add(box(32,5.3,174),MAT.graphite,0,-3.65).add(box(39,.68,178),MAT.plate,0,-1);
  k.pair(box(1,.8,178),MAT.steel,18.8,-1);
  k.pair(box(.34,.08,174),MAT.ivory,9.6,-.62);
  k.pair(box(.13,.09,174),MAT.yellow,8.9,-.62);
  for(let i=-8;i<=8;i++){
    k.add(box(.34,.12,4),MAT.ivory,0,-.61,i*10);
    k.pair(box(.65,.12,1),MAT.cyan,10.6,-.59,i*10);
    k.pair(box(1,.22,2),MAT.amber,18.7,-.57,i*10);
    k.pair(box(3,2.2,5),MAT.dark,17.8,-3.3,i*10);
  }
  for(let i=-4;i<=4;i++)k.add(box(.63,.1,8),MAT.bone,i*1.6,-.61,-70);
  k.add(box(8,8,32),MAT.steel,15.3,3,-14);
  for(let i=0;i<4;i++){
    k.add(box(8-i*.8,1.5,25-i*3),MAT.plate,15,7+i*2,-14);
    k.add(box(8.1-i*.8,.48,25.1-i*3),bridgeGlass,15,7.84+i*2,-14);
  }
  k.add(cyl(.18,.7,14),MAT.steelDark,15,20,-12);
  k.add(sph(2),MAT.bone,15,16,-17);
  k.add(box(7,.6,.68),MAT.steel,15,24,-12);
  k.add(sph(.34),MAT.glassRed,15,27,-12);
  for(let i=0;i<4;i++){
    const z=i*15-36;
    k.add(cyl(.68,.78,5),MAT.bone,-15,.23,z,PI/2).add(cyl(.67,.06,3.4),MAT.bone,-15,.23,z-4,PI/2);
    k.add(sph(.62),MAT.glass,-15,.62,z-1,0,0,0,.75,.94,2.1);
    for(const side of [-1,1]){
      k.add(box(3,.21,2.1),MAT.bone,-15+side*1.97,.23,z+.54,0,-side*.41);
      k.add(cyl(.4,.48,2.94),MAT.graphite,-15+side*.76,.22,z+1.4,PI/2);
      k.add(box(.22,1.62,.97),MAT.ochre,-15+side*.92,1.14,z+1.68,0,0,-side*.32);
    }
  }
  return k.build();
}
function helix(){
  const k=new Kit(),halo=new Kit();
  for(const j of [-1,1]){
    k.add(box(27,18,158),MAT.graphite,j*32,8,-60);
    for(let i=0;i<13;i++){
      k.add(box(32,20,7),MAT.plate,j*32,8,-i*11);
      k.add(box(32.2,.48,6),MAT.glassRed,j*32,5,-i*11);
      k.add(box(31,.5,4),MAT.amber,j*32,18.5,-i*11);
      k.add(box(4,13,4),MAT.dark,j*17,11,-i*11);
    }
    for(let i=0;i<5;i++){
      k.add(box(10,3,63),MAT.solar,j*(50+11*i),9,-50);
      k.add(box(.48,3.5,64),MAT.brass,j*(54+11*i),9,-50);
      k.add(box(10,.55,2),MAT.cyan,j*(50+11*i),7.3,-19);
    }
    k.add(cyl(7,9,34,18),MAT.steelDark,j*30,5,12,PI/2);
    for(let r=3;r<=8;r+=2)k.add(torus(r,.52,32),r===7?MAT.glassRed:MAT.copper,j*30,5,29);
  }
  k.add(box(74,17,186),MAT.steelDark,0,22,-68);
  // Forward command galleries, bridge, docking lights and paired radiator fins.
  k.add(cyl(10,17,9,12),MAT.plate,0,33,6);
  k.add(cyl(11,12,1.3,12),MAT.cyan,0,37,6);
  k.add(sph(9,24,12),MAT.chrome,0,37,6,0,0,0,1,.56,1);
  k.add(cyl(.18,.64,15),MAT.steel,0,45,6).add(sph(.76),MAT.glassRed,0,53,6);
  for(const m of [-1,1]){
    for(let i=0;i<6;i++){
      const x=m*(6+i*5.4),y=24-Math.abs(i-2)*.82;
      k.add(box(5.13,14.6,6),i%2?MAT.plate:MAT.steel,x,y,26.8);
      k.add(box(4.6,6,1.3),MAT.dark,x,y-.35,30);
      for(let q=0;q<4;q++)k.add(box(3.6,.22,.6),q===1?MAT.amber:MAT.chrome,x,y-2.2+1.14*q,30.69);
      k.add(box(.42,9,.9),MAT.brass,x+2.44*m,y,29.88);
      k.add(box(4.4,.46,.66),i%2?MAT.glassRed:MAT.dark,x,15.1,26.33);
    }
    for(let j=0;j<3;j++){
      k.add(box(4,9+j*4,23),MAT.plate,m*(21+j*5),31,-3,0,0,-m*.21);
      k.add(box(4.3,1.3,23.4),MAT.glassRed,m*(22+j*5.42),35+j*2,-3);
    }
    for(let j=0;j<14;j++){
      const t=j*PI/7;
      k.add(box(1.8,3.3,4),MAT.steel,m*30+9*cos(t),5+9*sin(t),28,0,0,t);
    }
  }
  for(const r of [2,3.8,5.2])k.add(torus(r,.54,32),r===3.8?MAT.glassRed:MAT.brass,0,22,31);
  k.add(box(1.6,8,1),MAT.glassRed,0,22,31,0,0,.63);
  for(let i=0;i<18;i++)k.add(box(48,1,1.2),i%4?MAT.plate:MAT.amber,0,13,-i*9);
  for(let i=0;i<4;i++)halo.add(torus(24+i*3,1.3,72),i%2?MAT.brass:MAT.glassRed,0,0,-i*2);
  for(let i=0;i<32;i++){
    const t=i*PI/16;
    halo.add(box(3,17,6),MAT.steel,32*cos(t),32*sin(t),0,0,0,t-PI/2);
    halo.add(box(2.6,3,6.5),i%4?MAT.amber:MAT.cyan,38*cos(t),38*sin(t),0,0,0,t-PI/2);
    if(!(i%4))halo.add(box(4,26,5),MAT.plate,49*cos(t),49*sin(t),0,0,0,t-PI/2);
  }
  return [k.build(),halo.build()];
}
export function relayTower(){
  const k=new Kit();
  k.add(box(5,10,5),MAT.graphite,0,-2);
  for(let i=-2;i<2;i++)k.add(box(5.4,.38,5.4),MAT.glassRed,0,i*2.12);
  k.add(torus(2,.31),MAT.amber,0,0,2.85);
  k.add(cyl(1,.8,5),MAT.steel,0,5).add(sph(.6),MAT.glassRed,0,8);
  return k.build();
}

function terrain(scene,frame,noise,lite){
  // Recycle instances in a moving window. Hash world samples, so the exact same
  // islands and skyline come back on a replay, independent of render rate.
  // v5.5: lumpy rock with strata, moss and bump instead of flat-shaded twelve-sided blocks; lit city windows.
  const plain=natural(new T.MeshStandardMaterial({roughness:.6,metalness:.35}),noise,{kind:'metal',scale:1.4,bump:.5});
  const stone=natural(new T.MeshStandardMaterial({roughness:.86}),noise,{kind:'rock',top:0x4f7a3c,topAmount:.85});
  const space=natural(new T.MeshStandardMaterial({roughness:.9}),noise,{kind:'rock',scale:1.6,bump:1.6,top:0x8a8f99,topAmount:.25});
  const leaf=natural(new T.MeshStandardMaterial({roughness:.9}),noise,{kind:'leaf',scale:3,bump:1.2,top:0x9fd27a});
  const bark=natural(new T.MeshStandardMaterial({roughness:.9}),noise,{kind:'rock',scale:2.5,topAmount:0});
  const city=windows(new T.MeshStandardMaterial({roughness:.4,metalness:.55}),{size:1.7});
  const glow=new T.MeshBasicMaterial(),rock=rockGeometry(lite?2:3,3.1);
  const parts={block:box(1,1,1),tower:box(1,1,1),light:box(1,1,1),rock,stone:rockGeometry(lite?1:2,7.7,.05),ring:torus(1,.028,36),column:cyl(.73,1,1,9),twig:new T.ConeGeometry(1,1,9)};
  const mats={block:plain,tower:city,light:glow,ring:glow,rock:stone,stone:space,column:bark,twig:leaf};
  const pools={};
  for(const [type,shape] of Object.entries(parts)){
    const obj=new T.InstancedMesh(shape,mats[type],({light:1200,block:620,tower:220,ring:55,rock:460,stone:300,column:150,twig:480})[type]);
    obj.frustumCulled=false;scene.add(obj);pools[type]=obj;
  }
  const matrix=new T.Matrix4(),scale=new V(),color=new T.Color();
  let key='',last;
  return a=>{
    const section=Math.floor(a.s/24),tag=section+':'+a.branch+':'+a.secret;
    if(tag===key&&last===a)return;
    last=a;key=tag;
    for(const p of Object.values(pools))p.count=0;
    for(let j=section*2-10;j<=section*2+32;j++){
      const s=j*12,b=frame(s);
      const add=(type,x,y,z,w,h,d,c,yaw=0,tilt=0)=>{
        const p=pools[type];if(p.count>=p.instanceMatrix.count)return;
        const q=(seaLevel?new T.Quaternion():b.q.clone()).multiply(new T.Quaternion().setFromEuler(new T.Euler(0,yaw,tilt)));
        const pos=b.point(x,y,z);if(seaLevel)pos.y=y;
        matrix.compose(pos,q,scale.set(w,h,d));
        const i=p.count++;
        p.setMatrixAt(i,matrix);p.setColorAt(i,color.set(c).multiplyScalar(type==='light'||type==='ring'?2.4:1));
      };
      const low=a.loop||s>120&&s<820||s>1630&&s<1760||s>4960&&s<5090;
      const seaLevel=low;
      const port=!a.loop&&s>=820&&s<=1630;
      const high=!a.loop&&s>=1760&&s<=2610;
      const space=!a.loop&&s>2610&&s<4390;
      const seed=a.loop?a.seed%830:0;
      if(space&&s>2980&&s<3420&&j%4===0){
        add('ring',0,0,0,16,14,12,0x4be9ff);
        add('block',0,-14,0,10,1,4,0x384662);
        add('light',0,-13.4,0,8,.3,2,0xffbb46);
      }
      if(port&&s>940&&s<1510&&j%5===0){
        add('block',0,10.7,0,40,2,6,0x31475c);
        add('light',0,9.55,.3,34,.23,1,a.secret?0x36ffab:0x6af8ff);
      }
      for(const m of [-1,1]){
        const r=hash(j*2+m*.5+seed),x=m*(19+r*9);
        if(low){
          const canyon=a.loop&&sin(s*.003+seed)>.15;
          const h=canyon?13+r*26:5+r*8;
          const offset=canyon?1:20+16*sin(j*.3);
          add('rock',x+m*offset,-9,0,7+r*6,h,14,canyon?0x96482d:0x776650,r);
          add('rock',x+m*offset,-9+h*.35,0,6+r*5,h*.73,11,canyon?0xcf7a46:0x27655d,r);
          for(let i=0;i<4;i++){
            const u=hash(i+j*8+m),tx=x+m*(offset+i),z=-5+i*3;
            add('column',tx,-10+h*.84,z,.34,5,.34,0x423a2e);
            for(let k=0;k<2;k++)add('twig',tx,-8+h*.84+k*(1+u),z,1.9-.52*k,4+u*2,1.9-.52*k,k?0x266a53:0x13453c);
          }
          if(j%2===0){
            add('column',m*14,-6.7,0,1,3,1,0x364b5b);
            add('light',m*14,-4.9,0,.66,.72,.66,m>0?0xff9d3c:0x39dbff);
          }
        }else if(port&&a.branch<0){
          add('rock',m*10,-17,0,16,8,15,0x125467,r);
          add('column',x,-4,0,2,18+16*r,2,0x256277,r,.14*sin(j));
          for(const y of [-6,2,5])add('light',x,y,0,3,.27,3,0x48fdee);
          for(let i=0;i<7;i++){
            const xx=m*(9+i*.96);
            add('twig',xx,-9+i*.41,0,.7,r*7+1,.9,i%3?0xbe5279:0x28b29a,r,.4*sin(i));
            add('light',xx,-8.5+i*.41+r*3,0,.34,.34,.34,0xf08ab6);
          }
        }else if(port){
          for(let row=0;row<2;row++){
            const h=17+hash(j+row*32+m)*47,xx=x+m*row*19;
            add('tower',xx,h*.5-9,0,9,h,11,0x2c4660);
            add('block',xx,h-8,0,7,3,9,0x94a2a6);
            add('block',xx,h-6.2,0,9.4,.5,11.4,0x55626b);
            for(const k of [0,7])add('light',xx,-6+k*h*.097,0,9.14,.33,11.1,k?0xffad4c:0x32abc8);
            add('column',xx,h-5,0,.23,8,.23,0x41565d);
            add('light',xx,h-1,0,.55,.5,.55,0xff4620);
          }
        }else if(space){
          for(let i=0;i<3;i++){
            const h=hash(j*7+m+i);
            add('stone',m*(36+i*24+h*26),(h-.49)*121,-i*3,2+h*8,1+r*8,2+h*8,i%2?0x59536b:0x867066,j,r*4);
          }
          if(j%2===0&&s<3550)add('light',m*14,-6,0,.15,.15,5,0x43daff);
        }else if(high||s>4380&&s<4960){
          if(!a.loop&&j%3===0){
            add('block',m*15,-6,0,1,.6,4,0x42515c);
            add('light',m*15,-5.63,0,.81,.25,3.5,0x4beaff);
          }
        }
        if(a.secret&&s>1330&&s<1660&&m===1&&j%2===0){
          add('ring',0,0,0,13,8.5,9,0x25fbbc);
          for(let k=0;k<8;k++)add('light',12*cos(k*PI/4),8*sin(k*PI/4),0,.15,.15,15,0x78ffee);
        }
        if(a.secret&&s>1330&&s<1660)add('light',m*12,-5,0,.28,.28,10,0x56ffbd);
      }
    }
    for(const p of Object.values(pools)){p.instanceMatrix.needsUpdate=true;if(p.instanceColor)p.instanceColor.needsUpdate=true;}
  };
}

function effects(scene,frame){
  const data=new Float32Array(520*6),geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.BufferAttribute(data,3));
  const spray=new T.LineSegments(geom,new T.LineBasicMaterial({transparent:true,depthWrite:false,opacity:.68}));
  spray.frustumCulled=false;scene.add(spray);
  const smoke=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0x28303f,transparent:true,opacity:.48,depthWrite:false}),160);
  const dummy=new T.Object3D();
  smoke.frustumCulled=false;scene.add(smoke);
  const ruin=relayTower(),wrecks=[ruin,ruin.clone(),ruin.clone()];scene.add(...wrecks);
  return (a,hero)=>{
    const b=frame(a.s),snow=a.frost>.1,under=a.sub>.1;
    let count=0;
    const line=(x,y,z,dx,dy,dz)=>{
      b.point(x,y,z).toArray(data,count*6);
      b.point(x+dx,y+dy,z+dz).toArray(data,count*6+3);count++;
    };
    const rain=under?220:snow?350:Math.floor(a.storm*385);
    for(let i=0;i<rain;i++){
      const t=a.time+hash(i)*12,x=hash(i+521)*43-21;
      line(x,((t*(under?4:snow?-5:-22)%30)+30)%30-15,(t*31%63)-54,
        snow?.035:-.056,under?.12:snow?.06:-.9,snow?.11:under?.18:1.37);
    }
    const heat=a.loop?0:ease(a.s,4310,4900,160);
    if(heat>0){
      for(let i=0;i<170;i++){
        const u=(a.time*1.5+hash(i))%1;
        line(a.x+(i%2?1:-1)*(2+u*hash(i)*8),a.y+(hash(i+150)-.5)*(u*7+2),u*10,.08,.15,1.26);
      }
    }
    const skim=Math.max(0,1-(hero.position.y+7.6)/5);
    if(!under&&skim>0&&a.speed>4){
      for(let i=0;i<116;i++){
        const u=(a.time*2+hash(i*3))%1;
        line(a.x+(i%2?1:-1)*(1+u*(4+hash(i)*3)),a.y-2.2+sin(u*PI)*skim*4*hash(i+71),u*12,.05,.13,.54);
      }
    }
    spray.material.opacity=under?.65:snow?.86:.49;
    spray.material.color.set(heat>.1?0xff8a35:under?0x9efcff:0xe7faff);
    geom.setDrawRange(0,count*2);geom.attributes.position.needsUpdate=true;
    smoke.count=0;
    function plume(p,age,num){
      for(let i=0;i<num;i++){
        const u=(age*.37+i/num)%1;
        dummy.position.copy(p).add(new V(u*(sin(i)*4+5),u*24,cos(i)*u*5));
        dummy.scale.setScalar(.7+u*3);dummy.updateMatrix();smoke.setMatrixAt(smoke.count++,dummy.matrix);
      }
    }
    wrecks.forEach((o,i)=>{
      const e=a.scars[i];o.visible=!!e;if(!e)return;
      const age=a.time-e.at,t=smooth(age,0,2.3),f=frame(e.s);
      o.position.copy(f.point(e.x,-6*t));o.quaternion.copy(f.q);o.rotateZ(-Math.sign(e.x)*t*1.45);o.scale.y=1-.74*t;
      plume(f.point(e.x,-1),age,15);
    });
    if(a.crash&&a.s<4250)for(const m of [-1,1])plume(frame(4080).point(m*13,-2),a.time-a.crash,26);
    if(a.hp<=2&&hero.visible)plume(hero.position,a.time,9);
    smoke.instanceMatrix.needsUpdate=true;
  };
}
export function createHorizonWorld(scene,noise,frame,lite=false){
  const clouds=cloudBanks(scene,noise,frame);
  const sky=skyAndSea(scene,noise),land=terrain(scene,frame,noise,lite),fx=effects(scene,frame);
  const carrier=deck(),[fort,relay]=helix();
  const convoy=new Kit().add(box(3.6,2,10),MAT.ivory).add(box(2,2,5),MAT.glass,0,1,0)
    .pair(box(.4,.52,9),MAT.green,1.8,0).add(box(.56,3,1),MAT.steel,0,2,1).build();
  const boats=Array.from({length:5},()=>convoy.clone());
  scene.add(carrier,fort,relay,...boats);
  return (a,cam,hero,opts)=>{
    sky(a,cam,opts);land(a);clouds(a);fx(a,hero);
    carrier.visible=!a.loop&&(a.s<245||a.s>4850);
    if(carrier.visible){
      carrier.position.copy(frame(a.s<245?4:5160).at);
      carrier.rotation.z=sin(a.time)*.009;
    }
    const age=a.crash?a.time-a.crash:0;
    fort.visible=relay.visible=!a.loop&&a.s>3350&&a.s<4330;
    if(fort.visible){
      fort.position.copy(frame(3732).at);
      relay.position.copy(frame(4086).at);relay.rotation.z=a.time*.16;
      if(age){relay.position.y-=Math.min(100,age*age*1.4);relay.rotation.x=age*.28;}
      else relay.rotation.x=0;
    }
    boats.forEach((boat,j)=>{
      boat.visible=(a.mode==='survival'||!a.loop&&a.branch>0&&a.s>848&&a.s<1610)&&j<a.convoy;
      if(boat.visible){
        const f=frame(a.s+21+j*17);
        boat.position.copy(f.point((j%2?1:-1)*7,-5.95+.37*sin(a.time*3+j)));
        boat.position.y=-6.5+.24*sin(a.time*3+j);boat.quaternion.copy(f.q);boat.scale.setScalar(.7);
      }
    });
  };
}

// A corridor through cloud banks with drifting edges, lit from the surface on
// the way up and by the glowing reentry trail on the way back down.
function cloudBanks(scene,noise,frame){
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,
    uniforms:{tex:{value:noise},clock:{value:0},sunset:{value:0},shade:{value:0}},
    vertexShader:`varying vec2 uvw; varying vec3 p;varying float dist;
      void main(){
        p=instanceMatrix[3].xyz;uvw=uv*2.-1.;
        vec4 v=viewMatrix*vec4(p,1.);dist=-v.z;
        v.xy+=position.xy*vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
        gl_Position=projectionMatrix*v;
      }`,
    fragmentShader:`uniform sampler2D tex;uniform float clock,sunset,shade;
      varying vec2 uvw; varying vec3 p;varying float dist;
      void main(){
        vec2 v=uvw*vec2(.41,.28)+p.xz*.027+vec2(clock*.015,0.);
        float f=texture2D(tex,v).r*.53+texture2D(tex,v*2.4).r*.32+texture2D(tex,v*5.2).r*.15;
        float a=1.-smoothstep(.19,.96,dot(uvw,uvw)+.75*(.5-f));
        vec3 c=mix(vec3(.2,.33,.51),vec3(.95,1.18,1.35),.41+uvw.y*.36+.43*f);
        c=mix(c,vec3(.87,.42,.29)+vec3(.91,.54,.1)*uvw.y,sunset*.68);
        c*=.78+.42*f;   // v5.5: was .48+.95f, which drew a dark rim round every puff
        gl_FragColor=vec4(c*(1.-shade*.62),a*smoothstep(6.,32.,dist)*(1.-smoothstep(140.,242.,dist))*.89);
      }`});
  const layers=new T.InstancedMesh(new T.PlaneGeometry(2,2),material,136);
  scene.add(layers);layers.frustumCulled=false;
  const tmp=new T.Matrix4();
  let segment=-1;
  return a=>{
    layers.visible=!a.loop&&((a.s>1480&&a.s<2620)||(a.s>4180&&a.s<5120));
    if(!layers.visible)return;
    material.uniforms.clock.value=a.time;
    material.uniforms.sunset.value=a.s>4150?1:0;
    material.uniforms.shade.value=a.storm;
    const cell=Math.floor(a.s/18);
    if(cell===segment)return;
    segment=cell;layers.count=0;
    for(let j=cell-3;j<cell+14;j++){
      const s=j*18;
      if(!(s>1710&&s<2520||s>4390&&s<5060))continue;
      const f=frame(s);
      for(let i=0;i<8;i++){
        const u=hash(i+j*12),r=hash(i*21+j);
        const theta=u*PI*2,rad=22+34*r;
        const p=f.point(cos(theta)*rad,sin(theta)*rad,7*u);
        layers.setMatrixAt(layers.count++,tmp.makeScale(16+17*r,11+13*u,1).setPosition(p));
      }
    }
    layers.instanceMatrix.needsUpdate=true;
  };
}
