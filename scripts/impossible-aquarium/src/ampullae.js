// Solve the little cushions of the host at the bottom of the west
// wall. Contact is local to the animal. The curve given to the shader
// is determined by the tide and the visitors, even in a still photo.
import * as T from 'three';
import {shelter} from './occlusion.js';
import {v,mix,smooth,clamp,unit} from './base.js';

const sections=14,stride=sections+1;
export function suspend(U){
 U.cushion=unit(null);
 U.shelter=unit(null);
 U.shelterDepth=unit(0);
 U.contactDetail=unit(0);
}

// Sample each actual centreline and its radius from the highest mesh
// level. All five meshes keep the same indices for surviving tentacles.
function sectionsOf(crowns,crown){
 const {tissue,cord,gauze}=crowns.levels[4].m.geometry.attributes;
 const samples=[],rings=crown.stems.map(()=>[]);
 for(let j=0;j<tissue.count;j++){
    if(tissue.getX(j)!==2)continue;
    const index=gauze.getW(j),r=rings[index];
    if(!r||r.at(-1)?.t===tissue.getY(j))continue;
    r.push({t:tissue.getY(j),radius:gauze.getZ(j),p:v().fromBufferAttribute(cord,j)});
 }
 for(let j=0;j<rings.length;j++){
   const a=rings[j],{seed,flex}=crown.stems[j];
   let i=0;
   for(let m=0;m<=sections;m++){
      const h=m/sections;
      while(i<a.length-2&&a[i+1].t<h)i++;
      const x=a[i],y=a[i+1],u=(h-x.t)/(y.t-x.t);
      const radius=mix(x.radius,y.radius,u)*crown.scale;
      const tip=v().lerpVectors(x.p,y.p,u);
      samples.push({h,tip,seed,flex,radius:m===sections?Math.max(.003,radius):radius});
   }
 }
 return samples;
}

export function cushions(w,crowns,choice,meal){
 const {U}=w,{crown}=meal.state;
 const m=crown.stems.length,n=m*stride;
 const samples=sectionsOf(crowns,crown);
 const cover=shelter(m,stride,U);
 const floats=k=>new Float32Array(k);
 const packed=floats(n*4),texture=new T.DataTexture(packed,stride,m,T.RGBAFormat,T.FloatType);
 texture.minFilter=T.NearestFilter;texture.magFilter=T.NearestFilter;
 texture.generateMipmaps=false;texture.needsUpdate=true;
 U.cushion.value=texture;
 const x=floats(n),y=floats(n),z=floats(n),restX=floats(n),restY=floats(n),restZ=floats(n);
 const reach=floats(n),rest=floats(n),weight=floats(n),length=floats(n),compression=floats(n);
 const curve=floats(n),axis=v();
 const x0=floats(m),y0=floats(m),z0=floats(m),x1=floats(m),y1=floats(m),z1=floats(m);
 const from=new Uint16Array(m*m),to=new Uint16Array(m*m);
 const metrics={pairs:0,press:0};
 for(let i=0;i<n;i++){
    const {radius,h,tip}=samples[i];rest[i]=radius;
    if(i%stride)length[i]=tip.distanceTo(samples[i-1].tip)*crown.scale;
    curve[i]=smooth(.026,.451,h);
 }
 function ready(t){
    crown.cycle(t,U.day.value,U.surge.value,U.hearth.value.w);
    const hold=U.cradle.value.w;
    for(let j=0;j<m;j++){
       let digit;
       if(hold>.0){
         const {seed}=samples[j*stride];
         digit=U.reaching.value.find(a=>Math.abs(a.w-seed)<.000002);
       }
       const end=(j+1)*stride;
       const normal=w.hosts.normal;
       const reachIn=digit?Math.max(0,-normal.dot(digit)):0;
       const fold=smooth(.019,.126,reachIn);
       for(let i=j*stride;i<end;i++){
          const part=samples[i],{h}=part;
          crown.tip(axis,part,t,h);
          const lock=digit?mix(smooth(.21,.993,h),h*h,fold):0;
          if(digit){
            const bow=.183*fold*reachIn*Math.sin(h*Math.PI);
            axis.x+=digit.x*lock+normal.x*bow;
            axis.y+=digit.y*lock+normal.y*bow;
            axis.z+=digit.z*lock+normal.z*bow;
          }
          const held=hold*lock;
          const pinned=digit===U.reaching.value[0]&&!meal.state.missed?1.:.521;
          weight[i]=curve[i]*(1.-pinned*held*held*held);
          x[i]=restX[i]=axis.x;y[i]=restY[i]=axis.y;z[i]=restZ[i]=axis.z;
          compression[i]=0;
          reach[i]=rest[i]*(1.-.088*held);
       }
    }
 }
 // First part the tentacles around the curved flanks. As the fish
 // lowers its mouth the tips carrying food have priority at the lips.
 const cushionX=floats(2*n),cushionY=floats(2*n),cushionZ=floats(2*n),under=floats(2*n),push=floats(2*n);
 const active=new Uint16Array(2*n);let count=0;
 function drift(){
    const {x:a,y:b,z:c}=w.hosts.normal;
    count=0;
    for(let k=0;k<4;k+=2){
       const end=U.companions.value[k+1],nose=U.companions.value[k];
       const dx=nose.x-end.x,dy=nose.y-end.y,dz=nose.z-end.z;
       const inv=1/Math.max(1.e-7,dx*dx+dy*dy+dz*dz);
       for(let group=0;group<m;group++){
          // Use one supporting plane for the entire soft arm. Each
          // section can slide along it. The direction cannot flip when
          // the crossing flank is exactly over a swollen tip.
          const first=group*stride,last=first+sections;
          let dist=1,sx=0,sy=0,sz=0,sum=0;
          for(let i=first+3;i<=last;i++){
             const u=x[i]-end.x,v=y[i]-end.y,s=z[i]-end.z;
             const h=clamp((dx*u+dy*v+dz*s)*inv,0,1);
             const l=u-dx*h,q=v-dy*h,w=s-dz*h;
             const d=Math.sqrt(l*l+q*q+w*w);
             const gap=d-end.w-(nose.w-end.w)*h-reach[i];
             dist=Math.min(dist,gap);
             const mass=1./(.00022+d*d);
             sx+=mass*l;sy+=mass*q;sz+=mass*w;sum+=mass;
          }
          if(dist>.046)continue;
          const down=Math.max(0,sx*a+sy*b+sz*c+.025*sum);
          sx-=a*down;sy-=b*down;sz-=c*down;
          const den=1./Math.sqrt(sx*sx+sy*sy+sz*sz);
          const nx=sx*den,ny=sy*den,nz=sz*den;
          const support=Math.max(end.w+end.x*nx+end.y*ny+end.z*nz,
             nose.w+nose.x*nx+nose.y*ny+nose.z*nz);
          const scale=1.-smooth(.0015,.046,dist);
          for(let i=first+1;i<=last;i++){
             const d=support+reach[i]+.003-x[i]*nx-y[i]*ny-z[i]*nz;
             if(d< -.044)continue;
             const j=count++;
             active[j]=i;
             cushionX[j]=nx;cushionY[j]=ny;cushionZ[j]=nz;
             under[j]=support+reach[i]+.003-Math.max(.0,d)*(1.-scale);
             push[j]=.797*weight[i]*scale;
          }
       }
    }
 }
 function avoid(){
    for(let j=0;j<count;j++){
       const i=active[j],nx=cushionX[j],ny=cushionY[j],nz=cushionZ[j];
       const h=(under[j]-x[i]*nx-y[i]*ny-z[i]*nz)*push[j];
       if(h<=.0)continue;
       x[i]+=nx*h;y[i]+=ny*h;z[i]+=nz*h;
    }
 }
 function candidates(){
    // Cull at the whole-finger level before testing neighbours.
    let count=0;
    for(let j=0;j<m;j++){
       let l=10,b=10,f=10,r=-10,t=-10,a=-10;
       for(let i=j*stride,end=i+stride;i<end;i++){
         const q=reach[i]+.009;
         l=Math.min(l,x[i]-q);b=Math.min(b,y[i]-q);f=Math.min(f,z[i]-q);
         r=Math.max(r,x[i]+q);t=Math.max(t,y[i]+q);a=Math.max(a,z[i]+q);
       }
       x0[j]=l;y0[j]=b;z0[j]=f;x1[j]=r;y1[j]=t;z1[j]=a;
       for(let h=0;h<j;h++){
          if(l>x1[h]||b>y1[h]||f>z1[h]||r<x0[h]||t<y0[h]||a<z0[h])continue;
          from[count]=h*stride;to[count++]=j*stride;
       }
    }
    metrics.pairs=count;
    return count;
 }
 function contacts(total){
   for(let pair=0;pair<total;pair++){
      const i0=from[pair],j0=to[pair],arm=j0/stride;
      const ax=x[i0]-x[j0],ay=y[i0]-y[j0],az=z[i0]-z[j0];
      const inv=1./Math.sqrt(ax*ax+ay*ay+az*az+1.e-9);
      for(let i=i0+2;i<i0+stride;i++){
         const r=reach[i],u=x[i],v=y[i],w=z[i];
         if(u+r<x0[arm]||v+r<y0[arm]||w+r<z0[arm]||
            u-r>x1[arm]||v-r>y1[arm]||w-r>z1[arm])continue;
         for(let j=j0+2;j<j0+stride;j++){
            const l=reach[j]+r+.00081,dx=x[i]-x[j];
            if(dx>l||dx< -l)continue;
            const dy=y[i]-y[j],dz=z[i]-z[j],square=dx*dx+dy*dy+dz*dz;
            if(square>=l*l)continue;
            const gap=Math.sqrt(Math.max(square,1.e-7));
            const g=smooth(.221,.954,gap/l);
            const p=.623*(l-gap)/(.156+weight[i]+weight[j]);
            const s=p*weight[i],t=p*weight[j];
            const a=(1.-g)*inv,b=g/gap;
            const nx=ax*a+dx*b,ny=ay*a+dy*b,nz=az*a+dz*b;
            x[i]+=nx*s;y[i]+=ny*s;z[i]+=nz*s;
            x[j]-=nx*t;y[j]-=ny*t;z[j]-=nz*t;
            const flatten=(l-gap)/l;
            compression[i]=Math.max(compression[i],flatten);
            compression[j]=Math.max(compression[j],flatten);
         }
      }
   }
 }
 function bend(){
   // Restore length along the arm and transmit the displacement to
   // adjacent sections. The foot stays planted and the bulb can yield.
   for(let j=0;j<m;j++){
      const start=j*stride,end=start+sections;
      for(let i=start+1;i<=end;i++){
         const p=i-1;
         const dx=x[i]-x[p],dy=y[i]-y[p],dz=z[i]-z[p];
         const d=Math.sqrt(dx*dx+dy*dy+dz*dz+1.e-9);
         const f=.821/(.045+weight[p]+weight[i]);
         const s=f*weight[i],t=f*weight[p];
         const scale=Math.min(.47,Math.max(.0,(d-length[i])/d));
         const ux=dx*scale,uy=dy*scale,uz=dz*scale;
         x[i]-=ux*s;y[i]-=uy*s;z[i]-=uz*s;
         x[p]+=ux*t;y[p]+=uy*t;z[p]+=uz*t;
         // In compression favour the original direction. Pushing a
         // shortened link out along its current direction can abruptly
         // buckle a strand from one side of a passing fish to the other.
         const u=weight[i],v=weight[p];
         const a=restX[i]-restX[p]-dx,b=restY[i]-restY[p]-dy,c=restZ[i]-restZ[p]-dz;
         const hold=.491*(1.-smooth(.14,.892,d/length[i]))/(.01+u+v);
         x[i]+=a*hold*u;y[i]+=b*hold*u;z[i]+=c*hold*u;
         x[p]-=a*hold*v;y[p]-=b*hold*v;z[p]-=c*hold*v;
      }
      for(let i=start+1;i<end;i++){
         const p=i-1,q=i+1;
         const f=.359*weight[i];
         x[i]+=f*(x[q]+x[p]-2.*x[i]-.69*(restX[q]+restX[p]-2.*restX[i]));
         y[i]+=f*(y[q]+y[p]-2.*y[i]-.69*(restY[q]+restY[p]-2.*restY[i]));
         z[i]+=f*(z[q]+z[p]-2.*z[i]-.69*(restZ[q]+restZ[p]-2.*restZ[i]));
      }
   }
 }
 // A soft tip recovers its radius more slowly than the water moves
 // between two touching arms. Re-seed on a seek or a new close-up.
 const pressure=floats(n);
 let previous=-100;
 function solve(t,steps=5,shade=true){
    const elapsed=t-previous;previous=t;
    const retain=elapsed>=0&&elapsed<.18?Math.exp(-elapsed*8.3):0;
    ready(t);drift();avoid();
    const total=candidates();
    for(let k=0;k<steps;k++){
       contacts(total);bend();avoid();
    }
    let occupied=0;
    for(let i=0;i<n;i++){
       const j=4*i;
       const soft=compression[i];
       const squeeze=i%stride===0||i%stride===sections?soft:
           .52*soft+.24*(compression[i+1]+compression[i-1]);
       packed[j]=x[i];packed[j+1]=y[i];packed[j+2]=z[i];
       pressure[i]=Math.max(squeeze,pressure[i]*retain);
       packed[j+3]=1.-Math.min(.277,pressure[i]*.39);
       if(soft>.01)occupied++;
    }
    metrics.press=occupied;
    texture.needsUpdate=true;
    if(shade)cover.apply(packed,rest);
 }
 // Exercise the high-resolution contact and light kernels ahead of the
 // first close-up. Skip the work if this animal is already on screen.
 let preparations=0,lastPrep=-100;
 function prepare(){
    const t=U.time.value;
    if(preparations>=8||U.contactDetail.value>0)return false;
    if(Math.abs(t-lastPrep)<.43)return true;
    ++preparations;lastPrep=t;
    solve(t,preparations<3?1:5,true);
    previous=-100;return preparations<8;
 }
 function detail(cam,secondary){
    U.contactDetail.value=U.shelterDepth.value=0;
    if(secondary||!cam||cam.position.distanceToSquared(w.hosts.root)>9.)return;
    const visible=crowns.levels.some(({ids,m})=>m.count>0&&ids.subarray(0,m.count).indexOf(choice)>=0);
    if(!visible)return;
    const distance=cam.position.distanceTo(w.hosts.root);
    U.contactDetail.value=1.-smooth(1.71,2.995,distance);
    U.shelterDepth.value=1.-smooth(1.054,1.67,distance);
    solve(U.time.value,5,U.shelterDepth.value>0);
 }
 return {solve,prepare,detail,cover,metrics,samples,weight,x,y,z,restX,restY,restZ,rest,length,packed,sections,stride};
}
