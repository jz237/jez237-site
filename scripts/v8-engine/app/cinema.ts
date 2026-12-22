import * as T from 'three';
import { cylinderState } from '@/lib/mechanics';
import { smooth, exhaustShot, type Build } from '@/lib/dyno';

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

export function macroPose(name: string) {
  switch (name) {
    case 'starter':
      return { eye: V(1.86, 0.48, -5.53), target: V(0.697, 0.053, -3.02) };
    case 'drive':
      return { eye: V(-0.48, 0.924, 6.413), target: V(0, 0.659, 2.9) };
    case 'fans':
      return { eye: V(-8.09, 1.73, 1.797), target: V(-3.56, 0.437, -0.146) };
    case 'turbo':
      return { eye: V(2.154, 1.488, 4.939), target: V(3.016, 0.662, 2.426) };
    case 'rockers':
      return { eye: V(6.22, 3.41, 1.824), target: V(2.15, 2.493, 1.35) };
    case 'plugs':
      return { eye: V(5.79, 1.775, 2.62), target: V(2.69, 1.574, 1.39) };
    case 'induction':
      return { eye: V(1.16, 4.89, 6.33), target: V(0, 3.32, 1.116) };
    case 'brake':
      return { eye: V(6.02, 1.66, -2.97), target: V(0, 0.24, -4.743) };
  }
}

export function startPose(t: number, aspect: number, build: Build) {
  const up = V(0, 1, 0);
  const turbo = build === 'turbo';
  const s = Math.max(1, 1.47 / aspect);
  if (t < 1.87) {
    const u = smooth(0, 1.87, t);
    const target = V(0.779, 0.03, -3.01);
    return {
      eye: V(0.47 + 0.56 * u, 0.28 + 0.16 * u, -1.69 - 0.46 * u)
        .multiplyScalar(s)
        .add(target),
      target,
      up,
      fov: 32,
    };
  }
  if (t < exhaustShot) {
    const u = smooth(1.87, exhaustShot, t);
    const target = V(1.22, 1.26, 0.3 - 0.44 * u);
    return {
      eye: V(5.28 + 0.38 * u, 0.45 - 0.23 * u, 1.47 - 2.43 * u)
        .multiplyScalar(s)
        .add(target),
      target,
      up,
      fov: 37,
    };
  }
  if (t < 4.94) {
    const u = smooth(exhaustShot, 4.94, t);
    const target = turbo ? V(3.21, 0.18, -0.86) : V(1.84, -0.395, -3.41);
    const eye = turbo
      ? V(3.63 - 0.62 * u, 0.763 + 0.31 * u, -2.68 - u * 0.44)
      : V(2.39 - 1.33 * u, 0.561 + 0.22 * u, -3.42 - u * 0.38);
    return { eye: eye.multiplyScalar(s).add(target), target, up, fov: 35 };
  }
  const u = smooth(4.94, 6.4, t);
  const target = V(0, 1.25, 0);
  return {
    eye: V(7.6 + u * 1.8, 3.2 + u * 0.35, 9.76 - u * 2.56)
      .multiplyScalar(s * (build === 'roots' ? 1.25 : 1.05))
      .add(target),
    target,
    up,
    fov: 35,
  };
}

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
