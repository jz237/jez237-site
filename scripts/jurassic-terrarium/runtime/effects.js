// Small moments of life around the animals:
//   - leaf bits: when the Brachiosaurus crops a tree-fern crown, torn frond pieces tumble down;
//   - splashes: a Pteranodon snatching a fish leaves rings spreading on the pool and a burst of drops;
//   - the jetty lantern: a brass lantern on a post at the end of the jetty, as in the concept, glowing
//     at dusk and through the night.
// Everything is pooled: fixed-size instanced meshes, recycled oldest-first.
import { groundY } from './soil.js';
import {
  Group, InstancedMesh, Mesh, BufferGeometry, BufferAttribute, SphereGeometry, CylinderGeometry, BoxGeometry,
  MeshStandardMaterial, MeshBasicMaterial, PointLight, Matrix4, Quaternion, Vector3, Euler, Color, DoubleSide,
  AdditiveBlending, Sprite, SpriteMaterial, CanvasTexture,
} from 'three';

const M = new Matrix4(), Q = new Quaternion(), E = new Euler(), P = new Vector3(), Sc = new Vector3();
const UP = new Vector3(0,1,0);
const HIDE = new Matrix4().makeScale(0, 0, 0);

export class Effects {
  constructor(ctx) {
    this.ctx = ctx;
    this.group = new Group();
    this.group.name = 'effects';
    ctx.scene.add(this.group);
    this.buildLeaves();
    this.buildSplash();
    this.buildLantern();
    this.buildSteam();
    this.buildDust();
  }

  // ---------------------------------------------------------------- footfall dust
  buildDust() {
    const c = document.createElement('canvas');
    c.width = c.height = 32;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, 'rgba(255,255,255,0.8)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 32, 32);
    const tex = new CanvasTexture(c);
    this.dusts = [];
    for (let i = 0; i < 48; i++) {
      const s = new Sprite(new SpriteMaterial({ map: tex, color: 0x8a7458, transparent: true, opacity: 0, depthWrite: false }));
      s.scale.setScalar(1e-4); // visible but empty, so it compiles at load
      s.name = 'effects-dust';
      this.group.add(s);
      this.dusts.push({ s, life: 0 });
    }
    this.dustNext = 0;
  }

  dust(p, size) {
    const wet = this.ctx.world.groundWetness || 0;
    if (wet > 0.5) return; // no dust off wet ground
    for (let k = 0; k < 3; k++) {
      const D = this.dusts[this.dustNext];
      this.dustNext = (this.dustNext + 1) % this.dusts.length;
      const a = Math.random() * Math.PI * 2;
      D.p = new Vector3(p.x + Math.cos(a) * size * 0.4, p.y + 0.01, p.z + Math.sin(a) * size * 0.4);
      D.v = new Vector3(Math.cos(a) * size * 0.6, size * 0.5, Math.sin(a) * size * 0.6);
      const wv = this.ctx.wind?.sample?.(p.x, p.z, this._dw || (this._dw = { x: 0, z: 0 }), 0.1);
      D.life = D.max = (0.8 + Math.random() * 0.5) * (1 + Math.min(1.5, Math.hypot(wv?.x || 0, wv?.z || 0)));
      D.size = size * (0.8 + Math.random() * 0.6) * (1 - wet);
    }
  }

  updateDust(dt) {
    const w = this._dw || (this._dw = { x: 0, z: 0 });
    for (const D of this.dusts) {
      if (D.life <= 0) continue;
      D.life -= dt;
      const t = 1 - D.life / D.max;
      D.v.multiplyScalar(1 - dt * 3);
      // and the wind carries it off
      const v = this.ctx.wind?.sample?.(D.p.x, D.p.z, w, 0.1);
      if (v && Number.isFinite(v.x + v.z)) {
        const k = Math.min(1, dt * 2.5);
        D.v.x += v.x * 0.8 * k;
        D.v.z += v.z * 0.8 * k;
      }
      D.p.addScaledVector(D.v, dt);
      D.s.position.copy(D.p);
      D.s.scale.setScalar(D.size * (0.6 + t * 1.6));
      D.s.material.opacity = D.life > 0 ? 0.32 * (1 - t) * Math.min(1, t * 6) : 0;
      if (D.life <= 0) D.s.scale.setScalar(1e-4);
    }
  }

  // ---------------------------------------------------------------- steam after rain
  // When the sun comes out on a soaked jungle, soft wisps rise off the floor and the pool and fade.
  buildSteam() {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    r.addColorStop(0, 'rgba(255,255,255,0.9)');
    r.addColorStop(0.5, 'rgba(255,255,255,0.35)');
    r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r;
    g.fillRect(0, 0, 64, 64);
    const tex = new CanvasTexture(c);
    this.steam = [];
    for (let i = 0; i < 70; i++) {
      const s = new Sprite(new SpriteMaterial({ map: tex, color: 0xf4f6f2, transparent: true, opacity: 0, depthWrite: false }));
      s.scale.setScalar(1e-4); // visible but empty, so it compiles at load
      s.name = 'effects-steam';
      this.group.add(s);
      this.steam.push({ s, life: 0 });
    }
    this.steamNext = 0;
    this.steamAcc = 0;
  }

  updateSteam(dt) {
    const w = this.ctx.world, life = this.ctx.modules.life?.env;
    const wet = Math.max(w.groundWetness || 0, life?.wet || 0);
    const sun = (life?.sunny ?? 0) * (1 - (life?.rain || 0));
    const amount = Math.min(1, wet * 1.6) * sun * Math.min(1, ((life?.temp ?? 20) - 8) / 10);
    this.steamAcc += dt * amount * 14;
    const T = this.ctx.terrain, box = this.ctx.box, wv = this._wv || (this._wv = { x: 0, z: 0 });
    while (this.steamAcc >= 1) {
      this.steamAcc -= 1;
      const S = this.steam[this.steamNext];
      this.steamNext = (this.steamNext + 1) % this.steam.length;
      const x = (Math.random() * 2 - 1) * (box.halfW - 0.6), z = (Math.random() * 2 - 1) * (box.halfD - 0.5);
      const h = T.height(x, z);
      if (h > 2.2) continue; // not off the peaks
      S.p = new Vector3(x, Math.max(h, 0) + 0.05, z);
      S.life = S.max = 5 + Math.random() * 3;
      S.size = 0.25 + Math.random() * 0.25;
    }
    for (const S of this.steam) {
      if (S.life <= 0) continue;
      S.life -= dt;
      const t = 1 - S.life / S.max;
      // rising, and carried off on Weatherglass's wind; a strong wind flattens it along the ground
      const v = this.ctx.wind?.sample?.(S.p.x, S.p.z, wv, 0.2) || wv;
      const sp = Math.hypot(v.x, v.z) || 0;
      S.p.y += dt * 0.12 / (1 + sp);
      S.p.x += dt * (Number.isFinite(v.x) ? v.x : 0) * 0.7;
      S.p.z += dt * (Number.isFinite(v.z) ? v.z : 0) * 0.7;
      S.s.position.copy(S.p);
      S.s.scale.setScalar(S.size * (1 + t * 1.8));
      S.s.material.opacity = 0.2 * Math.sin(Math.PI * t);
      if (S.life <= 0) {
        S.s.material.opacity = 0;
        S.s.scale.setScalar(1e-4);
      }
    }
  }

  // ---------------------------------------------------------------- leaf bits
  buildLeaves() {
    const N = 48;
    // A tapering, folded leaflet. Use the same world orientation as a
    // resting leaf so the flutter can settle onto a sloping bank.
    const g = new BufferGeometry();
    g.setAttribute('position',new BufferAttribute(new Float32Array([
      -.014,0,0, -.006,0,.004, .005,.0004,.0037, .014,.001,0,
      .007,.0006,-.0029, -.005,0,-.004, .002,.0018,0
    ]),3));
    g.setIndex([0,1,6, 1,2,6, 2,3,6, 3,4,6, 4,5,6, 5,0,6]);
    g.computeVertexNormals();
    const m = new MeshStandardMaterial({ roughness: .83, side: DoubleSide, emissive: 0x080c02 });
    this.leafMesh = new InstancedMesh(g, m, N);
    this.leafMesh.name = 'effects-leaves';
    this.leafMesh.frustumCulled = false;
    this.leaves = Array.from({ length: N }, () => ({ life: 0 }));
    this.leafNext = 0;
    for (let i = 0; i < N; i++) this.leafMesh.setMatrixAt(i, HIDE);
    const tint = new Color();
    for (let i = 0; i < N; i++) this.leafMesh.setColorAt(i, tint.setHSL(0.205 + Math.random() * 0.056, 0.54, 0.108 + Math.random() * 0.097));
    this.group.add(this.leafMesh);
  }

  leafBurst(pos, n = 6, span = .12) {
    for (let k = 0; k < n; k++) {
      const L = this.leaves[this.leafNext];
      this.leafNext = (this.leafNext + 1) % this.leaves.length;
      L.p = pos.clone().add(new Vector3((Math.random() - .5)*span,(Math.random() - .5)*span*.5,(Math.random() - .5)*span));
      L.v = new Vector3((Math.random() - 0.5) * 0.15, 0.05 + Math.random() * 0.08, (Math.random() - 0.5) * 0.15);
      L.r = new Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6);
      L.w = new Vector3((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8);
      L.life = 3 + Math.random() * 1.5;
      L.size=.59+Math.random()*.53;
      L.ground=groundY(this.ctx,L.p.x,L.p.z);
      L.landed=0;
      L.flat ||= new Quaternion();
    }
  }

  // ---------------------------------------------------------------- bits of food
  // scraps dropping from a mouthful: little tumbling flakes, tinted for what is being eaten
  bits(pos, color, n = 4) {
    if (!this.bitMesh) {
      const N = 60;
      this.bitMesh = new InstancedMesh(new SphereGeometry(.0053,5,3).scale(1.13,.51,.85), new MeshStandardMaterial({ roughness: 0.7 }), N);
      this.bitMesh.name = 'effects-bits';
      this.bitMesh.frustumCulled = false;
      for (let i = 0; i < N; i++) (this.bitMesh.setMatrixAt(i, HIDE), this.bitMesh.setColorAt(i, new Color(1, 1, 1)));
      this.bitList = Array.from({ length: N }, () => ({ life: 0 }));
      this.bitNext = 0;
      this.group.add(this.bitMesh);
    }
    const c = new Color(color);
    for (let k = 0; k < n; k++) {
      const i = this.bitNext, B = this.bitList[i];
      this.bitNext = (i + 1) % this.bitList.length;
      B.p = new Vector3(pos.x, pos.y, pos.z);
      B.v = new Vector3((Math.random() - 0.5) * 0.25, 0.1 + Math.random() * 0.2, (Math.random() - 0.5) * 0.25);
      B.r = new Vector3(Math.random() * 6, Math.random() * 6, 0);
      B.life = 1.6;
      B.ground = groundY(this.ctx, pos.x, pos.z);
      this.bitMesh.setColorAt(i, c.clone().multiplyScalar(0.8 + Math.random() * 0.4));
    }
    this.bitMesh.instanceColor.needsUpdate = true;
  }

  updateBits(dt) {
    if (!this.bitMesh) return;
    let any = false;
    this.bitList.forEach((B, i) => {
      if (B.life <= 0) return;
      any = true;
      B.life -= dt;
      if (B.p.y > B.ground + 0.004) {
        B.v.y -= 2.4 * dt;
        B.p.addScaledVector(B.v, dt);
        B.ground=groundY(this.ctx,B.p.x,B.p.z);
        B.p.y=Math.max(B.ground+.003,B.p.y);
        B.r.x += dt * 9;
        B.r.y += dt * 7;
      } else B.p.y = B.ground + 0.003;
      const s = B.life > 0.4 ? 1 : B.life / 0.4;
      M.compose(B.p, Q.setFromEuler(E.set(B.r.x, B.r.y, 0)), Sc.set(s, s, s));
      this.bitMesh.setMatrixAt(i, B.life > 0 ? M : HIDE);
    });
    if (any || this._bitsWere) this.bitMesh.instanceMatrix.needsUpdate = true;
    this._bitsWere = any;
  }

  // ---------------------------------------------------------------- splashes
  buildSplash() {
    const ND = 140;
    const dg = new SphereGeometry(0.006, 6, 4);
    this.dropMesh = new InstancedMesh(dg, new MeshBasicMaterial({ color: 0xbae3e9, transparent: true, opacity: 0.67, depthWrite: false }), ND);
    this.dropMesh.name = 'effects-drops';
    this.dropMesh.frustumCulled = false;
    this.dropMesh.renderOrder=1.09;
    for (let i = 0; i < ND; i++) this.dropMesh.setMatrixAt(i, HIDE);
    this.drops = Array.from({ length: ND }, () => ({ life: 0 }));
    this.dropNext = 0;
    this.group.add(this.dropMesh);
  }

  // drops flung off a body (a shake after wading): outwards and up from p, falling to the ground at y0
  spray(p, n = 4, speed = 0.3, y0 = 0, out = null) {
    for (let k = 0; k < n; k++) {
      const D = this.drops[this.dropNext];
      this.dropNext = (this.dropNext + 1) % this.drops.length;
      const a = Math.random() * Math.PI * 2, s = speed * (0.5 + Math.random() * 0.8);
      D.p = new Vector3(p.x, p.y, p.z);
      D.v = new Vector3(Math.cos(a) * s + (out?.x || 0) * speed, (0.2 + Math.random() * 0.5) * speed * 1.5, Math.sin(a) * s + (out?.z || 0) * speed);
      D.life = 1.4;
      D.y0 = y0;
      D.drip = 0;
    }
  }

  // a drop of water falling from a wet body at p to the ground at y0, drawn out as it falls
  drip(p, y0, size = 1) {
    const D = this.drops[this.dropNext];
    this.dropNext = (this.dropNext + 1) % this.drops.length;
    D.p = new Vector3(p.x, p.y, p.z);
    D.v = new Vector3(0, -0.04, 0);
    D.life = 3;
    D.y0 = y0;
    D.drip = size;
  }

  splash(x, z, y = 0, size = 1) {
    // Excite the water's actual reflection / refraction field. The old
    // white rings floated over banks and stayed bright through the night.
    const W=this.ctx.modules.water;
    if(W?.isLakeWater(x,z) && W.iceAt(x,z)>.5) return;
    if(W?.ripple?.(x,z,Math.min(.13,.032+size*.058),Math.min(1.42,size*1.1))===false)return;
    this.wakes?.pulse(x,y,z,.067*size,Math.min(1,.55+size*.39));
    for (let k = 0; k < Math.ceil(7+size*6); k++) {
      const D = this.drops[this.dropNext];
      this.dropNext = (this.dropNext + 1) % this.drops.length;
      const a = Math.random() * Math.PI * 2, s = (0.08 + Math.random() * 0.18) * size;
      D.p = new Vector3(x, y + 0.01, z);
      D.v = new Vector3(Math.cos(a) * s, (0.35 + Math.random() * 0.4) * size, Math.sin(a) * s);
      D.life = 1.2;
      D.y0 = y;
      D.drip = 0.54+Math.random()*.58;
    }
  }

  // ---------------------------------------------------------------- jetty lantern
  buildLantern() {
    const props = this.ctx.modules.life?.props;
    const F = props?.jettyFrame, deck = props?.jettyDeckY ?? 0.262;
    if (!F) return;
    const at = (x, y, z) => new Vector3(x, y, z).applyMatrix4(F);
    const wood = new MeshStandardMaterial({ color: 0x4a3524, roughness: 0.9 });
    const brass = new MeshStandardMaterial({ color: 0x8a6a32, metalness: 0.85, roughness: 0.4 });
    this.glassMat = new MeshStandardMaterial({ color: 0xffd9a0, emissive: new Color(1.0, 0.72, 0.38), emissiveIntensity: 0, roughness: 0.3, transparent: true, opacity: 0.9 });
    const g = new Group();
    g.name = 'jetty-lantern';
    const base = at(0.76, deck, 0.075);
    const post = new Mesh(new CylinderGeometry(0.008, 0.009, 0.16, 8), wood);
    post.position.set(0, 0.08, 0);
    const arm = new Mesh(new BoxGeometry(0.045, 0.005, 0.005), brass);
    arm.position.set(0.02, 0.155, 0);
    const cap = new Mesh(new CylinderGeometry(0.004, 0.013, 0.01, 8), brass);
    cap.position.set(0.04, 0.152, 0);
    const lamp = new Mesh(new CylinderGeometry(0.009, 0.009, 0.022, 8), this.glassMat);
    lamp.position.set(0.04, 0.135, 0);
    const foot = new Mesh(new CylinderGeometry(0.011, 0.011, 0.004, 8), brass);
    foot.position.set(0.04, 0.123, 0);
    g.add(post, arm, cap, lamp, foot);
    for (const o of [post, arm, cap, foot]) o.castShadow = true;
    g.position.copy(base);
    g.rotation.y = props.jettyDir?.theta ?? 0;
    // a small warm light pooling on the deck and the water at night
    this.lanternLight = new PointLight(0xffb866, 0, 1.4, 2);
    this.lanternLight.position.set(0.04, 0.13, 0);
    g.add(this.lanternLight);
    const halo = new Mesh(new SphereGeometry(0.03, 12, 8), new MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: 0, blending: AdditiveBlending, depthWrite: false, toneMapped: false }));
    halo.position.copy(lamp.position);
    this.halo = halo;
    g.add(halo);
    this.group.add(g);
    this.lantern = g;
  }

  update(dt, env) {
    this.updateSteam(dt);
    this.updateDust(dt);
    this.updateBits(dt);
    // leaves tumble and drift down, then lie on the ground a moment and vanish
    let leavesLive = false;
    this.leaves.forEach((L, i) => {
      if (L.life <= 0) return;
      leavesLive = true;
      L.life -= dt;
      if (!L.landed) {
        L.v.y = Math.max(-.29,L.v.y-dt*.64);
        L.v.x += Math.sin(L.life * 4.2 + i) * dt * .17;
        L.v.z += Math.sin(L.life * 3.6 + i) * dt * .12;
        L.p.addScaledVector(L.v,dt);
        L.r.addScaledVector(L.w,dt);
        L.ground=groundY(this.ctx,L.p.x,L.p.z,P);
        if(L.p.y<=L.ground+.003){
          L.p.y=L.ground+.003;
          L.flat.setFromUnitVectors(UP,P).multiply(Q.setFromAxisAngle(UP,L.r.y));
          L.landed=.001;
        }
      }
      const s = L.size * Math.min(1, Math.max(0,L.life/.67));
      Q.setFromEuler(E.set(L.r.x,L.r.y,L.r.z));
      if(L.landed)Q.slerp(L.flat,L.landed=Math.min(1,L.landed+dt*6.3));
      M.compose(L.p,Q,Sc.set(s,s,s));
      this.leafMesh.setMatrixAt(i, L.life > 0 ? M : HIDE);
    });
    if (leavesLive || this._leavesWere) this.leafMesh.instanceMatrix.needsUpdate = true;
    this._leavesWere = leavesLive;
    // drops arc out and fall back
    let dropsLive = false;
    this.drops.forEach((D, i) => {
      if (D.life <= 0) return;
      dropsLive = true;
      D.life -= dt;
      D.v.y -= 2.4 * dt;
      D.p.addScaledVector(D.v, dt);
      if (D.p.y < D.y0) D.life = 0;
      // Stretch along the velocity in either direction. Narrowing only by
      // vertical velocity gave infinite or invalid radii on the way up.
      const speed=D.v.length(), st=Math.min(2.68,1+speed*1.55);
      const sz=(D.drip||1)*.71;
      const radius=.77*sz/Math.sqrt(st);
      if(speed>.001) Q.setFromUnitVectors(UP,P.copy(D.v).multiplyScalar(1/speed)); else Q.identity();
      M.compose(D.p,Q,Sc.set(radius,sz*st,radius));
      this.dropMesh.setMatrixAt(i, D.life > 0 ? M : HIDE);
    });
    if (dropsLive || this._dropsWere) this.dropMesh.instanceMatrix.needsUpdate = true;
    this._dropsWere = dropsLive;
    // the lantern is lit from dusk till dawn, with a slow flicker
    if (!this.lantern && !this.lanternTried) {
      this.lanternTried = true;
      this.buildLantern();
    }
    if (this.lantern) {
      const life = this.ctx.modules.life?.env;
      const dark = Math.min(1, (life?.night ?? env?.night ?? 0) + Math.max(life?.dusk || 0, life?.golden || 0) * 0.7);
      this.lit = (this.lit ?? dark) + (dark - (this.lit ?? dark)) * Math.min(1, dt * 0.8);
      const fl = 0.9 + 0.1 * Math.sin(performance.now() * 0.011) * Math.sin(performance.now() * 0.0047 + 1.3);
      this.glassMat.emissiveIntensity = 0.15 + 2.6 * this.lit * fl;
      this.lanternLight.intensity = 0.35 * this.lit * fl;
      this.halo.material.opacity = 0.55 * this.lit * fl;
    }
  }
}
