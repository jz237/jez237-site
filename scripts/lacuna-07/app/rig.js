import {T,V,PI,TAU,sin,cos,wrap,bell,clamp,smooth,mix,floor} from './core.js'
export const SEAM=.43, BROW=1.44, H=256
// A periodic moving material frame. All attachments live at (arc, winding, thickness), including the scan.
// One row each: centreline, principal breadth, binormal. W stores tension, wave and flow.
export class Ribbon{
 constructor(){
  this.data=new Float32Array(H*3*4)
  this.texture=new T.DataTexture(this.data,H,3,T.RGBAFormat,T.FloatType)
  this.texture.wrapS=T.RepeatWrapping
 }
 update(s){
  let {t,bodyAngle:yaw,ev,startle,lean,heave,stress,still}=s
  let sy=sin(yaw),cy=cos(yaw),D=this.data
  for(let i=0;i<H;i++){
   let a=i*TAU/H,x=cos(a),y=sin(a),j=wrap(a-SEAM)
   let local=bell(j,0,.84),p=s.beats[0]*bell(wrap(a-2.10),0,.38)+s.beats[1]*bell(wrap(a-3.02),0,.4)+s.beats[2]*bell(wrap(a-4.12),0,.46)
   let wave=bell(Math.abs(wrap(a-s.touchA))-s.age*1.56,0,.168)*s.pressure
   const j0=i>>2,j1=(j0+1)%64
   const dent=s.spring?mix(s.spring[j0],s.spring[j1],(i&3)*.25)*(1.-s.flatten):0
   wave+=dent
   let cuff=smooth(0,1,clamp(ev*1.34-(.5-.5*cos(j))*.34))
   let roll=sin(PI*cuff),anchor=1.-.72*bell(wrap(a-4.46),0,.95)
   let motion=.014*sin(t*.84-2*a)+.009*sin(t*.57+a*3+.8)+.004*sin(7*a-t*1.1)
   let R=.462+.047*sin(2*a)+.036*cos(3*a+.66)+motion+.036*stress*cos(3*a+t*.71)
   R-=startle*.068+heave*.026+wave*.031+roll*local*.092
   let dx=.84*x*R-.099*y+.055*sin(2*a)+.018*sin(t*.416)
   let dy=1.105*y*R+.054*cos(a*2)+.017*sin(t*.68+a)+.046*heave*anchor
   let dz=(.16*sin(a*2+.55)+.083*cos(3*a)+.025*sin(t*.65-a))* (1.-1.64*cuff)+.12*roll*anchor+.066*heave*local+.05*stress*cos(4*a)
   dz+=lean+wave*.038+still*.022*local
   dz-=dent*.148*sin(s.pinB??1.44)
   dx-=dent*.103*cos(s.pinB??1.44)*x;dy-=dent*.103*cos(s.pinB??1.44)*y
   let breadth=.155+.039*cos(3*a+.85)+.022*sin(a)+.018*sin(2*a+.2)+.006*cos(a*7.0)
   breadth*=1.+p*.065+.025*sin(t*.92-a*2)+wave*.051+local*(s.blister*.058+s.inflate*.125)+s.startle*.14
   breadth*=1.-dent*.193
   let alpha=PI*cuff+dent*.17+.31*cos(a*2+.75)+.105*sin(3*a-.79*t)+.13*heave*local
   let ca=cos(alpha),sa=sin(alpha)
   let rx=(.89*x+.14*y),ry=y+.12*x,sc=breadth*(1.-.37*roll*anchor)
   let ax=rx*ca*sc,ay=ry*ca*sc,az=breadth*sa*.91
   let bx=-rx*sa*sc,by=-ry*sa*sc,bz=breadth*(.80+.11*sin(3*a)+.34*roll)*ca
   let spread=s.flatten||0
   if(spread>0){
     let wallAngle=a-SEAM
     let X=.804*sin(wallAngle),Z=.804*cos(wallAngle)
     dx=mix(dx,X*cy-Z*sy,spread);dy=mix(dy,.21*sin(2*a+t*.41),spread);dz=mix(dz,Z*cy+X*sy,spread)
     ax*=1.-spread*.93;ay=mix(ay,.261,spread);az*=1.-spread*.94
     bx*=1.-spread*.956;by*=1.-spread*.96;bz*=1.-spread*.954
   }
   let k=4*i
   D[k]=dx*cy+dz*sy;D[k+1]=dy;D[k+2]=dz*cy-dx*sy;D[k+3]=p+wave
   k+=H*4;D[k]=ax*cy+az*sy;D[k+1]=ay;D[k+2]=az*cy-ax*sy;D[k+3]=roll
   k+=H*4;D[k]=bx*cy+bz*sy;D[k+1]=by;D[k+2]=bz*cy-bx*sy;D[k+3]=wave
  }
  this.texture.needsUpdate=true
 }
 at(a,b,r=1,out=V()){
   let u=a/TAU*H,f=u-floor(u),i=floor(u)&255,j=(i+1)&255,D=this.data,e=H*4,A=r*cos(b),B=r*sin(b)
   for(let k=0;k<3;k++){
    let x=i*4+k,y=j*4+k;out.setComponent(k,mix(D[x]+A*D[x+e]+B*D[x+e+e],D[y]+A*D[y+e]+B*D[y+e+e],f))
   }
   return out
 }
 basis(a,b,r){
   let p=this.at(a,b,r),y=this.at(a+.004,b,r).sub(this.at(a-.004,b,r)).normalize(),z=p.clone().sub(this.at(a,b,0)).normalize()
   let x=V().crossVectors(y,z).normalize();z.crossVectors(x,y).normalize()
   return {x,y,z,p}
 }
}
export const rigShader=`
uniform highp sampler2D rig;
uniform float recoil,stretch,still;
vec4 frame(float a,int layer){
 float t=fract(a/tau)*256.;int i=int(t);
 return mix(texelFetch(rig,ivec2(i,layer),0),texelFetch(rig,ivec2((i+1)%256,layer),0),fract(t));
}
vec3 bindPoint(vec3 p,float free){
 vec4 center=frame(p.x,0),A=frame(p.x,1),B=frame(p.x,2);
 float a=p.x,b=p.y,r=p.z;
 float drift=sin(4.*a-time*1.45+free*2.)+.39*sin(a*7.+time*.67-free*4.);
 float follow=frame(a-free*.15,2).w;
 float spring=frame(a-.29*free,2).w-frame(a+.18*free,2).w;
 b+=.126*spring*free;
 b+=free*(.092*drift+.24*follow+.16*recoil);
 r+=free*(.056*sin(a*5.+time*1.1+free)+.12*follow);
 return center.xyz+r*(cos(b)*A.xyz+sin(b)*B.xyz);
}
`
