// Continuous sections through the sole, body wall and overhanging
// mantle. Keep the colour coordinates on the animal as it turns.
// Each live cross-section samples the rock under its own part of
// the foot. Nothing is projected from the camera.
import * as T from 'three';
import {v,PI,TAU,mix,smooth,clamp} from './base.js';

const bulb=(t,c,r)=>Math.exp(-((t-c)**2)/(r*r));
const rounded=(s,low,high,l,r)=>Math.max(0,(low-s)/l,(s-high)/r);
const hi=36.1,lo=-33.42,toe=32.82,tail=-38.18;
export const organs=[[-16.99,0,0],[24.32,4.06,1],[24.03,-4.19,2]];

function makeRows(foot,n,k,start){
 const rows=[],first=foot?tail:lo,last=foot?toe:hi;
 const slices=Array.from({length:k},(_,j)=>{
    const a=j*TAU/k,u=Math.sin(a),c=Math.cos(a),b=Math.abs(u);
    return {u,c,b,r:smooth(.325,.993,b),edge:smooth(.64,.998,b)};
 });
 for(let i=0;i<=n;i++){
    const s=mix(first,last,.5-.5*Math.cos(PI*(.000015+.99997*i/n)));
    const end=foot?rounded(s,-7.38,26,-7.38-tail,6.82):rounded(s,-18.61,23.85,-18.61-lo,hi-23.85);
    const tip=Math.sqrt(Math.max(.0000001,1-end*end));
    const base=foot?(6.17+.63*bulb(s,22,8))*(.551+.449*smooth(tail,-19.,s)):
       12.12+1.727*bulb(s,-19.55,7.7)-1.914*bulb(s,6.95,10.36)+.793*bulb(s,23.4,8.66);
    const width=base*tip;
    const height=foot?(8.+.541*bulb(s,-4.,14.))*(.411+.589*smooth(tail,-16.,s))*tip:
       5.32+2.736*bulb(s,-7.8,18)+1.04*bulb(s,-18.,7.55)+.69*bulb(s,20.,6.);
    const cross=slices.map(({u,c,b,r,edge})=>{
       // A thick central dome thins abruptly into a translucent
       // hem. The free edge wraps around the head and tail.
       const raw=width*u;
       const radius=Math.sqrt(end*end+(tip*u)**2);
       const lip=smooth(.451,.972,radius);
       const hem=base*(1.-radius);
       const arch=foot?0:(1-smooth(.186,.918,radius))*height;
       const down=foot?0:(.621+.546*lip)*tip*c+arch*(c<0?-.566:.434);
       const theta=Math.atan2(raw*.094,(s-1)*.033);
       const wave=.948*Math.sin(.337*s+1.81*u)+.446*Math.sin(.647*s-2.36*u);
       const scallop=.0191*Math.cos(19*theta+.185*s)+.0086*Math.cos(29*theta+u*2.);
       return {u,c,b,r,edge,raw,lip,hem,radius,arch,down,theta,wave,scallop};
    });
    rows.push({s,end,tip,width,height,cross,index:start+i*k});
 }
 return {rows,n,k,foot,start};
}
function join(g,marks,index){
 const {rows,k,n,foot}=g;
 for(let i=0;i<=n;i++){
   const {s,cross,index:head}=rows[i];
   for(let j=0;j<k;j++){
      const {u,c,raw,hem}=cross[j];
      const a=head+j,b=head+(j+1)%k;
      if(i!==n)index.push(a,b,a+k,b,b+k,a+k);
      marks.set([s,foot?u:raw,foot?c:hem,foot?-2.:c],a*4);
   }
 }
 const f=rows[0].index,e=rows[n].index;
 for(let j=1;j<k-1;j++)index.push(f,f+j+1,f+j,e,e+j,e+j+1);
}
function smoothNormals(g,x,n){
 const {rows,k,n:m}=g;
 for(let i=0;i<=m;i++){
   const h=rows[i].index;
   if(i===0||i===m){
      // The last section closes to a point. Its opposite vertices
      // can quantise to the same float. Orient that cap along the
      // spine instead of taking a cross product of coincident edges.
      const to=i===0?2:m-2;
      let dx=0,dy=0,dz=0;
      for(let j=0;j<k;j++){
         const p=3*(h+j),q=3*(rows[to].index+j);
         dx+=x[p]-x[q];dy+=x[p+1]-x[q+1];dz+=x[p+2]-x[q+2];
      }
      const inv=1/Math.max(1e-10,Math.hypot(dx,dy,dz));
      for(let j=0;j<k;j++){
         const p=3*(h+j);
         n[p]=dx*inv;n[p+1]=dy*inv;n[p+2]=dz*inv;
      }
      continue;
   }
   for(let j=0;j<k;j++){
      const a=(h+(j+k-1)%k)*3,b=(h+(j+1)%k)*3,q=(h+j)*3;
      const c=q-(i===0?0:3*k),d=q+(i===m?0:3*k);
      const ax=x[b]-x[a],ay=x[b+1]-x[a+1],az=x[b+2]-x[a+2];
      const bx=x[d]-x[c],by=x[d+1]-x[c+1],bz=x[d+2]-x[c+2];
      const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
      const r=1/Math.sqrt(Math.max(1e-36,nx*nx+ny*ny+nz*nz));
      n[q]=nx*r;n[q+1]=ny*r;n[q+2]=nz*r;
   }
 }
}

// Locate the tops of the three pockets on the moving mantle. The
// tentacles use the same interpolation regardless of lens or resolution.
function root(g,s,z){
 const {rows,k}=g;
 let i=0;
 while(rows[i+1].s<s)i++;
 const a=(s-rows[i].s)/(rows[i+1].s-rows[i].s);
 const width=mix(rows[i].width,rows[i+1].width,a);
 const angle=k*Math.asin(clamp(z/width,-1,1))/TAU;
 const j=Math.floor(angle),b=angle-j;
 const l=rows[i].index+(j+k)%k,h=rows[i].index+(j+1+k)%k;
 const tmp=v(),end=v();
 return function read(out,arr){
   out.fromArray(arr,3*l).lerp(tmp.fromArray(arr,3*h),b);
   end.fromArray(arr,3*(l+k)).lerp(tmp.fromArray(arr,3*(h+k)),b);
   return out.lerp(end,a);
 };
}

export function skirt(ledge,near){
 const sole=makeRows(true,near?81:22,near?44:12,0);
 const mantle=makeRows(false,near?136:34,near?80:24,(sole.n+1)*sole.k);
 const count=mantle.start+(mantle.n+1)*mantle.k;
 const marks=new Float32Array(4*count),pos=new Float32Array(3*count),nor=new Float32Array(3*count),tri=[];
 for(const g of [sole,mantle])join(g,marks,tri);
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(pos,3).setUsage(T.DynamicDrawUsage));
 geometry.setAttribute('normal',new T.BufferAttribute(nor,3).setUsage(T.DynamicDrawUsage));
 geometry.setAttribute('dye',new T.BufferAttribute(marks,4));
 geometry.setIndex(tri);
 geometry.boundingSphere=new T.Sphere(v(),.055);
 const roots=organs.map(([s,z])=>root(mantle,s,z));
 const p=v(),f=v(),r=v(),l=v();
 const ground=ledge.stone;
 function form(g,step,t,startle){
   for(const row of g.rows){
      const {s,end,tip,width,height,cross,index}=row;
      const head=smooth(9,35.61,s),back=smooth(-11,-32.6,s);
      const wave=s*.573-t*2.97;
      const ripple=Math.sin(wave);
      const span=step+s+.213*ripple*(g.foot?1:.34)-startle*2.33*head;
      ledge.frame(p,f,span);
      const ux=-f.z,uz=f.x;
      // Advance along the rim in short searching sweeps. The lower
      // edge of the foot follows every facet underneath those sweeps.
      const sniff=Math.sin(.946*t)+.548*Math.sin(1.913*t-.81);
      const steer=(1.-.839*startle)*head*(.499*sniff+.761*Math.sin(t*.601-.49));
      const x=p.x+ux*steer,z=p.z+uz*steer;
      const here=ground(x,z);
      const ahead=ground(x+5.4*f.x,z+5.4*f.z),behind=ground(x-5.4*f.x,z-5.4*f.z);
      const a=ground(x-6.34*ux,z-6.34*uz),b=ground(x+6.34*ux,z+6.34*uz);
      const mean=.288*here+.197*(ahead+behind)+.159*(a+b);
      const lean=(b-a)/12.68;
      const swell=.259*Math.sin(.817*t+.089*s)+.17*Math.sin(1.318*t-.063*s);
      const feel=head*(.71+.592*sniff)*smooth(0.,1.,1.-startle);
      const crease=1.-.047*startle+.0121*Math.cos(.977*t+s*.28);
      const edgeHeight=7.11+swell+feel+back*.731-1.27*startle;
      const bend=.379*Math.sin(.20*s-1.034*t)+.294*Math.sin(.407*s-.714*t);
      for(let j=0;j<g.k;j++){
         const {u,c,r,raw,lip,arch,down,theta,wave:fold,scallop}=cross[j];
         let w,y,shift=0;
         if(g.foot){
            // A shallow pedal wave runs along the exposed sole.
            const wavelet=.191*ripple;
            w=raw*(1.+.0128*ripple-.071*smooth(-.833,-.187,c)+.024*Math.sin(1.32*t-.42*s)*r);
            const at=ground(x+w*ux,z+w*uz);
            const pad=mean+.89*w*lean;
            const edge=.647+.16*ripple;
            const depth=clamp((c+.372)/1.372,0,1);
            const crown=(height+wavelet*tip)*(1.-.192*startle);
            y=mix(at-.282,pad+crown,smooth(-.36,1.,c))+(edge*tip)*r+.447*tip*depth;
         }else{
            const flex=Math.sin(1.073*t+.237*s+u*1.47)+.321*Math.sin(1.908*t-.324*s+2.71*u);
            const pleat=tip*(.943*fold+.548*flex)+.384*Math.sin(8.*theta-t*.738);
            w=raw*(crease+lip*(.069*pleat+scallop));
            shift=lip*(.273*pleat+.41*bend)*(head-back);
            const floor=mean+lean*w*.882;
            const dome=.566*arch+down;
            const lift=lip*(pleat*1.477+.392*scallop+bend*.926+1.372*Math.sin(5.*theta+t*.987)-.762*Math.cos(.333*s+u*2.+.671*t));
            y=floor+edgeHeight+lift+dome*(1.-.112*startle);
            if(lip>.16)y=Math.max(y,ground(x+w*ux,z+w*uz)+.854+.433*(1.+c*tip));
         }
         const a=3*(index+j);
         pos[a]=(x+w*ux+shift*f.x)*.001;
         pos[a+1]=y*.001-1.14;
         pos[a+2]=(z+w*uz+shift*f.z)*.001;
      }
   }
   smoothNormals(g,pos,nor);
 }
 function update(t,step,startle,anchors){
    form(sole,step,t,startle);form(mantle,step,t,startle);
    geometry.attributes.position.needsUpdate=geometry.attributes.normal.needsUpdate=true;
    ledge.point(geometry.boundingSphere.center,step,9.);
    for(const [s,,i] of organs){
       const {pos:p0,up,along,side}=anchors[i];
       const read=roots[i];
       read(p0,pos);read(up,nor).normalize().lerp(l.set(0,1,0),i?.62:.32).normalize();
       ledge.point(r,step+s+5).sub(ledge.point(l,step+s-5));
       along.copy(r).projectOnPlane(up).normalize();
       side.crossVectors(along,up).normalize();
    }
 }
 return {geometry,update,sole,mantle};
}
