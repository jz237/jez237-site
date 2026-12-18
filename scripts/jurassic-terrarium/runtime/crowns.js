// Both source meshes share the same dental arcade and skeleton. Refit
// the original two rows to the lips using the head and jaw weights. A
// tooth stays rigid while its jaw moves, from its root through the tip.
import { BufferAttribute, BufferGeometry, Vector3 } from 'three';

// Broader cutting edges on a U-shaped row. Local coordinates follow
// the thirty-degree slope of the Brachiosaurus face. Lower roots move
// with their jaw and fit inside the upper arcade as the lips close.
const upperArc = [
  [0.08, 0.615, 0.47],
  [0.06, 0.635, 0.98],
  [0.037, 0.644, 1.31],
  [0.012, 0.647, 1.52],
];
const lowerArc = [
  [0.054, 0.591, 0.52],
  [0.035, 0.606, 1.04],
  [0.012, 0.612, 1.43],
];
function spoon(p, top, side, j, t, r, angle, variation) {
  const i = j - (top ? 6 : 5);
  const [x, z, bend] =
    i >= 0
      ? (top ? upperArc : lowerArc)[i]
      : [top ? 0.09 - 0.0009 * j : 0.061 - 0.0007 * j, top ? 0.422 + 0.032 * j : 0.431 + 0.032 * j, 0.033 * j];
  const cos = Math.cos(bend * side),
    sin = Math.sin(bend * side);
  const a = (0.0068 + 0.0009 * variation) * Math.cos(angle) * r + (top ? 0.004 : 0.002) * side * Math.sin(t * Math.PI);
  const b = (0.011 + 0.0018 * variation) * (i < 0 ? 1.08 : 0.815) * Math.sin(angle) * r + 0.001 * t;
  const u = z + sin * a + cos * b;
  const root = top ? 0.019 : -0.073 - 0.08 * z;
  const tip = top ? -0.034 - 0.007 * variation : -0.014 - 0.08 * z + 0.004 * variation;
  const v = root + (tip - root) * t;
  p.set(side * x + cos * a - sin * b, 10.98 - u * 0.5 + v * Math.sqrt(0.75), 10.05 + u * Math.sqrt(0.75) + v * 0.5);
}

function fang(p, top, side, u, front, mid, variation, t, r, angle) {
  const z0 = top ? 4.378 + 0.727 * u + (front === 1 ? 0.058 : front === 2 ? 0.099 : 0) : 4.433 + 0.618 * u + 0.059 * front;
  const x0 = top
    ? 0.195 - 0.061 * u - 0.048 * u * u - (front === 1 ? 0.024 : front === 2 ? 0.062 : 0)
    : 0.127 - 0.087 * u - 0.021 * front;
  const rootY = top ? 3.597 - 0.045 * u : 3.395 - 0.052 * u;
  const tipY = top
    ? 3.455 - 0.057 * mid - 0.033 * u - 0.02 * variation + 0.011 * front
    : 3.501 - 0.054 * u + 0.009 * mid + 0.012 * variation - 0.014 * front;
  const width = (top ? 0.027 : 0.019) * (0.845 + 0.19 * mid + 0.19 * variation - 0.096 * front);
  const x = side * (x0 - (front ? 0.0004 : top ? 0.006 : 0.002) * t * t) + Math.cos(angle) * width * r;
  const z = z0 + (0.038 * t - 0.055 * t * t) * (front ? 0.26 : top ? 1 : 0.64) + Math.sin(angle) * width * r * 1.12;
  p.set(x, rootY + (tipY - rootY) * t, z);
}

export function crowns(mesh, id = 'trex') {
  const g = mesh.geometry;
  if (g.userData.jtCrowns) return;
  const { position, skinIndex } = g.attributes;
  const upper = mesh.skeleton.bones.findIndex((b) => b.name === 'head');
  const lower = mesh.skeleton.bones.findIndex((b) => b.name === 'jaw');
  if (upper < 0 || lower < 0) return;
  const p = new Vector3(),
    local = new Vector3();
  const bite = [], lowerBite = [];
  const positions = [],
    bones = [],
    weights = [],
    tones = [],
    indices = [];
  const leaf = id === 'brachiosaurus';
  const sides = leaf ? 10 : 12;
  const rings = leaf
    ? [
        [0, 0.87],
        [0.28, 0.94],
        [0.59, 1],
        [0.81, 0.994],
        [0.93, 0.87],
        [0.984, 0.64],
      ]
    : [
        [0, 0.88],
        [0.22, 1],
        [0.41, 0.93],
        [0.59, 0.8],
        [0.75, 0.6],
        [0.88, 0.37],
        [0.97, 0.155],
      ];
  for (const top of [true, false]) {
    const bone = top ? upper : lower;
    let begin = -1,
      end = -1;
    for (let i = 0; i < position.count; i++)
      if (skinIndex.getX(i) === bone) {
        if (begin < 0) begin = i;
        end = i;
      }
    if (begin < 0 || begin === end) return;
    const base = mesh.getVertexPosition(begin, new Vector3());
    const root = new Vector3().fromBufferAttribute(position, begin);
    const inv = root.distanceTo(local.fromBufferAttribute(position, end)) / base.distanceTo(mesh.getVertexPosition(end, p));
    const count = leaf ? (top ? 10 : 8) : top ? 12 : 10;
    for (const side of [-1, 1])
      for (let j = 0; j < count; j++) {
        const u = Math.min(1, j / (top ? 9 : 8));
        const front = Math.max(0, j - (top ? 9 : 8));
        const mid = Math.sin(Math.PI * u);
        const variation = 0.5 + 0.5 * Math.sin(j * 8.243 + u * 13.66 + side * 0.53);
        const start = positions.length / 3;
        function vertex(t, r, angle) {
          if (leaf) spoon(p, top, side, j, t, r, angle, variation);
          else fang(p, top, side, u, front, mid, variation, t, r, angle);
          local.copy(p).sub(base).multiplyScalar(inv).add(root);
          positions.push(local.x, local.y, local.z);
          bones.push(bone, 0, 0, 0);
          weights.push(1, 0, 0, 0);
          const light = (0.22 + 0.78 * Math.min(1, t * 1.16)) * (0.923 + 0.12 * variation + 0.034 * Math.sin(angle * 5));
          tones.push(light, light * (0.84 + 0.16 * t), light * (0.65 + 0.34 * t));
        }
        function tri(a, b, c) {
          if (top) indices.push(a, b, c);
          else indices.push(a, c, b);
        }
        for (const [t, r] of rings) for (let j = 0; j < sides; j++) vertex(t, r, (j * 2 * Math.PI) / sides);
        const tip = positions.length / 3;
        if (!leaf && j === count - 1) (top ? bite : lowerBite).push(tip);
        vertex(1, 0, 0);
        vertex(0, 0, 0);
        for (let i = 0; i < rings.length; i++)
          for (let j = 0; j < sides; j++) {
            const a = start + i * sides + j,
              b = start + i * sides + ((j + 1) % sides);
            if (i === 0) tri(b, a, tip + 1);
            if (i === rings.length - 1) tri(a, b, tip);
            else {
              tri(a, b, a + sides);
              tri(b, b + sides, a + sides);
            }
          }
      }
    // Fold the corner of the mouth in behind the lip. Its upper edge
    // belongs to the skull and its lower edge follows the chin. Keep it
    // in the same skinned draw as the enamel.
    if (leaf && !top) {
      for (const side of [-1, 1]) {
        const begin = positions.length / 3;
        const width = 8,
          height = 7;
        for (let j = 0; j < height; j++) {
          const f = j / (height - 1),
            fold = Math.sin(f * Math.PI);
          for (let i = 0; i < width; i++) {
            const t = i / (width - 1);
            const u = 0.258 + 0.167 * t - 0.027 * t * fold;
            const v = 0.024 - 0.119 * f;
            const x = side * (0.093 + 0.013 * fold - 0.013 * t + 0.004 * Math.sin(15 * t + 2 * f) - 0.014 * fold ** 9);
            p.set(x, 10.98 - 0.5 * u + Math.sqrt(0.75) * v, 10.05 + Math.sqrt(0.75) * u + 0.5 * v);
            local.copy(p).sub(base).multiplyScalar(inv).add(root);
            positions.push(local.x, local.y, local.z);
            bones.push(upper, lower, 0, 0);
            weights.push(1 - f, f, 0, 0);
            const h = 0.267 - 0.143 * fold - 0.078 * fold ** 9 + 0.016 * Math.sin(16 * t + 3 * f);
            tones.push(h, h * 0.7, h * 0.75);
            if (i === width - 1 || j === height - 1) continue;
            const k = begin + j * width + i;
            if (side > 0) indices.push(k, k + 1, k + width, k + 1, k + width + 1, k + width);
            else indices.push(k, k + width, k + 1, k + 1, k + width, k + width + 1);
          }
        }
      }
    }
  }
  const next = new BufferGeometry();
  next.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  next.setAttribute('color', new BufferAttribute(new Float32Array(tones), 3));
  next.setAttribute('skinIndex', new BufferAttribute(new Uint16Array(bones), 4));
  next.setAttribute('skinWeight', new BufferAttribute(new Float32Array(weights), 4));
  next.setIndex(indices);
  next.computeVertexNormals();
  next.userData.jtCrowns = true;
  if (bite.length === 2) Object.assign(next.userData, { bite, lowerBite });
  next.userData.crownSize = sides * rings.length + 2;
  mesh.geometry = next;
  mesh.material.vertexColors = true;
}

// The crowns sit in the shadow of the muzzle. Scatter some of the
// valley's cool night light through the ivory, strongest near the tips.
export function enamel(material, shared) {
  material.color.setRGB(0.205, 0.16, 0.105);
  material.roughness = 0.53;
  material.envMapIntensity = 0.37;
  const previous = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    previous?.call(material, shader, renderer);
    shader.uniforms.uNight = shared.uNight;
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform float uNight;')
      .replace(
        '#include <lights_fragment_end>',
        `#include <lights_fragment_end>
        vec3 skyAxis = (viewMatrix*vec4(0.,1.,0.,0.)).xyz;
        float facing = clamp(dot(normal,skyAxis)*.5+.5,0.,1.);
        reflectedLight.indirectDiffuse += diffuseColor.rgb * uNight * (.51+.49*facing) *
          vec3(.073,.103,.162);`,
      );
  };
  material.customProgramCacheKey = () => 'jt-enamel';
}
