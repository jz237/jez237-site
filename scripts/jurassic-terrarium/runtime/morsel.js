// One fish offering, from the visitor's hand to the tip of the bill.
// This is the existing food item. Its motions are local to the grip.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Mesh, MeshStandardMaterial } from 'three';

const cool = new Color(0x355867),
  pale = new Color(0xd8dac0),
  silver = new Color(0x98bdc5);
const side = new Color(0x546f74),
  scale = new Color(),
  eye = new Color(0x0f191d),
  bronze = new Color(0xe6b760);
const fin = new Color(0x739296),
  inner = new Color(0x485b62);

export function offering() {
  const vertices = [],
    rgb = [],
    index = [],
    motion = [];
  const vertex = (x, y, z, c, fin = 0, sign = 0) => {
    vertices.push(x, y, z);
    rgb.push(c.r, c.g, c.b);
    motion.push(fin, sign);
    return vertices.length / 3 - 1;
  };
  // Head, shoulder, belly and taper into the narrow caudal peduncle.
  const rings = [
    [0.052, 0.001, 0.001, 0.002],
    [0.046, 0.006, 0.007, 0.002],
    [0.036, 0.01, 0.011, 0.002],
    [0.024, 0.013, 0.014, 0.001],
    [0.007, 0.014, 0.016, 0],
    [-0.011, 0.011, 0.014, 0],
    [-0.026, 0.008, 0.01, 0.0005],
    [-0.04, 0.004, 0.005, 0.001],
    [-0.046, 0.003, 0.004, 0.001],
  ];
  const N = 14;
  for (const [i, [z, rx, ry, cy]] of rings.entries()) {
    for (let k = 0; k < N; k++) {
      const a = (k * 2 * Math.PI) / N,
        h = Math.cos(a);
      scale.copy(silver);
      if (h > 0) scale.lerp(cool, h ** 1.4);
      else scale.lerp(pale, -h);
      if (Math.abs(h) < 0.24 && i > 2) scale.lerp(side, 0.45);
      if (i === 3) scale.multiplyScalar(0.76);
      vertex(rx * Math.sin(a), cy + ry * h, z, scale);
      if (i) {
        const p = i * N + k,
          q = i * N + ((k + 1) % N);
        index.push(p - N, q - N, p, q - N, q, p);
      }
    }
  }
  const panel = (corners, part, s = 1) => {
    const start = vertices.length / 3;
    corners.forEach(([x, y, z, k], i) => vertex(x * s, y, z, i % 2 === 0 ? inner : fin, part * k, s));
    for (let i = 1; i < corners.length - 1; i++) index.push(start, start + i, start + i + 1);
  };
  panel(
    [
      [0, 0, -0.039, 0],
      [0, 0.019, -0.071, 1],
      [0, 0, -0.06, 0.6],
      [0, -0.018, -0.071, 1],
    ],
    1,
  );
  panel(
    [
      [0, 0.012, 0.014, 0],
      [0, 0.023, -0.004, 1],
      [0, 0.017, -0.016, 0.82],
      [0, 0.01, -0.024, 0],
    ],
    0.6,
  );
  for (const s of [-1, 1]) {
    panel(
      [
        [0.011, 0, 0.025, 0],
        [0.024, -0.007, 0.002, 1],
        [0.017, -0.009, 0.001, 0.77],
        [0.012, -0.004, 0.018, 0],
      ],
      -1,
      s,
    );
    panel(
      [
        [0.003, -0.009, -0.006, 0],
        [0.008, -0.016, -0.02, 1],
        [0.002, -0.011, -0.024, 0.35],
      ],
      -0.63,
      s,
    );
    const mid = vertex(0.0114 * s, 0.0045, 0.038, eye);
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const p = vertex(0.0112 * s, 0.0045 + 0.00186 * Math.cos(a), 0.038 + 0.00186 * Math.sin(a), eye);
      vertex(0.01097 * s, 0.0045 + 0.00302 * Math.cos(a), 0.038 + 0.00302 * Math.sin(a), bronze);
      const q = k === 7 ? mid + 1 : p + 2;
      index.push(mid, p, q, p, q, p + 1, q, q + 1, p + 1);
    }
  }
  const geo = new BufferGeometry();
  geo.setAttribute('position', new BufferAttribute(new Float32Array(vertices), 3).setUsage(DynamicDrawUsage));
  geo.setAttribute('color', new BufferAttribute(new Float32Array(rgb), 3));
  geo.setIndex(index);
  geo.computeVertexNormals();
  const mat = new MeshStandardMaterial({ vertexColors: true, metalness: 0.36, roughness: 0.38, side: DoubleSide });
  const obj = new Mesh(geo, mat);
  obj.name = 'fish-offering';
  obj.frustumCulled = false;
  obj.userData.wave = {
    bind: new Float32Array(vertices),
    motion: new Float32Array(motion),
    phase: Math.random() * 6.28,
    fin: Math.random() * 6.28,
  };
  return obj;
}

// Deform the midline in the fish's frame. The head stays quiet. The paired
// fins fan on an independent clock, slowing as the struggle subsides.
export function wriggle(obj, dt, strength) {
  if (!obj || dt <= 0 || strength < 0.001) return;
  const wave = obj.userData.wave;
  const { motion, bind } = wave,
    p = obj.geometry.attributes.position;
  const burst = 0.58 + 0.42 * Math.sin(wave.fin * 0.47);
  const speed = 12 + strength * (9 + 12 * burst);
  wave.phase += dt * speed;
  wave.fin += dt * (8.8 + 8.6 * strength);
  const amp = 0.018 * strength * (0.31 + 0.69 * burst);
  for (let i = 0; i < p.count; i++) {
    const j = 3 * i;
    const z = bind[j + 2],
      x = bind[j],
      k = motion[i * 2],
      s = motion[i * 2 + 1];
    const t = Math.max(0, (0.028 - z) * 10.24);
    const phase = wave.phase - 5.4 * t;
    const dx = amp * t * t * Math.sin(phase);
    const turn = -10.24 * amp * t * (2 * Math.sin(phase) - 5.4 * t * Math.cos(phase));
    const flit = k === 0 ? 0 : k * strength * Math.sin(wave.fin + s * 1.09);
    p.setXYZ(i, x * Math.cos(turn) + dx + flit * 0.004, bind[j + 1] + flit * 0.005, z - x * Math.sin(turn) + t * t * t * amp * 0.22);
  }
  p.needsUpdate = true;
  obj.geometry.computeVertexNormals();
}

// A dropped fish can drift off a shallow shelf into a clearer patch.
// Keep it near the surface and inside the pool. Commit to that patch
// when a flyer lines up the pass so the bill can meet a moving target.
export function drift(food, water, dt) {
  const p = food.p,
    g = food.g,
    wave = g.children[0].userData.wave;
  const dx = 2.58 - p.x,
    dz = 2.38 - p.z,
    r = Math.hypot(dx, dz);
  const go = !food.eaters.length && r > 0.24 && water.iceAt(p.x, p.z) < 0.4;
  const dir = Math.atan2(dx, dz) + 0.28 * Math.sin(wave.fin * 0.21);
  const turn = Math.atan2(Math.sin(dir - g.rotation.y), Math.cos(dir - g.rotation.y));
  g.rotation.y += Math.sign(turn) * Math.min(Math.abs(turn), dt * 2.25);
  const effort = go ? Math.max(0, Math.cos(turn)) * (0.55 + 0.45 * Math.sin(wave.fin * 0.58)) ** 2 : 0;
  const speed = 0.085 + 0.195 * effort;
  food.glide = (food.glide || 0) + ((go ? speed : 0) - (food.glide || 0)) * (1 - Math.exp(-dt * (go ? 4 : 6)));
  const x = p.x + dt * food.glide * Math.sin(g.rotation.y),
    z = p.z + dt * food.glide * Math.cos(g.rotation.y);
  if (water.isLakeWater(x, z, 0.024) && water.iceAt(x, z) < 0.41) {
    p.x = x;
    p.z = z;
  }
  p.y = water.level - 0.003 + 0.0035 * Math.sin(wave.fin * 0.87);
  g.position.copy(p);
  g.rotation.z = 0.14 * Math.sin(wave.fin * 0.51);
  return 0.42 + 0.53 * effort;
}
