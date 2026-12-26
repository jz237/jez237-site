import * as THREE from 'three';
import {onFilm} from './sidelight.js';

import {aperture,runs} from './focal.js';
const tau = Math.PI * 2;
const paint = new Map();
const white = [0, 0, 1, 1];
const a = new THREE.Vector3(), b = a.clone(), d = a.clone();

// Small indexed mesh workbench. Bake rigid transforms, colour (including
// recess occlusion) and print coordinates together rather than allocating
// Object3Ds for individual mouldings, planks, pieces of wire or bolt heads.
export class Forge {
  constructor(atlas = {}) {
    this.atlas = atlas;
    this.frame = new THREE.Matrix4();
    this.reset();
  }
  reset() {
    this.p = []; this.n = []; this.rgb = []; this.uv = []; this.i = []; this.outline = [];
  }
  finish() {
    const g = new THREE.BufferGeometry();
    for (const [key, array, size] of [
      ['position', this.p, 3], ['normal', this.n, 3],
      ['color', this.rgb, 3], ['uv', this.uv, 2]
    ]) g.setAttribute(key, new THREE.Float32BufferAttribute(array, size));
    runs(g,this.i,this.outline);
    g.computeBoundingSphere();
    this.reset();
    return g;
  }
  at(x, y, z, yaw, fn, pitch = 0, roll = 0) {
    const up = this.frame;
    this.frame = new THREE.Matrix4()
      .makeRotationFromEuler(new THREE.Euler(pitch, yaw, roll, 'YXZ'))
      .setPosition(x, y, z).premultiply(up);
    fn();
    this.frame = up;
  }
  pin(x, y, z, nx, ny, nz, c, shade, tile, u, v) {
    let col = paint.get(c);
    if (!col) {
      col = new THREE.Color(c);
      paint.set(c, col);
    }
    const m = this.frame.elements, j = this.p.length / 3;
    this.p.push(
      m[0]*x + m[4]*y + m[8]*z + m[12],
      m[1]*x + m[5]*y + m[9]*z + m[13],
      m[2]*x + m[6]*y + m[10]*z + m[14]
    );
    this.n.push(
      m[0]*nx + m[4]*ny + m[8]*nz,
      m[1]*nx + m[5]*ny + m[9]*nz,
      m[2]*nx + m[6]*ny + m[10]*nz
    );
    this.rgb.push(col.r * shade, col.g * shade, col.b * shade);
    const uv = this.atlas[tile || 'plain'] || white;
    this.uv.push(uv[0] + u*uv[2], uv[1] + v*uv[3]);
    return j;
  }
  quad(c, A, B, C, D, tile, foot = 1) {
    d.fromArray(A);
    a.fromArray(B).sub(d).cross(b.fromArray(C).sub(d)).normalize();
    const { x, y, z } = a;
    const j = this.pin(...A, x,y,z, c,foot,tile,0,0);
    this.pin(...B, x,y,z, c,foot,tile,1,0);
    this.pin(...C, x,y,z, c,1,tile,1,1);
    this.pin(...D, x,y,z, c,1,tile,0,1);
    this.i.push(j,j+1,j+2, j,j+2,j+3);
    const span = Math.max(Math.abs(B[0]-A[0]),Math.abs(B[1]-A[1]),Math.abs(B[2]-A[2]))
      * Math.max(Math.abs(D[0]-A[0]),Math.abs(D[1]-A[1]),Math.abs(D[2]-A[2]));
    if (span>.00118) this.outline.push(j,j+1,j+2, j,j+2,j+3);
  }
  face(tile, x, y, z, w, h, c = 0xffffff, foot = 1) {
    const l=x-w/2, r=x+w/2, u=y+h/2, v=y-h/2;
    this.quad(c,[l,v,z],[r,v,z],[r,u,z],[l,u,z],tile,foot);
  }
  box(c, x,y,z, w,h,length, tile, foot = .8) {
    const l=x-w/2, r=x+w/2, u=y+h/2, v=y-h/2, f=z+length/2, k=z-length/2;
    this.face(tile,x,y,f,w,h,c,foot);
    this.quad(c,[r,v,k],[l,v,k],[l,u,k],[r,u,k],tile,foot);
    this.quad(c,[r,v,f],[r,v,k],[r,u,k],[r,u,f],tile,foot);
    this.quad(c,[l,v,k],[l,v,f],[l,u,f],[l,u,k],tile,foot);
    this.quad(c,[l,u,f],[r,u,f],[r,u,k],[l,u,k],tile);
    this.quad(c,[l,v,k],[r,v,k],[r,v,f],[l,v,f],tile);
  }
  disk(c, x,y,z, rx,ry, n = 16, tile) {
    const j = this.pin(x,y,z,0,0,1,c,1,tile,.5,.5);
    for (let i = 0; i < n; ++i) {
      const u = Math.cos(i*tau/n), v = Math.sin(i*tau/n);
      this.pin(x+u*rx,y+v*ry,z,0,0,1,c,1,tile,.5+.5*u,.5+.5*v);
      this.i.push(j,j+i+1,j+(i+1)%n+1);
      if (rx+ry>.049) {
        const h=Math.min(12,n);
        if(i<h)this.outline.push(j,j+1+Math.round(i*n/h),j+1+Math.round((i+1)*n/h)%n)
      }
    }
  }
  // Moulding sections [height, radius, ambient multiplier, optional patina].
  // Break normals at sharp lips; flute normals follow the radial derivative.
  turn(c, rows, n = 16, tile = 'iron', flutes = 0, caps = true) {
    const top = rows.length - 1;
    const span = rows[top][0] - rows[0][0] || 1;
    const slope = rows.slice(1).map(([y,r],i) =>
      Math.atan2(r - rows[i][1], y - rows[i][0]));
    const profile = [];
    for (let i = 0; i <= n; ++i) {
      const theta = tau * (i / n - .5);
      const f = 1 - (flutes ? .065 * (1 - Math.cos(flutes*theta)) : 0);
      const g = -.065 * flutes * Math.sin(flutes*theta) / f;
      const x = Math.sin(theta), z = Math.cos(theta);
      profile.push([x*f,z*f,x-z*g,z+x*g,.46+.54*f**6]);
    }
    const row = (j, angle, cap = 0) => {
      const [y, r, shade = 1, tint = c] = rows[j];
      const cos = cap ? 0 : Math.cos(angle), ny = cap || -Math.sin(angle);
      const start = this.p.length / 3;
      for (let i = 0; i <= n; ++i) {
        const [x,z,tx,tz,f] = profile[i];
        const nx = tx*cos, nz = tz*cos, k = 1/Math.sqrt(nx*nx+ny*ny+nz*nz);
        this.pin(x*r,y,z*r, nx*k,ny*k,nz*k, tint,shade*f,tile,
          cap ? .5+.5*x : i/n, cap ? .5+.5*z : (y-rows[0][0])/span);
      }
      return start;
    };
    const diameter = 2*rows.reduce((max,v)=>Math.max(max,v[1]),0);
    const count = Math.min(n,diameter>.37?11:diameter>.161?8:diameter>.056?6:4);
    const keep = diameter>.036 || (diameter>.010 && Math.abs(span)>.25);
    const around = i => Math.round(i*n/count);
    let lo = row(0, slope[0]), from = lo, cursor = 0;
    for (let j = 1; j <= top; ++j) {
      const s = slope[j-1], t = slope[j] ?? s;
      const crease = Math.abs(s - t) > .97;
      const hi = row(j, crease ? s : (s+t)/2);
      for (let i = 0; i < n; ++i) {
        const p = lo+i, q = hi+i;
        this.i.push(p,p+1,q, p+1,q+1,q);
      }
      if (keep && (j===top || Math.abs(rows[j][0]-rows[cursor][0])>.057 ||
                     Math.abs(rows[j][1]-rows[cursor][1])>.043)) {
        for(let r=0;r<count;r++){
          const a=around(r),b=around(r+1);
          this.outline.push(from+a,from+b,hi+a,from+b,hi+b,hi+a)
        }
        cursor=j
      }
      lo = crease ? row(j,t) : hi;
      if (cursor===j) from=lo;
    }
    if (caps) for (const sign of [-1, 1]) {
      const j = row(sign > 0 ? top : 0, 0, sign);
      if(keep)for(let u=1;u<count-1;u++){
        const a=j+around(u),b=j+around(u+1);
        this.outline.push(j,sign>0?a:b,sign>0?b:a)
      }
      for (let i = 1; i < n-1; ++i) {
        if (sign > 0) this.i.push(j,j+i,j+i+1);
        else this.i.push(j,j+i+1,j+i);
      }
    }
  }
  rod(c, A, B, radius, n = 6, r2 = radius, closed = false) {
    const x=B[0]-A[0], y=B[1]-A[1], z=B[2]-A[2];
    const h = Math.sqrt(x*x + y*y + z*z);
    this.at(...A,Math.atan2(x,z),() => {
      this.turn(c, [[0,radius],[h,r2]], n, 'plain', 0, closed);
    }, Math.atan2(Math.sqrt(x*x+z*z),y));
  }
  orb(c, x,y,z, rx,ry,rz, n = 8, rings = 5) {
    const lo = this.pin(x,y-ry,z,0,-1,0,c,.43,null,.5,0);
    for (let i = 1; i < rings; i++) {
      const t = Math.PI * (i/rings-.5), r = Math.cos(t), h = Math.sin(t);
      for (let j = 0; j < n; j++) {
        const X = r*Math.sin(j*tau/n), Z = r*Math.cos(j*tau/n);
        const len = 1/Math.sqrt((X/rx)**2+(h/ry)**2+(Z/rz)**2);
        const p = this.pin(x+rx*X,y+ry*h,z+rz*Z,X*len/rx,h*len/ry,Z*len/rz,
          c,.9+.34*h,null,j/n,i/rings);
        const q = j === n-1 ? p+1-n : p+1;
        if (i === 1) this.i.push(lo,q,p);
        else this.i.push(p-n,q-n,p, q-n,q,p);
      }
    }
    const hi = this.pin(x,y+ry,z,0,1,0,c,1.2,null,.5,1);
    for (let i = 0; i < n; ++i) this.i.push(hi,hi-n+i,hi-n+(i+1)%n);
    if (Math.max(rx,ry,rz)<.014||rings<2) return;
    const sides=Math.min(n,6), steps=rings>4?3:rings-1;
    const ring=(k,j)=>lo+1+Math.round(k*(rings-2)/Math.max(steps-1,1))*n+Math.round(j*n/sides)%n;
    for(let j=0;j<sides;j++){
      this.outline.push(lo,ring(0,j+1),ring(0,j),hi,ring(steps-1,j),ring(steps-1,j+1));
      for(let i=1;i<steps;i++){
        const a=ring(i-1,j),b=ring(i-1,j+1),c=ring(i,j),d=ring(i,j+1);
        this.outline.push(a,b,c,b,d,c)
      }
    }
  }
}

function softMap() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 96;
  const g = canvas.getContext('2d');
  const r = g.createRadialGradient(48,48,0,48,48,48);
  r.addColorStop(0,'#ffffffff');
  r.addColorStop(.25,'#ffffffa0');
  r.addColorStop(.55,'#ffffff32');
  r.addColorStop(1,'#ffffff00');
  g.fillStyle = r;
  g.fillRect(0,0,96,96);
  return new THREE.CanvasTexture(canvas);
}

// One batch each for the unlit glass, pavement contacts and camera-facing
// scatter. No individual point lights or full-screen bloom required.
export function lighting(street, glass) {
  const pads = new Forge(), globes = [];
  function shade(x, z, r, depth = r, ink = 0x201a16) {
    const v = Math.min(2.18*r, Math.abs(x)-6.505,11.24-Math.abs(x));
    const h = 2.2*depth, y = .154;
    pads.quad(ink,[x-v,y,z+h],[x+v,y,z+h],[x+v,y,z-h],[x-v,y,z-h]);
  }
  function light(x, z) {
    globes.push(new THREE.Vector3(x,6.66,z));
    if(globes.length===1){
      glass.turn(0xffedcd,[
        [0,.115,.71,0xd8985d],[.072,.124,.93,0xf5c588],
        [.138,.171,1],[.278,.223,1.05,0xfff8db],[.36,.241,1.09,0xfffce9],
        [.436,.248,1.1,0xfffce9],[.557,.236,1.03,0xfff7e4],
        [.617,.216,.995,0xfff1d3],[.655,.193,.96,0xffedd1],[.729,.115,.86,0xffdbab],
        [.765,.07,.54,0xf9c586]
      ],36,'plain',0,false);
    }
  }
  function lightUp() {
    const map = softMap();
    const occlusion = new THREE.Mesh(pads.finish(),new THREE.MeshBasicMaterial({
      map, vertexColors: true, transparent: true, opacity: .81, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1
    }));
    occlusion.name = 'Curb contacts';
    const lamp = new THREE.InstancedMesh(glass.finish(),
      new THREE.MeshBasicMaterial({vertexColors:true}),globes.length);
    lamp.name = 'Opal glass';aperture(lamp,0);
    const expose=onFilm(lamp,globes.map(({x,z})=>({
      matrix:new THREE.Matrix4().makeTranslation(x,6.24,z)
    })));
    const veil = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.76,1.76),
      new THREE.MeshBasicMaterial({
        map, color: 0xffb96a, fog: false, transparent: true,
        blending: THREE.AdditiveBlending, depthWrite: false
      }), globes.length);
    veil.frustumCulled = false;
    veil.name = 'Diffraction at lamp chimneys';
    street.add(occlusion, lamp, veil);
    const pivot = new THREE.Object3D(), tint = new THREE.Color();
    return (eye, revived, camera) => {
      expose(camera);
      let j = 0;
      for (const center of globes) {
        const distance = center.distanceTo(eye);
        if (distance > 72) continue;
        pivot.position.copy(center);
        pivot.lookAt(eye);
        pivot.translateZ(.27);
        pivot.updateMatrix();
        veil.setMatrixAt(j,pivot.matrix);
        veil.setColorAt(j++,tint.setScalar(Math.min(1,(72-distance)/47)));
      }
      veil.material.opacity = .18 + .09 * revived;
      veil.count = j;
      veil.instanceMatrix.needsUpdate = true;
      if (j) veil.instanceColor.needsUpdate = true;
    };
  }
  return { shade, light, lightUp };
}
