// All parts come from the same parametric shell, including the lip that
// becomes visible as the first cracks run around the crown.
import {
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  MathUtils,
  Mesh,
  MeshStandardMaterial,
  SRGBColorSpace,
  Vector3,
} from 'three';

const tau = Math.PI * 2,
  halfPi = Math.PI * 0.5,
  sectors = 48;
const seam = (a) =>
  0.24 + 0.074 * Math.sin(a * 7 + 0.44) + 0.043 * Math.sin(a * 3) + 0.091 * Math.sin(a * 19 + 0.3) + 0.027 * Math.cos(23 * a);
function shellPoint(a, lat, scale = 1) {
  const y = Math.sin(lat);
  const r = Math.cos(lat) * (1 - 0.113 * y - 0.038 * y * y);
  return [Math.sin(a) * r * scale, y * scale, Math.cos(a) * r * scale];
}

function surface(first, last, low, high, thick) {
  const pos = [],
    uv = [],
    col = [],
    normal = [],
    index = [],
    points = [];
  const bands = (high - low) * 12;
  const base = new Color(0xfffaf1),
    shadow = new Color(0xc6b296),
    color = new Color();
  for (let i = first; i <= last; i++) {
    const a = (tau * i) / sectors,
      h = seam(a);
    const start = pos.length / 3;
    for (let j = 0; j <= bands; j++) {
      const v = low + j / 12;
      const lat = v < 1 ? -halfPi + (halfPi + h) * v : h + (halfPi - h) * (v - 1);
      const p = shellPoint(a, lat);
      pos.push(...p);
      const y = p[1];
      const norm = new Vector3(p[0], y + 0.103 * (1 - y * y), p[2]).normalize();
      normal.push(norm.x, norm.y, norm.z);
      uv.push(i / sectors, 0.5 + lat / Math.PI);
      color.copy(shadow).lerp(base, MathUtils.smoothstep(y, -1, 0.27));
      col.push(color.r, color.g, color.b);
      const k = start + j;
      if (i > first && j) {
        const a = k - bands - 2;
        index.push(a, k - 1, k, a, k, a + 1);
      }
      if (thick && i % 2 === 0 && (j % 2 === 0 || j === bands)) points.push(new Vector3(...p));
    }
  }
  if (thick) {
    const rim = [];
    const at = (i, j) => (i - first) * (bands + 1) + j;
    for (let i = first; i <= last; i++) rim.push(at(i, low === 0 ? bands : 0));
    if (low === 0) {
      for (let j = bands - 1; j >= 0; j--) rim.push(at(last, j));
      for (let j = 0; j <= bands; j++) rim.push(at(first, j));
    }
    for (let j = 0; j < rim.length; j++) {
      const i = rim[j],
        k = pos.length / 3;
      pos.push(pos[3 * i] * 0.952, pos[3 * i + 1] * 0.952, pos[3 * i + 2] * 0.952);
      uv.push(uv[2 * i], uv[2 * i + 1]);
      normal.push(0, low === 0 ? 1 : -1, 0);
      col.push(0.79, 0.72, 0.61);
      if (j) index.push(rim[j - 1], i, k, k, k - 1, rim[j - 1]);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new Float32BufferAttribute(normal, 3));
  g.setAttribute('color', new Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(index);
  g.userData.support = points;
  return g;
}

function cracks() {
  const p = [],
    pt = (a, h) => shellPoint(a, h, 1.009);
  for (let i = 0; i < sectors; i++) {
    const a = (i * tau) / sectors,
      b = ((i + 1) * tau) / sectors;
    const ya = seam(a);
    p.push(...pt(a, ya), ...pt(b, seam(b)));
    if (i % 7 === 1 || i % 11 === 0) {
      let prev = pt(a, ya);
      for (let j = 1; j <= 5; j++) {
        const part = pt(a + 0.041 * j + 0.057 * Math.sin(i + j * 4), ya - j * (i % 2 ? -0.058 : 0.089));
        p.push(...prev, ...part);
        if (j === 3) p.push(...prev, ...pt(a - 0.023, ya - j * (i % 2 ? -0.073 : 0.102)));
        prev = part;
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(p, 3));
  return g;
}

function flecks(rng) {
  const c = document.createElement('canvas');
  const w = (c.width = 384),
    h = (c.height = 192);
  const g = c.getContext('2d');
  g.fillStyle = '#e7d7b3';
  g.fillRect(0, 0, w, h);
  for (let j = 0; j < 1600; j++) {
    const x = rng() * w,
      y = rng() * h;
    const r = 0.12 + Math.pow(rng(), 4) * 2.1;
    g.fillStyle = j % 3 ? '#725133' : '#fff6d8';
    g.globalAlpha = 0.08 + rng() * 0.22;
    g.beginPath();
    g.ellipse(x, y, r, r * 0.71, rng() * Math.PI, 0, tau);
    g.fill();
  }
  for (let i = 0; i < 121; i++) {
    const y = (0.07 + rng() * 0.86) * h,
      x = w * rng(),
      r = 0.64 + 2.47 * rng() ** 3;
    g.fillStyle = i % 4 ? '#6b492b' : '#83633a';
    for (let j = 0; j < 6; j++) {
      g.globalAlpha = (j === 0 ? 0.38 : 0.16) + 0.3 * rng();
      const u = x + (rng() - 0.5) * r * 2.37,
        v = y + (rng() - 0.5) * r * 2.08;
      const a = j === 0 ? r : r * (0.09 + rng() * 0.46);
      g.beginPath();
      g.ellipse(u, v, a, a * 0.73, rng() * Math.PI, 0, tau);
      g.fill();
    }
  }
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  return map;
}

export function makeShells(rng) {
  const material = new MeshStandardMaterial({ map: flecks(rng), vertexColors: true, roughness: 0.74, side: DoubleSide });
  const whole = surface(0, sectors, 0, 2, false);
  const pieces = [surface(0, sectors, 1, 2, true), surface(0, sectors / 2, 0, 1, true), surface(sectors / 2, sectors, 0, 1, true)];
  const lines = new LineBasicMaterial({ color: 0x4b3426 });
  return {
    pieces,
    material,
    egg() {
      const mesh = new Mesh(whole, material);
      mesh.castShadow = mesh.receiveShadow = true;
      const fissure = new LineSegments(cracks(), lines);
      fissure.visible = false;
      mesh.add(fissure);
      return { mesh, fissure };
    },
  };
}

const point = new Vector3();
function restHeight(nest, m) {
  let y = -Infinity;
  for (const v of m.geometry.userData.support) {
    point.copy(v).multiply(m.scale).applyQuaternion(m.quaternion);
    const x = m.position.x + point.x,
      z = m.position.z + point.z;
    const level = nest.debrisLevel(x, z);
    y = Math.max(y, (Number.isFinite(level) ? level : nest.floor(x, z)) - point.y);
  }
  return y + 0.00062;
}

// The broad end parts on either side of the emerging calf. A whole cup
// would stay wrapped around its belly even after its feet touched dirt.
export function openShell(n, e) {
  e.mesh.visible = false;
  const kick = n.rand();
  const turn = Math.PI * 0.5 - e.a;
  const side = new Vector3(Math.cos(turn), 0, -Math.sin(turn));
  const out = new Vector3(Math.sin(turn), 0, Math.cos(turn));
  for (let i = 0; i < 3; i++) {
    const m = new Mesh(n.parts.pieces[i], n.parts.material);
    m.scale.copy(e.mesh.scale);
    m.position.copy(e.mesh.position);
    m.rotation.copy(e.mesh.rotation);
    m.receiveShadow = m.castShadow = true;
    n.group.add(m);
    const sign = i === 1 ? 1 : -1;
    const v = out
      .clone()
      .multiplyScalar(i ? 0.041 : 0.169)
      .addScaledVector(side, i ? sign * 0.254 : -0.189);
    v.y = i ? 0.164 + 0.021 * kick : 0.402 + 0.044 * kick;
    n.shells.push({
      m,
      at: n.t,
      base: m.scale.clone(),
      v,
      axis: i ? out : side,
      spin: i ? -sign * 7.2 : 4.6 + kick * 2.1,
      bounces: 0,
      rest: false,
    });
  }
}

export function settleShells(n, dt) {
  if (!(dt > 0)) return;
  for (const s of n.shells) {
    const { m, v } = s;
    if (s.rest) {
      const fade = MathUtils.clamp(1 - (n.t - s.at - 34) / 22, 0, 1);
      if (!fade) {
        m.visible = false;
        continue;
      }
      if (fade < 1) {
        m.scale.copy(s.base).multiplyScalar(fade);
        m.position.y = restHeight(n, m);
      }
      continue;
    }
    // Integrate in short steps even when the simulation is sped up.
    let left = Math.min(dt, 2);
    while (left > 1e-6 && !s.rest) {
      const h = Math.min(left, 1 / 90);
      left -= h;
      v.y -= h * 1.65;
      m.position.addScaledVector(v, h);
      m.rotateOnWorldAxis(s.axis, s.spin * h);
      const support = restHeight(n, m);
      if (m.position.y < support && v.y < 0) {
        m.position.y = support;
        s.bounces++;
        if (s.bounces > 1 || v.y > -0.1) {
          s.rest = true;
          break;
        }
        v.multiplyScalar(0.35);
        v.y *= -0.77;
        s.spin *= -0.39;
      }
    }
  }
}
