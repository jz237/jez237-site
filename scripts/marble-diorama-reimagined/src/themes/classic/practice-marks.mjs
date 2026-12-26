// The numbers on the three side shelves of Practice: red and cream strips half a tile deep, 3,000 at the brink and 500 more on every strip
// further in, glazed into the floor tiles themselves (so they fly in with them). Their places are those of the award zones in courses/classic/practice.mjs.
import { THREE } from '../../view/kit.mjs';
import { texture, vec2, float, step, mix, fract, clamp, max } from 'three/tsl';
const RED = '#c4211a', CREAM = '#fbf1dc', DEPTH = 4, WIDTH = 4; // the last strip goes on for a whole tile
/** One stretch of strips, WIDTH tiles along the brink. */
function strips(kit) {
  if (typeof document === 'undefined') return new THREE.Texture(); const c = document.createElement('canvas'), S = 192; c.width = WIDTH * S; c.height = DEPTH * S; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let k = 0; k < 7; k++) { const y = k * S * 0.5, h = k === 6 ? S : S * 0.5; g.fillStyle = k & 1 ? CREAM : RED; g.fillRect(0, y, c.width, h); g.fillStyle = k & 1 ? RED : CREAM; g.font = `700 ${S * (k === 6 ? 0.42 : 0.38)}px 'Trebuchet MS', Arial, sans-serif`; g.fillText((3000 + k * 500).toLocaleString('en-US'), c.width * (k & 1 ? 0.75 : 0.25), y + h * 0.54); if (k === 6) g.fillText('6,000', c.width * 0.75, y + h * 0.54); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; t.flipY = false; kit.disposables.push(t); return t;
}
/** Lays the strips into a floor colour c at the place p = (world x, world z). */
export function marks(kit) {
  const map = strips(kit), box = (p, x0, x1, z0, z1) => step(x0, p.x).mul(step(p.x, x1)).mul(step(z0, p.y)).mul(step(p.y, z1));
  return (c, p) => { // the shelves left and below are read along x, the one on the right along -z
    const a = box(p, 36, 47, 54, 58), b = box(p, 48, 64, 64, 68), r = box(p, 59, 63, 44, 51), u = mix(p.x.add(a), p.y.negate().add(0.5), r) /* moved so that no number is cut off at a corner */, v = mix(p.y.sub(mix(float(54), float(64), b)), p.x.sub(59), r);
    return mix(c, texture(map, vec2(u.div(WIDTH), clamp(v.div(DEPTH), 0.002, 0.998))).rgb, max(a, max(b, r)));
  };
}
