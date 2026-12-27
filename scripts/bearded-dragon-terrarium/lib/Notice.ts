import * as THREE from 'three';
import {Attention} from './Attention';
import {TANK} from './Case';
import {FRONT} from './Layout';
import type {Feature, Tools, Touch} from './Tools';
import type {Trust} from './Trust';
import type {LizardBrain} from './LizardBrain';
import type {Insects} from './Insects';
import type {Sound} from './Sound';

/** What it needs of the terrarium. */
interface Host {
  scene: THREE.Scene; camera: THREE.PerspectiveCamera; renderer: {domElement: HTMLElement};
  brain: LizardBrain; insects: Insects; trust: Trust; tools: Tools; sound: Sound;
  habitat: {panes: THREE.Group}; raised: THREE.Vector3; view?: {guest: unknown};
  /** Whose eyes the picture is seen through, if not the visitor's. */
  watching?: {mode: 'film' | 'eye' | null};
  say(text: string): void; compile(part: THREE.Object3D): unknown;
}

/** The front pane: its glass, between the frame's bars. */
const PANE = {x: TANK.w / 2 - .03, y0: .06, y1: TANK.h - .05, z: FRONT};
/** A fingertip on glass: how big the mark is drawn (m), how long it stays, how many at once. */
const MARK = {size: .16, seconds: 5, most: 6};

const markVertex = `varying vec2 vUv; void main(){ vUv = (uv - 0.5) * ${MARK.size.toFixed(2)} * 1000.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
// In millimetres from the middle: the greasy oval with its ridges, breathed on a
// little all round, and for half a second the tremor of the pane running outward.
const markFragment = `varying vec2 vUv; uniform float uAge; uniform float uTurn; uniform float uRing; uniform float uLight;
void main(){
  float c = cos(uTurn), s = sin(uTurn); vec2 p = mat2(c, s, -s, c) * vUv;
  float oval = length(p / vec2(6.2, 8.2)), press = 1.0 - smoothstep(0.72, 1.0, oval);
  // Ridges of a loop, faint and broken.
  vec2 q = p + vec2(0.0, 2.2); float r = length(q * vec2(1.25, 0.8)) + 0.5 * sin(p.x * 0.9 + p.y * 0.35);
  float ridge = smoothstep(-0.2, 0.6, sin(r * 9.0)) * (1.0 - smoothstep(0.35, 0.8, fwidth(r * 9.0) / 3.14)) + 0.5 * smoothstep(0.35, 0.8, fwidth(r * 9.0) / 3.14);
  float fade = 1.0 - smoothstep(0.25, 1.0, uAge), a = press * (0.16 + 0.20 * ridge) * fade * fade;
  float mist = exp(-dot(p, p) / 190.0) * 0.12 * exp(-uAge * 9.0);
  float t = uAge * ${MARK.seconds.toFixed(1)}, d = length(vUv), ring = 0.0;
  for (int i = 0; i < 3; i++) { float w = (d - 125.0 * (t - float(i) * 0.075)) / 2.2; ring += (1.0 - 0.3 * float(i)) * exp(-w * w) * step(float(i) * 0.075, t); }
  a += mist + uRing * ring * 0.42 * exp(-t * 4.5) * (1.0 - smoothstep(45.0, 78.0, d));
  if (a < 0.002) discard;
  gl_FragColor = vec4(vec3(0.82, 0.86, 0.90) * uLight, a);
}`;

/**
 * Lets the dragon notice whoever is in front of the case. It turns the pointer
 * into a hand outside the glass, a tap with nothing in hand into a knock on the
 * pane or a stroke, and tells `Attention`, which lives in the brain for as long
 * as somebody is about. What happens between them goes to `Trust`.
 */
export class Notice implements Feature {
  /** Where the pointer is on the screen (-1..1); null when it is away. */
  private spot: THREE.Vector2 | null = null;
  private moved = false;
  private gentle = false;
  /** The fingers, or the mouse, that are down. */
  private pressed = new Set<number>();
  private liftAt = 0;
  private hand = new THREE.Vector3();
  private ray = new THREE.Raycaster();
  private marks: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  private time = 0;
  private menuWasOpen = false;

  constructor(private app: Host) {
    const {brain, trust, tools} = app, canvas = app.renderer.domElement;
    const move = (e: PointerEvent) => {
      // While the view is being dragged round, nobody is reaching for the dragon.
      if (!e.buttons) this.pressed.delete(e.pointerId);
      if (this.pressed.size && e.pointerType === 'mouse') return;
      const b = canvas.getBoundingClientRect();
      (this.spot ??= new THREE.Vector2()).set((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2);
      this.moved = true; this.gentle = e.pointerType !== 'mouse'; this.liftAt = Infinity;
      this.meet();
    };
    canvas.addEventListener('pointermove', move, {passive: true});
    canvas.addEventListener('pointerdown', e => {move(e); this.pressed.add(e.pointerId);}, {capture: true});
    for (const end of ['pointerup', 'pointercancel'] as const) addEventListener(end, e => {this.pressed.delete(e.pointerId); if (e.pointerType !== 'mouse') this.liftAt = this.time + 1.2;}, {capture: true});
    canvas.addEventListener('pointerleave', () => {this.spot = null;});
    // A tap that only closes a menu is not meant for the glass.
    addEventListener('pointerdown', () => {this.menuWasOpen = !!document.querySelector('.menu .list:not([hidden])');}, {capture: true});
    tools.add({id: 'knock', group: 'play', label: 'Knock on the glass', key: 'K', act: () => this.knockNear()});
    brain.onGrazed = () => trust.feel('greens');
    brain.onHiss = (p, strength) => app.sound.hiss(p, strength);
    trust.onStage = (stage, better) => app.say(better
      ? {Curious: 'It has got used to you a little.', 'At ease': 'It is at ease with you now.', Trusting: 'It trusts you. Hold out your hands, and it will climb on.'}[stage] ?? ''
      : stage === 'Wary' ? 'It has grown wary of you.' : 'It trusts you a little less.');
  }

  /** Somebody is about: from now on the dragon reckons with them. */
  private meet() {
    const {brain, trust} = this.app;
    if (brain.guest) return brain.guest;
    const guest = brain.guest = new Attention(brain);
    guest.onFeel = what => trust.feel(what);
    if (!this.marks.length) void this.prepare();
    return guest;
  }
  /** They are back: the dragon notices, and looks out at them for a while. */
  greet(delay: number, seconds: number) {this.meet().greet(delay, seconds);}
  /** Has the mark that a knock leaves ready before the first one. */
  prepare() {return this.app.compile(this.marks[0] ?? this.mark());}

  before(dt: number) {
    this.time += dt;
    const {guest} = this.app.brain;
    if (!guest) return;
    if (this.time > this.liftAt) {this.spot = null; this.liftAt = Infinity;}
    // The hand that sprays is busy, and in the dragon's own eye there is no hand to be seen.
    const about = this.spot && !this.app.view?.guest && this.app.tools.active?.id !== 'mist' ? this.reach(this.spot) : null;
    guest.sees(about, this.moved, this.gentle); this.moved = false;
    if (guest.over && !this.spot) this.app.brain.guest = null;
    for (const m of [...this.marks]) if (m.parent && (m.userData.age += dt) > MARK.seconds) m.removeFromParent();
  }
  draw() {for (const m of this.marks) if (m.parent) {const u = m.material.uniforms; u.uAge.value = m.userData.age / MARK.seconds; u.uLight.value = .12 + .88 * this.app.brain.heat;}}

  /** Where a hand pointing there would be: a finger's breadth before the pane, or over the animal if it points at that. */
  private reach(spot: THREE.Vector2) {
    const {camera, brain} = this.app, {origin, direction} = this.ray.ray, {snout} = brain.rig;
    this.ray.setFromCamera(spot, camera);
    const past = this.ray.ray.closestPointToPoint(snout, new THREE.Vector3()), near = past.distanceTo(snout);
    // Above the dragon and a little on the visitor's side of it.
    const over = past.addScaledVector(direction, -.05);
    const t = (FRONT + .03 - origin.z) / direction.z, pane = this.hand;
    if (t > .02 && direction.z < 0) pane.copy(origin).addScaledVector(direction, t); else pane.copy(origin).addScaledVector(direction, .15);
    pane.y = Math.max(pane.y, .05);
    return pane.lerp(over, THREE.MathUtils.smoothstep(.30 - near, 0, .16));
  }

  /** A tap with nothing in hand, or one the tool in hand has let through. */
  tap(t: Touch) {
    // Seen through its own eyes everything pointed at starts at its snout: there is nothing to stroke, nor to knock on.
    if (this.app.watching?.mode === 'eye') return;
    const {brain, tools} = this.app, {rig} = brain, line = t.ray.ray;
    if ([rig.snout, ...rig.spinePoints()].some(p => line.distanceToPoint(p.clone().add(this.app.raised)) < .025)) {this.stroke(); return;}
    if (tools.active || this.menuWasOpen) return;
    const at = line.at(Math.max(0, (FRONT - line.origin.z) / line.direction.z), new THREE.Vector3());
    // Seen from within, or past the end of the case, there is no pane to knock on there: then the hand finds the nearest.
    if (line.origin.z > FRONT + .01 && line.direction.z < 0) {
      if (Math.abs(at.x) < PANE.x && at.y > PANE.y0 && at.y < PANE.y1) this.knock(at);
    } else {const p = t.point; if (p) this.knock(new THREE.Vector3(p.x, .22, FRONT));}
  }

  private stroke() {
    const {app} = this, {trust, brain} = app, {level, stage} = trust, how = this.meet().stroked();
    // (What a new stage of trust means has been said already.)
    if (trust.stage !== stage) return;
    if (how === 'calm') app.say(trust.level > level ? 'The dragon closes its eyes. It trusts you a little more.' : 'The dragon closes its eyes.');
    else if (how === 'ducks') app.say('It ducks away from your hand. Feed it first, until it knows you better.');
    else if (brain.mode === 'sleep') app.say('The dragon is asleep. Let it rest.');
    else if (brain.mode === 'hunt' || brain.mode === 'graze') app.say('It is busy with its food. Try again in a moment.');
  }

  /** How they stand with each other, and what brings them closer just now. */
  standing() {
    const {trust, brain: {needs}} = this.app, {stage} = trust, full = needs.preySated || !needs.wantsPrey;
    if (stage === 'Trusting') return 'It trusts you. Hold out your hands, and it will climb on when it is ready.';
    if (stage === 'Wary') return `It is still wary of you. ${full ? 'It is full just now, but fresh greens' : 'Every meal'} will win it over a little; knocking on the glass will not.`;
    const so = stage === 'Curious' ? 'It is getting used to you.' : 'It is at ease with you.';
    return `${so} ${full ? 'It is full just now, but fresh greens' : 'Food, fresh greens'} and gentle strokes bring it closer.`;
  }

  /** The key: on the pane beside the dragon's head. */
  private knockNear() {
    const {snout} = this.app.brain.rig;
    this.knock(new THREE.Vector3(snout.x + (Math.random() - .5) * .10, Math.max(snout.y + .04, .14) + Math.random() * .04, FRONT));
  }

  private knock(at: THREE.Vector3) {
    const {insects, sound, scene, habitat} = this.app, pane = habitat.panes.children[2];
    // Slid aside for the visitor's hands, there is no glass to knock on in the gap.
    if (Math.abs(at.x - pane.position.x) > PANE.x * pane.scale.x + .001) return;
    at.set(THREE.MathUtils.clamp(at.x, -PANE.x, PANE.x), THREE.MathUtils.clamp(at.y, PANE.y0, PANE.y1), FRONT);
    this.meet().knock(at.clone().setZ(FRONT + .01)); sound.knock(at);
    for (const c of insects.crickets) if (!c.caught && c.pos.distanceTo(at) < .8) c.hush();
    const m = this.mark(); m.position.copy(at).setZ(FRONT + .002); m.userData.age = 0; m.material.uniforms.uAge.value = 0;
    m.material.uniforms.uTurn.value = Math.random() * .9 - .45; m.material.uniforms.uRing.value = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1;
    scene.add(m);
  }

  /** A mark that is not in use, or the oldest. */
  private mark() {
    const free = this.marks.find(m => !m.parent) ?? (this.marks.length >= MARK.most ? this.marks.reduce((a, b) => a.userData.age > b.userData.age ? a : b) : null);
    if (free) return free;
    const first = this.marks[0], m = new THREE.Mesh(first?.geometry ?? new THREE.PlaneGeometry(MARK.size, MARK.size), new THREE.ShaderMaterial({
      vertexShader: markVertex, fragmentShader: markFragment, transparent: true, depthWrite: false, uniforms: {uAge: {value: 0}, uTurn: {value: 0}, uRing: {value: 1}, uLight: {value: 1}}}));
    m.name = 'mark'; m.renderOrder = 3; this.marks.push(m); return m;
  }
}
