import * as T from 'three';
import { cylinderState } from '@/lib/mechanics';
import { smooth, type Build } from '@/lib/dyno';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

// A tiny inspection camera below the deck on the opposite side from the
// plug. Clearance stays positive even at TDC and at maximum valve lift.
export function borePose(id: number, angle: number, aspect: number) {
  const s = cylinderState(id, angle);
  const travel = 2.08 - s.distance;
  const local = (x: number, y: number, z: number) =>
    V(x * s.bank, y, z + s.z).applyAxisAngle(V(0, 0, 1), -s.beta);
  const eye = local(-0.148, 2.365 - travel * 0.39, 0.385);
  const target = local(0.153, 2.4 - travel * 0.32, 0);
  const up = V(0, 1, 0).applyAxisAngle(V(0, 0, 1), -s.beta);
  const fov =
    (2 *
      Math.atan(Math.tan(((29 + travel * 82) * Math.PI) / 360) * Math.max(1, 1.57 / aspect)) *
      180) /
    Math.PI;
  return { eye, target, up, fov };
}

export function moviePose(seconds: number, angle: number, aspect: number, build: Build) {
  const i = Math.min(5, Math.floor(seconds / 5));
  const t = smooth(0, 1, (seconds - 5 * i) / 5);
  const tall = build === 'roots' ? 1.23 : build === 'classic' || build === 'patina' ? 1.13 : 1;
  const up = V(0, 1, 0);
  const scale = Math.max(tall, 1.34 / aspect);
  let eye: T.Vector3,
    target: T.Vector3,
    fov = 34;
  switch (i) {
    case 0: {
      const radius = (12.5 - t * 1.6) * scale;
      const a = 0.28 + 0.76 * t;
      target = V(0, 1.25 + (tall - 1) * 1.45, 0);
      eye = V(radius * Math.sin(a), target.y + radius * (0.23 + t * 0.19), radius * Math.cos(a));
      break;
    }
    case 1: {
      const front = build === 'turbo' ? 1.08 : 0;
      eye = V(-2.36 + 4.25 * t, 0.47 + 1.53 * t, 7.39 + front);
      target = V(-0.45 + 0.53 * t, 0.48 + t * 0.93, 3.15);
      fov = 31;
      break;
    }
    case 2: {
      eye = V(7.73 - t, 3.38 - t * 0.62, 3.8 - t * 5.43);
      target = V(1.94, 2.41 + 0.11 * t, 1.2 - t * 2.45);
      fov = 38;
      break;
    }
    case 3: {
      eye = V(8.85 - 3.75 * t, 2.18 - 0.52 * t, -3.55 + 6.69 * t);
      target = V(0.88 + 0.47 * t, 0.57 + 0.81 * t, 1.94 * t);
      fov = 37;
      break;
    }
    case 4:
      return borePose(1, angle, aspect);
    default: {
      const radius = (7 + t * 8.2) * scale;
      target = V(0.55 * (1 - t), 1.41 + (tall - 1) * 2, 0.9 * (1 - t));
      eye = V(
        radius * Math.sin(1.28 - t * 0.54),
        target.y + radius * (0.16 + t * 0.23),
        radius * Math.cos(1.28 - t * 0.54),
      );
      fov = 36;
    }
  }
  return { eye, target, up, fov };
}
