import { Color, Matrix4, InstancedBufferAttribute, InstancedMesh, Quaternion, Vector3 } from 'three';

// Low fern clusters meet the outer bank. Share the valley's wind, leaf atlas
// and lighting without entering its pathfinding or becoming an edible target.
export function fringe(group, flora, apron, stride) {
  const source = flora?.group.getObjectByName('flora-fern-far-1');
  if (!source) return;
  const points = apron.attributes.position;
  let seed = 52159;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const sites = [];
  // Stay on the first full strips. These vertices lie on the terrain
  // before any foreground cutaway and never move with the visitor.
  for (let j = 0; j < points.count; j += stride) {
    for (let k = 1; k <= 3; k++) {
      const i = j + k,
        x = points.getX(i),
        y = points.getY(i),
        z = points.getZ(i);
      const cluster = Math.cos(x * 3.1 - z * 1.1) + Math.sin(z * 7.16 + x * 1.7) + Math.cos(z * 11 + x * 8.04) * 0.57;
      if (y < 0.135 || rand() > 0.22 + 0.19 * cluster + (k === 2 ? 0.1 : 0)) continue;
      const scale = (0.63 + 1.27 * rand()) * (y < 0.25 ? 0.7 : 1);
      sites.push({ x, y, z, scale });
    }
  }
  if (!sites.length) return;
  const geo = source.geometry.clone();
  geo.setAttribute('aBend', new InstancedBufferAttribute(new Float32Array(sites.length * 2), 2));
  geo.setAttribute('aFar', new InstancedBufferAttribute(new Float32Array(sites.length).fill(1), 1));
  const mesh = new InstancedMesh(geo, source.material, sites.length);
  const up = new Vector3(0, 1, 0),
    m = new Matrix4(),
    q = new Quaternion(),
    col = new Color();
  const p = new Vector3(),
    s = new Vector3();
  sites.forEach(({ x, y, z, scale }, i) => {
    q.setFromAxisAngle(up, 6.283 * rand());
    p.set(x, y - 0.012, z);
    s.set(scale * 1.11, scale * (0.62 + 0.23 * rand()), scale);
    mesh.setMatrixAt(i, m.compose(p, q, s));
    const tint = 0.91 + 0.55 * rand();
    mesh.setColorAt(i, col.setRGB(tint * (0.84 + 0.41 * rand()), tint, tint * (0.63 + 0.25 * rand())));
  });
  mesh.name = 'valley-fringe';
  mesh.receiveShadow = true;
  group.add(mesh);
}
