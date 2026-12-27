// The chart: a great engraved sheet with the voyage standing on it in bronze and fire. Stars you have rekindled burn
// and hold gold threads home; the Silence is the part of the sheet with nothing printed on it, and it is coming.
import * as THREE from '../vendor/three-bellwether.min.js';
import { noise4, fbm, gridLine, seeded, turn } from './noise.js';
import { STAR_CLASSES, starClass } from './star.js';
import { makeSpec, DIFFICULTY, SKIES } from './content.js';
import { drawSky } from './ink.js';
import { NODE_KINDS, isBattle, reachable as reachableOf } from './run.js';
import { overlay, quadGeometry, inst, view, createThreads, createFlakes, fitView, aim, takeStage, leaveStage, borrowShip, drawKind, fontsReady, DISPLAY, CAPS, READ, clamp01, lerp, smooth, inOut, outCubic, inCubic, approach } from './atlas3d.js';
const { TSL } = THREE;
const { Fn, vec2, vec3, vec4, float, uniform, attribute, uv, texture, mix, smoothstep, clamp, max, min, pow, exp, dot, length, normalize, sin, cos, atan, abs, fract, cross,
  positionLocal, positionGeometry, positionWorld, normalWorld, normalGeometry, cameraPosition, cameraProjectionMatrix, cameraViewMatrix, modelWorldMatrix, color, varying } = TSL;

// The sheet is laid out in its own units: a runs along the voyage, c across it.
const A = 124, C = 69, STEP = 18.6, LX = l => (l - 4.55) * STEP, CZ = y => y * 53, MAXN = 32, FW = 256, FH = 128;
const sheetY = (a, c) => 15 * (Math.abs(a) / A) ** 3.4 + 1.3 * Math.sin(a * .045 + .6) * Math.cos(c * .05) - 2.2 * (c / C) ** 2;
const KIND = { cradle: 0, mute: 1, elite: 2, choir: 3, foundry: 4, drift: 5, caesura: 6, unsung: 7 };
const RADIUS = { cradle: 4.3, mute: 3.7, elite: 4.1, choir: 4.7, foundry: 3.4, drift: 3.2, caesura: 5, unsung: 6.6 };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'];
const COVER = { mute: 1, elite: 1, choir: 1, cradle: 1, caesura: 1, unsung: 0, foundry: 0, drift: 0 };     // which kinds have a ball of iron at their heart

export function createChart(stage, { labels = true } = {}) {
  const shared = { time: stage.env.timeUniform }, time = shared.time;
  const root = new THREE.Group(), board = new THREE.Group(); root.name = 'chart'; root.visible = false; root.add(board);
  const own = []; const keep = o => { own.push(o); return o; };

  // ---- fields painted on the processor: where the Silence reaches, what the lit stars hold, where their light falls ----
  const fieldTex = [0, 1].map(() => { const t = keep(new THREE.DataTexture(new Uint16Array(FW * FH * 4), FW, FH, THREE.RGBAFormat, THREE.HalfFloatType)); t.minFilter = t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; return t; });
  const U = {
    silence: uniform(-1.4), next: uniform(1), swap: uniform(0), show: uniform(1), ghost: uniform(1), hover: uniform(new THREE.Vector4(0, 0, 0, 0)), ship: uniform(new THREE.Vector2()), printGain: uniform(1), lit: uniform(0), portrait: uniform(0), mote: uniform(1),
  };
  const fA = texture(fieldTex[0]), fB = texture(fieldTex[1]);
  // r: layer at which this spot falls silent; g: distance from what holds it in print; b: starlight; a: distance to the nearest star
  const fieldAt = ac => { const t = ac.div(vec2(A * 2, C * 2)).add(.5); return mix(fA.sample(t).level(0), fB.sample(t).level(0), U.swap); };
  const wobble = (ac, near) => noise4(vec3(ac.mul(.075), 1.5)).r.mul(5).add(noise4(vec3(ac.mul(.3), 4)).g.mul(1.6)).mul(smoothstep(3, 13, near));
  // How far (in sheet units) a spot lies inside the blank. Positive is paper.
  const blank = (ac, f, s) => { const d = float(s).sub(f.r).mul(STEP).add(wobble(ac, f.a)), h = f.g.add(noise4(vec3(ac.mul(.16), 7)).r.mul(2.2)); return min(d, h.mul(1.1)); };

  // ---- the engraving ----------------------------------------------------------------------------------------------
  const cv = document.createElement('canvas'), printTex = keep(new THREE.CanvasTexture(cv)); printTex.colorSpace = THREE.NoColorSpace; printTex.anisotropy = 16; printTex.generateMipmaps = true; printTex.minFilter = THREE.LinearMipmapLinearFilter; printTex.flipY = false;
  let printed = '';
  function engraveSheet(portrait, force) {
    const w = stage.quality === 'ultra' ? (stage.mobile ? 4096 : 6144) : stage.quality === 'high' ? 4096 : 2048, key = w + ':' + portrait; if (key === printed && !force) return; printed = key;
    const S = w / (A * 2); if (cv.width !== w) { cv.width = w; cv.height = Math.round(C * 2 * S); printTex.dispose(); }
    const x = cv.getContext('2d'), rnd = seeded(77); x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.fillStyle = '#000'; x.fillRect(0, 0, w, cv.height);
    x.setTransform(S, 0, 0, S, A * S, C * S); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    const gold = (v = 1) => { x.strokeStyle = x.fillStyle = `rgb(${Math.round(v * 255)},0,0)`; }, blue = (v = 1) => { x.strokeStyle = x.fillStyle = `rgb(0,0,${Math.round(v * 255)})`; };
    const line = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); }, ring = (a, c, r, s = 0, e = 6.2832) => { x.beginPath(); x.arc(a, c, r, s, e); x.stroke(); };
    const text = (s, a, c, size, font = DISPLAY, { spacing = 0, turn = 0, italic = false, weight = '' } = {}) => { x.save(); x.translate(a, c); x.rotate(turn + (portrait ? Math.PI / 2 : 0)); x.scale(size / 100, size / 100); x.font = `${italic ? 'italic ' : ''}${weight} 100px ${font}`; x.textAlign = 'center'; x.textBaseline = 'middle'; if ('letterSpacing' in x) x.letterSpacing = spacing * 100 + 'px'; x.fillText(s, 0, 0); x.restore(); };
    // Swell of the ink: small wave strokes in rows, as on a sea chart.
    x.lineWidth = .07;
    for (let c = 6 - C; c < C - 5; c += 2.3) for (let a = -118 + rnd() * 6; a < 118; a += 3.4 + rnd() * 9) { const k = Math.sin(a * .06 + c * .09) + Math.cos(a * .033 - c * .11); if (k < .15) continue; blue(.2 + .35 * k); x.beginPath(); x.moveTo(a - 1.3, c); x.quadraticCurveTo(a - .6, c - .8, a, c); x.quadraticCurveTo(a + .6, c + .8, a + 1.5, c - .05); x.stroke(); }
    // Rhumb lines from the rose in the middle, and the rose itself.
    const RX = LX(5); x.save(); x.beginPath(); x.rect(-A + 5, -C + 5, A * 2 - 10, C * 2 - 10); x.clip();
    for (let i = 0; i < 64; i++) { const t = i / 64 * Math.PI * 2; gold(i % 8 === 0 ? .3 : i % 4 === 0 ? .2 : .11); x.lineWidth = i % 8 === 0 ? .09 : .06; line(RX + Math.cos(t) * 21.5, Math.sin(t) * 21.5, RX + Math.cos(t) * 260, Math.sin(t) * 260); }
    // Meridians: one for each leg of the voyage, bowed like the sides of a globe, and the parallels that cross them.
    for (let l = -1; l <= 10.5; l += .5) { const whole = l === Math.floor(l), bow = (l - 5) * .75; gold(whole ? .46 : .16); x.lineWidth = whole ? .12 : .06; x.beginPath(); for (let c = -C; c <= C; c += 2) { const a = LX(l) + bow * (1 - (c / C) ** 2) - bow; c === -C ? x.moveTo(a, c) : x.lineTo(a, c); } x.stroke(); if (whole) for (let c = 8 - C - (C & 1); c <= C - 6; c += 2) { const a = LX(l) + bow * (1 - (c / C) ** 2) - bow, k = c % 10 === 0 ? .9 : .45; x.lineWidth = .07; line(a - k, c, a + k, c); } }
    for (let k = -4; k <= 4; k++) { gold(k === 0 ? .34 : .17); x.lineWidth = .07; x.beginPath(); for (let a = -A; a <= A; a += 4) { const c = k * 13.8 * (1 + .1 * (1 - (a / A) ** 2)); a === -A ? x.moveTo(a, c) : x.lineTo(a, c); } x.stroke(); }
    x.restore();
    gold(.62); x.lineWidth = .16; ring(RX, 0, 21); x.lineWidth = .07; ring(RX, 0, 20.2); ring(RX, 0, 17.4); ring(RX, 0, 11); for (let i = 0; i < 180; i++) { const t = i / 180 * 6.2832, k = i % 15 === 0 ? 2.8 : i % 5 === 0 ? 1.7 : .9; line(RX + Math.cos(t) * 20.2, Math.sin(t) * 20.2, RX + Math.cos(t) * (20.2 - k), Math.sin(t) * (20.2 - k)); }
    for (let i = 15; i >= 0; i--) {     // sixteen points, each split into a lit side and a hatched side
      const t = i / 16 * 6.2832, big = i % 4 === 0 ? 17.2 : i % 2 === 0 ? 13.6 : 10.4, r0 = i % 4 === 0 ? 4 : 5.4, dt = Math.PI / (i % 4 === 0 ? 8 : 14), T = [RX + Math.cos(t) * big, Math.sin(t) * big], L = [RX + Math.cos(t - dt) * r0, Math.sin(t - dt) * r0], R = [RX + Math.cos(t + dt) * r0, Math.sin(t + dt) * r0];
      if (i % 2 && i % 4) { gold(.3); } else gold(.55); x.lineWidth = .09; x.beginPath(); x.moveTo(...T); x.lineTo(...L); x.lineTo(RX, 0); x.lineTo(...R); x.closePath(); x.stroke(); line(...T, RX, 0);
      for (let k = 1; k < 14; k++) { const q = k / 14, m = [lerp(T[0], RX, q), lerp(T[1], 0, q)], e = q < 1 - r0 / big ? [lerp(T[0], R[0], q / (1 - r0 / big)), lerp(T[1], R[1], q / (1 - r0 / big))] : [lerp(R[0], RX, (q - 1 + r0 / big) / (r0 / big)), lerp(R[1], 0, (q - 1 + r0 / big) / (r0 / big))]; x.lineWidth = .06; gold(.4); line(...m, ...e); }
    }
    // Rings about home and about the end.
    for (const [l, rs] of [[0, [9, 9.6, 13, 17, 17.5, 23]], [10, [10, 13, 13.6, 18, 23, 23.5, 30]]]) rs.forEach((r, i) => { gold(.42 - i * .04); x.lineWidth = i % 3 === 1 ? .15 : .07; x.setLineDash(i % 2 ? [] : [.8, .7]); ring(LX(l), 0, r); x.setLineDash([]); });
    for (let i = 0; i < 72; i++) { const t = i / 72 * 6.2832; gold(.3); x.lineWidth = .08; line(LX(0) + Math.cos(t) * 13, Math.sin(t) * 13, LX(0) + Math.cos(t) * (i % 2 ? 14.6 : 16.2), Math.sin(t) * (i % 2 ? 14.6 : 16.2)); }
    for (let i = 0; i < 48; i++) { const t = i / 48 * 6.2832; gold(.26); x.lineWidth = .07; x.beginPath(); x.moveTo(LX(10) + Math.cos(t) * 18, Math.sin(t) * 18); x.quadraticCurveTo(LX(10) + Math.cos(t + .16) * 20.5, Math.sin(t + .16) * 20.5, LX(10) + Math.cos(t + .02) * 23, Math.sin(t + .02) * 23); x.stroke(); }
    // Pricked stars.
    for (let i = 0; i < 620; i++) { const a = (rnd() - .5) * 236, c = (rnd() - .5) * (C * 2 - 12), m = rnd() ** 5; (rnd() < .5 ? gold : blue)(.35 + m * .5); const r = .1 + m * .62; if (m < .18) { x.beginPath(); x.arc(a, c, r, 0, 7); x.fill(); } else { x.beginPath(); for (let k = 0; k < 16; k++) { const t = k / 16 * 6.2832, q = k % 2 ? r * .3 : k % 4 ? r * .75 : r * 1.35; x.lineTo(a + Math.cos(t) * q, c + Math.sin(t) * q); } x.closePath(); x.fill(); } }
    // Border: rules, a chequered scale, numerals.
    x.lineWidth = .32; gold(.95); x.strokeRect(-A + 1.1, -C + 1.1, A * 2 - 2.2, C * 2 - 2.2); x.lineWidth = .1; gold(.8); x.strokeRect(-A + 1.8, -C + 1.8, A * 2 - 3.6, C * 2 - 3.6); x.strokeRect(-A + 3, -C + 3, A * 2 - 6, C * 2 - 6); x.lineWidth = .22; x.strokeRect(-A + 3.5, -C + 3.5, A * 2 - 7, C * 2 - 7);
    for (let i = 0; i < 124; i += 2) for (const s of [-1, 1]) { gold(.6); x.fillRect(-A + 1.8 + i * (A * 2 - 3.6) / 124, s < 0 ? -C + 1.8 : C - 3, (A * 2 - 3.6) / 124, 1.2); } for (let i = 0; i < 62; i += 2) for (const s of [-1, 1]) x.fillRect(s < 0 ? -A + 1.8 : A - 3, -C + 1.8 + i * (C * 2 - 3.6) / 62, 1.2, (C * 2 - 3.6) / 62);
    for (let l = 1; l <= 9; l++) for (const s of [-1, 1]) { gold(.95); text(ROMAN[l], LX(l), s * (C - 6.3), 3.4, CAPS); }
    // Names of the two halves of the sky, letter by letter, and the title.
    gold(.4); if (portrait) { text('The Near Choir', LX(2.5), 0, 5.4, CAPS, { spacing: .1 }); text('The Far Choir', LX(7.5), 0, 5.4, CAPS, { spacing: .1 }); } else { text('The Near Choir', LX(2.5), 22, 5.2, CAPS, { spacing: .22 }); text('The Far Choir', LX(7.5), -22, 5.2, CAPS, { spacing: .22 }); }
    const T = portrait ? [LX(5) + 5, -46] : [LX(5), -50]; gold(1); const down = (k) => portrait ? [T[0] - k, T[1]] : [T[0], T[1] + k];
    text('A chart of', ...down(-3.4), 3.5, DISPLAY, { italic: true }); text('the Choir', ...down(1), 5.4, CAPS); gold(.8); text('as it was last heard', ...down(5.6), 2.7, DISPLAY, { italic: true });
    x.save(); x.translate(...down(9)); if (portrait) x.rotate(Math.PI / 2); gold(.7); x.lineWidth = .12; x.beginPath(); x.moveTo(-9, 0); x.bezierCurveTo(-5, -1.6, -3, 1.6, 0, 0); x.bezierCurveTo(3, -1.6, 5, 1.6, 9, 0); x.stroke(); x.beginPath(); x.arc(0, 0, .5, 0, 7); x.fill(); x.restore();
    // A scale of beats, for no one's use but the engraver's.
    x.save(); x.translate(LX(5), 51); if (portrait) x.rotate(Math.PI / 2); gold(.7); x.lineWidth = .1; for (let i = 0; i < 8; i++) { x.strokeRect(-12 + i * 3, 0, 3, .9); if (i % 2) x.fillRect(-12 + i * 3, 0, 3, .9); } x.restore(); if (portrait) text('one bar, four beats', LX(5) - 3, 51, 2.3, DISPLAY, { italic: true }); else text('one bar, four beats', LX(5), 54.6, 2.3, DISPLAY, { italic: true });
    printTex.needsUpdate = true;
    try { stage.renderer.initTexture(printTex); } catch (e) { console.warn('The sheet will be uploaded when it is first shown.', e); }   // a large picture: hand it to the graphics card while loading, not on the first jump
  }

  // ---- the sheet --------------------------------------------------------------------------------------------------
  const sheetGeo = keep(new THREE.PlaneGeometry(A * 2, C * 2, 200, 100)); sheetGeo.rotateX(-Math.PI / 2);
  { const p = sheetGeo.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, sheetY(p.getX(i), p.getZ(i))); }
  const sheetMat = keep(new THREE.NodeMaterial()); sheetMat.name = 'chart sheet'; sheetMat.side = THREE.DoubleSide;
  const vAC = varying(vec2(0), 'vSheet');
  sheetMat.positionNode = Fn(() => {
    const ac = positionLocal.xz.toVar(), f = fieldAt(ac), e = blank(ac, f, U.silence).toVar(); vAC.assign(ac);
    // The blank lies on the print like a second skin, and its edge lifts.
    return positionLocal.add(vec3(0, smoothstep(-.6, 1.6, e).mul(.55).add(exp(e.sub(1.2).div(1.7).pow(2).negate()).mul(1.5)), 0));
  })();
  sheetMat.fragmentNode = Fn(() => {
    const ac = vAC, f = fieldAt(ac).toVar(), t = ac.div(vec2(A * 2, C * 2)).add(.5), p = texture(printTex, t).toVar();
    const e = blank(ac, f, U.silence).toVar(), grain = noise4(vec3(ac.mul(1.9), 2)).r.mul(.7).add(noise4(vec3(ac.mul(5.3), 6)).g.mul(.45)).toVar(), deckle = e.add(grain.mul(.5)).toVar();
    const inP = smoothstep(-.12, .12, deckle).toVar();
    // Ink: marbled indigo, gilded where the starlight falls.
    const m = fbm(vec3(ac.mul(.035), 3), 5).toVar(), m2 = noise4(vec3(ac.mul(.05).add(m.mul(.6)), 9)).toVar(), glow = f.b.mul(U.lit.mul(.35).add(.65)).toVar();
    const ink = mix(color('#050817'), color('#14224d'), smoothstep(-.55, .75, m.add(m2.g.mul(.5)))).mul(.62).toVar();
    ink.addAssign(color('#1f5a6e').mul(smoothstep(.15, .8, m2.r)).mul(.1)); ink.addAssign(color('#c8701e').mul(glow.mul(.13)));
    const worn = smoothstep(-.9, .1, grain.add(.35)).mul(.35).add(.65);
    // Close to the blank the lines are already failing: they break up, then stop.
    const failing = smoothstep(-9, -.4, e).toVar(), hold = smoothstep(failing.mul(1.25).sub(.3), failing.mul(1.25).add(.12), grain.mul(.5).add(.55)).toVar();
    ink.addAssign(mix(color('#d9a441'), color('#ffd98a'), glow.min(1)).mul(p.r).mul(glow.mul(1.5).add(.42)).mul(worn).mul(hold).mul(U.printGain));
    ink.addAssign(color('#7f9cdc').mul(p.b).mul(.32).mul(worn).mul(hold).mul(U.printGain));
    // The great contour rings that starlight presses into the ink.
    const cont = gridLine(f.b.max(1e-3).log2().mul(2.2), 1).mul(smoothstep(.03, .2, f.b)).mul(smoothstep(1.6, .7, f.b)).mul(.2); ink.addAssign(color('#ffd98a').mul(cont).mul(hold));
    // What the next jump will cost: slanting strokes over the ground that will be lost.
    const e2 = blank(ac, f, U.next).toVar(), soon = smoothstep(-.3, .3, e2).mul(smoothstep(.4, -.4, e)).toVar(), hx = ac.x.add(ac.y).mul(.62);
    const hatch = smoothstep(.16, .05, abs(fract(hx).sub(.5)).sub(fract(hx.fwidth()).mul(0)).sub(.06)).mul(soon), rule = smoothstep(.34, .16, abs(e2)).mul(smoothstep(.5, .58, fract(ac.y.sub(ac.x.mul(.4)).mul(.34)).sub(.5).abs().add(.3)));
    ink.assign(mix(ink, ink.mul(.72).add(color('#f1e7d0').mul(.085)), soon.mul(U.ghost))); ink.addAssign(color('#f1e7d0').mul(hatch.mul(.085).add(rule.mul(.62)).mul(U.ghost)));
    ink.mulAssign(exp(deckle.min(0).mul(.55)).mul(.72).oneMinus());                                                      // the shadow of the lifted edge
    // Paper: laid lines, fibres, and the engraving still faintly pressed into it with no ink in the grooves.
    const q = vec2(.0014, .0021), pr = texture(printTex, t.add(q)).r.sub(texture(printTex, t.sub(q)).r).mul(.16);
    const fibre = noise4(vec3(ac.x.mul(.9), ac.y.mul(7), 3)).r.mul(.05).add(noise4(vec3(ac.x.mul(8), ac.y.mul(.8), 5)).g.mul(.045)), laid = sin(ac.y.mul(9)).mul(.012);
    const shade = smoothstep(0, 4.2, deckle).mul(.36).add(.64).toVar(), curl = exp(deckle.sub(.75).div(.5).pow(2).negate()).mul(.2);
    const paper = color('#ece1c8').mul(float(.62).add(fibre).add(laid).add(pr).add(m2.r.mul(.035)).add(curl)).mul(shade).toVar(); paper.addAssign(color('#d9843a').mul(glow.mul(.1)));
    const lipBurn = smoothstep(.55, .0, deckle).mul(.5); paper.mulAssign(vec3(lipBurn.mul(.55).oneMinus(), lipBurn.oneMinus(), lipBurn.mul(1.2).oneMinus()));
    const out = mix(ink, paper, inP).toVar();
    // Sheet is laid out from home outwards when a voyage begins.
    const lay = U.show.mul(A * 2 + 30).sub(A + 15), edge = lay.sub(ac.x).add(m.mul(9)).toVar();
    out.addAssign(color('#ffd98a').mul(exp(abs(edge).mul(-.5))).mul(1.2).mul(smoothstep(1, .9, U.show))); edge.lessThan(0).discard();
    return vec4(out, 1);
  })();
  const sheet = new THREE.Mesh(sheetGeo, sheetMat); sheet.name = 'chart sheet'; sheet.frustumCulled = false; board.add(sheet);

  // ---- bronze -----------------------------------------------------------------------------------------------------
  const bronze = keep(new THREE.MeshStandardNodeMaterial({ metalness: 1, roughness: .34, side: THREE.DoubleSide })); bronze.name = 'chart bronze';
  bronze.colorNode = Fn(() => { const n = noise4(positionWorld.mul(.55)).toVar(), v = smoothstep(.1, .55, n.r.add(noise4(positionWorld.mul(2.1)).g.mul(.5))); return mix(color('#a5834f'), color('#4f9c8a').mul(.55), v.mul(.55)); })();
  bronze.roughnessNode = noise4(positionWorld.mul(1.3)).r.mul(.16).add(.36);
  const pale = keep(new THREE.MeshStandardNodeMaterial({ color: '#e9dec6', metalness: 0, roughness: .95, side: THREE.DoubleSide, flatShading: true })); pale.name = 'chart paper';
  // The frame goes white with the sheet inside it.
  const rail = keep(new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide })); rail.name = 'chart rail';
  { const s = smoothstep(3, -3, positionLocal.x.sub(U.silence.sub(4.55).mul(STEP)).add(noise4(positionLocal.mul(.3)).r.mul(5))); rail.colorNode = mix(mix(color('#a5834f'), color('#4f9c8a').mul(.55), smoothstep(.15, .6, noise4(positionLocal.mul(.5)).r).mul(.5)), color('#e9dec6'), s); rail.metalnessNode = s.oneMinus(); rail.roughnessNode = mix(.36, .95, s); }
  {
    const pts = [], add = (a, c) => pts.push(new THREE.Vector3(a, sheetY(clampA(a), c) + .35, c)), R = 5, ax = A + .6, cz = C + .6; function clampA(a) { return Math.max(-A, Math.min(A, a)); }
    for (let i = 0; i <= 60; i++) add(lerp(-ax + R, ax - R, i / 60), -cz); for (let i = 1; i < 6; i++) { const t = i / 6 * Math.PI / 2; add(ax - R + Math.sin(t) * R, -cz + R - Math.cos(t) * R); }
    for (let i = 0; i <= 30; i++) add(ax, lerp(-cz + R, cz - R, i / 30)); for (let i = 1; i < 6; i++) { const t = i / 6 * Math.PI / 2; add(ax - R + Math.cos(t) * R, cz - R + Math.sin(t) * R); }
    for (let i = 0; i <= 60; i++) add(lerp(ax - R, -ax + R, i / 60), cz); for (let i = 1; i < 6; i++) { const t = i / 6 * Math.PI / 2; add(-ax + R - Math.sin(t) * R, cz - R + Math.cos(t) * R); }
    for (let i = 0; i <= 30; i++) add(-ax, lerp(cz - R, -cz + R, i / 30)); for (let i = 1; i < 6; i++) { const t = i / 6 * Math.PI / 2; add(-ax + R - Math.cos(t) * R, -cz + R - Math.sin(t) * R); }
    const curve = new THREE.CatmullRomCurve3(pts, true), geos = [new THREE.TubeGeometry(curve, 720, .62, 10, true)];
    const c2 = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p.x * 1.017, p.y - .9, p.z * 1.034)), true); geos.push(new THREE.TubeGeometry(c2, 720, .3, 8, true));
    // A bead on the rail for every leg, and a finial at each corner.
    for (let l = -1; l <= 10; l++) for (const s of [-1, 1]) { const b = new THREE.SphereGeometry(l % 5 === 0 ? 1.7 : 1.15, 20, 14); b.translate(LX(l), sheetY(LX(l), C) + .6, s * (C + .8)); geos.push(b); const r = new THREE.TorusGeometry(l % 5 === 0 ? 2.1 : 1.5, .2, 8, 28); r.rotateY(Math.PI / 2); r.translate(LX(l), sheetY(LX(l), C) + .6, s * (C + .8)); geos.push(r); }
    for (const s of [-1, 1]) for (const q of [-1, 1]) { const f = new THREE.LatheGeometry([[0, 6.4], [.25, 5.6], [.2, 4.9], [1.1, 4.2], [1.3, 3.3], [.7, 2.5], [.5, 1.6], [1.6, .9], [2.1, 0], [1.4, -1], [0, -1.3]].map(p => new THREE.Vector2(...p)), 24); f.translate(s * (A - .8), sheetY(A, C) + 1, q * (C - .8)); geos.push(f); }
    const g = keep(THREE.mergeGeometries(geos.map(g0 => { const g1 = g0.index ? g0.toNonIndexed() : g0; for (const k of Object.keys(g1.attributes)) if (k !== 'position' && k !== 'normal') g1.deleteAttribute(k); return g1; }))); geos.forEach(g0 => g0.dispose());
    const f = new THREE.Mesh(g, rail); f.name = 'chart frame'; f.frustumCulled = false; board.add(f);
  }
  // Two pointers that slide along the rails to the leg of the voyage you have reached.
  const arch = new THREE.Group(); arch.name = 'pointers'; board.add(arch);
  {
    const geos = []; for (const s of [-1, 1]) { const a = new THREE.ConeGeometry(1.5, 5, 4); a.scale(1, 1, .5); a.rotateX(s * -Math.PI / 2); a.translate(0, 1.6, s * (C - 4.4)); const b = new THREE.TorusGeometry(2.6, .34, 8, 30); b.rotateY(Math.PI / 2); b.translate(0, .6, s * (C + .8)); const c = new THREE.OctahedronGeometry(1.5); c.scale(.6, 1.9, .6); c.translate(0, 5.4, s * (C + .8)); geos.push(a, b, c); }
    const m = new THREE.Mesh(keep(THREE.mergeGeometries(geos.map(g0 => { const g1 = g0.index ? g0.toNonIndexed() : g0; g1.deleteAttribute('uv'); return g1; }))), keep(new THREE.NodeMaterial())); geos.forEach(g0 => g0.dispose());
    m.material.name = 'chart pointers'; m.material.fragmentNode = Fn(() => { const n = normalize(normalWorld); return vec4(mix(color('#c9822c'), color('#fff0cf'), smoothstep(-.2, 1, dot(n, normalize(vec3(-.5, .8, .4))))).mul(1.15), 1); })(); arch.add(m);
  }

  // ---- medallions: the engraved seat of every star, different for each kind of place -------------------------------
  const medGeo = keep(quadGeometry()), mP = inst(medGeo, 'mP', MAXN, 4), mS = inst(medGeo, 'mS', MAXN, 4), mE = inst(medGeo, 'mE', MAXN, 4); medGeo.instanceCount = MAXN;
  const medMat = keep(overlay(new THREE.NodeMaterial())); medMat.name = 'medallions'; medMat.side = THREE.DoubleSide; medMat.polygonOffset = true; medMat.polygonOffsetFactor = -4; medMat.polygonOffsetUnits = -8;
  const vQ = varying(vec2(0), 'vMedQ'), vMS = varying(vec4(0), 'vMedS'), vME = varying(vec4(0), 'vMedE'); const EXT = 3.4;
  medMat.vertexNode = Fn(() => {
    const p = attribute('mP', 'vec4'), e = attribute('mE', 'vec4'); vQ.assign(positionGeometry.xy.mul(EXT)); vMS.assign(attribute('mS', 'vec4')); vME.assign(e);
    const o = positionGeometry.xy.mul(EXT).mul(p.w); return cameraProjectionMatrix.mul(cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(p.x.add(o.x), p.y.add(o.x.mul(e.x)).add(.55), p.z.add(o.y), 1))));
  })();
  medMat.fragmentNode = Fn(() => {
    // mS: kind, reach, here, shown.  mE: slope, hover, doomed, dim
    const q = vQ, r = length(q).toVar(), a = atan(q.y, q.x).toVar(), k = vMS.x, w = r.fwidth().max(.004).toVar(), is = n => smoothstep(.4, .1, abs(k.sub(n)));
    const ln = (at, h = .012) => smoothstep(w.mul(1.1).add(h), w.mul(.1).add(h).sub(w.mul(.1)), abs(r.sub(at))), band = (lo, hi) => smoothstep(lo - .02, lo, r).mul(smoothstep(hi + .02, hi, r));
    const spokes = (n, h) => { const f = abs(fract(a.div(6.28318).mul(n)).sub(.5)).div(n).mul(6.28318).mul(r); return smoothstep(w.mul(1.1).add(h), float(h), f); };
    const cog = (n, p) => pow(abs(cos(a.mul(n * .5))), p);
    const g = ln(1.32, .016).add(ln(1.42, .004)).toVar();
    g.addAssign(is(KIND.mute).add(is(KIND.cradle)).mul(spokes(24, .01).mul(band(1.42, 1.56))));
    g.addAssign(is(KIND.elite).mul(ln(cog(10, 5).mul(.5).add(1.46), .02).add(spokes(40, .004).mul(band(1.32, 1.45)))));
    g.addAssign(is(KIND.choir).mul(ln(cog(8, .7).mul(.44).add(1.46), .018).add(ln(cog(8, .7).mul(.28).add(1.46), .004)).add(spokes(8, .008).mul(band(1.42, 1.66)))));
    const hex = r.mul(cos(fract(a.div(6.28318).mul(6)).sub(.5).mul(6.28318 / 6))); g.addAssign(is(KIND.foundry).mul(smoothstep(w.add(.02), .012, abs(hex.sub(1.62))).add(smoothstep(w.add(.004), .0, abs(hex.sub(1.52))))));
    g.addAssign(is(KIND.drift).mul(ln(sin(a.mul(14)).mul(.06).add(1.58), .012).add(ln(sin(a.mul(14).add(2)).mul(.06).add(1.7), .004))));
    g.addAssign(is(KIND.caesura).add(is(KIND.unsung)).mul(ln(1.62, .03).add(ln(1.75, .006)).add(spokes(60, .006).mul(band(1.62, 1.75)))));
    const show = vMS.w, dim = vME.w, reach = vMS.y, here = vMS.z, hov = vME.y;
    const c = mix(color('#d9a441').mul(.62), color('#ffd98a').mul(1.1), reach.max(here)).mul(g.min(1.2)).mul(dim).toVar(), alpha = float(0).toVar();
    // The star's own shadow on the ink, so you can see that it stands above the sheet.
    alpha.assign(smoothstep(1.3, .2, length(q.sub(vec2(.18, .1)))).mul(.5)); alpha.assign(max(alpha, g.min(1).mul(dim).mul(.7)));
    // Open to you: a slow gold ring turning, and another breathing outwards.
    const br = fract(time.mul(.5).add(k.mul(.13))).toVar(), arcs = smoothstep(.16, .22, abs(fract(a.div(6.28318).mul(3).add(time.mul(.06))).sub(.5)));
    c.addAssign(color('#ffd98a').mul(reach).mul(ln(2.08, .035).mul(arcs).mul(1.25).add(ln(br.mul(1.1).add(1.75), .02).mul(br.oneMinus()).mul(.8)).add(smoothstep(2.4, 1.2, r).mul(.05))));
    c.addAssign(color('#ffd98a').mul(hov).mul(ln(2.32, .05).mul(1.2).add(smoothstep(2.8, 1.2, r).mul(.16)).add(spokes(4, .05).mul(band(2.36, 2.72)).mul(1.4))));
    // You are here: an unbroken double ring with four marks.
    c.addAssign(color('#fff0cf').mul(here).mul(ln(1.95, .05).add(ln(2.12, .012)).add(spokes(4, .06).mul(band(2.12, 2.5))).mul(1.15)));
    // Lost if you leave: a broken ring of bone.
    const bone = vME.z.mul(ln(1.86, .035)).mul(smoothstep(.2, .26, abs(fract(a.div(6.28318).mul(9)).sub(.5)))); c.addAssign(color('#f1e7d0').mul(bone).mul(.75));
    return vec4(c.mul(show), alpha.max(bone).mul(show));
  })();
  const medals = new THREE.Mesh(medGeo, medMat); medals.name = 'medallions'; medals.frustumCulled = false; medals.renderOrder = 8; board.add(medals);

  // ---- the stars themselves ---------------------------------------------------------------------------------------
  const ballGeo = keep(new THREE.InstancedBufferGeometry()); { const s = new THREE.IcosahedronGeometry(1, stage.quality === 'low' ? 10 : 20); ballGeo.setAttribute('position', s.attributes.position); }
  const bP = inst(ballGeo, 'bP', MAXN, 4), bS = inst(ballGeo, 'bS', MAXN, 4), bB = inst(ballGeo, 'bB', MAXN, 4), bH = inst(ballGeo, 'bH', MAXN, 4); ballGeo.instanceCount = MAXN;
  const ballMat = keep(new THREE.NodeMaterial()); ballMat.name = 'chart stars';
  const vD = varying(vec3(0), 'vBallD'), vN = varying(vec3(0), 'vBallN'), vW = varying(vec3(0), 'vBallW'), vS = varying(vec4(0), 'vBallS'), vB = varying(vec4(0), 'vBallB'), vH = varying(vec4(0), 'vBallH');
  ballMat.vertexNode = Fn(() => {
    const p = attribute('bP', 'vec4'), s = attribute('bS', 'vec4'), b = attribute('bB', 'vec4'), n = positionGeometry, sp = time.mul(.12).add(b.w);
    vD.assign(vec3(n.x.mul(cos(sp)).add(n.z.mul(sin(sp))), n.y, n.z.mul(cos(sp)).sub(n.x.mul(sin(sp))))); vS.assign(s); vB.assign(b); vH.assign(attribute('bH', 'vec4'));
    const crush = noise4(vD.mul(1.3).add(b.w)).a.mul(.5).sub(.22).mul(s.y), sway = noise4(vD.mul(2).add(vec3(0, time.mul(.3), b.w))).r.mul(.035).mul(s.x);
    vN.assign(modelWorldMatrix.mul(vec4(n, 0)).xyz); const w = modelWorldMatrix.mul(vec4(p.xyz.add(n.mul(p.w).mul(attribute('bH', 'vec4').w).mul(crush.add(sway).add(1))), 1)); vW.assign(w.xyz); return cameraProjectionMatrix.mul(cameraViewMatrix.mul(w));
  })();
  ballMat.fragmentNode = Fn(() => {
    // bS: lit, paper, kindle, dim
    const d = normalize(vD).toVar(), N = normalize(vN).toVar(), V = normalize(cameraPosition.sub(vW)).toVar(), mu = max(dot(N, V), 0).toVar(), lit = vS.x, seed = vB.w, L = normalize(vec3(-.55, .72, .42));
    const c1 = noise4(d.mul(1.8).add(seed)).toVar(), c2 = noise4(turn(d).mul(4.4).add(seed)).toVar();
    const bump = vec3(c2.r, c2.g, noise4(d.mul(4.4).add(3)).r).mul(.3).add(vec3(c1.r, c1.g, c2.r).mul(.2)), n = normalize(N.sub(bump)), diff = max(dot(n, L), 0).toVar(), spec = pow(max(dot(n, normalize(L.add(V))), 0), 22);
    const iron = mix(color('#22222e'), color('#57483a'), c1.r.mul(.5).add(.5)).mul(diff.mul(1.7).add(.16)).add(color('#f0cf94').mul(spec).mul(.55)).add(color('#6a86d8').mul(pow(mu.oneMinus(), 3)).mul(.5)).toVar();
    const seam = smoothstep(mix(.06, .16, vS.z), 0, c1.a).toVar(); iron.addAssign(mix(color('#a3200c'), color('#ffb347'), vS.z.mul(.7)).mul(seam).mul(vS.z.mul(3).add(.35)).mul(sin(time.mul(1.6).add(seed)).mul(.25).add(.8)));
    const w = noise4(d.mul(2.2).add(vec3(0, time.mul(.11), seed))).rgb, heat = noise4(d.mul(3.1).add(w.mul(.7))).r.mul(.65).add(c2.a.mul(.4)).add(.42);
    const fire = mix(vB.rgb.mul(.75), vH.rgb.mul(1.35), smoothstep(.3, .95, heat)).mul(mu.pow(.5).mul(.95).add(.62)).toVar();
    // Paper: crushed flat facets, no light of its own.
    const fold = smoothstep(.0, .1, c1.a).mul(.3).add(.7), pn = normalize(N.sub(vec3(c1.r, c1.g, c1.b.sub(.4)).mul(.9))), sheetC = color('#ece2cc').mul(max(dot(pn, L), 0).mul(.62).add(.24)).mul(fold);
    const out = mix(iron, fire, smoothstep(0, .5, lit.mul(1.5).sub(c1.a.mul(.8)))).toVar(); out.assign(mix(out, sheetC, smoothstep(.0, .4, vS.y.mul(1.4).sub(c1.b.mul(.4)))));
    return vec4(out.mul(vS.w), 1);
  })();
  const balls = new THREE.Mesh(ballGeo, ballMat); balls.name = 'chart stars'; balls.frustumCulled = false; board.add(balls);

  // Splendour round the lit ones, ember-breath round the living, and a pool of nothing round the Mute's own places.
  const corGeo = keep(quadGeometry()); for (const [k, v] of [['bP', bP], ['bS', bS], ['bB', bB], ['bH', bH]]) corGeo.setAttribute(k, v); const cE = inst(corGeo, 'cE', MAXN, 4); corGeo.instanceCount = MAXN;
  const corMat = keep(overlay(new THREE.NodeMaterial())); corMat.name = 'chart splendour'; const vC = varying(vec2(0), 'vCorQ'), vCE = varying(vec4(0), 'vCorE'); const CX = 5.4;
  corMat.vertexNode = Fn(() => {
    const p = attribute('bP', 'vec4'), v = cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(p.xyz, 1))).toVar(); vC.assign(positionGeometry.xy.mul(CX)); vS.assign(attribute('bS', 'vec4')); vB.assign(attribute('bB', 'vec4')); vH.assign(attribute('bH', 'vec4')); vCE.assign(attribute('cE', 'vec4'));
    return cameraProjectionMatrix.mul(vec4(v.xy.add(positionGeometry.xy.mul(CX).mul(p.w)), v.z.sub(p.w.mul(.2)), 1));
  })();
  corMat.fragmentNode = Fn(() => {
    // cE: flash, dark, reach, shown
    const q = vC, r = length(q).toVar(), a = atan(q.y, q.x).add(time.mul(.05)).add(vB.w).toVar(), o = max(r.sub(.96), 0).toVar(), lit = vS.x.mul(vS.y.oneMinus()).toVar(), aa = fract(a.div(6.28318).mul(16)).sub(.5);
    const cell = a.div(6.28318).mul(16).floor(), odd = cell.mod(2), sway = sin(r.mul(6).sub(time.mul(1.2)).add(cell)).mul(.12).mul(odd), fu = abs(aa.add(sway)).toVar(), len = mix(2.9, 2.25, odd), tp = clamp(len.sub(r).div(len.sub(1)), 0, 1).toVar(), hw = tp.mul(mix(.15, .26, odd)), w = fu.fwidth().max(.004);
    const body = smoothstep(hw.add(w), hw.sub(w), fu).mul(tp), edge = smoothstep(w.mul(1.5), 0, abs(fu.sub(hw))).mul(smoothstep(0, .08, tp));
    const c = vB.rgb.mul(exp(o.mul(-1.5)).mul(.5)).add(vH.rgb.mul(exp(o.mul(-6)))).add(mix(vB.rgb, vH.rgb, tp).mul(body.mul(.24).add(edge.mul(.75)))).mul(lit).mul(vCE.x.mul(2).add(1)).toVar();
    c.addAssign(color('#d9641e').mul(exp(o.mul(-2.6))).mul(vS.z).mul(lit.oneMinus()).mul(vS.y.oneMinus()).mul(.55).mul(vS.w));
    c.addAssign(vH.rgb.mul(vCE.x).mul(exp(o.mul(-1.1))).mul(1.6));
    const hole = smoothstep(4.6, .8, r).pow(1.6).mul(vCE.y).mul(.9), rim = smoothstep(.96, 1, r);
    return vec4(c.mul(rim).mul(smoothstep(CX, CX * .5, r)), hole.mul(rim)).mul(vCE.w);
  })();
  const coronas = new THREE.Mesh(corGeo, corMat); coronas.name = 'chart splendour'; coronas.frustumCulled = false; coronas.renderOrder = 14; board.add(coronas);

  // ---- furniture: what makes each kind of place itself ------------------------------------------------------------
  const flat = g0 => { const g = g0.index ? g0.toNonIndexed() : g0; for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k); return g; }, merge = list => keep(THREE.mergeGeometries(list.map(flat)));
  const at = (g, m) => { g.applyMatrix4(m); return g; }, M4 = (p, q, s = [1, 1, 1]) => new THREE.Matrix4().compose(new THREE.Vector3(...p), q || new THREE.Quaternion(), new THREE.Vector3(...s)), Up = new THREE.Vector3(0, 1, 0), to = v => new THREE.Quaternion().setFromUnitVectors(Up, new THREE.Vector3(...v).normalize());
  const glowMat = (c, k) => { const m = keep(new THREE.NodeMaterial()); const heat = noise4(positionLocal.mul(3.1).add(vec3(0, time.mul(.35), 0))).toVar(); m.fragmentNode = vec4(mix(color(c), color('#fff0cf'), smoothstep(.1, .7, heat.r)).mul(heat.g.mul(.3).add(1)).mul(k), 1); return m; };
  const molten = glowMat('#f2842a', 2.1), lampM = glowMat('#4f9c8a', 1.7), hotLamp = glowMat('#ffc566', 2.2);
  const geo = {
    stem: merge([at(new THREE.CylinderGeometry(.12, .2, 1, 8), M4([0, .5, 0])), at(new THREE.CylinderGeometry(.75, 1.05, .1, 20), M4([0, .06, 0]))]),
    cradle: merge([at(new THREE.TorusGeometry(1.36, .12, 10, 60, Math.PI * 1.16), M4([0, 0, 0], new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.PI * .92)))), at(new THREE.TorusGeometry(1.36, .12, 10, 60, Math.PI * 1.16), M4([0, 0, 0], new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, Math.PI * .92, 'YXZ')))), at(new THREE.TorusGeometry(1.36, .07, 8, 60), M4([0, .32, 0], new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), [.96, .96, .96]))]),
    ring: merge([new THREE.TorusGeometry(1.62, .055, 8, 90), at(new THREE.TorusGeometry(1.74, .03, 6, 90), M4([0, 0, 0])), ...Array.from({ length: 12 }, (_, i) => at(new THREE.SphereGeometry(.095, 8, 6), M4([Math.cos(i / 6 * Math.PI) * 1.68, Math.sin(i / 6 * Math.PI) * 1.68, 0])))]),
    thorn: merge(Array.from({ length: 14 }, (_, i) => { const y = 1 - (i + .5) / 14 * 2, s = Math.sqrt(1 - y * y), t = i * 2.39996, d = [Math.cos(t) * s, y, Math.sin(t) * s], L = 1 + (i % 3) * .28; return at(new THREE.ConeGeometry(.3, L, 3, 1), M4(d.map(v => v * (1 + L * .42)), to(d), [1, 1, .45])); })),
    crucible: merge([new THREE.LatheGeometry([[0, -.72], [.5, -.7], [.86, -.36], [1.04, .2], [1.12, .62], [1.24, .72], [1.2, .8], [1, .72], [.94, .3]].map(p => new THREE.Vector2(...p)), 40), at(new THREE.TorusGeometry(1.09, .07, 8, 48), M4([0, .3, 0], new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)))), ...[0, 1, 2].map(i => at(new THREE.CylinderGeometry(.09, .13, 1.7, 8), M4([Math.cos(i * 2.094) * .98, -.62, Math.sin(i * 2.094) * .98], to([Math.cos(i * 2.094) * -.28, 1, Math.sin(i * 2.094) * -.28]))))]),
    melt: keep(at(new THREE.CylinderGeometry(1.02, .98, .06, 40), M4([0, .6, 0]))),
    lantern: merge([...Array.from({ length: 6 }, (_, i) => { const t = i / 6 * Math.PI * 2; return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[.22, 1.25], [.8, .85], [.98, 0], [.72, -.9]].map(([r, y]) => new THREE.Vector3(Math.cos(t) * r, y, Math.sin(t) * r))), 16, .055, 6); }), at(new THREE.CylinderGeometry(.8, .95, .16, 24), M4([0, -.95, 0])), at(new THREE.ConeGeometry(.42, .5, 20), M4([0, 1.42, 0])), at(new THREE.TorusGeometry(.26, .05, 6, 24), M4([0, 1.86, 0]))]),
    flame: keep(new THREE.LatheGeometry([[0, -.62], [.4, -.42], [.52, 0], [.34, .45], [.1, .86], [0, 1]].map(p => new THREE.Vector2(...p)), 24)),
    leaf: (() => { const g = new THREE.PlaneGeometry(1, 1, 6, 12), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) + .5, v = p.getY(i) + .5; p.setXYZ(i, (u - .5) * 1.1 * (1 - v * .34) + v * .55, v * 5.4 - 1.5, Math.abs(((u * 3) % 1) - .5) * .5 + Math.sin(v * 2.4) * .34); } g.computeVertexNormals(); return keep(flat(g)); })(),
    mask: (() => { const g = new THREE.SphereGeometry(1, 12, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), n = 1 - Math.max(0, -y) * .45; p.setXYZ(i, x * .92 * n, y * 1.42, (z > 0 ? z * .62 : z * .3) * n + (z > 0 ? Math.max(0, .24 - Math.abs(x)) * .55 * (1 - Math.abs(y)) : 0)); } g.computeVertexNormals(); return keep(flat(g)); })(),
    collar: merge(Array.from({ length: 22 }, (_, i) => { const t = i / 22 * Math.PI * 2, L = 1.5 + (i % 2) * .75; return at(new THREE.ConeGeometry(.36, L, 3, 1), M4([Math.cos(t) * (1.02 + L * .42), Math.sin(t) * (1.4 + L * .4), -.22 - (i % 2) * .2], to([Math.cos(t), Math.sin(t), -.18]), [1, 1, .3])); })),
  };
  const slots = [];
  function furnish(i, n) {
    const s = { g: new THREE.Group(), parts: {} }, add = (name, g, m, k = 1) => { const o = new THREE.Mesh(g, m); o.scale.setScalar(k); o.name = name; s.g.add(o); s.parts[name] = o; return o; }; board.add(s.g);
    s.stem = new THREE.Mesh(geo.stem, bronze); board.add(s.stem);
    if (n.kind === 'cradle') add('cradle', geo.cradle, bronze);
    if (n.kind === 'choir') { add('ringA', geo.ring, bronze); add('ringB', geo.ring, bronze, .9); }
    if (n.kind === 'elite') add('thorn', geo.thorn, pale);
    if (n.kind === 'foundry') { add('cup', geo.crucible, bronze); add('melt', geo.melt, molten); }
    if (n.kind === 'drift') { add('lantern', geo.lantern, bronze); add('flame', geo.flame, lampM, .8); }
    if (n.kind === 'caesura') { add('leafA', geo.leaf, pale); add('leafB', geo.leaf, pale); }
    if (n.kind === 'unsung') { add('mask', geo.mask, pale); add('collar', geo.collar, pale); }
    return s;
  }

  // ---- motes and scraps -------------------------------------------------------------------------------------------
  const MOTES = { ultra: 9000, high: 5000, medium: 2200, low: 900 }[stage.quality] || 3000, moteGeo = keep(quadGeometry()), moA = inst(moteGeo, 'mo', MOTES, 4); { const r = seeded(31); for (let i = 0; i < moA.array.length; i++) moA.array[i] = r(); moteGeo.instanceCount = MOTES; }
  const moteMat = keep(new THREE.NodeMaterial()); moteMat.name = 'chart motes'; moteMat.transparent = true; moteMat.depthWrite = false; moteMat.blending = THREE.AdditiveBlending; const vMo = varying(vec3(0), 'vMote');
  moteMat.vertexNode = Fn(() => {
    const s = attribute('mo', 'vec4'), t = time.mul(.012), ac = vec2(fract(s.x.add(t.mul(s.w.add(.3)))).sub(.5).mul(A * 2), s.y.sub(.5).mul(C * 2)).toVar(), f = fieldAt(ac).toVar(), sw = noise4(vec3(ac.mul(.03), time.mul(.03).add(s.z))).toVar();
    const h = s.z.mul(s.z).mul(24).add(1).add(sw.r.mul(5)), y = abs(ac.x).div(A).pow(3.4).mul(15).add(h), c = cameraProjectionMatrix.mul(cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(ac.x.add(sw.g.mul(6)), y, ac.y.add(sw.r.mul(6)), 1)))).toVar();
    const alive = smoothstep(.5, -4, blank(ac, f, U.silence)), tw = sin(time.mul(s.w.mul(2).add(.8)).add(s.x.mul(80))).mul(.4).add(.7), near = smoothstep(0, 1.1, f.b).toVar();
    vMo.assign(vec3(positionGeometry.xy, alive.mul(tw).mul(near.mul(1.15).add(.13)).mul(smoothstep(0, .15, U.show.sub(ac.x.div(A * 2).add(.5)))))); c.xy.addAssign(positionGeometry.xy.mul(s.w.mul(1.5).add(1.0).mul(near.mul(.8).add(.8)).mul(U.mote)).mul(2).div(view).mul(c.w)); return c;
  })();
  moteMat.fragmentNode = Fn(() => vec4(mix(color('#7f9cdc'), color('#ffd98a'), smoothstep(.1, .5, vMo.z)).mul(smoothstep(1, 0, length(vMo.xy))).mul(vMo.z), 1))();
  const motes = new THREE.Mesh(moteGeo, moteMat); motes.name = 'chart motes'; motes.frustumCulled = false; motes.renderOrder = 16; board.add(motes);
  const flakes = createFlakes(shared, { count: stage.quality === 'low' ? 80 : 260, size: .62, seed: 8 }); board.add(flakes.mesh); flakes.uniforms.box.value.set(20, 12, C); flakes.uniforms.drift.value.set(-1.6, 1.1, .3);
  const threads = createThreads(shared, { lines: 72, points: 40, width: .34, order: 12 }); board.add(threads.mesh);

  // ---- lettering --------------------------------------------------------------------------------------------------
  const ROWS = 12, LW = 340, LH = 64, lc = window.OffscreenCanvas ? new OffscreenCanvas(LW, LH * ROWS) : document.createElement('canvas'), lctx = lc.getContext('2d', { willReadFrequently: true }), labTex = keep(new THREE.DataTexture(new Uint8Array(4), 1, 1)); labTex.colorSpace = THREE.NoColorSpace; labTex.flipY = false; labTex.generateMipmaps = false; labTex.minFilter = labTex.magFilter = THREE.LinearFilter;
  // The words are drawn on a canvas in ordinary memory and handed over as plain bytes. Handing over the canvas itself makes the graphics driver wait, 20 ms and more.
  const labelSheet = () => { labTex.dispose(); labTex.image = { data: new Uint8Array(lc.width * lc.height * 4), width: lc.width, height: lc.height }; labTex.needsUpdate = true; };
  const handOver = (row) => { const H = Math.floor(LH * labDpr), y = Math.floor(row * LH * labDpr), im = labTex.image; if (im.width !== lc.width) return; im.data.set(lctx.getImageData(0, y, lc.width, Math.min(H + 1, lc.height - y)).data, y * lc.width * 4); labTex.needsUpdate = true; };
  const labGeo = keep(quadGeometry()), lP = inst(labGeo, 'lP', ROWS, 4), lO = inst(labGeo, 'lO', ROWS, 4); labGeo.instanceCount = ROWS; const labMat = keep(overlay(new THREE.NodeMaterial(), { depthTest: false })); labMat.name = 'chart lettering'; const vL = varying(vec3(0), 'vLab');
  labMat.vertexNode = Fn(() => { const p = attribute('lP', 'vec4'), o = attribute('lO', 'vec4'), c = cameraProjectionMatrix.mul(cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(p.xyz, 1)))).toVar(), px = c.xy.div(c.w).mul(.5).add(.5).mul(view).add(o.xy).add(.5).floor().add(positionGeometry.xy.mul(vec2(LW, LH)).mul(.5).mul(o.w)); vL.assign(vec3(positionGeometry.x.mul(.5).add(.5), float(p.w).add(positionGeometry.y.mul(-.5).add(.5)).div(ROWS), o.z)); return vec4(px.div(view).mul(2).sub(1).mul(c.w), c.z, c.w); })();
  // r: first ink (gold), g: second ink (bone), b: the dark that keeps lettering readable over anything
  labMat.fragmentNode = Fn(() => { const t = texture(labTex, vL.xy); return vec4(color('#ffd98a').mul(t.r).mul(1.02).add(color('#f1e7d0').mul(t.g).mul(.86)), max(max(t.r, t.g), t.b.mul(.86))).mul(vL.z); })();
  const labelMesh = new THREE.Mesh(labGeo, labMat); labelMesh.name = 'chart lettering'; labelMesh.frustumCulled = false; labelMesh.renderOrder = 60; board.add(labelMesh);
  const lab = Array.from({ length: ROWS }, () => ({ key: '', k: 1, a: 0, want: 0, x: 0, y: 0, z: 0, ox: 0, oy: 0 })); let labDpr = 0;
  const HALO = [[16, .07], [12.5, .1], [9.5, .16], [7, .26], [4.5, .6]];     // the dark around a word, laid on in widening strokes: a real blur is many times slower
  let written = 0;                                          // two at most in one frame: the rest wait for the next
  function writeLabel(row, top, under, tone) {
    const L = lab[row], key = top + '|' + under + '|' + tone; if (L.key === key && labDpr === stage.dpr) return true; if (written > 1) return false; written++; L.key = key;
    const d = labDpr, x = lctx; x.setTransform(d, 0, 0, d, 0, row * LH * d); x.globalCompositeOperation = 'source-over'; x.clearRect(0, 0, LW, LH); x.fillStyle = '#000'; x.fillRect(0, 0, LW, LH); x.globalCompositeOperation = 'lighter'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const put = (s, y, font, c) => { x.font = font; x.lineJoin = 'round'; for (const [w, a] of HALO) { x.lineWidth = w; x.strokeStyle = `rgba(0,0,255,${a})`; x.strokeText(s, LW / 2, y); } x.fillStyle = c; x.fillText(s, LW / 2, y); };
    if (tone === 'open' && top) {                                       // somewhere you can go: a navy ribbon with a gilt edge and swallow tails
      const w = Math.min(LW - 8, widthOf(top) + 34) / 2, y0 = under ? 7 : 17, y1 = y0 + 29, m = LW / 2, tail = 8; x.beginPath(); x.moveTo(m - w, y0); x.lineTo(m + w, y0); x.lineTo(m + w - tail, (y0 + y1) / 2); x.lineTo(m + w, y1); x.lineTo(m - w, y1); x.lineTo(m - w + tail, (y0 + y1) / 2); x.closePath(); x.lineJoin = 'round'; for (const [w, a] of HALO) { x.lineWidth = w; x.strokeStyle = `rgba(0,0,255,${a * .7})`; x.stroke(); } x.fillStyle = '#0000ff'; x.fill(); x.lineWidth = 1.5; x.lineJoin = 'miter'; x.strokeStyle = '#e00000'; x.stroke();
    }
    if (top) put(top, under ? 22 : 32, `${tone === 'silence' ? 'italic ' : ''}${top.length > 24 ? 19 : 22}px ${DISPLAY}`, tone ? '#00ff00' : '#ff0000'); if (under) put(under, top ? 45 : 32, `italic 15px ${READ}`, '#00ff00'); handOver(row); return true;
  }
  function setLabel(row, on, top, under, x, y, z, ox, oy, tone = '') { const L = lab[row]; L.want = on ? 1 : 0; if (!on) return; if ((top || under) && !writeLabel(row, top, under, tone)) { L.want = 0; return; } L.x = x; L.y = y; L.z = z; L.ox = ox; L.oy = oy; }

  // ---- weather ----------------------------------------------------------------------------------------------------
  // A star with a sky of its own wears a small seal at its shoulder. Four pictures in one strip: r gilt, g bone, b the dark behind.
  const SKY_IDS = Object.keys(SKIES), SC = 112, sc = document.createElement('canvas'), signTex = keep(new THREE.CanvasTexture(sc)); sc.width = SC * SKY_IDS.length; sc.height = SC; signTex.colorSpace = THREE.NoColorSpace; signTex.flipY = false; signTex.generateMipmaps = true; signTex.minFilter = THREE.LinearMipmapLinearFilter;
  { const x = sc.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, sc.width, SC); x.globalCompositeOperation = 'lighter';
    SKY_IDS.forEach((id, i) => {
      const m = SC / 2; x.setTransform(1, 0, 0, 1, i * SC, 0); x.fillStyle = '#0000ff'; x.beginPath(); x.arc(m, m, 50, 0, 7); x.fill(); x.strokeStyle = '#ff0000'; x.lineWidth = 5; x.beginPath(); x.arc(m, m, 45, 0, 7); x.stroke(); x.lineWidth = 1.6; x.beginPath(); x.arc(m, m, 38.5, 0, 7); x.stroke();
      x.translate(m - 28, m - 28); x.scale(56 / 48, 56 / 48); x.lineWidth = 4.4; x.strokeStyle = '#00ff00'; x.fillStyle = '#ff0000'; drawSky(x, id);
    }); }
  const signGeo = keep(quadGeometry()), sgP = inst(signGeo, 'sgP', MAXN, 4), sgO = inst(signGeo, 'sgO', MAXN, 4); signGeo.instanceCount = 1; const signMat = keep(overlay(new THREE.NodeMaterial(), { depthTest: false })); signMat.name = 'chart weather'; const vG = varying(vec3(0), 'vSign');
  signMat.vertexNode = Fn(() => { const p = attribute('sgP', 'vec4'), o = attribute('sgO', 'vec4'), c = cameraProjectionMatrix.mul(cameraViewMatrix.mul(modelWorldMatrix.mul(vec4(p.xyz, 1)))).toVar(); vG.assign(vec3(p.w.add(positionGeometry.x.mul(.5).add(.5)).div(SKY_IDS.length), positionGeometry.y.mul(-.5).add(.5), o.z)); c.xy.addAssign(o.xy.add(positionGeometry.xy.mul(o.w)).div(view).mul(2).mul(c.w)); return c; })();
  signMat.fragmentNode = Fn(() => { const t = texture(signTex, vG.xy); return vec4(color('#d9a441').mul(t.r).mul(1.05).add(color('#f1e7d0').mul(t.g)), t.b.mul(.93)).mul(vG.z); })();
  const signs = new THREE.Mesh(signGeo, signMat); signs.name = 'chart weather'; signs.frustumCulled = false; signs.renderOrder = 59; board.add(signs);
  const REACH = { elite: 1.5, choir: 1.45, caesura: 1.6, unsung: 1.8 };
  /** Set every seal at the upper right of its star, never smaller than can be read, and ask the lettering to keep off if it can. */
  function weather(on, bodies, hid, size) {
    let n = 0; for (const b of bodies) {
      const o = b.o, k = SKY_IDS.indexOf(o.n.sky); if (k < 0 || o.n.lit || o.n.visited || n >= MAXN) continue;
      const strong = o.w.reach || o.id === hid, r = Math.min(26, Math.max(13, b.r * .74)) * size * (strong ? 1.16 : 1), off = b.r * (REACH[o.kind] || 1.08) * .72 + r * .62;
      sgP.array.set([o.a, o.yNow, o.c, k], n * 4); sgO.array.set([off, off, on * clamp01(o.pop) * (strong ? 1 : lerp(.45, .92, clamp01((o.dim - .34) / .5))), r], n * 4); n++; taken.push([b.x + off, b.y - off, r, r, strong ? 1.6 : .5]);      // a seal gives way to a name
    }
    signGeo.instanceCount = n; signs.visible = n > 0; sgP.needsUpdate = sgO.needsUpdate = true;
  }

  // ---- state ------------------------------------------------------------------------------------------------------
  let run = null, nodes = [], byId = new Map(), edges = [], known = null, active = false, ship = null, portrait = false, hover = null, focusId = null, step = 1, sig = 0, tA = 0, fade = 0, travelJob = null, introT = 9, introLen = 1, first = false, seenFirst = null, base = null, baseKey = '', laying = false;
  borrowShip(stage).then(s => { ship = s; if (active) { root.add(s.object3d); s.object3d.visible = true; } });
  fontsReady().then(() => { if (printed) engraveSheet(portrait, true); widths.clear(); for (const l of lab) l.key = ''; });
  const cam = { zoom: 1, za: 1, x: 0, z: 0, xa: 0, za2: 0, tilt: 0, tiltA: 0, yaw: 0, yawA: 0, focus: 0, focusA: 0, fx: 0, fy: 0, fz: 0, fa: 0 }, v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), look = new THREE.Vector3(), pos = new THREE.Vector3();
  const chart = { labels, onCue: null, object3d: root, inUse: false };
  const cue = (name, data) => { try { chart.onCue?.(name, data); } catch (e) { console.warn(e); } };

  function build(r) {
    for (const s of slots) { board.remove(s.g, s.stem); } slots.length = 0; nodes = []; byId = new Map(); edges = []; threads.clear();
    r.nodes.forEach((n, i) => {
      const rad = RADIUS[n.kind] || 3.7, a = LX(n.x * 10), c = CZ(n.y), y0 = sheetY(a, c), rn = seeded(n.seed || i + 1), boss = n.kind === 'caesura' || n.kind === 'unsung'; let cls = 'gold';
      if (isBattle(n.kind)) { try { cls = starClass(makeSpec({ seed: n.seed, kind: n.kind, layer: n.layer, difficulty: r.difficulty, name: n.name, swallowed: false, voice: n.voice }).star.cls); } catch (e) { cls = 'gold'; } }
      const o = { id: n.id, n, i, a, c, y0, rad, y: y0 + rad + (boss ? 5.5 : 4), kind: n.kind, seed: rn() * 9, cls, lit: 0, paper: 0, reach: 0, here: 0, hov: 0, dim: 1, doom: 0, flash: 0, pop: 0, delay: .25 + clamp01(n.x) * .7, w: { lit: 0, paper: 0, reach: 0, here: 0, dim: 1, doom: 0 } };
      nodes.push(o); byId.set(n.id, o); const s = furnish(i, n); slots.push(s); s.g.position.set(a, o.y, c); s.stem.position.set(a, y0, c); s.stem.scale.set(1, o.y - y0 - (COVER[n.kind] ? rad * .9 : rad * .7), 1);
      const T = STAR_CLASSES[cls], c1 = new THREE.Color(T[1]), c2 = new THREE.Color(T[2]); bB.array.set([c1.r, c1.g, c1.b, o.seed], i * 4); bH.array.set([c2.r, c2.g, c2.b, COVER[n.kind] || n.lit ? 1 : 0], i * 4);
      mP.array.set([a, y0, c, rad], i * 4); mE.array[i * 4] = (sheetY(a + 1, c) - sheetY(a - 1, c)) / 2;
    });
    bB.needsUpdate = bH.needsUpdate = mP.needsUpdate = true;
    let l = 0; for (const o of nodes) for (const id of o.n.edges) { const b = byId.get(id); if (b && l < 72) { const e = { l: l++, a: o, b, gold: 0, open: 0, faint: 0, grow: 1, w: { gold: 0, open: 0, faint: 1 } }; edges.push(e); shapeEdge(e); } }
  }
  function curve(a, b, t, out, lift = 1) {
    const dx = b.a - a.a, dz = b.c - a.c, L = Math.hypot(dx, dz), k = Math.sin(t * Math.PI), bow = ((a.i * 7 + b.i * 3) % 5 - 2) * .012 * L * k; out.set(lerp(a.a, b.a, t) - dz / L * bow, lerp(a.y, b.y, t) + k * (L * .1 + 1) * lift, lerp(a.c, b.c, t) + dx / L * bow); return out;
  }
  function shapeEdge(e) { const L = Math.hypot(e.b.a - e.a.a, e.b.c - e.a.c), t0 = e.a.rad * 1.5 / L, t1 = 1 - e.b.rad * 1.5 / L; threads.shape(e.l, (t, out) => curve(e.a, e.b, lerp(t0, t1, t), out)); }

  // Which texel falls when, what holds, and where light lies. About 30 thousand spots; done once per change, not per frame.
  function paint(tex) {
    const D = tex.image.data, half = THREE.DataUtils.toHalfFloat, sil = run.silence, nx = sil + step; let k = 0;
    const pts = nodes.map(o => { const n = o.n, safe = n.lit || n.visited || o.kind === 'caesura' || o.kind === 'unsung'; let d = n.depth; if (safe) d = n.x * 10; else if (n.swallowed) d = Math.min(d, sil - .4); else if (d <= sil + .4) d = sil + Math.min(.4, step * .5); if (!safe && !n.swallowed) { if (n.depth <= nx) d = Math.min(d, nx - .25); else d = Math.max(d, nx + .3); } return { a: o.a, c: o.c, off: n.x * 10 - d, hold: n.lit ? 12.5 : o.kind === 'unsung' ? 17 : o.kind === 'caesura' ? 12 : n.visited ? 8.5 : 0, lit: n.lit ? (o.kind === 'choir' || o.kind === 'cradle' ? 1.25 : 1) : 0 }; });
    const segs = []; for (let i = 1; i < run.path.length; i++) { const p = byId.get(run.path[i - 1]), q = byId.get(run.path[i]); if (p && q) segs.push([p.a, p.c, q.a - p.a, q.c - p.c]); }
    // plain numbers in flat arrays, and no powers: this runs as the page turns, and must not be felt
    const N = pts.length, P = new Float64Array(N * 5); pts.forEach((p, i) => P.set([p.a, p.c, p.off, p.hold, p.lit * 1.15], i * 5));
    const V = segs.map((s) => [...s, s[2] * s[2] + s[3] * s[3]]);
    for (let j = 0; j < FH; j++) {
      const c = ((j + .5) / FH - .5) * C * 2;
      for (let i = 0; i < FW; i++) {
        const a = ((i + .5) / FW - .5) * A * 2; let w = .00002, o = 0, h = 60, g = 0, near = 99;
        for (let q = 0; q < N * 5; q += 5) {
          const da = a - P[q], dc = c - P[q + 1], d2 = da * da + dc * dc, d = Math.sqrt(d2), k1 = 1 / (d2 * d + 6), hold = P[q + 3], lit = P[q + 4];
          w += k1; o += P[q + 2] * k1; if (d < near) near = d; if (hold > 0 && d - hold < h) h = d - hold;
          if (lit > 0) { const f = 1 + d2 / 150; g += lit / (f * Math.sqrt(Math.sqrt(f * f / Math.sqrt(f)))); }        // the light falls off as the power 1.375
        }
        for (const s of V) { const da = a - s[0], dc = c - s[1], u = clamp01((da * s[2] + dc * s[3]) / s[4]), x = da - s[2] * u, y = dc - s[3] * u, d2 = x * x + y * y, d = Math.sqrt(d2); if (d - 3.6 < h) h = d - 3.6; g += .3 / (1 + d2 / 14); }
        D[k++] = half(a / STEP + 4.55 - o / w); D[k++] = half(h); D[k++] = half(g); D[k++] = half(near);
      }
    }
    tex.needsUpdate = true;
  }
  let front = 0;
  const signature = r => { let h = r.path.length * 131 + Math.round(r.silence * 1000) * 7; for (let i = 0; i < r.nodes.length; i++) { const n = r.nodes[i]; h = (Math.imul(h, 31) + (n.lit ? 1 : 0) + (n.visited ? 2 : 0) + (n.swallowed ? 4 : 0)) | 0; } h = (Math.imul(h, 31) + (r.phase === 'chart' ? 1 : 0)) | 0; for (let i = 0; i < r.at.length; i++) h = (Math.imul(h, 31) + r.at.charCodeAt(i)) | 0; return h; };
  function retarget(instant) {
    const open = new Set(reachableOf(run).map(n => n.id)), future = new Set(), walk = [run.at]; while (walk.length) { const o = byId.get(walk.pop()); for (const id of o.n.edges) if (!future.has(id) && !byId.get(id).n.visited) { future.add(id); walk.push(id); } }
    const path = new Set(); for (let i = 1; i < run.path.length; i++) path.add(run.path[i - 1] + '>' + run.path[i]);
    const nx = run.silence + step;
    for (const o of nodes) { const n = o.n; o.w.lit = n.lit ? 1 : 0; o.w.paper = n.swallowed && !n.lit ? 1 : 0; o.w.reach = open.has(o.id) ? 1 : 0; o.w.here = run.at === o.id ? 1 : 0; o.w.dim = n.lit || o.w.here || o.w.reach ? 1 : future.has(o.id) ? .82 : .34; o.w.doom = !n.swallowed && !n.lit && !n.visited && COVERED(o) && n.depth <= nx && !o.w.here ? 1 : 0; o.future = future.has(o.id); }
    for (const e of edges) { const t = path.has(e.a.id + '>' + e.b.id); e.w.gold = t ? 1 : 0; e.w.open = !t && e.a.id === run.at && open.has(e.b.id) ? 1 : 0; e.w.faint = t || e.w.open ? 0 : (future.has(e.a.id) && future.has(e.b.id)) ? 1 : .22; }
    paint(fieldTex[front ? 0 : 1]); front = front ? 0 : 1; if (instant) { U.swap.value = front; U.silence.value = run.silence; U.next.value = nx; for (const o of nodes) Object.assign(o, o.w); for (const e of edges) Object.assign(e, e.w); }
    U.lit.value = Math.min(1, nodes.filter(o => o.n.lit).length / 9);
  }
  const COVERED = o => o.kind !== 'caesura' && o.kind !== 'unsung';

  function layout() {
    const p = stage.width / stage.height < .8; if (p !== portrait || !printed) { portrait = p; engraveSheet(p); } U.portrait.value = p ? 1 : 0; U.mote.value = Math.max(.5, Math.min(1.2, Math.min(stage.width / 1600, stage.height / 800) * .7 + .3)); board.rotation.y = p ? Math.PI / 2 : 0; board.updateMatrixWorld();
    const I = stage.rig.insets, key = [stage.width, stage.height, I.top, I.right, I.bottom, I.left].join(); if (key === baseKey && base) return; baseKey = key;
    const pts = []; for (const s of [-1, -.5, 0, .5, 1]) for (const q of [-1, 1]) pts.push(new THREE.Vector3(s * (A + 2), sheetY(s * A, C) + 3, q * (C + 3)).applyMatrix4(board.matrixWorld));
    base = fitView(stage, pts, { tilt: p ? 72 : 54, margin: p ? .985 : .95 });
  }
  const world = (a, y, c, out = new THREE.Vector3()) => out.set(a, y, c).applyMatrix4(board.matrixWorld);

  // ---- every frame ------------------------------------------------------------------------------------------------
  const go = (o, k, to, r) => { const d = to - o[k]; if (Math.abs(d) < .0008) { o[k] = to; return; } o[k] += d * r; };
  function update(dt) {
    if (!active) return; written = 0; tA += dt; view.value.set(stage.width, stage.height); layout(); if (labDpr !== stage.dpr) { labDpr = stage.dpr; lc.width = LW * labDpr; lc.height = LH * ROWS * labDpr; labelSheet(); for (const l of lab) l.key = ''; }
    introT += dt; if (first && introT >= introLen) first = false; const intro = clamp01(introT / (first ? 2.4 : introLen)); if (first) { if (introT - dt < .3 && introT >= .3) cue('unsung', {}); if (introT - dt < 3.5 && introT >= 3.5) cue('home', {}); } U.show.value = laying ? inOut(clamp01(intro * 1.15)) : 1; threads.uniforms.gain.value = smooth(.35, .9, intro);
    const r5 = approach(dt, 5), r2 = approach(dt, 1.5); go(U.swap, 'value', front, r2); if (run) { go(U.silence, 'value', travelJob ? travelJob.silence : run.silence, approach(dt, 1.3)); go(U.next, 'value', (travelJob ? travelJob.silence : run.silence) + step, approach(dt, 1.6)); }
    go(U.ghost, 'value', travelJob ? 0 : 1, r5);
    const hid = hover || focusId, big = portrait ? 1.22 : 1;
    for (const o of nodes) {
      const i = o.i, S = slots[i], W = o.w; go(o, 'reach', travelJob ? 0 : W.reach, r5); go(o, 'here', W.here, r5); go(o, 'dim', W.dim, r2); go(o, 'doom', travelJob ? 0 : W.doom, r5); go(o, 'hov', hid === o.id ? 1 : 0, approach(dt, 12)); go(o, 'paper', W.paper, approach(dt, 1.8));
      if (o.wait > 0) o.wait -= dt; else { if (o.lit < .02 && W.lit) { o.flash = 1.6; cue('kindled', { id: o.id }); } const d = W.lit - o.lit; o.lit += Math.sign(d) * Math.min(Math.abs(d), dt / .9); } o.flash *= Math.exp(-dt * 1.7);
      o.pop = outBack(clamp01((intro * 1.5 - o.delay) * 3)); const rad = o.rad * big * o.pop * (1 + o.hov * .16 + o.reach * .05 * Math.sin(tA * 2.6 + i)), y = o.y + (big - 1) * o.rad + Math.sin(tA * .8 + i * 1.7) * .3, ball = COVER[o.kind] ? 1 : o.lit > .02 && o.kind === 'unsung' ? 1 : 0; o.yNow = y;
      bP.array.set([o.a, y, o.c, ball ? rad * (o.kind === 'caesura' ? .62 : 1) : .0001], i * 4); bS.array.set([o.lit, o.paper, .16 + o.reach * .5 + o.hov * .34, Math.max(o.dim, o.paper * .92)], i * 4); cE.array.set([o.flash, (o.kind === 'unsung' ? 1 : o.kind === 'caesura' ? .7 : 0) * (1 - o.lit), o.reach, ball || o.kind === 'unsung' ? clamp01(o.pop) : 0], i * 4); if (!ball && o.kind === 'unsung') bP.array[i * 4 + 3] = rad * .8;
      mS.array.set([KIND[o.kind], o.reach * (stage.reducedMotion ? 1 : .8 + .45 * Math.sin(tA * 2.1 - i * .5)), o.here, clamp01(o.pop)], i * 4); mE.array[i * 4 + 1] = o.hov; mE.array[i * 4 + 2] = o.doom; mE.array[i * 4 + 3] = lerp(.3, 1, o.dim); mP.array[i * 4 + 3] = o.rad * big;
      S.g.position.set(o.a, y, o.c); S.g.scale.setScalar(Math.max(.001, rad * (o.dim < .5 ? .86 : 1))); S.stem.scale.y = Math.max(.001, (y - o.y0 - (COVER[o.kind] ? o.rad * big * .92 : o.rad * big * .7)) * clamp01(o.pop)); dress(o, S, dt);
    }
    { const u = nodes[nodes.length - 1]; if (u) { bH.array[u.i * 4 + 3] = COVER[u.kind] || u.lit > .02 ? 1 : 0; bH.needsUpdate = true; } } bP.needsUpdate = bS.needsUpdate = cE.needsUpdate = mS.needsUpdate = mE.needsUpdate = mP.needsUpdate = true; medGeo.instanceCount = ballGeo.instanceCount = corGeo.instanceCount = nodes.length;
    for (const e of edges) { if (e.wait > 0) { e.wait -= dt; e.grow = 0; } else if (e.grow < 1) e.grow = Math.min(1, e.grow + dt / .8); const drawn = e.wait > 0 ? 0 : 1; go(e, 'gold', e.w.gold * drawn, r5); const hot = e.b.id === hid && e.w.open ? 1.35 : e.w.open ? .8 : 0; go(e, 'open', travelJob ? (e === travelJob.edge ? 1.5 : 0) : hot, r5); go(e, 'faint', e.w.faint * (hid && e.a.id === hid ? 2.6 : 1), r5); threads.state(e.l, e.gold, e.open, e.faint, e.grow); }
    moveShip(dt, big); moveCamera(dt); letter();
    flakes.uniforms.centre.value.set(LX(U.silence.value) - 14, 9, 0); flakes.uniforms.amount.value = smooth(-1.4, .5, U.silence.value) * .85 + .1; 
  }
  const outBack = t => { const c = 1.5; return t <= 0 ? 0 : 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
  function dress(o, S, dt) {
    const P = S.parts, t = tA + o.i;
    if (P.ringA) { P.ringA.rotation.set(Math.PI / 2 + Math.sin(t * .23) * .3, 0, t * .16); P.ringB.rotation.set(t * .21, t * .13, 0); }
    if (P.thorn) { P.thorn.rotation.y = t * .1; P.thorn.scale.setScalar(Math.max(.001, 1 - o.lit)); P.thorn.visible = o.lit < .99; }
    if (P.melt) P.melt.scale.set(1, 1, 1); if (P.cup) { P.cup.material = o.paper > .5 ? pale : bronze; P.melt.visible = o.paper < .5; }
    if (P.lantern) { S.g.rotation.z = Math.sin(t * 1.1) * .07; P.lantern.material = o.paper > .5 ? pale : bronze; P.flame.visible = o.paper < .5; P.flame.scale.set(.74, .8 + Math.sin(t * 5.1) * .07, .74); }
    if (P.leafA) { const f = inOut(o.lit); P.leafA.position.set(-1.15 - f * 1.6, -f * 1.2, 0); P.leafB.position.set(.45 + f * 1.6, -f * 1.2, 0); P.leafA.rotation.set(-f * .8, Math.sin(t * .4) * .1, f * 1.3); P.leafB.rotation.set(-f * .8, Math.sin(t * .4 + 1) * .1, -f * 1.3); for (const l of [P.leafA, P.leafB]) { l.visible = f < .99; l.scale.setScalar(Math.max(.001, 1 - f ** 3)); } if (portrait) S.g.rotation.y = -Math.PI / 2; }
    if (P.mask) { S.g.rotation.set(-.34, portrait ? -Math.PI / 2 : 0, Math.sin(t * .2) * .04, 'YXZ'); P.collar.rotation.z = t * .03; const f = 1 - inOut(o.lit); P.mask.scale.setScalar(Math.max(.001, f)); P.collar.scale.setScalar(Math.max(.001, f)); }
    if (P.cradle) P.cradle.rotation.y = Math.sin(t * .3) * .3;
  }
  // The ship stands off the star it is moored at, and leans toward the road you are considering.
  const berth = o => { const s = portrait ? 1.15 : 1; return portrait ? v1.set(o.a + 3, o.yNow + 7, o.c - 12 * s * (o.c < -30 ? -1 : 1)) : v1.set(o.a - 13.5, o.yNow + 6, o.c + 6); }, shipAt = new THREE.Vector3(); let shipYaw = 0, shipReady = false, shipLean = 0;
  function moveShip(dt, big) {
    if (!nodes.length) return; const here = byId.get(travelJob ? travelJob.from : run.at); berth(here); let vx = 0;
    if (travelJob) {
      const j = travelJob; j.t += dt * j.rate; const k = inOut(clamp01(j.t / j.len)), b = byId.get(j.to), from = v1.clone(), end = berth(b).clone(); curve(here, b, k, v2, 1.8); v2.y += 6; const off = 1 - Math.sin(k * Math.PI); v1.lerpVectors(from, end, k).lerp(v2, 1 - off * off); vx = Math.sin(k * Math.PI);
      if (!j.crept && j.t > j.len * .3) { j.crept = true; j.silence = j.silenceTo; cue('silence', {}); }
      if (j.t >= j.len) finishTravel();
    }
    if (!shipReady) { shipAt.copy(v1); shipReady = true; } else if (travelJob) shipAt.copy(v1); else shipAt.lerp(v1, approach(dt, 4));
    const aimAt = travelJob ? byId.get(travelJob.to) : byId.get(hover || focusId) || null; let yaw = 0; if (aimAt && aimAt !== here) yaw = Math.atan2(aimAt.c - shipAt.z, aimAt.a - shipAt.x); const dy = Math.atan2(Math.sin(yaw - shipYaw), Math.cos(yaw - shipYaw)); shipYaw += dy * approach(dt, 3); shipLean += (vx - shipLean) * approach(dt, 3);
    { const j = travelJob, a = byId.get(run.at), b = j ? byId.get(j.from) : a, k = j ? inOut(clamp01(j.t / j.len)) : 1; arch.position.x = lerp(b.a, j ? byId.get(j.to).a : a.a, k); arch.position.y = sheetY(arch.position.x, C); }
    if (!ship) return; const k = (portrait ? 1.1 : 1.2) * smooth(.3, .8, clamp01(introT / introLen)), turnW = portrait ? -Math.PI / 2 : 0; ship.object3d.visible = k > .01; ship.scale(k); world(shipAt.x, shipAt.y, shipAt.z, v3);
    ship.hull(run.hull / run.hullMax); const h = shipYaw + turnW; ship.motion(Math.cos(h) * shipLean * 20, Math.sin(h) * shipLean * 20, 0); ship.place(v3.x, v3.y, v3.z, h); ship.update(dt);
  }
  function moveCamera(dt) {
    if (!base) return; const k = approach(dt, 5), j = travelJob; cam.za += (cam.zoom - cam.za) * k; cam.xa += (cam.x - cam.xa) * k; cam.za2 += (cam.z - cam.za2) * k;
    let f = 0, tx = cam.fx, ty = cam.fy, tz = cam.fz; if (j) { const u = clamp01(j.t / j.len), b = byId.get(j.to); world(lerp(shipAt.x, b.a, smooth(.4, 1, u)), b.yNow, lerp(shipAt.z, b.c, smooth(.4, 1, u)), v3); tx = v3.x; ty = v3.y; tz = v3.z; f = smooth(0, .45, u) * .32 + (j.dive ? inCubic((u - .45) / .55) * .66 : 0); stage.post.fade.value = j.dive ? smooth(.86, 1, u) : 0; }
    else if (introT < introLen && introLen > 1) { const b = byId.get(run.at); world(b.a, b.yNow || b.y, b.c, v3); tx = v3.x; ty = v3.y; tz = v3.z; f = .62 * (1 - inOut(clamp01(introT / introLen))); cam.focusA = f;
      if (first) { // the far end of the voyage first, then all the way home to the ship
        const u = nodes.find(n => n.kind === 'unsung') || b, g = inOut(clamp01((introT - 1.7) / 2.1)); world(u.a, u.yNow || u.y, u.c, v2); tx = lerp(v2.x, v3.x, g); ty = lerp(v2.y + 3, v3.y, g); tz = lerp(v2.z, v3.z, g); f = (lerp(.7, .62, g) - .22 * Math.sin(g * Math.PI)) * (1 - inOut(clamp01((introT - 4.1) / (introLen - 4.1)))); cam.focusA = f; } }
    cam.focusA += (f - cam.focusA) * (j ? 1 : approach(dt, 3)); cam.fx = tx; cam.fy = ty; cam.fz = tz;
    look.copy(base.look); look.x += cam.xa; look.z += cam.za2; pos.copy(base.pos).sub(base.look).divideScalar(cam.za);
    const F = cam.focusA; look.lerp(v3.set(tx, ty, tz), first ? Math.min(1, F * 1.38) : F); pos.multiplyScalar(Math.max(.06, 1 - F)); if (F > 0) { pos.y *= 1 - F * .45; } pos.add(look); aim(stage, pos, look, { t: tA, breathe: .5 });
  }
  function letter() {
    const on = chart.labels && introT > introLen * .75 && !travelJob, hid = hover || focusId, big = portrait ? 1.22 : 1; let row = 0; const small = stage.height < 520, tiltK = portrait ? .95 : .8;
    // From the middle of a star down past the near edge of the engraved ring it stands in.
    const drop = (o, s, h) => { const p = stage.project(world(o.a, o.y0, o.c, v3).x, v3.y, v3.z); return -(p.y - s.y + o.rad * big * pxPer(o) * (portrait || small ? 1.36 : 1.62) * tiltK + (portrait || small ? 3 : 10) + h); };
    const list = []; for (const o of nodes) { const here = o.id === run.at, show = o.w.reach || here || o.id === hid || (COVERED(o) === false && !o.n.lit) || o.kind === 'cradle'; if (show) list.push(o); }
    list.sort((p, q) => (q.id === hid) - (p.id === hid) || q.w.reach - p.w.reach || q.w.here - p.w.here);
    // Lettering keeps clear of lettering: below its star if it can, above if it must; the least important gives way.
    const sc = (portrait ? .8 : stage.height < 520 ? .68 : 1) * type(); taken.length = 0; const bodies = nodes.map(o => { const p = stage.project(world(o.a, o.yNow, o.c, v3).x, v3.y, v3.z); return { o, x: p.x, y: p.y, r: o.rad * big * pxPer(o) }; }); weather(travelJob ? 0 : smooth(.45, .9, clamp01(introT / introLen)), bodies, hid, Math.max(.9, Math.min(1.35, type())));
    /** How bad a place is for a name: on other lettering or on a star that matters it misleads, on any other star or a weather seal it is only untidy. */
    const gap = (b, X, Y, w, h) => Math.hypot(Math.max(0, Math.abs(b.x - X) - w), Math.max(0, Math.abs(b.y - Y) - h)), crowding = (o, X, Y, w, h, s, r) => {
      let c = 0; for (const t of taken) if (Math.abs(t[0] - X) < t[2] + w && Math.abs(t[1] - Y) < t[3] + h) c += t[4] || 12;
      for (const b of bodies) if (b.o !== o && Math.abs(b.x - X) < b.r + w && Math.abs(b.y - Y) < b.r + h) c += chief.includes(b) ? 12 : .3 + b.o.dim;
      const mine = gap({ x: s.x, y: s.y }, X, Y, w, h); for (const b of chief) if (b.o !== o && gap(b, X, Y, w, h) < mine) c += 5;      // it would be read as the name of the nearer one
      return c + Math.max(0, mine - r * 1.6 - 26) * .12;
    };
    const chief = bodies.filter(b => b.o.w.reach || b.o.id === run.at);          // the stars a name must never be set on by mistake
    for (const o of list) {
      if (row >= ROWS - 2) break; const n = o.n, here = o.id === run.at, kn = NODE_KINDS[o.kind], kind = here ? 'You are here' : o.kind === 'cradle' || !COVERED(o) ? '' : n.lit ? 'Rekindled' : n.visited ? 'Visited' : n.swallowed ? `${kn.name}, swallowed` : kn.name, strong = o.w.reach || here || o.id === hid;
      const s = stage.project(world(o.a, o.yNow, o.c, v3).x, v3.y, v3.z), ribbon = o.w.reach && !here, r = o.rad * big * pxPer(o), was = o.spot; let best = null;
      // As it should be; then without the second line; then smaller. The first that finds a good place is taken, and the one it had last time is kept while it is good enough.
      for (let v = 0; v < 3 && !(best && best.c < 3); v++) {
        const under = v ? '' : kind, k = sc * (v > 1 ? .8 : 1), w = (widthOf(n.name) + (ribbon ? 36 : 10)) * k / 2, h = (under ? 24 : 15) * k, below = drop(o, s, h), above = r * (o.kind === 'unsung' ? 2 : 1.35) + (under ? 24 : 16) * k, body = r * 1.3 + w + 6;
        for (const [i, [x, y]] of [[0, below], [body, 0], [-body, 0], [0, above], [body, below * .7], [-body, below * .7], [body, h * 1.5], [-body, h * 1.5], [body * .6, below], [-body * .6, below], [body * .6, above], [-body * .6, above], [0, below - h * 1.1], [0, above + h * 1.1]].entries()) {
          let X = s.x + x; const Y = s.y - y; if (Y - h < (strong ? 0 : stage.rig.insets.top - 20)) continue;
          if (x) { if (X - w < 0 || X + w > stage.width) continue; } else X = Math.max(6 + w, Math.min(stage.width - 6 - w, X));
          const c = i * .2 + v * .8 + crowding(o, X, Y, w, h, s, r) - (was && was.v === v && was.i === i ? .7 : 0); if (!best || c < best.c) best = { c, v, i, X, Y, w, h, k, under };
        }
      }
      o.spot = best; if (!best || best.c >= (strong ? 40 : 5)) { o.spot = null; continue; }
      taken.push([best.X, best.Y, best.w, best.h]); lab[row].k = best.k; setLabel(row++, on, n.name, best.under, o.a, o.yNow, o.c, best.X - s.x, s.y - best.Y, ribbon ? 'open' : strong ? '' : 'pale');
    }
    for (; row < ROWS - 2; row++) lab[row].want = 0;
    // Where the blank stands now, and where it will stand after one more jump.
    const fa = Math.max(-A + 4, LX(U.silence.value)), fc = portrait ? C - 13 : -C + 12, na = LX(U.next.value); nameSilence(on, fa, bodies, sc);
    // The caption of the second line gives way to any star's name. Once it is shown it wants a little less room, so it cannot blink as the view sways.
    const cap = stage.project(world(na, sheetY(na, fc) + 1, C - 9, v3).x, v3.y, v3.z), capW = widthOf('after one more jump') * sc * .36, room = lab[ROWS - 1].want ? 2 : 10, free = !taken.some(t => Math.abs(t[0] - cap.x) < t[2] + capW + room && Math.abs(t[1] - cap.y) < t[3] + 14 * sc + room);
    setLabel(ROWS - 1, on && free && !portrait && type() < 1.2 && na < A - 8, '', 'after one more jump', na, sheetY(na, fc) + 1, C - 9, 0, 0, 'pale');
    for (let i = 0; i < ROWS; i++) { const L = lab[i]; L.a += (L.want - L.a) * .18; if (L.a < .004) L.a = 0; lP.array.set([L.x, L.y, L.z, i], i * 4); lO.array.set([L.ox, L.oy, L.a, i < ROWS - 2 ? L.k : sc], i * 4); } lP.needsUpdate = lO.needsUpdate = true;
  }
  // The Silence is named in the middle of its own white, wherever nothing else stands; if there is no such place it goes unnamed.
  let hush = 0; function nameSilence(on, fa, bodies, sc) {
    const deep = k => Math.max(lerp(-A, fa, k), -A + 7), w = widthOf('The Silence') * sc / 2, h = 13 * sc, spots = 5; let found = -1, X = 0, Y = 0, Z = 0;
    const s1 = ship ? stage.project(v3.copy(ship.object3d.position).x, v3.y, v3.z) : null, clear = 80 * Math.min(1, sc);
    for (let i = 0; i < spots && found < 0; i++) {
      const j = (hush + i) % spots, mid = deep(portrait && j > 1 ? .22 : .5), c = portrait ? [C * .55, -C * .55, C * .74, -C * .74, 0][j] : [-C + 12, C - 16, C * .45, -C * .45, 0][j], y = sheetY(mid, c) + 2, p = stage.project(world(mid, y, c, v3).x, v3.y, v3.z); if (p.x < w + 6 || p.x > stage.width - w - 6) continue; let ok = !s1 || Math.hypot(Math.max(0, Math.abs(p.x - s1.x) - w), p.y - s1.y) > clear;
      for (const t of taken) if (ok && Math.abs(t[0] - p.x) < t[2] + w + 8 && Math.abs(t[1] - p.y) < t[3] + h + 8) ok = false; for (const b of bodies) if (ok && b.o.n.kind !== 'unsung' && Math.abs(b.x - p.x) < b.r + w && Math.abs(b.y - p.y) < b.r * 1.6 + h) ok = false; if (ok) { found = j; X = mid; Y = y; Z = c; }
    }
    if (found >= 0 && (found === hush || lab[ROWS - 2].a < .02)) { hush = found; setLabel(ROWS - 2, on, 'The Silence', '', X, Y, Z, 0, 0, 'silence'); } else lab[ROWS - 2].want = 0;
  }
  let typeK = 1, typeAt = -9; const type = () => { const t = performance.now(); if (t - typeAt > 900) { typeAt = t; typeK = Math.min(1.6, parseFloat(getComputedStyle(document.documentElement).fontSize) / 16) || 1; } return typeK; };       // as large as the reader asked for
  const taken = [], widths = new Map(), widthOf = t => { let w = widths.get(t); if (!w) { lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.font = `${t.length > 24 ? 19 : 22}px ${DISPLAY}`; w = lctx.measureText(t).width; widths.set(t, w); } return w; };
  const pxPer = o => { world(o.a, o.yNow, o.c, v3); const d = v3.distanceTo(stage.camera.position); return stage.camera.projectionMatrix.elements[5] * stage.height * .5 / Math.max(1, d); };
  // Any touch or key brings the first look at the chart straight home.
  const hurry = () => { for (const e of ['pointerdown', 'keydown']) removeEventListener(e, hurry, { capture: true }); if (first && active) introT = Math.max(introT, introLen * .8); };
  function finishTravel() { const j = travelJob; if (!j) return; travelJob = null; if (j.dive) { stage.post.fade.value = 1; } cue('arrive', { id: j.to }); j.done(true); }

  // ---- the module -------------------------------------------------------------------------------------------------
  Object.defineProperties(chart, Object.getOwnPropertyDescriptors({
    /** Put the chart on stage. Stars lit since it was last seen catch fire in front of you. */
    begin(r, { intro = true } = {}) {
      const same = known && known.seed === r.seed && known.count === r.nodes.length && known.jumps <= r.jumps; run = r; step = DIFFICULTY[r.difficulty]?.silence ?? 1; if (!same || !nodes.length || nodes[0].n !== r.nodes[0]) build(r);
      const fresh = same ? r.nodes.filter(n => n.lit && !known.lit.has(n.id)).map(n => n.id) : [];
      takeStage(chart, () => chart.end()); stage.post.fadeColor?.value.set('#04060f'); stage.rig.manual = true; stage.setWaves([], 0); stage.env.show({ arena: 0, star: 0, planets: 0, sky: .55, rings: .55, figures: .5, gloom: 0 }, true); stage.post.fade.value = 0; stage.post.paper.value = 0;
      if (!active) { active = true; chart.inUse = true; root.visible = true; if (ship) { ship.release(); root.add(ship.object3d); ship.object3d.visible = true; } }
      travelJob = null; hover = focusId = null; Object.assign(cam, { zoom: 1, za: 1, x: 0, z: 0, xa: 0, za2: 0, focusA: 0 }); retarget(true); sig = signature(r); shipReady = false; introT = intro ? 0 : 99; laying = !same && intro; first = intro && seenFirst !== r.nodes[0] && !r.jumps && r.path.length < 2 && !stage.reducedMotion; seenFirst = r.nodes[0]; introLen = !intro ? 1 : fresh.length ? 2.2 : first ? 5.9 : same ? 1.4 : 2.6; if (same && intro) for (const o of nodes) o.delay = .1; else for (const o of nodes) o.delay = .2 + clamp01(o.n.x) * .75; if (stage.reducedMotion) introLen = .6;
      for (const o of nodes) o.wait = 0; for (const id of fresh) { const o = byId.get(id); o.lit = 0; o.wait = introLen * .55; } for (const e of edges) { e.wait = 0; e.grow = 1; if (e.w.gold && fresh.includes(e.b.id)) { e.gold = 1; e.wait = introLen * .55 + .45; e.grow = 0; } }
      remember(); baseKey = ''; layout(); update(0); if (first) for (const e of ['pointerdown', 'keydown']) addEventListener(e, hurry, { capture: true, passive: true });
    },
    /** Call every frame with the run. Any change in it is animated. */
    sync(r) { if (!active || !r) return; if (r !== run) { run = r; if (nodes[0]?.n !== r.nodes[0]) { build(r); retarget(true); sig = signature(r); remember(); return; } } const s = signature(r); if (s !== sig && !travelJob) { sig = s; retarget(false); remember(); } },
    /** Nearest star to a point on the screen, in client pixels. Generous with fingers; roads you can take win ties. */
    pick(px, py, { touch = matchMedia('(pointer: coarse)').matches, reachableOnly = false } = {}) {
      if (!active || (first && introT < introLen * .75)) return null; let best = null, bd = 1e9; for (const o of nodes) { if (reachableOnly && !o.w.reach) continue; world(o.a, o.yNow ?? o.y, o.c, v3); const s = stage.project(v3.x, v3.y, v3.z), R = Math.max(touch ? 34 : 22, o.rad * 1.7 * pxPer(o)) * (o.w.reach ? 1.25 : 1); if (s.behind) continue; const d = Math.hypot(s.x - px, s.y - py); if (d < R && d - (o.w.reach ? 12 : 0) < bd) { bd = d - (o.w.reach ? 12 : 0); best = o.id; } } return best;
    },
    setHover(id) { if (id === hover) return; hover = id && byId.has(id) ? id : null; if (hover && byId.get(hover).w.reach) cue('hover', { id: hover }); },
    /** Keyboard and gamepad: the star that has the focus. */
    setFocus(id) { focusId = id && byId.has(id) ? id : null; }, get focus() { return focusId; }, get hover() { return hover; },
    /** The stars you can go to, in the order they stand on screen (top to bottom, or left to right on a phone). */
    reachable() { return nodes.filter(o => o.w.reach).sort((p, q) => p.c - q.c || p.a - q.a).map(o => o.id); },
    /** Move the focus among them: +1 next, -1 previous. Returns the id. */
    stepFocus(dir = 1) { const l = chart.reachable(); if (!l.length) return null; const i = l.indexOf(focusId); focusId = l[i < 0 ? (dir > 0 ? 0 : l.length - 1) : (i + dir + l.length) % l.length]; cue('hover', { id: focusId }); return focusId; },
    /** Fly there. Call it after run.travel(run, id), or before. Resolves when the ship has arrived (dives into the star for battles). */
    travelTo(id, { dive = null, speed = 1 } = {}) {
      const b = byId.get(id); if (!active || !b) return Promise.resolve(false); if (travelJob) finishTravel();
      const prev = known?.at && known.at !== id ? known.at : run.path[run.path.length - 2] || run.at, already = run.at === id, edge = edges.find(e => e.a.id === prev && e.b === b) || null; hover = focusId = null;
      const silenceTo = already ? run.silence : run.silence + step, jump = byId.get(prev) || nodes[0]; sig = signature(run); if (already) retarget(false); known.at = id; introT = 99; cue('depart', { id }); ship?.strike(1);
      return new Promise(done => { travelJob = { from: jump.id, to: id, edge, t: 0, rate: speed, len: stage.reducedMotion ? 1.1 : 2.9, dive: (dive ?? isBattle(b.kind)) && !stage.reducedMotion, silence: U.silence.value, silenceTo, crept: false, done }; if (edge) { edge.wait = 0; edge.grow = 1; } });
    },
    skip() { if (travelJob) travelJob.t = travelJob.len; else introT = 99; },
    get busy() { return !!travelJob || introT < introLen * .75; },
    /** Where a star stands on screen (client pixels), its radius there, and its place in the world. */
    anchor(id) { const o = byId.get(id); if (!o) return null; const w = world(o.a, o.yNow ?? o.y, o.c), s = stage.project(w.x, w.y, w.z); return { x: s.x, y: s.y, behind: s.behind, r: o.rad * pxPer(o), world: { x: w.x, y: w.y, z: w.z } }; },
    zoom(f) { cam.zoom = Math.max(1, Math.min(4, cam.zoom * f)); chart.pan(0, 0); }, pan(dx, dy) { const m = (base?.dist || 200) * Math.tan(stage.camera.fov * Math.PI / 360) * 2 / stage.height / cam.zoom, l = 1 - 1 / cam.zoom; cam.x = Math.max(-A * l, Math.min(A * l, cam.x - dx * m)); cam.z = Math.max(-A * l, Math.min(A * l, cam.z - dy * m * 1.2)); }, resetView() { cam.zoom = 1; cam.x = cam.z = 0; },
    /** The engraved mark of a kind of place, as a canvas, for legends and buttons. */
    icon(kind, size = 28, ink = '#d9a441') { const c = document.createElement('canvas'), d = Math.min(3, globalThis.devicePixelRatio || 1); c.width = c.height = size * d; c.style.width = c.style.height = size + 'px'; const x = c.getContext('2d'); x.scale(size * d / 22, size * d / 22); x.translate(11, 11); x.strokeStyle = x.fillStyle = ink; x.lineWidth = 1.1; drawKind(x, kind); return c; },
    end() { if (travelJob) { const j = travelJob; travelJob = null; j.done(false); } if (!active) return; hurry(); first = false; active = false; chart.inUse = false; leaveStage(chart); root.visible = false; if (ship && ship.object3d.parent === root) ship.release(); stage.post.fade.value = 0; stage.rig.manual = false; stage.env.show({ arena: 1, star: 1, planets: 1, sky: 1, rings: 1, figures: 1 }, true); stage.rig.reset(); stage.rig.snap(); },
    dispose() { chart.end(); stage.remove(chart.layer); own.forEach(o => o.dispose()); threads.dispose(); flakes.dispose(); },
  }));
  function remember() { known = { seed: run.seed, count: run.nodes.length, jumps: run.jumps, at: run.at, lit: new Set(run.nodes.filter(n => n.lit).map(n => n.id)) }; }
  chart.layer = stage.add({ object3d: root, update });
  engraveSheet(stage.width / stage.height < .8); portrait = stage.width / stage.height < .8;
  // One of each piece of furniture on the board, so that stage.warmup() compiles all of it.
  ['cradle', 'choir', 'elite', 'foundry', 'drift', 'caesura', 'unsung'].forEach((kind, i) => slots.push(furnish(i, { kind })));
  return chart;
}
