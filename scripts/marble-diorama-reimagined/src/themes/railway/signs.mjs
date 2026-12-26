// The name boards: cream enamel in a red frame, one on posts at the top of the line, one on the front of each platform.
import { THREE } from '../../view/kit.mjs'; import { uv, vec2, uniform, texture, color, mix } from 'three/tsl';
import { L, at, box, cyl, pillow, icicles } from './make.mjs';
const LINE_H = 160, WIDE = 1536; // one line of lettering in the picture they share
/** m: where frames, posts and snow go. Returns the enamelled faces, one mesh for all. */
export function signs(kit, m, course) {
  const S = course.decor.filter((d) => d.kind === 'sign'), n = S.length, tex = kit.label('', { w: WIDE, h: LINE_H * n, font: '600 108px Georgia, serif', lines: S.map((d) => d.text) }), P = [], N = [], T = [], I = [];
  S.forEach((d, i) => {
    const [x, y, z] = d.pos, part = Math.min(1, d.text.length * 0.056), h = d.h ?? (d.flat ? 0.95 : 0.8), w = (h * part * WIDE) / LINE_H, Y = d.flat ? 0 : 1.75, F = 0.09, k = P.length / 3; m.in(at(x, y, z)); // all of them look toward +z
    m.add(box(w + 0.26, h + 0.26, 0.1, 0.03), { ...L.red, s: 0.3 }, at(0, Y, 0.03)); m.add(pillow(w + 0.3, 0.2, 0.13, i + 5), L.snow, at(0, Y + h / 2 + 0.13, 0.06)); if (d.flat) m.all(icicles(w, 60 + i, 0.32), L.ice, at(0, -h / 2 - 0.13, 0.08));
    else for (const s of [-1, 1]) { m.add(cyl(0.08, 3.4, 8), L.cream, at(s * (w / 2 - 0.3), 0.55, -0.08)); m.add(pillow(0.2, 0.2, 0.1, s), L.snow, at(s * (w / 2 - 0.3), 2.26, -0.08)); }
    m.out(); for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + (a * w) / 2, y + Y + (b * h) / 2, z + F); N.push(0, 0, 1); T.push(0.5 + (a * part) / 2, 1 - (i + 0.5 - b / 2) / n); } I.push(k, k + 1, k + 2, k, k + 2, k + 3);
  });
  const g = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', T, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); g.setIndex(I); kit.disposables.push(g);
  // in the looking glass the browser turns the whole picture round; a name that says where the train stops has to be read all the same
  const turned = uniform(0), p = vec2(mix(uv().x, uv().x.oneMinus(), turned), uv().y), ink = texture(tex, p).a, face = mix(color(0xf3e7c6), color(0x101d38), ink), o = kit.mesh(g, kit.mat({ color: face, rough: 0.28, emissive: face.mul(0.1) /* the platform lamps do not reach round the edge */ }), { cast: false });
  return { object: o, update(stage) { turned.value = stage.canvas.parentElement?.classList.contains('mirrored') ? 1 : 0; } };
}
