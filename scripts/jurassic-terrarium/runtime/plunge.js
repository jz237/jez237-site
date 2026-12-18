import { BufferGeometry, BufferAttribute, Points, ShaderMaterial, Color, Vector2 } from 'three';
import { guardMaterial } from './safety.js';
import { chutes } from './channels.js';

// Use the ribbon's centre samples to keep each patch of aerated water on
// the moving river surface. The four patches share one draw, including in
// the reflection pass. The lip of the main fall is also used by the rocks.
export function plungePools(ctx) {
  const R = ctx.modules.water?.river;
  if (!R?.poolMesh || !R.ribbon?.geometry) return false;
  const { position, aFlow, aDir, aSide } = R.ribbon.geometry.attributes;
  const rows = [];
  for (let i = 0; i < position.count; i++) {
    if (Math.abs(aFlow.getY(i)) > 0.001) continue;
    rows.push({
      x: position.getX(i),
      y: position.getY(i),
      z: position.getZ(i),
      s: aSide.getZ(i),
      dx: aDir.getX(i),
      dz: aDir.getY(i),
    });
  }
  const raw = [],
    uv = [],
    indices = [];
  const light = ctx.quality?.tier === 0,
    cols = light ? 12 : 24,
    bands = light ? 16 : 32;
  for (const c of chutes) {
    const p = c === chutes[0] ? R.pool : c.foot;
    let best = Infinity,
      k = 0;
    for (let i = 0; i < rows.length; i++) {
      const { x, y, z } = rows[i];
      const error = (x - p.x) ** 2 + (z - p.z) ** 2 + (y - p.y) ** 2;
      if (error < best) {
        best = error;
        k = i;
      }
    }
    const base = rows[k];
    let j = k;
    for (let v = 0; v <= bands; v++) {
      const f = v / bands,
        b = f - 0.28;
      const distance = b > 0 ? (c.tail * b) / 0.72 : b * 0.49;
      const s = base.s + distance;
      while (j + 2 < rows.length && s > rows[j + 1].s) j++;
      const a = rows[j],
        z = rows[j + 1];
      const t = Math.max(0, Math.min(1, (s - a.s) / (z.s - a.s)));
      const mix = (key) => a[key] + (z[key] - a[key]) * t;
      const x = distance < 0 ? base.x + distance * base.dx : mix('x');
      const y = distance < 0 ? base.y : mix('y');
      const zz = distance < 0 ? base.z + distance * base.dz : mix('z');
      const dx = mix('dx'),
        dz = mix('dz');
      for (let u = 0; u <= cols; u++) {
        const g = u / cols,
          d = g * 2 - 1;
        const across = d * c.width * (1.04 - 0.19 * f);
        const idx = raw.length / 3;
        raw.push(x - across * dz, y + 0.0045, zz + across * dx);
        uv.push(g, 0.5 + (0.5 * b) / (f < 0.28 ? 0.28 : 0.72));
        if (u && v) indices.push(idx - cols - 2, idx - cols - 1, idx - 1, idx - 1, idx - cols - 1, idx);
      }
    }
  }
  const mesh = R.poolMesh,
    g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(raw), 3));
  g.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2));
  g.setIndex(indices);
  mesh.geometry.dispose();
  mesh.geometry = g;
  return true;
}

// Static emitters. The GPU advances each bead along a ballistic arc. A
// separate, slower group catches the wind at the lip and breaks into mist.
// Only one wind sample and a few uniforms change, even on a very wet day.
export class Plume {
  constructor(ctx) {
    this.ctx = ctx;
    const n = (ctx.quality?.tier ?? 1) === 0 ? 72 : 202;
    const geom = new BufferGeometry();
    const start = [],
      motion = [],
      shape = [];
    let seed = 13871;
    const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (const c of chutes) {
      const dx = c.foot.x - c.lip.x,
        dz = c.foot.z - c.lip.z,
        l = Math.hypot(dx, dz);
      const main = c === chutes[0];
      for (let i = 0; i < n * (main ? 1.6 : 1); i++) {
        const offset = (rand() + rand() - 1) * c.width * 0.84,
          along = rand() * 0.073;
        const x = c.foot.x + (along * dx - offset * dz) / l,
          z = c.foot.z + (along * dz + offset * dx) / l;
        const mist = rand() < 0.14;
        const a = rand() * 6.2831;
        const jump = (0.18 + 0.57 * rand() ** 1.8) * (main ? 1.37 : 0.92);
        const speed = (0.08 + 0.31 * rand()) * (mist ? 0.27 : 1);
        start.push(x, c.foot.y + 0.011, z);
        motion.push(speed * Math.cos(a) + (0.093 * dx) / l, jump, speed * Math.sin(a) + (0.093 * dz) / l, mist ? 1 : 0);
        shape.push(rand(), rand(), rand(), main ? 1 : 0.8);
      }
    }
    geom.setAttribute('position', new BufferAttribute(new Float32Array(start), 3));
    geom.setAttribute('aMotion', new BufferAttribute(new Float32Array(motion), 4));
    geom.setAttribute('aShape', new BufferAttribute(new Float32Array(shape), 4));
    const U = (this.uniforms = {
      uScale: { value: 440 },
      uTime: { value: 0 },
      uFlow: { value: 1 },
      uLiquid: { value: 1 },
      uLight: { value: new Color(1, 1, 1) },
      uPush: { value: new Vector2() },
    });
    const mat = new ShaderMaterial({
      uniforms: U,
      transparent: true,
      depthWrite: false,
      vertexShader: `
      attribute vec4 aMotion;
      attribute vec4 aShape;
      uniform float uScale, uTime, uFlow, uLiquid;
      uniform vec2 uPush;
      varying vec3 vDrop;
      void main(){
        float mist=aMotion.w;
        float g=3.43;
        float v=aMotion.y*clamp(.91+.15*uFlow,.91,1.37);
        float life=mix(2.*v/g,1.32+aShape.z,mist);
        float cycle=uTime/life+aShape.x;
        float t=fract(cycle), age=t*life;
        float fx=sin(floor(cycle)*17.29+aShape.y*63.);
        vec3 p=position;
        p.xz+=aMotion.xz*(1.+.31*fx)*age+uPush*age*age*mix(.042,.19,mist);
        p.y+=mix((v-.5*g*age)*age,.053+.17*t+.067*fx*t,mist);
        p.xz+=vec2(-aMotion.z,aMotion.x)*fx*.08;
        vec4 mv=viewMatrix*vec4(p,1.);
        float r=mix(.0021+.0049*aShape.y,.047+.097*t,mist)*aShape.w;
        float footprint=r*uScale/max(.043,-mv.z);
        float fade=smoothstep(.0,.096,t)*(1.-smoothstep(.56,1.,t))*smoothstep(.03,.36,-mv.z);
        float alpha=mix(.49+.39*aShape.z,.13,mist)*fade*uLiquid;
        vDrop=vec3(alpha*min(1.,footprint),mist,mix(.44,.92,abs(1.-2.*t)));
        gl_PointSize=clamp(footprint,1.,mix(14.,80.,mist));
        gl_Position=projectionMatrix*mv;
      }`,
      fragmentShader: `
      uniform vec3 uLight;
      varying vec3 vDrop;
      void main(){
        vec2 q=gl_PointCoord*2.-1.;
        q.x*=mix(1.+.51*vDrop.z,1.,vDrop.y);
        float d=dot(q,q);
        if(d>=1.)discard;
        float edge=mix(1.-smoothstep(.05,1.,d),(1.-d)*(1.-d),vDrop.y);
        float sparkle=1.-smoothstep(.0,.47,length(q-vec2(-.2,.2)));
        gl_FragColor=vec4(uLight*(.66+.79*sparkle*(1.-vDrop.y)),vDrop.x*edge);
      }`,
    });
    guardMaterial(mat);
    this.points = new Points(geom, mat);
    this.points.frustumCulled = false;
    this.points.name = 'aquatic-cascade-spray';
    this.points.renderOrder = 3;
    this.points.userData.noReflect = true;
    ctx.scene.add(this.points);
    this.wind = { x: 0, z: 0 };
  }
  update(dt) {
    const { ctx, uniforms: U } = this;
    const liquid = 1 - (ctx.modules.water?.fallFrozen || 0);
    this.points.visible = liquid > 0.015;
    if (!this.points.visible) return;
    const night = ctx.modules.life?.env?.night || 0;
    const v = ctx.wind?.sample?.(-0.4, -0.1, this.wind, 0.21) || this.wind;
    U.uPush.value.set(v.x || 0, v.z || 0);
    U.uLight.value.setRGB(0.98 - night * 0.86, 1 - night * 0.83, 1.09 - night * 0.79);
    U.uLiquid.value = liquid;
    U.uScale.value = (ctx.renderer.domElement.height || 900) * 0.5 * ctx.camera.projectionMatrix.elements[5];
    U.uFlow.value = ctx.modules.water?.flow ?? 1;
    U.uTime.value += dt;
  }
}
