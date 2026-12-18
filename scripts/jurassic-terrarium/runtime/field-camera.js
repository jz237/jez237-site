// Shared sight lines for the field guide and the film director. Use the live skeleton for
// framing, and cheap proxies for obstructions. A raycast against the whole forest every
// time a shot is proposed can easily cost more than the frame.
import { Vector3, MathUtils, Box3 } from 'three';
import { Horizon } from './horizon.js';

const turn = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
const { clamp } = MathUtils;
const closer = (a, b) => b + turn(a, b);
const from = new Vector3(), to = new Vector3(), temp = new Vector3();

export class FieldCamera {
  constructor(mod) {
    this.mod = mod;
    this.ctx = mod.ctx;
    const { cameraRig: rig, camera, modules } = this.ctx;
    this.rig = rig;
    this.motion = matchMedia('(prefers-reduced-motion: reduce)');
    this.caseFit = rig.fit;
    this.casePose = { ...rig.goal, target: rig.goalTarget.clone() };
    this.mode = 'case';
    this.focus = new Vector3();
    this.leaves = mod.flora.viewClear;
    this.clearance = 0;
    this.blockers = [];
    for (const t of mod.trunks) {
      const h = (t.crownY - t.y0) || 0;
      const top = t.top ?? t.y0 + h / (t.kind === 'cabin' ? 1 : .30);
      this.blockers.push({ x:t.x, z:t.z, y:t.y0, top, r:t.r + .035,
        crown:t.leafY ?? t.crownY, width:t.kind === 'cabin' ? t.r : Math.min(.85, (top-t.y0)*.32) });
    }
    for (const r of [...(mod.rocks?.obstacles || []),...(mod.ground?.obstacles || []),
                     ...(modules.terrain?.rocks || [])]) {
      if(!r.r || r.r<.07) continue;
      const ground = this.ctx.terrain.height(r.x,r.z);
      this.blockers.push({ x:r.x,z:r.z,y:ground-.15,top:ground+Math.max(.21,r.r*1.45),r:r.r+.045,crown:99,width:0 });
    }
    const update = rig.update.bind(rig);
    rig.update = (dt) => {
      rig._updateFit();
      if (this.aspect !== camera.aspect) {
        this.aspect = camera.aspect;
        this.caseFit = Math.max(1, 22.5 / (2*Math.tan(camera.fov*Math.PI/360)*camera.aspect*21.5));
        if (this.animal && !this.manual) this.reframe(true);
      }
      const fit = this.mode === 'case' ? this.caseFit : 1;
      rig.fit = dt && !this.reduced ? rig.fit + (fit-rig.fit)*(1-Math.exp(-8*dt)) : fit;
      update(dt);
      if (this.mode !== 'case') this.keepAboveGround(camera,rig.target);
    };
    // A manual adjustment wins until the user explicitly asks to reframe.
    for(const key of ['rotate','zoom','pan']) {
      const original = rig[key].bind(rig);
      rig[key]=(...args)=>{
        if(this.animal && !mod.interact?.photo) {
          if(key==='pan') mod.guide?.release(false);
          else this.manual=true;
        }
        return original(...args);
      };
    }
    this.indexDen();
    this.horizon=new Horizon(mod);
    this.glass = modules.glass?.group;
    const glass = modules.glass;
    if (glass?._onTap) {
      const tap = glass._onTap.bind(glass);
      glass._onTap = e => this.mode === 'case' && !this.mod.interact?.photo && tap(e);
    }
    const requested = this.ctx.params.get('view');
    const portrait = camera.aspect < .94 && !this.ctx.params.has('cam');
    this.set(['case','valley','ground','aerial'].includes(requested) ? requested : portrait ? 'valley' : 'case', true);
  }

  // A loose bounding box would seal the cave mouth. Index the rock surface in
  // small cells once so the camera can still see a resting animal through the opening.
  indexDen() {
    const den=this.mod.group.getObjectByName('den');
    if (!den || this.den) return;
    den.updateWorldMatrix(true,true);
    const box=new Box3().setFromObject(den).expandByScalar(.1);
    const cell=.065, lo=box.min;
    const n=Math.ceil((box.max.x-lo.x)/cell)+2;
    const m=Math.ceil((box.max.y-lo.y)/cell)+2;
    const l=Math.ceil((box.max.z-lo.z)/cell)+2;
    const data=new Uint8Array(n*m*l);
    const idx=(x,y,z)=>Math.floor((x-lo.x)/cell)+n*(Math.floor((y-lo.y)/cell)+m*Math.floor((z-lo.z)/cell));
    den.traverse(o=>{
      if(!o.isMesh) return;
      const pos=o.geometry.attributes.position;
      for(let i=0;i<pos.count;i++){
        temp.fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);
        const p=idx(temp.x,temp.y,temp.z);
        data[p]=data[p-1]=data[p+1]=data[p-n]=data[p+n]=data[p-n*m]=data[p+n*m]=1;
      }
    });
    this.den={box,cell,idx,data};
  }

  keepAboveGround(camera,point) {
    const p=camera.position, box=this.ctx.box;
    if(Math.abs(p.x)<box.halfW && Math.abs(p.z)<box.halfD) {
      const floor=Math.max(.04,this.ctx.terrain.height(p.x,p.z))+.14;
      if(p.y<floor) { p.y=floor; camera.lookAt(point); }
    }
  }

  showCase(show) {
    if (this.glass) this.glass.visible = show;
    this.horizon.display(!show);
    document.body.classList.toggle('jt-inside', !show);
    // The wipe tool belongs to the glass. Hand, rain, fog and wind still work inside.
    if (!show && this.ctx.input.tool === 'wipe') this.ctx.input.setTool('hand');
  }

  set(mode, immediate = false) {
    const r = this.rig;
    this.animal = null;
    this.manual = false;
    this.mode = mode;
    this.showCase(mode === 'case');
    const portrait = this.ctx.camera.aspect < .94;
    const place = (x, y, z, theta, phi, radius) => {
      r.goalTarget.set(x,y,z);
      Object.assign(r.goal,{ theta:closer(theta,r.theta), phi, radius });
    };
    if (mode === 'case') {
      const c = this.casePose;
      place(c.target.x,c.target.y,c.target.z,c.theta,c.phi,c.radius);
    } else if (mode === 'ground') {
      place(.75,.98,-.48,.38,1.43,5.8);
    } else if (mode === 'aerial') {
      place(0,.45,0,portrait ? -1.42 : -.10,.32,portrait ? 15.5 : 13.6);
    } else {
      place(.1,.98,-.2,-.075,1.25,portrait ? 8.5 : 9.6);
    }
    r.poke();
    this.leaves.value.w = this.clearance = 0;
    if (immediate || this.reduced) r.update(0);
  }

  // A short ray segment checked against terrain, rock, trunks, canopy and neighbours.
  // Callers supply the eyes as well as the body — a visible tail is not a clear shot.
  obstruction(cam, point, d) {
    const dx=point.x-cam.x, dy=point.y-cam.y, dz=point.z-cam.z;
    const norm=1/Math.max(.0001,dx*dx+dz*dz);
    const T=this.ctx.terrain, box=this.ctx.box;
    let cost=0;
    if(this.den) {
      const {box:{min,max},data,cell,idx}=this.den;
      if (Math.min(cam.x,point.x)<max.x && Math.max(cam.x,point.x)>min.x &&
          Math.min(cam.z,point.z)<max.z && Math.max(cam.z,point.z)>min.z) {
        const step=cell*.78/Math.max(.01,Math.hypot(dx,dy,dz));
        for(let t=0;t<.985;t+=step) {
          const x=cam.x+t*dx,y=cam.y+t*dy,z=cam.z+t*dz;
          if(x<min.x || x>max.x || y<min.y || y>max.y || z<min.z || z>max.z) continue;
          if(data[idx(x,y,z)]) return 30;
        }
      }
    }
    for(let s=1;s<15;s++) {
      const t=s/15, x=cam.x+t*dx,z=cam.z+t*dz;
      if(Math.abs(x)>box.halfW || Math.abs(z)>box.halfD) continue;
      if(Math.max(.005,T.height(x,z))>cam.y+t*dy-.025) return 12;
    }
    for(const b of this.blockers) {
      const t=clamp(((b.x-cam.x)*dx+(b.z-cam.z)*dz)*norm,0,1);
      if(t>.98) continue;
      const y=cam.y+dy*t;
      if (y<b.y || y>b.top+.06) continue;
      const x=cam.x+dx*t-b.x,z=cam.z+dz*t-b.z;
      const sq=x*x+z*z;
      if(sq < b.r*b.r) cost+=6;
      else if (y>b.crown-.05 && sq<b.width*b.width) cost+=1.5;
      if(cost>=12) return 12;
    }
    for(const other of this.mod.walkers||[]) {
      if (other===d || other===d?.owner || other===d?.duel?.rex || other===d?.duel?.def || !other.root.visible) continue;
      const p=other.root.position, t=((p.x-cam.x)*dx+(p.z-cam.z)*dz)*norm;
      if(t<=0 || t>=.94) continue;
      const y=cam.y+t*dy-p.y;
      if(y<0 || y>other.height) continue;
      const x=cam.x+dx*t-p.x,z=cam.z+dz*t-p.z;
      if(x*x+z*z < (other.length*.21)**2) cost+=4;
    }
    return cost;
  }

  centre(d, out) {
    const p=d.root.position;
    out.copy(p);
    if(!d.sp.flyer) {
      out.y+=d.height*.53;
      if(d.headBone) {
        d.headBone.getWorldPosition(temp);
        out.lerp(temp,.14);
      }
    }
    return out;
  }

  radius(d) {
    const cam=this.ctx.camera;
    const half=Math.tan(cam.fov*Math.PI/360);
    const width=d.sp.flyer ? Math.max(.95,d.length*2.35) : d.length;
    // Use both axes. On a phone the narrow horizontal field limits the fit.
    return clamp(Math.max(width/(1.48*half*cam.aspect),d.height/(1.1*half),width*1.52),1.2,11.8);
  }

  frameCost(cam,d,point) {
    let score = this.obstruction(cam,point,d);
    if(d.headBone) {
      d.headBone.getWorldPosition(to);
      score+=this.obstruction(cam,to,d)*1.2;
    }
    return score;
  }

  reframe(first=false) {
    const d=this.animal;
    if(!d) return;
    const rig=this.rig, distance=this.radius(d), p=this.centre(d,this.focus);
    const heading=d.heading ?? 0;
    let best=Infinity, goal;
    const low=d.sp.flyer ? 1.51 : 1.27;
    const offsets=[1.10,-1.10,1.52,-1.52,.62,-.62,2.02,-2.02,0,2.68,-2.68,Math.PI,-heading,.3-heading,-.3-heading];
    for(const phi of [low,1.04,.75,.46,1.54]){
      for(const a of offsets) {
        const theta=heading+a, h=distance*Math.sin(phi);
        from.set(p.x+h*Math.sin(theta),p.y+distance*Math.cos(phi),p.z+h*Math.cos(theta));
        let score=this.frameCost(from,d,p);
        score+=Math.abs(turn(theta,rig.theta))*(first ? .44 : 1.15)+Math.abs(Math.abs(turn(a,0))-1.24)*1.1;
        score+=Math.abs(low-phi)*2.1;
        if(from.z < -3.15) score+=3.6;
        if (Math.abs(from.x)>8.65) score+=1.5;
        if(d.sp.predator && d.inDen?.()) score+=Math.abs(turn(theta,0))*2.5;
        if(score<best){best=score;goal={theta:closer(theta,rig.theta),phi,radius:distance}}
      }
      if(best<2.7) break;
    }
    if (goal) Object.assign(rig.goal,goal);
    rig.goalTarget.copy(p);
    this.hold=first?1.4:2.4;
    this.obscured=0;
    if(this.reduced) rig.update(0);
  }

  follow(d) {
    if(!this.animal) this.returnMode=this.mode;
    this.mode='track';
    this.animal=d;
    this.manual=false;
    this.showCase(false);
    this.reframe(true);
  }

  // Cloud bodies are drawn after the animal update. Attenuate only those actually
  // between us and the subject. Cloud shadows, wind, rain and simulation are unchanged.
  beforeRender(dt) {
    const p=this.ctx.camera.position;
    const film=this.mod.interact?.docu;
    const target=film?.on ? film.look : this.animal ? this.focus : null;
    for (const c of this.ctx.modules.clouds?.list || []) {
      const u=c.material?.uniforms?.uLook2;
      if (!u) continue;
      let alpha=1;
      if(target) {
        from.subVectors(target,p);
        const t=clamp(temp.subVectors(c.position,p).dot(from)/Math.max(.01,from.lengthSq()),0,1);
        if (t<.99) alpha=MathUtils.smoothstep(temp.addScaledVector(from,-t).length(),c.size+.36,c.size+1.12);
      } else if (this.mode==='aerial') alpha=.24;
      c.jtAlpha=(c.jtAlpha??alpha)+(alpha-(c.jtAlpha??alpha))*(1-Math.exp(-10*dt));
      u.value.x*=c.jtAlpha;
      if (c.jtAlpha < .01) c.mesh.visible=false;
    }
  }

  get reduced() { return this.motion.matches; }

  update(dt) {
    const r=this.rig,d=this.animal, film=this.mod.interact?.docu;
    if(d && !film?.on) {
      this.centre(d,this.focus);
      r.goalTarget.copy(this.focus);
      if(d.sp.flyer) {
        // A flyer can cross most of the frame in the orbit rig's normal easing period.
        r.target.lerp(this.focus,1-Math.exp(-13*dt));
      }
      r.idle=0;
      if (!this.manual && !this.reduced && (this.hold-=dt)<=0) {
        this.hold=.32;
        const cost=this.frameCost(this.ctx.camera.position,d,this.focus);
        this.obscured=cost>=5?this.obscured+1:0;
        if(this.obscured>=3) this.reframe();
      }
    }
    const target=film?.on ? film.look : d ? this.focus : null;
    const amount=target?Math.min(1.05,Math.max(.24,(film?.on?film.story?.d?.length:d.length)*.38||.4)):0;
    this.clearance+=(amount-this.clearance)*(1-Math.exp(-6*dt));
    if(target) this.leaves.value.set(target.x,target.y,target.z,this.clearance);
    else this.leaves.value.w=this.clearance<.01?0:this.clearance;
  }
}
