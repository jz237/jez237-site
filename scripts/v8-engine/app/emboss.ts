import * as T from 'three';

// A small bevelled casting alphabet. Coordinates run from the baseline up,
// so both banks can share the same physical die without a mirrored label.
const contours: Record<string, number[][]> = {
  J: [[1, 10, 7, 10, 7, 2, 5, 0, 1, 0, 0, 1, 0, 4, 2, 4, 2, 2, 4.5, 2, 5, 2.5, 5, 8, 1, 8]],
  E: [[0, 0, 0, 10, 7, 10, 7, 8, 2, 8, 2, 6, 6, 6, 6, 4, 2, 4, 2, 2, 7, 2, 7, 0]],
  Z: [[0, 0, 0, 2, 4.3, 8, 0, 8, 0, 10, 7, 10, 7, 8, 2.7, 2, 7, 2, 7, 0]],
  2: [
    [
      0, 0, 0, 4.5, 1.5, 6, 5, 6, 5, 8, 0, 8, 0, 10, 5.5, 10, 7, 8.5, 7, 5.5, 5.5, 4, 2, 4, 2, 2, 7,
      2, 7, 0,
    ],
  ],
  3: [
    [
      0, 0, 0, 2, 5, 2, 5, 4, 1, 4, 1, 6, 5, 6, 5, 8, 0, 8, 0, 10, 5.5, 10, 7, 8.5, 7, 6, 6, 5, 7,
      4, 7, 1.5, 5.5, 0,
    ],
  ],
  7: [[0, 8, 0, 10, 7, 10, 7, 8, 3, 0, 0.5, 0, 4.6, 8]],
  V: [[0, 10, 2.2, 10, 4, 2.5, 5.8, 10, 8, 10, 5.5, 0, 2.5, 0]],
  8: [
    [
      1.5, 0, 0, 1.5, 0, 4, 1, 5, 0, 6, 0, 8.5, 1.5, 10, 5.5, 10, 7, 8.5, 7, 6, 6, 5, 7, 4, 7, 1.5,
      5.5, 0,
    ],
    [2, 2, 5, 2, 5, 4, 2, 4],
    [2, 6, 5, 6, 5, 8, 2, 8],
  ],
  5: [
    [0, 0, 0, 2, 5, 2, 5, 4, 0, 4, 0, 10, 7, 10, 7, 8, 2, 8, 2, 6, 5.5, 6, 7, 4.5, 7, 1.5, 5.5, 0],
  ],
};
export function castingType(text: string, height: number) {
  const shapes: T.Shape[] = [];
  let offset = 0;
  for (const c of text) {
    if (c === ' ') {
      offset += 4;
      continue;
    }
    const paths = contours[c].map((coords) => {
      const points = [];
      for (let i = 0; i < coords.length; i += 2) {
        points.push(
          new T.Vector2(
            ((offset + coords[i] + coords[i + 1] * 0.14) * height) / 10,
            (coords[i + 1] * height) / 10,
          ),
        );
      }
      return points;
    });
    const shape = new T.Shape(paths[0]);
    for (const h of paths.slice(1)) shape.holes.push(new T.Path(h));
    shapes.push(shape);
    offset += c === 'V' ? 9.5 : 8.8;
  }
  const g = new T.ExtrudeGeometry(shapes, {
    depth: height * 0.063,
    bevelSize: height * 0.017,
    bevelThickness: height * 0.026,
    bevelSegments: 2,
  });
  g.center();
  return g;
}
