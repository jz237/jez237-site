// A print of one voyage, 1600 by 2200: the road that was sailed as a constellation in gold leaf, and the whole score wound
// round it as one long stave. The same voyage always gives the same print. Nothing on it names the player.
import { BELL_BY_ID, CHOIR, DIFFICULTY, OVERTONE_BY_ID } from './content.js';
import * as B from './bookplate.js';

const { INK, SEPIA, RUBRIC, MOSS, FELL, mix, clamp01 } = B, TAU = Math.PI * 2;
const W = 1600, H = 2200, CX = 800, CY = 1032, OUT = 704, RIM = 360, DISC = 339;
const VOICE_INK = ['#2b6556', '#1f3a78', '#7a3a5c', '#8a5a14', '#4a5a2a', '#5a3f7a', '#7c2f1a'];
const NUM = (n) => Math.round(n || 0).toLocaleString('en-GB');
const LETTERS = /(?:The )?(.*)/;

/** The day the voyage ended, as written on the print. */
function dayOf(run, sum) {
  const d = run.daily ? `${String(run.daily.date || run.daily).slice(0, 10)}T12:00:00Z` : sum?.when || run.ended || Date.now(),
    t = new Date(d);
  return (Number.isNaN(+t) ? new Date() : t).toLocaleDateString('en-GB',
    { day: 'numeric', month: 'long', year: 'numeric', timeZone: run.daily ? 'UTC' : undefined });
}

export const souvenirName = (run) => `bellwether-${run?.daily ? String(run.daily.date || run.daily).slice(0, 10) : `chart-${run?.seed ?? 'unknown'}`}.png`;

/** -> Promise<Blob>, a PNG. sum: runSummary(run). song: composeSong(run), or null. */
export async function makeSouvenir(run, sum, song) {
  await B.facesReady(2500); const c = drawSouvenir(run, sum, song);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('The picture could not be made.'))), 'image/png'));
}

export function drawSouvenir(run, sum, song) {
  // drawn by the processor, not the graphics card, so that it comes out the same to the last pixel
  const c = B.makeCanvas(W, H), g = c.getContext('2d', { willReadFrequently: true }), score = B.readSong(song), won = !!sum?.won;
  g.lineCap = 'round';
  g.lineJoin = 'round';
  ground(g, run);
  frame(g, run);
  heading(g, run, sum, won);
  corners(g, run, won);
  rungBars(g, run);
  if (score) spiral(g, run, score, won, sum);
  disc(g, run, won);
  foot(g, run, sum);
  return c;
}

const say = (g, str, x, y, size, { ink = INK, italic = false, align = 'center', face = FELL } = {}) => {
  g.font = `${italic ? 'italic ' : ''}400 ${size}px ${face}`;
  g.fillStyle = ink;
  g.textAlign = align;
  g.textBaseline = 'alphabetic';
  g.fillText(str, x, y);
  return g.measureText(str).width;
};
function fit(g, str, size, most, face = FELL) {
  g.font = `400 ${size}px ${face}`;
  const w = g.measureText(str).width;
  return w > most ? size * most / w : size;
}

// ------------------------------------------------------------------ paper and frame
function ground(g, run) {
  const r = B.seeded(run.seed, 'paper'), p = g.createPattern(B.vellumTile(), 'repeat');
  p.setTransform(new DOMMatrix().translate(r() * 512, r() * 512).scale(1.6));
  g.fillStyle = p;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'multiply';
  for (let i = 0; i < 9; i++) {
    const x = r() * W, y = r() * H, q = 80 + r() * 240, s = g.createRadialGradient(x, y, q * .2, x, y, q);
    s.addColorStop(0, 'rgba(160,115,60,.13)');
    s.addColorStop(1, 'rgba(160,115,60,0)');
    g.fillStyle = s;
    g.fillRect(x - q, y - q, q * 2, q * 2);
  }
  const v = g.createRadialGradient(CX, CY, 500, CX, H / 2, 1400);
  v.addColorStop(0, 'rgba(255,248,225,0)');
  v.addColorStop(1, 'rgba(110,68,24,.4)');
  g.fillStyle = v;
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = 'source-over';
}

function frame(g) {
  g.strokeStyle = INK;
  const box = (m, w) => {
    g.lineWidth = w;
    g.strokeRect(m, m, W - m * 2, H - m * 2);
  };
  box(52, 3.5);
  box(60, 1);
  box(84, 1);
  box(90, 2);
  // a scale runs round between the rules, as on any chart that means to be used
  g.lineWidth = 1;
  g.beginPath();
  const n = 120, m = 168;
  for (let i = 0; i <= n; i++) {
    const x = 84 + (W - 168) * i / n, l = i % 10 ? (i % 5 ? 8 : 13) : 24;
    g.moveTo(x, 60);
    g.lineTo(x, 60 + l);
    g.moveTo(x, H - 60);
    g.lineTo(x, H - 60 - l);
  }
  for (let i = 0; i <= m; i++) {
    const y = 84 + (H - 168) * i / m, l = i % 10 ? (i % 5 ? 8 : 13) : 24;
    g.moveTo(60, y);
    g.lineTo(60 + l, y);
    g.moveTo(W - 60, y);
    g.lineTo(W - 60 - l, y);
  }
  g.stroke();
  for (let i = 0; i < n; i += 2) {
    const x = 84 + (W - 168) * i / n;
    g.fillStyle = INK;
    g.fillRect(x, 56, (W - 168) / n, 4);
    g.fillRect(x, H - 60, (W - 168) / n, 4);
  }
  for (let i = 0; i < m; i += 2) {
    const y = 84 + (H - 168) * i / m;
    g.fillRect(56, y, 4, (H - 168) / m);
    g.fillRect(W - 60, y, 4, (H - 168) / m);
  }
  for (const [x, y] of [[72, 72], [W - 72, 72], [72, H - 72], [W - 72, H - 72]]) {
    g.fillStyle = '#eadcbb';
    g.fillRect(x - 20, y - 20, 40, 40);
    g.lineWidth = 2;
    g.strokeRect(x - 20, y - 20, 40, 40);
    B.starAt(g, x, y, 15, INK, 8);
  }
}

function heading(g, run, sum, won) {
  const bell = BELL_BY_ID?.[run.bell]?.name || 'Bellwether',
    t = won
      ? 'The Unsung sings'
      : run.over?.how === 'left'
        ? `Home again, from ${sum?.at || 'far off'}`
        : `Quiet at ${LETTERS.exec(sum?.at || 'a far star')[0]}`;
  say(g, t, CX, 204, fit(g, t, 112, 1240));
  const who = (sum?.voices || []).filter(Boolean).map((v) => v.name.replace(/^The /, 'the ')),
    with_ = who.length
      ? `, with ${who.length > 1 ? `${who.slice(0, -1).join(', ')} and ${who[who.length - 1]}` : who[0]}`
      : ', alone';
  const s = `What the ${bell} sang${with_}`;
  g.font = `italic 400 34px ${FELL}`;
  const w = g.measureText(s).width;
  say(g, s, CX, 272, w > 1280 ? 34 * 1280 / w : 34, { italic: true, ink: SEPIA });
}

/** What stood across the road: engraved if you got past it, an empty outline if you did not. */
function corners(g, run, won) {
  const past = run.nodes.some((n) => n.kind === 'caesura' && n.lit);
  B.engrave(g, B.muteFigure('caesura'), { x: 196, y: 1650, size: 168, known: past, ...B.POSE.caesura });
  B.engrave(g, B.muteFigure('unsung'), { x: W - 196, y: 1650, size: 172, known: won, ...B.POSE.unsung });
  // sun and moon, as on every honest chart
  g.save();
  g.translate(192, 404);
  const r = B.seeded('sun');
  for (let i = 0; i < 32; i++) {
    const a = i / 32 * TAU, l = i % 2 ? 78 + r() * 8 : 98;
    g.save();
    g.rotate(a);
    g.beginPath();
    if (i % 2) {
      g.moveTo(44, -4);
      g.quadraticCurveTo(60, 8, 70, -2);
      g.quadraticCurveTo(76, -6, l, 0);
      g.quadraticCurveTo(72, 4, 66, 6);
      g.quadraticCurveTo(56, 14, 44, 4);
    } else {
      g.moveTo(44, -5);
      g.lineTo(l, 0);
      g.lineTo(44, 5);
    }
    g.closePath();
    g.fillStyle = i % 2 ? '#efe0ba' : B.goldLeaf(g, 70, 0, 60);
    g.fill();
    g.lineWidth = 1.5;
    g.strokeStyle = INK;
    g.stroke();
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, 42, 0, TAU);
  g.fillStyle = B.goldLeaf(g, 0, 0, 84);
  g.fill();
  g.lineWidth = 2.5;
  g.stroke();
  face(g);
  g.restore();
  g.save();
  g.translate(W - 192, 404);
  g.beginPath();
  g.arc(0, 0, 74, 0, TAU);
  g.fillStyle = '#17234f';
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = INK;
  g.stroke();
  g.save();
  g.clip();
  g.beginPath();
  g.arc(0, 0, 74, 0, TAU);
  g.arc(34, -8, 66, 0, TAU, true);
  g.fillStyle = '#f4ead0';
  g.fill('evenodd');
  g.strokeStyle = INK;
  g.lineWidth = .9;
  g.beginPath();
  for (let i = 0; i < 26; i++) {
    const y = -70 + i * 5.6;
    g.moveTo(-80, y);
    g.lineTo(-58 + Math.abs(y) * .2 + (i % 3) * 5, y);
  }
  g.stroke();
  g.restore();
  g.lineWidth = 2;
  g.beginPath();
  g.arc(34, -8, 66, 2.0, 4.02);
  g.stroke();
  for (const [x, y, s] of [[26, -26, 9], [46, 10, 6], [16, 26, 7]])
    B.starAt(g, x, y, s, '#17234f', 6);
  g.lineWidth = 1;
  g.strokeStyle = INK;
  g.beginPath();
  for (let i = 0; i < 60; i++) {
    const a = i / 60 * TAU;
    g.moveTo(Math.cos(a) * 80, Math.sin(a) * 80);
    g.lineTo(Math.cos(a) * (i % 5 ? 87 : 96), Math.sin(a) * (i % 5 ? 87 : 96));
  }
  g.stroke();
  g.restore();
}

function face(g) {
  g.lineWidth = 1.8;
  g.strokeStyle = INK;
  g.beginPath();
  g.arc(-14, -6, 7, .3, Math.PI - .3);
  g.moveTo(20.500, -4);
  g.arc(14, -6, 7, .3, Math.PI - .3);
  g.moveTo(-3, 4);
  g.quadraticCurveTo(-5, 12, 2, 12);
  g.moveTo(-10, 21);
  g.quadraticCurveTo(0, 27, 10, 21);
  g.stroke();
  g.lineWidth = .8;
  g.beginPath();
  for (let i = 0; i < 9; i++) {
    g.moveTo(24 + i * 1.4, 8 + i * 2.6 - 14);
    g.lineTo(18 + i, 20 + i * 1.2 - 8);
  }
  g.stroke();
}

// ------------------------------------------------------------------ every bar that was rung, round the rim
function rungBars(g, run) {
  const rows = (Array.isArray(run.song) ? run.song : []).filter((r) => Array.isArray(r) && typeof r[2] === 'string'),
    n = rows.length;
  g.strokeStyle = INK;
  for (const [r, w] of [[OUT, 3], [OUT - 6, 1], [OUT - 38, 1]]) {
    g.lineWidth = w;
    g.beginPath();
    g.arc(CX, CY, r, 0, TAU);
    g.stroke();
  }
  if (!n) return;
  const step = TAU / n, mid = OUT - 22; g.save(); g.translate(CX, CY);
  rows.forEach((row, i) => {
    const a = -Math.PI / 2 + i * step, fresh = !i || rows[i - 1][0] !== row[0];
    g.save();
    g.rotate(a + Math.PI / 2);
    g.lineWidth = fresh ? 3 : .9;
    g.strokeStyle = INK;
    g.beginPath();
    g.moveTo(0, -(OUT - 6));
    g.lineTo(0, -(OUT - 38));
    g.stroke();
    g.restore();
    row[2].split('|').slice(0, 4).forEach((s, k) => {
      g.save();
      g.rotate(a + step * (k + .62) / 4.24 + Math.PI / 2);
      g.translate(0, -mid);
      const q = Math.min(7.5, step * mid / 11);
      g.fillStyle = g.strokeStyle = INK;
      g.lineWidth = Math.max(1, q * .3);
      if (s[0] === 'T') {
        g.beginPath();
        g.moveTo(0, -q * 1.1);
        g.quadraticCurveTo(q * .8, -q * .8, q * 1.1, q * .8);
        g.lineTo(-q * 1.1, q * .8);
        g.quadraticCurveTo(-q * .8, -q * .8, 0, -q * 1.1);
        g.fill();
      } else if (s[0] === 'L') {
        g.beginPath();
        g.moveTo(-q * .7, q * 1.2);
        g.lineTo(q * .7, -q * 1.2);
        g.stroke();
      } else if (s[0] === 'C') {
        g.beginPath();
        g.moveTo(0, -q);
        g.lineTo(q * .7, 0);
        g.lineTo(0, q);
        g.lineTo(-q * .7, 0);
        g.closePath();
        g.stroke();
      } else {
        g.globalAlpha = .45;
        g.beginPath();
        g.arc(0, 0, q * .22, 0, TAU);
        g.fill();
      }
      g.restore();
    });
    const best = (Array.isArray(row[4]) ? row[4] : []).reduce((m, z) => Math.max(m, z?.[1] | 0), 0), mark = (r, ink, w) => {
      g.save();
      g.strokeStyle = ink;
      g.lineWidth = w;
      g.lineCap = 'butt';
      g.beginPath();
      g.arc(0, 0, r, a + step * .1, a + step * .9);
      g.stroke();
      g.restore();
    };
    if (best > 1) mark(OUT - 10.5, '#c98f2e', 2 + Math.min(4, best));
    if (row[5] > 0) mark(OUT - 34, '#a32a17', 2 + Math.min(4, row[5]));
  }); g.restore();
}

// ------------------------------------------------------------------ one long stave
function spiral(g, run, score, won, sum) {
  const voices = score.voices, S = 8.2, V = 12, r0 = OUT - 93, r1 = RIM + 27 + voices.length * V + S * 2, turns = 2,
    k = (r0 - r1) / (turns * TAU);
  const whole = r0 * turns * TAU - k * (turns * TAU) ** 2 / 2,
    part = won ? 1 : mix(.62, .93, clamp01((sum?.level || 0) / 10)), total = whole * part, lead = 74;
  const secs = score.bars.reduce((a, b) => a + (b.t1 - b.t0), 0);
  let run_ = 0;
  const from = new Map();
  for (const b of score.bars) {
    const l = (b.t1 - b.t0) / secs * (total - lead - 10);
    from.set(b, [lead + run_, l]);
    run_ += l;
  }
  /** Angle and radius of a place `l` along the stave, lifted outwards by h. */
  const at = (l, h = 0) => {
    const q = (r0 - Math.sqrt(Math.max(0, r0 * r0 - 2 * k * l))) / k, r = r0 - k * q + h, a = -Math.PI / 2 + q;
    return { a, r, x: CX + Math.cos(a) * r, y: CY + Math.sin(a) * r };
  };
  const curve = (l0, l1, h) => {
    g.beginPath();
    for (let l = l0; l < l1; l += 9) {
      const p = at(l, h);
      g[l === l0 ? 'moveTo' : 'lineTo'](p.x, p.y);
    }
    const p = at(l1, h);
    g.lineTo(p.x, p.y);
    g.stroke();
  };
  const stand = (l, h, fn) => {
    const p = at(l, h);
    g.save();
    g.translate(p.x, p.y);
    g.rotate(p.a + Math.PI / 2);
    fn();
    g.restore();
  };
  /** Letters set one by one along the stave. */
  const along = (str, l, h, size, ink) => {
    g.strokeStyle = 'rgba(238,226,197,.9)';
    g.lineWidth = 6;
    g.font = `400 ${size}px ${FELL}`;
    g.fillStyle = ink;
    g.textAlign = 'left';
    g.textBaseline = 'alphabetic';
    let x = l;
    for (let i = 0; i < str.length; i++) {
      const w = g.measureText(str.slice(0, i + 1)).width - g.measureText(str.slice(0, i)).width;
      stand(x + w / 2, h, () => {
        g.strokeText(str[i], -w / 2, 0);
        g.fillText(str[i], -w / 2, 0);
      });
      x += w;
    }
    return x - l;
  };
  const up = (p) => (p - 3) * S / 2;                           // height above the middle of the stave
  g.strokeStyle = INK;
  for (let i = 0; i < 4; i++) {
    g.globalAlpha = .62;
    g.lineWidth = 1;
    curve(0, total, (i - 1.5) * S);
  }
  g.globalAlpha = 1;
  if (!won) {
    g.setLineDash([2, 10]);
    g.lineWidth = 1.6;
    g.globalAlpha = .55;
    for (const h of [-.5 * S, .5 * S]) curve(total + 16, whole - 10, h);
    g.setLineDash([]);
    g.globalAlpha = 1;
  }
  stand(30, 0, () => { g.save(); g.scale(.62, .62); g.translate(0, -8); B.drawBell(g, 'bellwether', 0, 6, 62); g.restore(); });
  score.sections.forEach((sec, si) => {
    const [l0] = from.get(sec.bars[0]), lastBar = from.get(sec.bars[sec.bars.length - 1]), l1 = lastBar[0] + lastBar[1];
    sec.voices.forEach((v, i) => {
      g.strokeStyle = VOICE_INK[i % 7];
      g.globalAlpha = .7;
      g.lineWidth = .9;
      curve(l0, l1, -S * 3.2 - 5 - i * V);
      g.globalAlpha = 1;
    });
    g.strokeStyle = INK;
    for (const b of sec.bars) {
      const [l, len] = from.get(b), low = -S * 1.5 - (sec.voices.length ? 5 + S * 1.7 + (sec.voices.length - 1) * V : 0);
      stand(l, 0, () => {
        g.lineWidth = b === sec.bars[0] && si ? 2.4 : 1;
        g.beginPath();
        g.moveTo(0, -S * 1.5);
        g.lineTo(0, b === sec.bars[0] ? -low : S * 1.5);
        g.stroke();
      });
      for (const m of b.marks) {
        const x = l + 12 + m.u * (len - 20);
        if (m.voice >= 0) {
          const h = -S * 3.2 - 5 - m.voice * V + (m.pitch - 3.5) * 1.2;
          g.fillStyle = g.strokeStyle = VOICE_INK[m.voice % 7];
          const p = at(x, h);
          g.globalAlpha = m.kind === 'voice' ? 1 : .7;
          g.beginPath();
          g.arc(p.x, p.y, m.kind === 'voice' ? 3.1 : 1.7, 0, TAU);
          g.fill();
          if (m.d > .3) {
            g.lineWidth = m.kind === 'voice' ? 1.5 : .8;
            curve(x, Math.min(total, x + m.d * len * .9), h);
          }
          g.globalAlpha = 1;
          continue;
        }
        if (m.kind === 'part') continue;
        const h = m.kind === 'star'
          ? S * 3.1
          : m.kind === 'blot' ? -S * .4 : m.kind === 'hush' ? 0 : m.kind === 'voice' ? up(m.pitch) + S : up(m.pitch);
        stand(x + (m.kind === 'chord' ? 9 : 0), h, () => {
          if (m.kind === 'blot')
            B.drawBlot(g, 0, 0, S * .95, m.n, `${run.seed}:${m.t}`);
          else B.drawNote(g, m.kind, 0, 0, S * (m.v < .5 ? .74 : .94),
            { n: m.n, ink: m.kind === 'rest' ? MOSS : m.kind === 'voice' ? '#83663f' : INK, stem: m.kind === 'chord' ? 1.3 : 2.2 });
        });
      }
    }
  });
  // the names go on last, so that nothing is written over them
  for (const sec of score.sections) {
    const [l0] = from.get(sec.bars[0]), q = from.get(sec.bars[sec.bars.length - 1]), span = q[0] + q[1] - l0,
      size = Math.min(23, 23 * (span - 26) / Math.max(1, (g.font = `400 23px ${FELL}`, g.measureText(sec.name).width)));
    if (sec.name && size > 11) {
      const w = along(sec.name, l0 + 2, S * (sec.kind === 'cradle' ? 3 : 5), size, RUBRIC);
      if (sec.won && !sec.coda && sec.kind !== 'cradle' && w + 24 < span)
        stand(l0 + w + 14, S * 5.8, () => B.starAt(g, 0, 0, 9, INK, 8));
    }
  }
  stand(total, 0, () => {
    g.strokeStyle = INK;
    g.lineWidth = won ? 5 : 1.4;
    g.beginPath();
    g.moveTo(0, -S * 1.5);
    g.lineTo(0, S * 1.5);
    g.stroke();
    if (won) {
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(-7, -S * 1.5);
      g.lineTo(-7, S * 1.5);
      g.stroke();
    }
  });
}

// ------------------------------------------------------------------ the sky in the middle
function disc(g, run, won) {
  const r = B.seeded(run.seed, 'sky');
  g.save();
  g.translate(CX, CY);
  g.beginPath();
  g.arc(0, 0, RIM, 0, TAU);
  g.fillStyle = B.goldLeaf(g, 0, 0, RIM * 2);
  g.fill();
  g.lineWidth = 2.5;
  g.strokeStyle = INK;
  g.stroke();
  g.lineWidth = 1.2;
  g.beginPath();
  for (let i = 0; i < 360; i += 2) {
    const a = i / 180 * Math.PI, l = i % 30 ? (i % 10 ? 6 : 10) : 17;
    g.moveTo(Math.cos(a) * RIM, Math.sin(a) * RIM);
    g.lineTo(Math.cos(a) * (RIM - l), Math.sin(a) * (RIM - l));
  }
  g.stroke();
  g.beginPath();
  g.arc(0, 0, DISC, 0, TAU);
  const n = g.createRadialGradient(-60, -120, 30, 0, 0, DISC);
  n.addColorStop(0, '#24377a');
  n.addColorStop(.55, '#14224d');
  n.addColorStop(1, '#0a1029');
  g.fillStyle = n;
  g.fill();
  g.lineWidth = 3;
  g.stroke();
  g.clip();
  // the figure this voyage's overtones draw in sand, laid behind the stars
  const ids = (run.overtones || []).filter((id) => OVERTONE_BY_ID[id]),
    waves = (ids.length ? ids : ['still']).slice(0, 9).map((id) => {
      const q = B.seeded(id);
      return { n: 2 + Math.floor(q() * 9), a: .05 + q() * .07, p: q() * TAU };
    }),
    sum = waves.reduce((a, w) => a + w.a, 0) || 1;
  g.strokeStyle = '#d9a441';
  for (let k = 0; k < 17; k++) {
    const R = DISC * (1.02 - k * .056);
    g.globalAlpha = .1 + (k % 4 ? .05 : .15);
    g.lineWidth = k % 4 ? .8 : 1.3;
    g.beginPath();
    for (let i = 0; i <= 420; i++) {
      const a = i / 420 * TAU;
      let d = 0;
      for (const w of waves) d += w.a * Math.cos(w.n * a + w.p + k * .16);
      const q = R * (1 + d / sum * Math.min(.17, .06 + sum * .13));
      g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  for (let i = 0; i < 420; i++) {
    const a = r() * TAU, d = Math.sqrt(r()) * DISC, s = r() ** 6 * 2.2 + .5;
    g.globalAlpha = .25 + r() * .6;
    g.fillStyle = r() < .3 ? '#ffd98a' : '#f1e7d0';
    g.beginPath();
    g.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, TAU);
    g.fill();
  }
  g.globalAlpha = 1;

  // the chart: Cradle below, Unsung above
  const place = (q) => {
    const v = clamp01(q.x) * 2 - 1, half = Math.sqrt(Math.max(.1, 1 - v * v * .8));
    return [q.y * 205 * half, -v * 270];
  }, by = new Map(run.nodes.map((q) => [q.id, q])), path = run.path.map((id) => by.get(id))
    .filter(Boolean), been = new Set(run.path);
  g.setLineDash([1.5, 7]);
  g.lineWidth = 1.3;
  g.strokeStyle = 'rgba(241,231,208,.36)';
  g.beginPath();
  for (const a of run.nodes)
    for (const id of a.edges) {
      const b = by.get(id);
      if (b) {
        g.moveTo(...place(a));
        g.lineTo(...place(b));
      }
    }
  g.stroke();
  g.setLineDash([]);
  for (const q of run.nodes)
    if (!been.has(q.id)) {
      const [x, y] = place(q);
      g.beginPath();
      g.arc(x, y, q.swallowed ? 8 : 4.5, 0, TAU);
      if (q.swallowed) {
        g.fillStyle = '#f1e7d0';
        g.fill();
        g.beginPath();
        g.arc(x + 2.5, y - 1.5, 6, 0, TAU);
        g.fillStyle = '#0d1536';
        g.fill();
      } else {
        g.fillStyle = '#c9c2ae';
        g.fill();
      }
    }
  for (const [w, ink] of [[10, 'rgba(217,164,65,.16)'], [5.5, '#2a1608'], [3.4, '#f0c25e']]) {
    g.lineWidth = w;
    g.strokeStyle = ink;
    g.beginPath();
    path.forEach((q, i) => g[i ? 'lineTo' : 'moveTo'](...place(q)));
    g.stroke();
  }
  g.strokeStyle = '#2a1608';
  g.lineWidth = 1;
  for (let i = 1; i < path.length; i++) {
    const [x0, y0] = place(path[i - 1]), [x1, y1] = place(path[i]), l = Math.hypot(x1 - x0, y1 - y0), m = Math.floor(l / 13);
    g.beginPath();
    for (let j = 2; j < m - 1; j++) {
      const x = mix(x0, x1, j / m), y = mix(y0, y1, j / m), nx = -(y1 - y0) / l * 2.6, ny = (x1 - x0) / l * 2.6;
      g.moveTo(x - nx, y - ny);
      g.lineTo(x + nx, y + ny);
    }
    g.stroke();
  }
  const size = (q) => (q.kind === 'unsung' ? 34 : q.kind === 'cradle' || q.kind === 'caesura' ? 21 : q.lit ? 17 : 9),
    taken = path.map((q) => {
      const [x, y] = place(q), b = size(q) * .8;
      return [x - b, y - b, x + b, y + b];
    });
  path.forEach((q, i) => {
    const [x, y] = place(q), end = i === path.length - 1, big = size(q), h = g.createRadialGradient(x, y, 0, x, y, big * 2.4);
    h.addColorStop(0, q.lit ? 'rgba(255,225,150,.75)' : 'rgba(120,140,200,.4)');
    h.addColorStop(1, 'rgba(255,200,90,0)');
    g.fillStyle = h;
    g.fillRect(x - big * 2.4, y - big * 2.4, big * 4.8, big * 4.8);
    if (q.lit) { B.starAt(g, x, y, big, '#2a1608', q.kind === 'unsung' ? 12 : q.voice ? 10 : 8); return; }
    g.beginPath();
    g.arc(x, y, end && !won ? 12 : 8, 0, TAU);
    g.fillStyle = end && !won ? '#0a1029' : '#e8dcc0';
    g.fill();
    g.lineWidth = 2.6;
    g.strokeStyle = end && !won ? '#e4694c' : '#f0c25e';
    g.stroke();
  });
  // each name stands on the side away from the road, or wherever it is alone
  const crosses = (b) => {
    let n = 0;
    for (const t of taken) if (b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]) n += 3;
    for (let i = 1; i < path.length; i++) {
      const p = place(path[i - 1]), q = place(path[i]);
      for (let k = 1; k < 12; k++) {
        const X = mix(p[0], q[0], k / 12), Y = mix(p[1], q[1], k / 12);
        if (X > b[0] && X < b[2] && Y > b[1] && Y < b[3]) {
          n += 1;
          break;
        }
      }
    }
    return n;
  };
  path.forEach((q, i) => {
    const [x, y] = place(q), big = size(q), a = path[i - 1] || q, b = path[i + 1] || q,
      lean = (place(a)[0] + place(b)[0]) / 2 - x, first = lean > 3 ? -1 : lean < -3 ? 1 : x > 0 ? 1 : -1;
    g.font = `italic 400 22px ${FELL}`; const w = g.measureText(q.name).width; let best = null;
    for (const [s, dy] of [
      [first, 0], [-first, 0], [first, -15], [first, 15], [-first, -15], [-first, 15], [first, -26], [first, 26],
      [-first, 26], [-first, -26]
    ]) {
      const x0 = s > 0 ? x + big + 8 : x - big - 8 - w, box = [x0 - 2, y + dy - 11, x0 + w + 2, y + dy + 11],
        far = Math.max(Math.hypot(box[0], y + dy), Math.hypot(box[2], y + dy)),
        cost = crosses(box) + (far > DISC - 8 ? 20 : 0) + Math.abs(dy) * .02 + (s === first ? 0 : .3);
      if (!best || cost < best.cost) best = { cost, x: x0, y: y + dy, box };
    }
    taken.push(best.box);
    g.textAlign = 'left';
    g.textBaseline = 'middle';
    g.lineWidth = 6;
    g.strokeStyle = 'rgba(12,20,52,.92)';
    g.strokeText(q.name, best.x, best.y);
    g.fillStyle = q.lit ? '#ffe3a4' : '#e6dcc4';
    g.fillText(q.name, best.x, best.y);
  });
  g.restore();
}

// ------------------------------------------------------------------ the foot of the sheet
function foot(g, run, sum) {
  B.drawBell(g, BELL_BY_ID?.[run.bell] ? run.bell : 'bellwether', CX, 1915, 250);
  const chords = (sum?.chords || []).slice(2).reduce((a, b) => a + b, 0);
  const rows = [
    [NUM(sum?.stars), sum?.stars === 1 ? 'star lit' : 'stars lit'],
    [NUM(sum?.kills), sum?.kills === 1 ? 'Mute unfolded' : 'Mutes unfolded'],
    [NUM(chords), chords === 1 ? 'chord' : 'chords'], [NUM(sum?.bars), sum?.bars === 1 ? 'bar rung' : 'bars rung']
  ];
  const right = [
    ['', dayOf(run, sum)],
    ['', `${DIFFICULTY[run.difficulty]?.name || ''} voyage${run.daily ? ', the daily chart' : ''}`],
    ['', `Chart ${run.seed}`], ['', `Score ${NUM(sum?.score)}`]
  ];
  rows.forEach(([n, t], i) => {
    const y = 1828 + i * 54;
    g.font = `400 46px ${FELL}`;
    say(g, n, 300, y, 46, { ink: RUBRIC, align: 'right' });
    say(g, t, 318, y, 34, { align: 'left' });
  });
  right.forEach(([, t], i) => say(g, t, 1300, 1828 + i * 54, 34, { align: 'right', ink: i ? INK : SEPIA, italic: !i }));
  g.strokeStyle = '#8d5f14';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(180, 2036);
  g.lineTo(620, 2036);
  g.moveTo(980, 2036);
  g.lineTo(W - 180, 2036);
  g.stroke();
  for (const x of [180, 620, 980, W - 180]) {
    g.beginPath();
    g.arc(x, 2036, 4, 0, TAU);
    g.fillStyle = '#8d5f14';
    g.fill();
  }
  say(g, 'Bellwether', 180, 2090, 44, { align: 'left' });
  say(g, 'jez237.com/games', W - 180, 2088, 32, { align: 'right', ink: SEPIA, italic: true });
}
