// One tile, four material channels. All marks wrap in texel space. The
// terrain shader blends the channels by habitat, wear, and viewing scale.
// This is also the fallback for a device without a surface worker.
export const width = 512;
export function forestFloor() {
  let seed = 0x21750f3;
  const rand = () => {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return (seed >>> 0) / 4294967296;
  };
  const data = new Uint8ClampedArray(width * width * 4);
  const mask = width - 1;
  const index = (x, y, c) => (((y & mask) * width + (x & mask)) << 2) + c;
  for (let i = 0; i < data.length; i += 4) {
    data[i] = 128 + (rand() + rand() - 1) * 74;
    data[i + 1] = 110 + rand() * 17;
    data[i + 2] = 128;
    data[i + 3] = 0;
  }
  // Soft grains and small flat chips. A darker contact edge on the lower
  // side breaks up the sand even on displays that filter away fine relief.
  for (let n = 0; n < 8700; n++) {
    const x = rand() * width,
      y = rand() * width;
    const r = 0.42 + 3.9 * rand() ** 5,
      ry = r * (0.55 + rand() * 0.58),
      skew = rand() - 0.5;
    const hue = 60 + rand() * 170;
    for (let j = Math.floor(y - ry - 1); j <= y + ry + 1; j++) {
      const v = (j - y) / ry;
      for (let i = Math.floor(x - r * 1.5 - 1); i <= x + r * 1.5 + 1; i++) {
        const u = (i - x + skew * (j - y)) / r,
          d = u * u + v * v;
        if (d > 1.42) continue;
        const k = index(i, j, 0);
        const a = Math.min(1, (1.42 - d) * 1.5);
        const value = hue - 32 * v - 19 * u - 43 * Math.max(0, d - 0.57);
        data[k] += (value - data[k]) * a;
      }
    }
  }
  const brush = (x, y, r, c, value, alpha) => {
    const d = 1 / (r * r);
    for (let j = Math.floor(y - r); j <= y + r; j++)
      for (let i = Math.floor(x - r); i <= x + r; i++) {
        const f = 1 - ((x - i) * (x - i) + (y - j) * (y - j)) * d;
        if (f > 0) {
          const k = index(i, j, c);
          data[k] += (value - data[k]) * alpha * f;
        }
      }
  };
  const stroke = (x, y, angle, length, r, bend, c, tip) => {
    const fx = Math.cos(angle),
      fy = Math.sin(angle),
      steps = Math.ceil(length * 1.13);
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const bow = t * (1 - t) * bend;
      const u = x + length * (t * fx - bow * fy),
        v = y + length * (t * fy + bow * fx);
      const w = 0.47 + r * (1 - t * t * 0.79);
      if (c === 1) {
        brush(u + 0.6, v + 1, w * 1.29, 1, 39, 0.46);
        brush(u, v, w, 1, 67 + (tip - 67) * t, 0.91);
      } else {
        brush(u + 0.6, v + 1, w * 1.32, 2, 36, 0.51);
        brush(u, v, w, 2, tip - 17 + 26 * t, 0.9);
        brush(u, v, w, 3, tip, 0.86);
      }
    }
  };
  // Curved overlapping blades share a root and lean in loose fans.
  for (let n = 0; n < 1350; n++) {
    const x = width * rand(),
      y = width * rand(),
      a = rand() * 6.283;
    const size = 6 + rand() * 15;
    for (let j = 0; j < 8; j++) {
      const angle = a + (rand() - 0.5) * 2.48;
      stroke(
        x + rand() * 3,
        y + rand() * 3,
        angle,
        size * (0.41 + rand()),
        0.44 + rand() * 0.84,
        (rand() - 0.5) * 1.52,
        1,
        145 + rand() * 110,
      );
    }
  }
  // Cypress needles, broken frond ribs and paired leaflets on the soil.
  for (let n = 0; n < 735; n++) {
    const x = rand() * width,
      y = rand() * width,
      a = rand() * 6.283;
    stroke(x, y, a, 4 + 21 * rand(), 0.33 + rand() * 0.72, rand() - 0.5, 2, 112 + rand() * 133);
  }
  for (let n = 0; n < 29; n++) {
    const x = rand() * width,
      y = rand() * width,
      a = rand() * 6.283,
      length = 19 + rand() * 34,
      shade = 112 + rand() * 100;
    stroke(x, y, a, length, 0.65, 0.05, 2, shade);
    for (let j = 0; j < 6; j++) {
      const t = 0.17 + j * 0.142;
      for (const s of [-1, 1])
        if (rand() > 0.15)
          stroke(
            x + Math.cos(a) * length * t,
            y + Math.sin(a) * length * t,
            a + s * (1.09 - t * 0.36),
            length * (0.27 - t * 0.15),
            1.38,
            s * 0.46,
            2,
            shade + rand() * 27,
          );
    }
  }
  return new Uint8Array(data.buffer);
}
