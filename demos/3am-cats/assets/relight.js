// Light propagation in the changing part of the house. The fixed sky
// and fireplace transport live in the existing directional bake; inject
// local colour and blocked diffuse light from moving reflectors here.
// One trilinear lookup per fragment, independent of the actor count.
import * as T from './three.module.min.js';
import {vec,clamp} from './shapes.js';
const W=80,H=22,D=76,X=12/W,Y=3.25/H,Z=11.2/D;
const raw=new Uint8Array(W*H*D*4);
const volume=new T.Data3DTexture(raw,W,H,D);
volume.magFilter=volume.minFilter=T.LinearFilter;
volume.format=T.RGBAFormat;volume.type=T.UnsignedByteType;
volume.unpackAlignment=1;volume.needsUpdate=true;
const grid={value:volume},indirectMotion={value:1};
export const roadLight={value:new T.Vector4(-1,0,0,0)};
export const moving={returns:grid,indirectMotion,roadLight};
const zone=(x,z)=>x< -3.8?2:z>0?1:0;
function albedo(c,name){
  const geo=c.root.getObjectByName(name).geometry;
  const a=geo.attributes.color,tint=vec();let count=0;
  for(let k=0;k<geo.userData.skin;k+=73){
    tint.x+=a.getX(k);tint.y+=a.getY(k);tint.z+=a.getZ(k);count++;
  }
  tint.multiplyScalar(.824/count).addScalar(.031);
  return tint;
}
export function transport(scene,house,cast,staticMap){
  const status=house.propagation={count:0,energy:0,occupied:0};
  const deposits=Array.from({length:18},()=>({p:vec(),flux:vec(),rebound:vec()}));
  const coats=Object.values(cast).map(c=>({c,body:albedo(c,'Mantle'),mask:albedo(c,'Ruff')}));
  const bob=scene.getObjectByName('Clock bob'),yarn=scene.getObjectByName('Scarlet wool');
  const brass=vec(.638,.362,.084),red=vec(.624,.047,.054),redCloth=vec(.388,.083,.09);
  const blueCloth=vec(.098,.213,.317),grey=vec(.114,.082,.061),snow=vec(.536,.629,.774);
  const back=vec(),p=vec(),at=vec(),sky=vec(),from=vec(),tint=vec();
  const image=staticMap.image.data;
  let count=0;
  function place(pt,colour,r,mask,power=1){
    const b=deposits[count++],x=pt.x,y=pt.y,z=pt.z;
    b.p.copy(pt);b.r=r;b.mask=mask;b.zone=zone(x,z);
    b.rebound.setScalar(0);b.colour=colour;
    const i=clamp(Math.floor((x+8.2)*80/12),0,79);
    const j=clamp(Math.floor(y*20/3.25),0,19);
    const k=clamp(Math.floor((z+5.6)*72/11.2),0,71);
    const slot=4*(i+80*(j+80*k));
    sky.fromArray(image,slot).multiplyScalar(1/255);sky.multiply(sky);
    // Recover the constantly changing part of the incident field. Never
    // add a neutral light to an object just because it is in motion.
    at.set(-6.15,2.085,-2.18);
    if(b.zone===0)at.set(1.81,1.16,-3.92);
    if(b.zone===1)at.set(-3.12,1.18,1.55);
    const lamp=.693/(.624+pt.distanceToSquared(at));
    at.set(3.063,.51,-2.55);
    const fire=b.zone===0?.822*house.materials.get('floor').uniforms.embers.value/(.266+pt.distanceToSquared(at)):0;
    const road=roadLight.value,level=road.x===b.zone?road.z*.166:0;
    sky.multiplyScalar(1.024).add(tint.set(.121+lamp+fire+level,.151+.618*lamp+.338*fire+level,.219+.337*lamp+.108*fire+.733*level));
    b.flux.copy(colour).multiply(sky).multiplyScalar(power);
  }
  function emit(b){
    const x=b.p.x,y=b.p.y,z=b.p.z,r=b.r;
    const i=(x+8.2)/X-.5,j=y/Y-.5,k=(z+5.6)/Z-.5;
    const span=3.83*r+.061,sq=span*span;
    const xs=Math.max(0,Math.ceil(i-span/X)),xe=Math.min(W-1,Math.floor(i+span/X));
    const ys=Math.max(0,Math.ceil(j-span/Y)),ye=Math.min(H-1,Math.floor(j+span/Y));
    const zs=Math.max(0,Math.ceil(k-span/Z)),ze=Math.min(D-1,Math.floor(k+span/Z));
    const flux=b.flux.add(b.rebound);
    for(let a=zs;a<=ze;a++)for(let c=xs;c<=xe;c++){
      const dx=(c-i)*X,dz=(a-k)*Z;
      if(zone(x+dx,z+dz)!==b.zone)continue;
      const h=dx*dx+dz*dz;
      if(h>=sq)continue;
      for(let s=ys;s<=ye;s++){
        const d=h+((s-j)*Y)**2;
        if(d>=sq)continue;
        const form=(1-d/sq)**2/(1+d/(r*r)),ix=4*(c+W*(s+a*H));
        const loss=b.mask*form;
        const unit=368*form;
        raw[ix]=Math.min(255,raw[ix]+Math.round(flux.x*unit));
        raw[ix+1]=Math.min(255,raw[ix+1]+Math.round(flux.y*unit));
        raw[ix+2]=Math.min(255,raw[ix+2]+Math.round(flux.z*unit));
        raw[ix+3]=Math.min(219,raw[ix+3]+Math.round(loss*204));
        status.occupied++;status.energy+=form*(flux.x+flux.y+flux.z);
      }
    }
  }
  return ()=>{
    count=0;status.occupied=status.energy=0;raw.fill(0);
    scene.userData.street?.(house.time.value);
    for(const {c,body,mask} of coats){
      if(!c.root.visible)continue;
      c.skull.updateWorldMatrix(true,false);
      place(p.set(0,.003,.031).applyMatrix4(c.skull.matrixWorld),mask,.106,.44);
      for(let z of [-.117,.084])place(p.set(0,.202,z).applyMatrix4(c.skull.parent.matrixWorld),body,.137,.445);
    }
    if(yarn?.visible)place(yarn.position,red,.118,.188);
    if(bob){
      bob.updateWorldMatrix(true,false);
      place(p.set(0,-.726,.024).applyMatrix4(bob.matrixWorld),brass,.109,.188);
    }
    const thief=scene.getObjectByName('House mouse');
    if(thief?.visible)place(p.copy(thief.position).add(at.set(0,.045,0)),grey,.078,.267);
    // Fabric carries its colour and light transmission with the hem.
    const push=house.pass.fields.push.value,draft=house.draft.value;
    for(let i=0;i<4;i++){
      const h=push[i],s=i%2?1:-1;
      if(i<2)p.set(.38+s*1.235,.302,-5.119+.107*draft.x+h.z*h.y);
      else p.set(3.318-.107*draft.y-h.z*h.y,.283,3.11+s*1.066);
      place(p,i<2?redCloth:blueCloth,.235,.19);
    }
    const q=roadLight.value;
    if(q.z>0){
      if(q.x===0)p.set(.38-q.y*.094,1.32,-4.77);
      else if(q.x===1)p.set(2.83,1.31,3.11-q.y*.089);
      else p.set(-7.286,1.48,-2.99+q.y*.091);
      place(p,snow,.638,.0,.744*q.z);
    }
    // A second diffuse bounce. Pairs see each other's *incident* result,
    // not an accumulated result, so drawing order cannot feed back.
    for(let i=0;i<count;i++)for(let j=0;j<i;j++){
      const a=deposits[i],b=deposits[j];
      if(a.zone!==b.zone)continue;
      const d=a.p.distanceToSquared(b.p);
      if(d>1.961)continue;
      const k=.764/(d+(a.r+b.r)**2);
      a.rebound.addScaledVector(from.copy(b.flux).multiply(a.colour),k*b.r*b.r);
      b.rebound.addScaledVector(back.copy(a.flux).multiply(b.colour),k*a.r*a.r);
    }
    for(let i=0;i<count;i++)emit(deposits[i]);
    status.count=count;volume.needsUpdate=true;
  };
}
export const mobileGLSL=`
uniform highp sampler3D returns;
uniform float indirectMotion;
uniform vec4 roadLight;
vec4 secondBounce(vec3 p,vec3 n){
  vec3 q=(p+n*.105+vec3(8.2,0.,5.6))/vec3(12.,3.25,11.2);
  return texture(returns,q)*indirectMotion;
}
// Two moving lamps projected through the actual sash and its crossbars.
float headlights(vec3 p,vec3 n){
  if(roadLight.z<=.0)return 0.;
  float zone=p.x< -3.8?2.:p.z>0.?1.:0.;
  if(roadLight.x!=zone)return 0.;
  vec3 local=zone<.5?vec3(p.x-.38,p.y,p.z+5.6):
    zone<1.5?vec3(p.z-3.11,p.y,3.8-p.x):vec3(-p.z-2.99,p.y,p.x+8.2);
  vec3 normal=zone<.5?n:zone<1.5?vec3(n.z,n.y,-n.x):vec3(-n.z,n.y,n.x);
  vec2 size=zone<.5?vec2(2.59,2.075):zone<1.5?vec2(2.24,1.99):vec2(1.88,1.54);
  float mid=zone<.5?1.7925:zone<1.5?1.875:1.96;
  float light=0.;
  for(int i=0;i<2;i++){
    vec3 source=vec3(roadLight.y+(float(i)-.5)*1.04,.51,-6.32-.35*float(i));
    vec3 ray=local-source;
    vec2 through=source.xy+ray.xy*(-source.z/ray.z);
    vec2 uv=(through-vec2(0.,mid))/size+.5;
    vec2 edge=abs(uv-.5);
    vec2 open=smoothstep(vec2(.0),vec2(.078),.5-edge);
    vec2 bar=abs(fract(uv*vec2(zone<.5?6.:4.,4.))-.5);
    vec2 clear=1.-smoothstep(vec2(.277),vec2(.492),bar);
    float window=open.x*open.y*(.21+.79*clear.x*clear.y);
    float mainBeam=ray.x/ray.z-.42*roadLight.w;
    float angle=max(.0,.93-.87*mainBeam*mainBeam);
    light+=window*angle*angle*(.242+.758*max(.0,-dot(normalize(ray),normal)))/(1.+.116*local.z*local.z);
  }
  return light*roadLight.z;
}`;
