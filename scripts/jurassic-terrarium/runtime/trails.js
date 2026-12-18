// Game trails: where the animals keep walking the planting is pressed flat and the ground wears bare.
// A low-resolution trample map over the whole case: every walking animal presses into it round its
// body (the heavy ones harder); it recovers slowly, over minutes, so a route used again and again
// becomes a trail and an abandoned one grows back. Weatherglass's grass and ground read it through the
// shared uniform uJtTrample (patched in by build-page.mjs); the planted ferns read it too (flora.js).
import { DataTexture, RGBAFormat, UnsignedByteType, LinearFilter } from 'three';

const NX = 144, NZ = 64;
const OFF = new URLSearchParams(location.search).get('trails') === '0'; // for comparison

export class Trails {
  constructor(mod) {
    this.mod = mod;
    this.ctx = mod.ctx;
    this.v = new Float32Array(NX * NZ);
    this.swayX = new Float32Array(NX*NZ);
    this.swayZ = new Float32Array(NX*NZ);
    this.data = new Uint8Array(NX * NZ * 4);
    this.tex = new DataTexture(this.data, NX, NZ, RGBAFormat, UnsignedByteType);
    this.tex.magFilter = this.tex.minFilter = LinearFilter;
    this.tex.needsUpdate = true;
    const U = this.ctx.uniforms;
    if (U?.uJtTrample) U.uJtTrample.value = this.tex;
    this.acc = 0;
  }

  // world xz to the map's cells (the same frame as Weatherglass's fields: the whole case)
  cell(x, z) {
    const b = this.ctx.box;
    return [((x + b.halfW) / (2 * b.halfW)) * NX - 0.5, ((z + b.halfD) / (2 * b.halfD)) * NZ - 0.5];
  }

  // Red is lasting trail wear. Green and blue are a short-lived lateral
  // bend, with the magnitude in alpha. Grass, rushes and their seedheads
  // can all lean away from a passing animal using the same four bytes.
  update(dt) {
    if(OFF)return;
    this.acc+=dt;
    if(this.acc<.051)return;
    const t=this.acc;this.acc=0;
    const {v,swayX,swayZ,data,ctx}=this, box=ctx.box;
    const sx=NX/(box.halfW*2),sz=NZ/(box.halfD*2);
    const keep=Math.exp(-t/240),recover=Math.exp(-t*3.5), response=1-Math.exp(-t*16);
    for(let i=0;i<v.length;i++){
      v[i]*=keep;swayX[i]*=recover;swayZ[i]*=recover;
    }
    for(const d of this.mod.walkers||[]){
      if(!d.root.visible||d.swimming)continue;
      const size=d.k*d.grow;
      const r=Math.max(.054,(d.sp.bodyR??.12)*size*1.15);
      const amt=d.speed>.02?t*.32*Math.min(1.6,d.feet?.weight||1):0;
      const f=Math.sin(d.heading),g=Math.cos(d.heading);
      // The chest starts a parting in front. Pressure to either side is
      // greatest near the legs and decays gently beyond the shoulders.
      for(let b=0;b<2;b++){
        const u=b?d.length*d.grow*.22:0, reach=r*1.48+.094;
        const cx=(d.pos.x+f*u+box.halfW)*sx-.5,cz=(d.pos.z+g*u+box.halfD)*sz-.5;
        const lo=Math.max(0,Math.floor(cx-reach*sx)),hi=Math.min(NX-1,Math.ceil(cx+reach*sx));
        for(let z=Math.max(0,Math.floor(cz-reach*sz));z<=Math.min(NZ-1,Math.ceil(cz+reach*sz));z++){
          for(let x=lo;x<=hi;x++){
            const dx=(x-cx)/sx,dz=(z-cz)/sz,dist2=dx*dx+dz*dz;
            if(dist2>=reach*reach)continue;
            const k=z*NX+x;
            if(!b&&dist2<r*r)v[k]=Math.min(1,v[k]+amt*(1-dist2/(r*r)));
            const force=Math.min(1,(1-dist2/(reach*reach))*1.38)*Math.min(1,.19+size*1.21);
            const sweep=Math.min(1,d.speed*2.5)*.38;
            const xdir=dx/Math.max(.034,Math.sqrt(dist2))+sweep*f;
            const zdir=dz/Math.max(.034,Math.sqrt(dist2))+sweep*g;
            swayX[k]+=(xdir*force-swayX[k])*response;
            swayZ[k]+=(zdir*force-swayZ[k])*response;
          }
        }
      }
    }
    for(let i=0;i<v.length;i++){
      const n=i*4;
      data[n]=Math.round(v[i]*255);
      const a=swayX[i]*swayX[i]+swayZ[i]*swayZ[i];
      if(a<.00021){
        data[n+1]=data[n+2]=128;data[n+3]=0;
        swayX[i]=swayZ[i]=0;
      }else{
        const len=Math.sqrt(a);
        data[n+1]=Math.round((.5+swayX[i]/len*.5)*255);
        data[n+2]=Math.round((.5+swayZ[i]/len*.5)*255);
        data[n+3]=Math.round(Math.min(1,len)*255);
      }
    }
    this.tex.needsUpdate=true;
  }

  at(x, z) {
    const [cx, cz] = this.cell(x, z), xi = Math.round(cx), zi = Math.round(cz);
    return xi < 0 || zi < 0 || xi >= NX || zi >= NZ ? 0 : this.v[zi * NX + xi];
  }
}
