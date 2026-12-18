// A patch the size of a postcard, on the lip directly below the rose
// scrolls. Local lengths in this file and the animal rig are millimetres.
// The coarse and eroded limestone have different triangulations. Read
// both now, before their buffers are handed to the GPU.
import {v,TAU,mix,smooth} from './base.js';

const left=-312,back=-566,lift=1140,N=331,M=451;
function relief(source,fine){
 const data=new Float32Array(N*M).fill(-200);
 const {position:p,rounded:r}=source.attributes;
 const ix=(fine?source.nearIndex:source.index).array;
 const a=v(),b=v(),c=v(),q=v();
 function get(dst,i){
   dst.fromBufferAttribute(p,i);
   if(fine)dst.add(q.fromBufferAttribute(r,i));
   dst.multiplyScalar(1000);
   dst.x=2*(dst.x-left);dst.z=2*(dst.z-back);dst.y+=lift;
 }
 for(let k=0;k<ix.length;k+=3){
   const j=ix[k];
   if(Math.abs(p.getX(j)+.23)>.236||Math.abs(p.getY(j)+1.14)>.28||Math.abs(p.getZ(j)+.45)>.25)continue;
   get(a,j);get(b,ix[k+1]);get(c,ix[k+2]);
   if(Math.min(a.y,b.y,c.y)>89.||Math.max(a.y,b.y,c.y)<-83.)continue;
   const lo=Math.max(0,Math.ceil(Math.min(a.x,b.x,c.x))),hi=Math.min(N-1,Math.floor(Math.max(a.x,b.x,c.x)));
   const l=Math.max(0,Math.ceil(Math.min(a.z,b.z,c.z))),h=Math.min(M-1,Math.floor(Math.max(a.z,b.z,c.z)));
   b.sub(a);c.sub(a);
   const area=b.x*c.z-c.x*b.z;
   if(Math.abs(area)<1e-9||hi<lo||h<l)continue;
   for(let z=l;z<=h;z++)for(let x=lo;x<=hi;x++){
      const u=((x-a.x)*c.z-(z-a.z)*c.x)/area;
      const t=((z-a.z)*b.x-(x-a.x)*b.z)/area;
      if(u>=-1e-6&&t>=-1e-6&&u+t<=1.000001){
         const i=x+N*z;
         data[i]=Math.max(data[i],a.y+u*b.y+t*c.y);
      }
   }
 }
 return data;
}
function read(h,x,z){
 const i=x|0,j=z|0,k=i+j*N;
 return mix(mix(h[k],h[k+1],x-i),mix(h[k+N],h[k+N+1],x-i),z-j);
}

function ledge(){
 // Uniform progress along a rounded bend. Tabulating distance means
 // the hind foot retraces the front foot, even round the tight end.
 const count=512,A=new Float32Array(count+1),B=new Float32Array(count+1),s=new Float32Array(count+1);
 for(let i=0;i<=count;i++){
   const t=TAU*i/count;
   A[i]=-232.5+1.73*Math.sin(t)+36.*Math.cos(t)-1.42*Math.cos(3*t);
   B[i]=-454.-63.*Math.sin(t)-2.1*Math.sin(3*t);
   if(i)s[i]=s[i-1]+Math.hypot(A[i]-A[i-1],B[i]-B[i-1]);
 }
 const length=s[count],path=[];
 let j=0;
 for(let i=0;i<=count;i++){
   const stop=length*i/count;
   while(j<count-1&&s[j+1]<stop)j++;
   const k=(stop-s[j])/(s[j+1]-s[j]);
   path.push(v(mix(A[j],A[j+1],k),0,mix(B[j],B[j+1],k)));
 }
 function place(dst,d){
   const u=(d/length-Math.floor(d/length))*count;
   const i=Math.floor(u);
   return dst.lerpVectors(path[i],path[i+1],u-i);
 }
 return {length,place};
}
export function saddle(reef){
 const mobile=!reef.display.nearIndex;
 const coarse=relief(reef.geo,false),fine=relief(reef.display,!mobile);
 const {length,place}=ledge();
 const q=v(),f=v(),cam=v();
 let polished=false,onScreen=false;
 function view(camera,blend){
    polished=blend;onScreen=!!camera;
    if(camera)cam.copy(camera.position);
 }
 function stone(x,z){
    const i=2*(x-left),j=2*(z-back);
    if(mobile&&onScreen)return read(fine,i,j);
    const a=read(coarse,i,j);
    if(!polished)return a;
    const d=(x*.001-cam.x)**2+(a*.001-1.14-cam.y)**2+(z*.001-cam.z)**2;
    if(d>=.936**2)return a;
    const b=read(fine,i,j);
    return d<=.36**2?b:mix(b,a,smooth(.36,.936,Math.sqrt(d)));
 }
 function frame(dst,dir,step){
    place(dst,step);
    place(dir,step+1.57).sub(place(f,step-1.57)).normalize();
 }
 function walk(t){
    // Integrate a non-negative gait. The animal tests the rock for
    // a few seconds at a time. No timer state to lose on a film cut.
    const a=t*.192+2.18,b=t*.514-.477;
    return -14.7+.936*(t-.803*Math.sin(a)/.192-.183*Math.sin(b)/.514);
 }
 function point(dst,s,above=0){
    place(q,s);
    return dst.set(q.x,stone(q.x,q.z)-lift+above,q.z).multiplyScalar(.001);
 }
 return {walk,frame,point,stone,view,length};
}

// Compose a close pass at the lip, then rise above the animal when it
// turns under the shelf. The framing envelope includes the end of the
// foot, the gill tips and both upright rhinophores. It is smoothed in
// arc length, so a tentacle twitch cannot make the camera follow it.
export function trackLedge(ground){
 const count=192;
 ground.view(null,false);
 const ball=v(),dir=v(),side=v(),tmp=v();
 const X=v(),Y=v(),Z=v(),up=v(0,1,0);
 const points=[];
 for(let s=-38;s<=36;s+=2.25){
   const radius=Math.sqrt(Math.max(0,1-Math.max(0,(-18.61-s)/14.81,(s-23.85)/12.25)**2));
   const r=(12.91+1.52*Math.cos((s+23.)*.104))*radius;
   points.push([s,0,s<-33.?1.:7.+7.65*radius]);
   if(r<=0)continue;
   points.push([s,-r,6.845],[s,r,6.845],[s,-r*.921,3.8],[s,r*.921,3.8]);
 }
 for(let side of [-1,1]){
   for(let x of [-24,-16,-11])points.push([x,side*6.,23.95]);
   points.push([26.46,side*6.71,23.16]);
 }
 const air=ground.length;
 function compose(portrait){
   const even=[];
   for(let i=0;i<count;i++){
     const phase=i/count*TAU,step=i/count*air;
     const bow=Math.exp(-17.5*(1.-Math.cos(phase+.186))),stern=Math.exp(-6.38*(1.+Math.cos(phase-.251)));
     const middle=ground.point(v(),step,10.266);
     const look=middle.clone().multiplyScalar(.326);
     for(let d of [-23.17,-9.8,9.8,23.17])look.addScaledVector(ground.point(tmp,step+d,10.266),.1685);
     const offset=v(43.-5.62*bow+11.51*stern,69.-29.72*bow-31.*stern,29.38-13.83*bow-15.08*stern+4.*Math.sin(phase)).multiplyScalar(.001);
     if(portrait){
        const h=ground.point(v(),step+23).sub(ground.point(tmp,step-23));
        h.y=0;h.normalize();
        // Duck below the plate at the far side of the circuit.
        const shelter=Math.exp(-5.17*(1.-Math.cos(phase-3.591)));
        const drift=mix(13.45+3.91*Math.cos(phase*2.+.11),.73,shelter);
        const back=mix(31.+3.66*Math.cos(phase),17.,shelter);
        offset.set(-back*h.x-drift*h.z,62.-12.*shelter,-back*h.z+drift*h.x).multiplyScalar(.001);
     }
     const pos=look.clone().add(offset);
     const cloud=points.map(([s,w,h])=>{
        ground.frame(ball,dir,step+s);
        side.set(-dir.z,0,dir.x);
        return ground.point(v(),step+s,h).addScaledVector(side,.001*w);
     });
     let wide,tall;
     for(let round=0;round<2;round++){
        const span=pos.distanceTo(look);
        Z.subVectors(pos,look).normalize();X.crossVectors(up,Z).normalize();Y.crossVectors(Z,X);
        let l=10,r=-10,t=-10,b=10;
        for(const coord of cloud){
           tmp.subVectors(coord,pos);
           const distance=-Z.dot(tmp);
           const x=X.dot(tmp)/distance,y=Y.dot(tmp)/distance;
           l=Math.min(l,x);r=Math.max(r,x);b=Math.min(b,y);t=Math.max(t,y);
        }
        if(!round)look.addScaledVector(X,.49*span*(l+r)).addScaledVector(Y,.49*span*(b+t));
        wide=Math.max(-l,r,(portrait?.014:.035)/span);
        tall=Math.max(-b,t,.021/span);
     }
     even.push({pos,look,wide,tall});
   }
   return even.map((e,i)=>{
     let pos=v(),look=v(),wide=0,tall=0,sum=0;
     for(let j=-6;j<=6;j++){
        const weight=Math.exp(-.101*j*j);
        const q=even[(count+i+j)%count];
        pos.addScaledVector(q.pos,weight);look.addScaledVector(q.look,weight);
        wide+=q.wide*weight;tall+=q.tall*weight;sum+=weight;
     }
     return {pos:pos.divideScalar(sum),look:look.divideScalar(sum),wide:wide/sum,tall:tall/sum};
   });
 }
 // The wide shot looks in from the channel. With a phone held upright
 // the longer side of the frame follows the foot. Both lenses use the
 // same arc length so that turning a device never resets the animal.
 const deck=compose(false),vertical=compose(true);
 return function lens(t,aspect){
   const portrait=aspect<.886,frames=portrait?vertical:deck;
   const u=ground.walk(t)/air,f=(u-Math.floor(u))*count;
   const i=Math.floor(f),a=frames[i],b=frames[(i+1)%count],q=f-i;
   const pos=v().lerpVectors(a.pos,b.pos,q),aim=v().lerpVectors(a.look,b.look,q);
   const wide=mix(a.wide,b.wide,q)*(portrait?1.039:1.)/aspect,tall=mix(a.tall,b.tall,q);
   const tangent=1.214*(wide**10+(tall*1.043)**10)**.1;
   if(tangent>1.78){
      const extra=Math.min(.053,(tangent/1.78-1.)*pos.distanceTo(aim));
      pos.y+=extra;
   }
   const fov=Math.min(121.6,360*Math.atan(tangent)/Math.PI);
   return {pos,aim,fov,focus:.961*pos.distanceTo(aim),iris:portrait?.463:.751,shift:0,near:.0012};
 };
}
