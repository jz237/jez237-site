// Compound fern fronds. Paint one pair of feathered silhouettes at atlas
// scale and bend them over an articulated midrib and two folding wings.
import { Vector3 } from 'three';

export function compound(g, { x, y }, size, fine, random) {
  const h = 512;
  g.save();
  g.translate(x, y);
  g.scale(size / h, size / h);
  const pairs = fine ? 19 : 15;
  const curve = (t) => 256 + (fine ? -11 : 13) * Math.sin(t * 3.09);
  const blade = (cx, cy, dx, dy, w, side, t) => {
    const length = Math.hypot(dx, dy);
    g.save();
    g.translate(cx, cy);
    g.rotate(Math.atan2(dy, dx));
    const glint = random() > 0.64;
    const light = g.createLinearGradient(0, 0, length, 0);
    light.addColorStop(0, fine ? '#214725' : '#2d5626');
    light.addColorStop(0.58, fine ? '#467d3c' : glint ? '#699739' : '#508937');
    light.addColorStop(1, fine ? (glint ? '#9cbb64' : '#7da85e') : t > 0.52 ? '#b4d669' : '#88b04d');
    g.fillStyle = light;
    const segments = 16;
    const stem = (s) => -side * Math.sin(s * Math.PI) * w * 0.48;
    g.beginPath();
    g.moveTo(0, 0);
    for (const sign of [1, -1]) {
      for (let j = 0; j <= segments; j++) {
        const s = sign === 1 ? j / segments : 1 - j / segments;
        const width = w * Math.pow(Math.max(0, Math.sin(Math.PI * s)), 0.64) * (1.12 - 0.42 * s) * (0.96 + 0.08 * random());
        const yy = stem(s) + width * sign;
        const chord = length / segments;
        if (!j) g.lineTo(length * s, yy);
        else g.quadraticCurveTo(length * s - chord * 0.43 * sign, yy + w * sign * (fine ? 0.64 : 0.27), length * s, yy);
      }
    }
    g.closePath();
    g.fill();
    g.clip();
    g.fillStyle = 'rgba(16,46,20,.22)';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(length * 0.52, -side * w * 0.94, length, 0);
    g.lineTo(length, side * w * 3);
    g.lineTo(0, side * w * 3);
    g.fill();
    g.lineWidth = 1.22;
    g.strokeStyle = 'rgba(199,224,127,.48)';
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(length * 0.51, -side * w * 0.94, length, 0);
    g.stroke();
    g.lineWidth = 0.86;
    g.strokeStyle = 'rgba(220,246,159,.32)';
    for (let j = 1; j < segments; j++) {
      const u = j / segments;
      g.beginPath();
      g.moveTo(u * length + 9, stem(u) - w);
      g.lineTo(u * length, stem(u));
      g.lineTo(u * length + 11, stem(u) + w);
      g.stroke();
    }
    g.restore();
  };
  for (let i = 0; i < pairs; i++) {
    for (const side of [-1, 1]) {
      const u = (i + (side < 0 ? 0.06 : 0.34)) / pairs;
      const s = 0.109 + 0.808 * u;
      const reach =
        (fine ? 205 : 213) *
        (0.91 + 0.12 * random()) *
        Math.pow(Math.sin((0.137 + u * 0.861) * Math.PI), 0.64) *
        (1 - 0.26 * u);
      const up = (30 + 52 * s + random() * 15) * (0.72 + 0.25 * Math.cos(u * 2.1));
      const width = (fine ? 10.3 : 14.4) * (1 - 0.39 * u) * (0.85 + 0.23 * random());
      blade(curve(s), 504 - s * 492, reach * side, -up, width, side, u);
    }
  }
  blade(curve(0.882), 504 - 0.882 * 492, -3, -48, 10, -1, 1);
  // The rachis remains attached to the base as the outer pairs taper.
  for (let k = 0; k < 14; k++) {
    const t = k / 15,
      u = (k + 1) / 15;
    g.strokeStyle = k < 3 ? '#64803b' : '#a9c252';
    g.lineWidth = 6.7 * (1 - 0.78 * t);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(curve(t), 505 - 492 * t);
    g.lineTo(curve(u), 505 - 492 * u);
    g.stroke();
  }
  g.restore();
}

export function rosette(b, rng, kind, H, far, cells, cellUV, variant) {
  const small = kind === 'fernlet';
  const count = (small ? 7 : 10) + Math.floor(rng() * 3);
  const phase = rng() * 6.28;
  const segments = far ? 3 : small ? 6 : 8,
    across = far ? 1 : 2;
  for (let i = 0; i < count; i++) {
    const u = (i + 0.42) / count;
    const a = phase + i * 2.39996323 + 0.33 * (rng() - 0.5);
    const forward = new Vector3(Math.sin(a), 0, Math.cos(a));
    const side = new Vector3(Math.cos(a), 0, -Math.sin(a));
    const length = H * (1.03 + 0.31 * rng()) * (1 - 0.24 * u ** 4);
    const wide = (small ? 0.53 : 0.49) * (0.8 + 0.35 * rng()) * (variant === 1 ? 1.2 : 1);
    const angle = 0.6 + 0.91 * u + 0.22 * (rng() - 0.5);
    const arc = (1.17 - 0.52 * u + 0.36 * rng()) * (variant === 2 ? 0.89 : 1);
    const twist = (rng() - 0.5) * 1.18;
    const arch = 0.075 + 0.13 * rng();
    const turn = (rng() - 0.5) * 0.31;
    const ph = rng() * 6.28;
    const cell = rng() < (variant === 0 ? 0.79 : 0.36) ? cells.fernPinna : cells.fernPinnaB;
    const { u0, u1, v0, v1 } = cellUV(cell);
    let prev = null;
    for (let j = 0; j <= segments; j++) {
      const t = j / segments;
      const elev = angle - t * arc;
      const row = [];
      const tan = forward.clone().multiplyScalar(Math.cos(elev));
      tan.y = Math.sin(elev);
      const bin = side.clone().applyAxisAngle(tan, twist * (t - 0.17));
      const normal = new Vector3().crossVectors(tan, bin).normalize();
      const p = forward.clone().multiplyScalar(((Math.sin(angle) - Math.sin(elev)) / arc) * length);
      p.y = ((Math.cos(elev) - Math.cos(angle)) / arc) * length;
      p.addScaledVector(side, turn * t * t * length);
      const span = wide * length * (1 - 0.12 * t);
      for (let k = 0; k <= across; k++) {
        const f = k / across,
          r = f * 2 - 1;
        const spot = p.clone().addScaledVector(bin, span * r * 0.5);
        // Outer margins arch away from the sun. LOD uses identical curves
        // at the stem and one span across when distant.
        if (!far) spot.addScaledVector(normal, -span * arch * Math.abs(r) * Math.sin(t * 2.7));
        const n = normal
          .clone()
          .addScaledVector(bin, r * arch * 2.3)
          .normalize();
        const tone = (0.56 + 0.44 * Math.min(1, 0.17 + t * 1.25)) * (0.86 + u * 0.11 + 0.035 * r);
        row.push(b.vert(spot, n, u0 + (u1 - u0) * f, v0 + (v1 - v0) * t, tone, t, ph));
        if (prev && k) b.idx.push(prev[k - 1], row[k - 1], prev[k], prev[k], row[k - 1], row[k]);
      }
      prev = row;
    }
  }
  if (!small && !far) {
    for (let i = 0; i < 2; i++) {
      const a = phase + i * 2.63;
      b.card(
        new Vector3(Math.cos(a) * H * 0.045, 0, Math.sin(a) * H * 0.045),
        new Vector3(0, 1, 0),
        new Vector3(Math.cos(a), 0, Math.sin(a)),
        H * (0.62 + i * 0.31),
        H * 0.38,
        cells.fiddle,
        0.81,
        0,
        rng() * 6,
        1,
      );
    }
  }
  return b.build();
}
