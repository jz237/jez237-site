import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type {DesertTerrarium} from '../main';
import {qualityLevels} from './AdaptiveQuality';
import {TANK} from './Case';
import {foliageUniforms} from './Foliage';
import {mulberry32} from './Textures';
import {FOOT, MirrorStand, PANE, type Standing} from './MirrorStand';
import {within, type Big} from './Stage';
import type {Feature} from './Tools';

/** Width (m) of the ground edge, and how far (share of the picture) it shifts what is seen in it. */
const BEVEL = .008, SHIFT = .035;
/** It is let down into the case from this high (m), and taken up again, in so many seconds; what is still above the lid is not shown. */
const ABOVE = .68, DOWN = 1.0, UP = .65, LID = (TANK.h - .02).toFixed(4);
/** Largest side of the reflected picture (pixels); its memory comes in steps, so that it is seldom made anew. */
const MOST = 1408, STEP = 128;

/** The face: a flat pane with a ground edge at the top and sides (below, the foot hides it); `edge` points outward across that edge, 0 on the pane. */
function face() {
  const w = PANE.w / 2, h = PANE.h / 2, at: number[] = [], edge: number[] = [], index: number[] = [];
  // Inner corners twice: the edge meets the pane in a line, not in a bend.
  for (const inner of [true, true, false]) for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    at.push(sx * (inner ? w - BEVEL : w), sy * (inner && sy > 0 ? h - BEVEL : h), inner ? 0 : -.0016); edge.push(0, 0);
  }
  index.push(0, 1, 2, 0, 2, 3);
  // Each of the three sides has corners of its own.
  for (const [a, b, nx, ny] of [[1, 2, 1, 0], [2, 3, 0, 1], [3, 0, -1, 0]]) {
    const k = at.length / 3;
    for (const j of [4 + a, 4 + b, 8 + b, 8 + a]) {at.push(at[j * 3], at[j * 3 + 1], at[j * 3 + 2]); edge.push(nx, ny);}
    index.push(k, k + 2, k + 1, k, k + 3, k + 2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(at, 3)); g.setAttribute('edge', new THREE.Float32BufferAttribute(edge, 2));
  g.setIndex(index); g.computeVertexNormals();
  return g;
}

/** Nothing of it is drawn above the lid. (Three's own clipping planes would do, but its `compile` does not know of them: every shader would be made twice, the second time while the picture waits.) */
function underLid(m: THREE.Material) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vTall;').replace('#include <project_vertex>', '#include <project_vertex>\nvTall = (modelMatrix * vec4(transformed, 1.0)).y;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vTall;').replace('#include <clipping_planes_fragment>', `if (vTall > ${LID}) discard;\n#include <clipping_planes_fragment>`);
  };
  m.customProgramCacheKey = () => 'under-lid';
}

/** Straight-grained beech: long fibres, a few wide growth rings and the short dark flecks of the rays. */
function beech() {
  const cv = document.createElement('canvas'), W = cv.width = 512, H = cv.height = 128, c = cv.getContext('2d')!, rnd = mulberry32(77);
  c.fillStyle = '#c69a6b'; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 520; i++) {
    const y = rnd() * H, x = rnd() * W, l = 60 + rnd() * 300, bow = (rnd() - .5) * 5;
    c.strokeStyle = rnd() < .5 ? `rgba(120,78,44,${.03 + rnd() * .10})` : `rgba(238,204,160,${.03 + rnd() * .10})`; c.lineWidth = .5 + rnd() * 1.6;
    c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y + bow, x + l / 2, y); c.stroke();
  }
  for (let i = 0; i < 700; i++) {c.fillStyle = `rgba(110,68,38,${.10 + rnd() * .22})`; c.fillRect(rnd() * W, rnd() * H, 2 + rnd() * 6, .8);}
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}

/** The room in front of the case, which only the mirror ever shows: dim and out of focus, a wall with the light of a curtained window. */
function roomBehindViewer() {
  const o = new THREE.Mesh(new THREE.SphereGeometry(6, 24, 12), new THREE.ShaderMaterial({side: THREE.BackSide, depthWrite: false, uniforms: {uLight: {value: 1}},
    vertexShader: 'varying vec3 vTo; void main(){ vTo = position; gl_Position = projectionMatrix * viewMatrix * vec4(position + vec3(0.0, 0.3, 0.0), 1.0); }',
    fragmentShader: `uniform float uLight; varying vec3 vTo;
float slab(float x, float a, float b, float s){ return smoothstep(a - s, a + s, x) * (1.0 - smoothstep(b - s, b + s, x)); }
void main(){
  vec3 d = normalize(vTo); float side = atan(d.x, d.z), up = d.y;
  vec3 c = mix(vec3(.085, .079, .071), vec3(.125, .118, .108), smoothstep(-.05, .7, up));
  c *= 1.0 - .35 * slab(side, .75, 1.35, .10) * (1.0 - smoothstep(.30, .42, up));
  c += vec3(.34, .36, .37) * slab(side, -.80, -.22, .09) * slab(up, .12, .50, .06) * (.8 + .2 * sin(side * 46.0));
  gl_FragColor = vec4(c * uLight, 1.0);
}`}));
  o.renderOrder = -10; o.frustumCulled = false; o.visible = false; return o;
}

/**
 * The picture in the mirror: the case as it is seen from behind the glass, drawn
 * for the few pixels the pane takes up on the screen, with the same light,
 * shadows and number range as everything else; exposure and tone come later, once,
 * for both. (The idea is that of three's Reflector.)
 */
class Reflection {
  readonly target = new THREE.WebGLRenderTarget(1, 1, {type: THREE.HalfFloatType, samples: 4});
  readonly material: THREE.ShaderMaterial;
  readonly room = roomBehindViewer();
  private eye = new THREE.PerspectiveCamera();
  private place = new THREE.Matrix4();
  private skip = 0;

  constructor() {
    this.material = new THREE.ShaderMaterial({
      uniforms: {tScene: {value: this.target.texture}, uPlace: {value: this.place}, uBox: {value: new THREE.Vector4()}, uShift: {value: new THREE.Vector2()}},
      vertexShader: `attribute vec2 edge; uniform mat4 uPlace; varying vec4 vAt; varying vec2 vEdge; varying float vTall;
void main(){
  vAt = uPlace * vec4(position, 1.0); vEdge = edge; vTall = (modelMatrix * vec4(position, 1.0)).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
      // Silver under glass takes a little of the light, least of the green; the ground edge
      // bends the way through it, so it shows what lies farther in, and glints along its rim.
      fragmentShader: `uniform sampler2D tScene; uniform vec4 uBox; uniform vec2 uShift; varying vec4 vAt; varying vec2 vEdge; varying float vTall;
void main(){
  if (vTall > ${LID}) discard;
  vec2 uv = vAt.xy / vAt.w - vEdge * uShift;
  vec3 seen = texture2D(tScene, clamp(uv, uBox.xy, uBox.zw)).rgb;
  float rim = dot(vEdge, vEdge);
  gl_FragColor = vec4(seen * vec3(.91, .925, .912) * (1.0 + .10 * rim) + .004 * rim, 1.0);
}`,
    });
  }

  /** Draws it, if the pane can be seen. `level` as in AdaptiveQuality. */
  draw(app: DesertTerrarium, pane: THREE.Mesh, level: number) {
    const {renderer: r, scene, camera, post} = app, q = qualityLevels[level], eye = this.eye;
    const n = new THREE.Vector3(0, 0, 1).transformDirection(pane.matrixWorld), at = new THREE.Vector3().setFromMatrixPosition(pane.matrixWorld);
    const from = new THREE.Vector3().setFromMatrixPosition(camera.matrixWorld), before = from.clone().sub(at).dot(n);
    if (before <= camera.near) return;
    // Which part of the screen the pane covers; nothing to do if none.
    let x0 = 1, x1 = -1, y0 = 1, y1 = -1, behind = 0;
    const p = new THREE.Vector4(), whole = new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(pane.matrixWorld);
    for (const sx of [-.5, .5]) for (const sy of [-.5, .5]) {
      p.set(sx * PANE.w, sy * PANE.h, 0, 1).applyMatrix4(whole);
      if (p.w < camera.near) {behind++; continue;}
      x0 = Math.min(x0, p.x / p.w); x1 = Math.max(x1, p.x / p.w); y0 = Math.min(y0, p.y / p.w); y1 = Math.max(y1, p.y / p.w);
    }
    if (behind === 4) return;
    if (behind) {x0 = y0 = -1; x1 = y1 = 1;}
    x0 = Math.max(-1, x0); y0 = Math.max(-1, y0); x1 = Math.min(1, x1); y1 = Math.min(1, y1);
    if (x1 - x0 < .002 || y1 - y0 < .002) return;
    // On the weakest machines every second picture will do.
    if (level === qualityLevels.length - 1 && (this.skip ^= 1)) return;
    const wide = (x1 - x0) / 2 * post.width, high = (y1 - y0) / 2 * post.height, scale = Math.min(q.mirror, MOST / Math.max(wide, high));
    const W = Math.max(8, Math.round(wide * scale)), H = Math.max(8, Math.round(high * scale)), t = this.target;
    if (t.samples !== q.samples) {t.samples = q.samples; t.dispose();}
    if (W > t.width || H > t.height || W < t.width - STEP * 3 || H < t.height - STEP * 3) t.setSize(Math.ceil((W + 16) / STEP) * STEP, Math.ceil((H + 16) / STEP) * STEP);
    t.viewport.set(0, 0, W, H); t.scissor.set(0, 0, W, H); t.scissorTest = true;
    // The eye behind the glass: the camera's own, thrown across the plane. It is no
    // mirror image itself (it looks along the reflected line, upright), so surfaces keep
    // their front sides; the picture is turned over when the pane looks it up.
    const over = (v: THREE.Vector3) => v.addScaledVector(n, -2 * v.dot(n));
    const ahead = over(new THREE.Vector3(0, 0, -1).transformDirection(camera.matrixWorld)), up = over(new THREE.Vector3(0, 1, 0).transformDirection(camera.matrixWorld));
    eye.position.copy(from).addScaledVector(n, -2 * before); eye.up.copy(up); eye.lookAt(ahead.add(eye.position)); eye.updateMatrixWorld();
    eye.near = camera.near; eye.far = camera.far; eye.projectionMatrix.copy(camera.projectionMatrix); eye.projectionMatrix.elements[8] *= -1; // (A view shifted to one side, as the journal's, is shifted to the other.)
    // What stands between that eye and the glass is not in the picture: the near plane is laid into the pane (E. Lengyel's oblique frustum).
    const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(n, at).applyMatrix4(eye.matrixWorldInverse);
    const cut = new THREE.Vector4(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant), e = eye.projectionMatrix.elements;
    const far = new THREE.Vector4((Math.sign(cut.x) + e[8]) / e[0], (Math.sign(cut.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
    cut.multiplyScalar(2 / cut.dot(far)); e[2] = cut.x; e[6] = cut.y; e[10] = cut.z + 1; e[14] = cut.w;
    // Only the pane's own part of that view (left and right changed over) fills the picture.
    const [a, b] = [-x1, -x0], crop = new THREE.Matrix4().set(2 / (b - a), 0, 0, -(a + b) / (b - a), 0, 2 / (y1 - y0), 0, -(y0 + y1) / (y1 - y0), 0, 0, 1, 0, 0, 0, 0, 1);
    eye.projectionMatrix.premultiply(crop); eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
    const u = W / t.width, v = H / t.height;
    this.place.set(u / 2, 0, 0, u / 2, 0, v / 2, 0, v / 2, 0, 0, .5, .5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse).multiply(pane.matrixWorld);
    const uniforms = this.material.uniforms, hx = .75 / t.width, hy = .75 / t.height;
    uniforms.uBox.value.set(hx, hy, u - hx, v - hy); uniforms.uShift.value.set(-u * SHIFT, v * SHIFT * PANE.w / PANE.h);

    const lamp = foliageUniforms.uKeyDirView.value, kept = lamp.clone(), shown = pane.visible;
    lamp.transformDirection(camera.matrixWorld).transformDirection(eye.matrixWorldInverse);
    pane.visible = false; this.room.visible = true; this.room.material.uniforms.uLight.value = scene.environmentIntensity / .32; r.shadowMap.autoUpdate = true;
    r.setRenderTarget(t); r.clear(); r.render(scene, eye); r.setRenderTarget(null);
    pane.visible = shown; this.room.visible = false; lamp.copy(kept);
    // The shadows are drawn; the picture that follows (see Mirror) need not draw them again.
    r.shadowMap.autoUpdate = false;
  }
  dispose() {this.target.dispose(); this.room.geometry.dispose(); this.room.material.dispose(); this.material.dispose();}
}

/** A small mirror on a wooden foot that a visitor can stand in the sand. */
export class Mirror implements Feature, Big {
  readonly called = 'the mirror';
  /** What has been said of it since it was stood where it is, and how long (s) it has stood there. */
  private told = new Set<string>(); private stood = 0;
  readonly quick = true;
  readonly stand: MirrorStand;
  /** The mirror to be seen, made when first asked for. */
  private body: {group: THREE.Group; pane: THREE.Mesh; reflection: Reflection; ready: Promise<unknown>; free(): void} | null = null;
  /** Let down (1) or taken up (-1), and how far that has got; and where it goes down next. */
  private way = 0; private t = 0; private next: Standing | null = null;
  private asked = false;
  /** Where the visitor wants it, once it is its turn. */
  private wish: THREE.Vector3 | null = null;
  private readonly plain = new URLSearchParams(location.search).has('lite');
  private readonly calm = matchMedia('(prefers-reduced-motion:reduce)');

  constructor(private app: DesertTerrarium) {
    this.stand = new MirrorStand(app.brain);
    app.tools.add({id: 'mirror', group: 'play', label: 'Mirror', key: 'I', hint: 'Tap the sand to stand the mirror there · choose it again to take it out',
      act: () => {if (!this.asked && app.stage.next !== this) this.bring(null); else this.away();}, on: () => this.asked || app.stage.next === this,
      tap: t => {if (t.point) this.bring(t.point); return true;}});
  }

  get inside() {return !!this.stand.at || !!this.body?.group.parent;}

  /** Stands it near `wish`, or where the dragon can best see it; first, if need be, something else has to go. */
  private bring(wish: THREE.Vector3 | null) {
    const {app, stand} = this;
    if (!this.asked) {this.wish = wish?.clone() ?? null; app.stage.ask(this); return;}
    const at = stand.bring(wish, app.camera.position);
    if (!at) {app.say(wish ? 'There is no room for the mirror there.' : 'There is no room for the mirror just now.'); return;}
    // Still to be seen somewhere else, it is taken up there first.
    if (this.body?.group.parent) {this.next = at; this.way = -1; this.t = 0; this.from = undefined;} else {this.next = null; this.show(at);}
  }

  enter() {
    const {app, stand, wish} = this, eye = app.camera.position, at = stand.bring(wish, eye) ?? (wish && stand.bring(null, eye));
    if (!at) return false;
    this.asked = true;
    this.speak(app.brain.mode === 'sleep' ? 'A mirror stands in the sand. The dragon is asleep and will find it when it wakes.' : app.brain.night ? 'A mirror stands in the sand. The dragon is on its way to bed and will look at it when it is light again.' : 'A mirror stands in the sand. See what the dragon makes of its own image.');
    this.show(at); return true;
  }
  wants(x: number, z: number) {return Math.hypot(x, z - .2) < .30;}
  refused() {if (this.app.tools.active?.id === 'mirror') this.app.tools.pick(null);}

  private away() {this.app.stage.cancel(this); this.dismiss(); this.refused();}
  dismiss() {
    if (!this.asked) return;
    this.asked = false; this.next = null; this.stand.take(); if (this.app.view) this.app.view.placed = null;
    this.refused(); this.app.tools.refresh();
    // Before there was anything of it to be seen, it is gone at once.
    if (this.body?.group.parent) {this.way = -1; this.t = 0; this.from = undefined;} else this.drop();
  }
  /** Nothing of it is left. (What the graphics card is still at work on must not be taken from it.) */
  private drop() {
    const {body} = this;
    this.way = 0; this.body = null; if (body) void body.ready.then(body.free, body.free); this.shadows(true);
  }

  private show(at: Standing) {
    if (this.app.view) this.app.view.placed = at.x;
    this.told.clear(); this.stood = 0;
    const body = this.body ??= this.build(), done = this.app.compile?.(body.group);
    body.group.position.set(at.x, at.y + ABOVE, at.z); body.group.rotation.y = at.yaw; this.way = 1; this.t = 0;
    // Its shaders are made ready first, so that nothing halts when it appears.
    body.ready = Promise.all([body.ready, done]);
    void within(done, 6).then(() => {if (this.body === body && this.way > 0) this.app.scene.add(body.group);});
  }

  private build() {
    const group = new THREE.Group(), reflection = new Reflection(), grain = beech(), rnd = mulberry32(12);
    const glass = new THREE.MeshPhysicalMaterial({color: 0x6f9486, roughness: .16, metalness: 0});
    const board = new THREE.MeshStandardMaterial({color: 0x5a4a3a, roughness: .92}), wood = new THREE.MeshStandardMaterial({map: grain, roughness: .58});
    const steel = new THREE.MeshStandardMaterial({color: 0x6f6f6b, roughness: .5, metalness: .7});
    for (const m of [glass, board, wood, steel]) underLid(m);
    const add = (g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number) => {
      const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; group.add(o); return o;
    };
    const middle = PANE.low + PANE.h / 2, pane = add(face(), reflection.material, 0, middle, 0);
    pane.castShadow = pane.receiveShadow = false; group.add(reflection.room);
    // The glass itself shows only at its cut edges, greenish; behind it a painted board.
    add(new THREE.BoxGeometry(PANE.w, PANE.h, .0024), glass, 0, middle, -.0029);
    add(new RoundedBoxGeometry(PANE.w - .004, PANE.h - .004, PANE.thick - .0042, 2, .0012), board, 0, middle, -.0041 - (PANE.thick - .0042) / 2);
    // Four little clips hold the two together.
    for (const x of [-.078, .078]) {
      const clip = add(new RoundedBoxGeometry(.011, .009, PANE.thick + .0022, 2, .0008), steel, x, middle + PANE.h / 2 - .0030, -PANE.thick / 2 + .0002); clip.rotation.y = (rnd() - .5) * .02;
    }
    const depth = FOOT.front + FOOT.back, foot = new RoundedBoxGeometry(FOOT.w, FOOT.h + .008, depth, 3, .0032), uv = foot.attributes.uv, p = foot.attributes.position;
    // The grain runs along the foot, whichever side one looks at.
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / .24, (p.getZ(i) + p.getY(i) * 1.3) / .06 + .5);
    // (Too low to throw a shadow worth having, and its rounded edge would only shade itself in steps.)
    add(foot, wood, 0, FOOT.h - FOOT.sunk - (FOOT.h + .008) / 2, (FOOT.front - FOOT.back) / 2).castShadow = false;
    return {group, pane, reflection, ready: Promise.resolve() as Promise<unknown>, free: () => {
      group.traverse(o => {if (o instanceof THREE.Mesh) o.geometry.dispose();});
      for (const m of [glass, board, wood, steel]) m.dispose(); grain.dispose(); reflection.dispose();
    }};
  }

  before(dt: number) {this.stand.step(); if (this.asked && this.stand.at && !this.way) {this.stood += dt; this.report();}}

  /** From across the room little can be seen of what a small animal is about: a sentence says what it makes of the mirror, or why nothing of it. */
  private report() {
    const {app, told, known, stood} = this, {brain} = app, r = brain.rival;
    if (!r) return;
    const {phase} = r;
    if (phase === 'off' && !r.met) {
      if (stood > 3) brain.rouse(3);
      // (Of the night it has been told already.)
      if (stood < 5 || told.has('seen') || brain.night || brain.act === 'sleep') return;
      if (brain.act.startsWith('hunt')) {if (!brain.playing) this.tell(told, 'busy', 'It has something to eat on its mind. The mirror can wait.');}
      else if (brain.bodyTemp < .33) this.tell(told, 'cold', 'It is still too cold to care. It warms up under the lamp first.');
      else if (brain.hidden) this.tell(told, 'hide', 'It is in its hide and cannot see the mirror from there.');
      return;
    }
    if (phase === 'come' && stood > 3.5) this.tell(told, 'seen', 'The dragon has seen the mirror and comes to look.');
    if ((phase === 'place' && r.turned || phase === 'bob' || phase === 'hold' || phase === 'cower') && r.bouts < 2 && !told.has('film') && app.watching?.soon()) told.add('film');
    // What it means is explained once; the visitor knows it when the mirror stands somewhere else.
    if (phase === 'bob' || phase === 'hold' && r.bouts < 3) this.tell(known, 'bob', 'It takes its own image for a rival: the beard turns black, and it bobs its head.');
    if (phase === 'cower' && brain.rig.digging?.kind === 'wave') this.tell(known, 'wave', 'It takes its own image for a stronger dragon, and waves an arm: I am small, let me be.');
    if (phase === 'done' || phase === 'off' && r.weary > .9) this.tell(known, 'done', 'It has had enough of the other dragon. Stand the mirror somewhere else, and it looks again.');
  }
  /** What has been explained in this visit. */
  private known = new Set<string>();
  private line = ''; private since = 0;
  /** Says it once, and only when nobody else is being read; what has passed by then stays unsaid. */
  private tell(told: Set<string>, key: string, text: string) {
    if (told.has(key)) return;
    const box = document.getElementById?.('toast');
    if (box?.classList.contains('on') && (box.textContent !== this.line || this.app.time - this.since < 3.5)) return;
    told.add(key); this.speak(text);
  }
  private speak(text: string) {this.line = text; this.since = this.app.time; this.app.say(text);}

  after(dt: number) {
    const {body} = this;
    if (!body || !this.way || this.way > 0 && !body.group.parent) return;
    this.t += dt; const up = this.way < 0, k = this.calm.matches ? 1 : Math.min(1, this.t / (up ? UP : DOWN)), g = body.group.position;
    // Set down softly, and drawn up with a start as soft.
    const ground = up ? this.from ??= g.y : this.stand.at!.y;
    g.y = up ? ground + ABOVE * k * k * k : ground + ABOVE * (1 - k) ** 3;
    if (k < 1) return;
    this.way = 0; this.from = undefined;
    if (!up) return;
    this.app.scene.remove(body.group);
    if (this.next) {const at = this.next; this.next = null; this.show(at);} else this.drop();
  }
  private from?: number;

  moving() {return this.body?.group.parent && this.way ? [this.body.group] : [];}

  draw() {
    const {app, body} = this;
    if (!body?.group.parent) return;
    this.shadows(false); body.group.updateMatrixWorld(true);
    body.reflection.draw(app, body.pane, this.plain ? qualityLevels.length - 1 : app.quality.level);
  }
  /** Shadows once a picture, not twice; and as before when it is gone. */
  private shadows(asBefore: boolean) {
    const {scene, renderer} = this.app;
    scene.onAfterRender = asBefore ? () => {} : (_r, _s, camera) => {if (camera === this.app.camera) renderer.shadowMap.autoUpdate = true;};
    if (asBefore) renderer.shadowMap.autoUpdate = true;
  }
}
