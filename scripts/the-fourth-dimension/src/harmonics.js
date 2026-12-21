// The registration of the instrument is the great door itself. Four
// independent stone ranks turn in XW. The pitches are taken from the film.
import * as T from 'three';
import { V, X, Q, PI, H, TAU, sin, smooth, at } from './math.js';
import { BRASS, BRONZE, ONYX, INK, GOLD, JOINT, WHITE, TURNED, ENAMEL } from './craft.js';
import { column, arcade, portalFrame, ticks } from './ornament.js';
import { next, shift, placeMoving, projectLeaf, CRYSTAL, WALNUT, PETROL } from './slices.js';
import { motif } from './score.js';
import { Prism } from './prism.js';
export const clavier = V(3.54, 0, 2.24);
export const ranks = [50, 53, 57, 60, 64, 67, 71];
export const names = ['D', 'F', 'A', 'C', 'E', 'G', 'B'];
const slot = (i) => motif.indexOf(ranks[i]);
const shiftKey = (i) => (i - 3) * 0.443;
export const notePoint = (i) => V(clavier.x + shiftKey(i), 1.11, clavier.z + 0.053);
const curtain = -13.361,
  span = 5.52 / 4,
  entryX = 0.78;
function flutes(c) {
  for (let s of [-1, 1]) {
    for (let bay = 0; bay < 4; bay++) {
      const z = (bay - 1.5) * 6.143;
      c.local(9.326 * s, 0, z, -s * H, () => {
        c.box(0, 3.405, -0.33, 5.872, 6.811, 0.677, PETROL, 0.018);
        for (let x of [-2.77, 2.77]) {
          column(c, x, 0, 0.354, 0.276, 6.93, ONYX, 20, 0);
          c.drum(x, 6.91, 0.354, 0.277, 0.851, BRASS, 0.019, 20);
        }
        c.box(0, 0.557, 0, 5.29, 1.115, 0.838, ONYX, 0.023);
        c.box(0, 1.163, 0, 5.43, 0.107, 0.994, BRASS, 0.011);
        for (let i = 0; i < 15; i++) {
          const x = (i - 7) * 0.327,
            h = 7.68 - 3.859 * Math.abs((i - 7) / 7) + 0.341 * sin(i * PI * 0.5);
          const k = i % 3 ? BRASS : CRYSTAL;
          c.lathe(
            x,
            1.219,
            0.311,
            [
              [0.029, 0],
              [0.131, 0.323],
              [0.144, 0.342],
              [0.144, 0.409],
              [0.128, 0.437],
              [0.128, h],
              [0.146, h + 0.016],
              [0.146, h + 0.082],
              [0.118, h + 0.082],
              [0.114, h - 0.518],
              [0.001, h - 0.519],
            ],
            k,
            12
          );
          c.box(x, 1.927, 0.443, 0.151, 0.098, 0.022, JOINT);
          c.box(x, 1.983, 0.449, 0.155, 0.031, 0.036, GOLD);
        }
        for (let i = 0; i < 2; i++) c.box(0, 3.312 + i * 1.398, 0.492, 5.529, 0.049, 0.08, BRONZE);
      });
    }
  }
}
function instrument(c) {
  c.box(0, 0.08, 0, 3.553, 0.157, 1.116, ONYX, 0.031);
  c.box(0, 0.17, 0, 3.332, 0.071, 0.982, TURNED, 0.011);
  for (let x of [-1.437, 1.437]) {
    c.drum(x, 0.188, 0, 0.191, 0.721, WALNUT, 0.02, 32);
    c.drum(x, 0.21, 0, 0.212, 0.082, BRASS, 0.009);
    c.drum(x, 0.787, 0, 0.219, 0.098, BRASS, 0.009);
  }
  c.box(0, 0.559, -0.199, 2.812, 0.426, 0.113, PETROL, 0.022);
  c.box(0, 0.922, 0, 3.523, 0.149, 0.884, WALNUT, 0.024);
  for (const h of [0.883, 0.961]) c.box(0, h, 0.429, 3.503, 0.012, 0.053, GOLD, 0.004);
  // The four nodes in the chased front trace the intervals, not a written answer.
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.741;
    c.orient([x, 0.548, -0.132], Q(X, H), () => {
      c.ring(0, 0, 0, 0.125, 0.007, GOLD, 32, 6);
      c.ring(0, 0, 0, 0.097, 0.004, BRASS, 32, 5);
      for (let j = 0; j <= i; j++) c.ball(0.044 * (j - i * 0.5), 0.005, 0, 0.016, 0.014, 0.016, GOLD, 10, 6);
    });
    if (i < 3) c.box(x + 0.37, 0.548, -0.135, 0.489, 0.006, 0.011, BRASS);
  }
  for (let i = 0; i < 7; i++) {
    const x = shiftKey(i);
    c.drum(x, 0.981, 0, 0.179, 0.064, BRONZE, 0.014);
    c.drum(x, 1.022, 0, 0.138, 0.042, TURNED, 0.007);
    c.drum(x, 1.048, 0, 0.031, 0.214, BRASS, 0.006, 16);
    c.box(x, 1.015, 0.316, 0.277, 0.046, 0.197, slot(i) < 0 ? ONYX : TURNED, 0.016);
    c.box(x, 1.039, 0.32, 0.22, 0.008, 0.15, ENAMEL, 0.011);
    for (let j = 0; j <= slot(i); j++)
      c.ball(x + (j - slot(i) / 2) * 0.042, 1.048, 0.32, 0.012, 0.006, 0.012, GOLD, 9, 5);
    c.rod([x, 0.998, -0.235], [x, 1.256, -0.235], 0.019, BRASS, 10);
    c.drum(x, 1.182, -0.235, 0.041, 0.044, TURNED, 0.006, 16);
  }
}
function bowl(c, i) {
  const h = 0.293 + 0.577 * 2 ** ((50 - ranks[i]) / 12),
    r = 0.197 - 0.0056 * i;
  c.lathe(
    0,
    0,
    0,
    [
      [0.012, 0],
      [0.071, 0],
      [0.076, 0.019],
      [0.063, 0.044],
      [0.034, 0.058],
      [0.037, 0.121],
      [0.092, 0.139],
      [r * 0.802, 0.222],
      [r, 0.347],
      [r * 0.963, h - 0.039],
      [r, h - 0.023],
      [r, h],
      [r - 0.009, h + 0.005],
      [r - 0.017, h - 0.003],
      [r - 0.017, h - 0.036],
      [r - 0.022, 0.341],
      [r * 0.69, 0.235],
      [0.081, 0.164],
      [0.01, 0.134],
    ],
    CRYSTAL,
    48
  );
  for (const y of [h - 0.039, h - 0.028, h - 0.011]) c.ring(0, y, 0, r - 0.002, 0.0035, TURNED, 56, 5);
  for (let j = 0; j < 12; j++) {
    const a = (TAU * j) / 12;
    c.local(0, 0, 0, a, () =>
      c.line(
        [
          [0, 0.15, 0.096],
          [0, 0.224, r * 0.811],
          [0, 0.283, r * 0.912],
          [0, 0.333, r * 0.99],
        ],
        0.0039,
        BRASS,
        5
      )
    );
  }
  c.ring(0, 0.047, 0, 0.053, 0.008, GOLD, 24, 6);
}
function hammer(c) {
  c.rod([0, 0, 0], [0, 0.211, 0.024], 0.009, TURNED, 12);
  c.ball(0, 0.227, 0.034, 0.032, 0.047, 0.032, WHITE, 16, 10);
}
function panel(c, i) {
  // Each rank has real side reveals and voussoirs. The change of width
  // is a homogeneous perspective of a rotation, not a door animation.
  for (let j = 0; j < 9; j++) {
    const h = (j + 0.5) * 0.818 - 3.681;
    c.box(0, h, 0, span - 0.006, 0.813, 0.58, i % 2 ? ONYX : INK, 0.016);
    c.box(0, h, 0.295, 1.116, 0.596, 0.07, PETROL, 0.021);
    for (const x of [-0.54, 0.54]) c.box(x, h, 0.334, 0.014, 0.616, 0.016, BRASS, 0.003);
    for (const y of [-0.299, 0.299]) c.box(0, h + y, 0.335, 1.093, 0.012, 0.016, BRASS, 0.003);
    for (const x of [-0.624, 0.624]) c.box(x, h, 0.298, 0.034, 0.81, 0.044, TURNED, 0.008);
  }
  c.orient([0, -0.143, 0.389], Q(X, H), () => {
    c.drum(0, -0.064, 0, 0.535, 0.093, BRONZE, 0.025, 48);
    c.drum(0, 0.022, 0, 0.461, 0.041, ENAMEL, 0.013, 48);
    ticks(c, 0, 0.068, 0, 0.426, 32, 0.107, GOLD);
    c.ring(0, 0.066, 0, 0.338, 0.008, TURNED);
    for (let j = 0; j <= i; j++) c.ball(0.131 * (j - i * 0.5), 0.072, 0, 0.044, 0.028, 0.044, GOLD, 20, 11);
  });
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * 0.117,
      h = 0.98 + 0.177 * (3 - Math.abs(j - 3));
    c.drum(x, -2.76, 0.371, 0.027, h, BRASS, 0.006, 10);
    c.drum(x, 0.89, 0.371, 0.027, h, BRASS, 0.006, 10);
  }
}
export class Organ {
  constructor(host, c) {
    this.host = host;
    this.c = c;
    const { chord } = host.ports;
    c.make('The sounding board', (o) => {
      flutes(o);
      portalFrame(o, chord, WHITE);
      arcade(o, 3.54, 8.04, -13.898, 2.78, 0.92, 0.59, ONYX);
      for (let i = 0; i < 13; i++) {
        const x = 3.54 + (i - 6) * 0.377,
          h = 2.341 * Math.sqrt(1 - ((i - 6) * 0.132) ** 2);
        o.drum(x, 8.057, -13.865, 0.064, h, BRASS, 0.005, 12);
      }
      o.local(...clavier.toArray(), 0, () => instrument(o));
    });
    this.wall = [];
    this.cups = [];
    this.strikers = [];
    for (let i = 0; i < 4; i++)
      this.wall.push(c.make('Stone stop ' + i, (o) => panel(o, i), { motion: true }));
    for (let i = 0; i < 7; i++) {
      this.cups.push(c.make('Resonator ' + names[i], (o) => bowl(o, i), { motion: true }));
      this.strikers.push(c.make('Pivot ' + names[i], hammer, { motion: true, contact: false }));
    }
    this.keys = Array(7).fill(0);
    new Prism(c.r, c, this.cups, this.keys);
    this.reset();
  }
  reset() {
    this.keys.fill(0);
    this.turn = Array(4).fill(0);
    this.targets = Array(4).fill(0);
    this.register = 0;
    this.request = 0;
    this.hint = -1;
    this.demo = -1;
    this.echo = -1;
    this.open = false;
    this.notice = '';
    this.paint();
  }
  sound(i, show = false) {
    this.host.fx('glass', notePoint(i), show ? 0.114 : 0.19, { n: ranks[i], dur: 6.11, cat: true });
    this.keys[i] = 1;
    this.host.dirty();
  }
  listen() {
    this.demo = 0;
    this.timer = 0;
    this.hint = -1;
  }
  press(i) {
    if (i < 0 || i > 6) return;
    this.demo = -1;
    this.hint = -1;
    this.sound(i);
    if (this.register === 15) return;
    const s = slot(i);
    if (s < 0) {
      this.register = 0;
      this.targets.fill(0);
      this.notice = 'The pipes settle. Listen for the four gold keys.';
      this.host.fx('masonry', V(3.54, 2, curtain), 0.19, { rate: 0.787, duration: 1.49 });
    } else {
      this.notice = '';
      if (!(this.register & (1 << s))) {
        this.register |= 1 << s;
        this.targets[s] = 1;
        this.host.fx('masonry', V(entryX + (s + 0.5) * span, 2, curtain), 0.23, {
          rate: 0.842 + s * 0.098,
          duration: 1.614,
        });
        if (this.register === 15) this.echo = 0.652;
      }
    }
  }
  release() {
    if (
      this.host.atGate([this.host.ports.chord, this.host.ports.echo], 2.05) ||
      this.host.app.pose.room === 'G'
    )
      return this.host.say('Come back and clear the doorway first.');
    this.register = 0;
    this.targets.fill(0);
    this.echo = -1;
    this.notice = '';
    this.host.fx('masonry', V(3.54, 2, curtain), 0.126, { rate: 0.855, duration: 1.85 });
  }
  tick(dt) {
    let change = false;
    if (this.demo >= 0 && (this.timer -= dt) <= 0) {
      if (this.demo < 4) {
        this.hint = ranks.indexOf(motif[this.demo++]);
        this.timer = 0.814;
        this.sound(this.hint, true);
      } else this.hint = this.demo = -1;
    }
    if (this.echo >= 0 && (this.echo -= dt) < 0) {
      for (let i = 0; i < 4; i++)
        this.host.fx('glass', V(entryX + (i + 0.5) * span, 3.5, curtain), 0.123, {
          dur: 8.21,
          n: motif[i] + 12,
          cat: true,
        });
    }
    for (let i = 0; i < 4; i++)
      if (this.turn[i] !== this.targets[i]) {
        this.turn[i] = next(this.turn[i], this.targets[i], 0.582, dt);
        change = true;
      }
    for (let i = 0; i < 7; i++)
      if (this.keys[i] > 0) {
        this.keys[i] = Math.max(0, this.keys[i] - dt * 1.53);
        change = true;
      }
    if (change) this.paint();
    else this.aperture();
  }
  aperture() {
    const { chord, echo } = this.host.ports;
    const inside = this.c.contains(chord.base.x, 2.763);
    const ajar = this.turn.some((t) => t > 0.014) && inside;
    if (ajar) this.host.orchard();
    this.open = inside && this.register === 15 && this.turn.every((t) => t >= 0.999);
    chord.enabled = echo.enabled = ajar;
    chord.passable = echo.passable = this.open;
  }
  paint() {
    for (let i = 0; i < 7; i++) {
      const x = clavier.x + shiftKey(i),
        s = this.keys[i],
        a = (1 - s) * TAU;
      const tilt = 0.057 * sin(6 * a) * s ** 2;
      placeMoving(this.cups[i], at(x, 1.184, clavier.z, 0).multiply(new T.Matrix4().makeRotationZ(tilt)));
      const sweep = -0.35 + 0.587 * smooth(1, 0.899, s) * (1 - smooth(0.874, 0.398, s));
      placeMoving(
        this.strikers[i],
        shift(x, 1.218, clavier.z - 0.235).multiply(new T.Matrix4().makeRotationX(sweep))
      );
    }
    for (let i = 0; i < 4; i++) {
      const t = smooth(0, 1, this.turn[i]);
      const s = i % 2 ? 1 : -1;
      const x = entryX + (i + 0.5) * span;
      const m = shift(x, 3.68, curtain).multiply(projectLeaf([s * t * H, 0, 0], 11.8));
      placeMoving(this.wall[i], m);
      this.wall[i].userData.part = t < 0.99994;
    }
    this.aperture();
    this.host.dirty();
  }
  get state() {
    return { mask: this.register, turn: this.turn, open: this.open, hint: this.hint };
  }
}
