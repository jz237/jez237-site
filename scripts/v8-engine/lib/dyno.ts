export const builds = {
  injection: ['Sport injection', 'Individual port injectors and a forward-facing throttle body.'],
  classic: ['Classic V8', 'A round pleated air cleaner over a four-barrel carburetor.'],
  roots: [
    'Roots supercharger',
    'A crank-driven blower with a twin-rotor intake and a three-port scoop.',
  ],
  turbo: ['Twin turbo', 'One turbo per bank. Separate intercoolers feed a shared throttle body.'],
  chrome: ['Show chrome', 'Polished castings, bright induction hardware and mirror-finish covers.'],
  patina: ['High mileage', 'Worn paint, oxidized fasteners, oil stains and heat-cycled steel.'],
} as const;
export type Build = keyof typeof builds;

export const rooms = {
  studio: 'Premium Studio',
  garage: 'Performance Garage',
  lab: 'Engineering Laboratory',
  dyno: 'Midnight Dyno',
  cell: 'Dyno test cell',
  blueprint: 'Blueprint',
} as const;
export type Room = keyof typeof rooms;

export type Effects = {
  gases: boolean;
  oil: boolean;
  coolant: boolean;
  heat: boolean;
  vibration: boolean;
  labels: boolean;
};

export const idle = 750;
export const maxRpm = 7000;
export const showcaseLength = 30;
export const shots = [
  'First light',
  'Accessory drive',
  'Under the covers',
  'The rotating assembly',
  'Ignition · cylinder 1',
  'Exploded assembly',
];
export const clamp = (n: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, n));
export function smooth(a: number, b: number, t: number) {
  const x = clamp((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}

export type Drive = {
  rpm: number;
  throttle: number;
  heat: number;
  boost: number;
  mode: 'running' | 'starting' | 'stopping' | 'off';
  seconds: number;
  pinion: number;
  ignition: number;
  rock: number;
  vapor: number;
  turbineHeat: number;
  heatCycles: number;
  coastRpm: number;
};
export const initialDrive: Drive = {
  rpm: idle,
  throttle: 0,
  heat: 0,
  boost: 0,
  turbineHeat: 0,
  heatCycles: 0,
  mode: 'running',
  seconds: 0,
  pinion: 0,
  ignition: 1,
  rock: 0,
  vapor: 0,
  coastRpm: 0,
};
export const startLength = 6.4;
export const catchTime = 1.93;
export const exhaustShot = 3.12;

function crankingSpeed(t: number) {
  return (172 + 31 * Math.sin(64 * t) + 16 * Math.sin(17 * t)) * smooth(0.45, 0.75, t);
}
function startRPM(t: number) {
  const fire = t - catchTime;
  const cranking = crankingSpeed(t);
  const flare =
    idle +
    540 * (1 - smooth(0.44, 3.82, fire)) +
    Math.sin(23 * fire) * 93 * (1 - smooth(0, 1.55, fire));
  return cranking + (flare - cranking) * smooth(0, 0.53, fire);
}

// Establish the shaft phase before the starter engages. Integrate the uneven
// compression strokes backwards from the first spark so it always lands on
// cylinder one, even if a frame is missed while the motor starts.
const hz = 300;
function integral(rate: (t: number) => number) {
  const samples = new Float64Array(Math.ceil(startLength * hz) + 2);
  for (let i = 1; i < samples.length; i++) samples[i] = samples[i - 1] + rate((i - 0.5) / hz) / hz;
  return (t: number) => {
    const x = clamp(t, 0, startLength) * hz,
      i = Math.floor(x);
    return samples[i] + (samples[i + 1] - samples[i]) * (x - i);
  };
}
const startTravel = integral((t) => startRPM(t) * 6);
const slowTravel = integral((t) => startRPM(t) * 6 * smooth(4.9, 6.32, t));
export function startAngle(t: number, advance: number, playback: number) {
  const first = 1440 - advance;
  if (t < catchTime) return first + (startTravel(t) - startTravel(catchTime));
  // One complete cycle in slow motion during the bank close-up.
  if (t < exhaustShot) {
    const u = clamp((t - catchTime) / (exhaustShot - catchTime));
    const factor = (crankingSpeed(catchTime) * 6 * (exhaustShot - catchTime)) / 720;
    return first + 720 * (u + (factor - 1) * u * (1 - u) ** 2);
  }
  return first + 720 + (startTravel(t) - startTravel(exhaustShot)) - (1 - playback) * slowTravel(t);
}
export function fired(drive: Drive, angle: number, advance: number, sparkPhase: number) {
  return (
    drive.ignition > 0 && (drive.mode !== 'starting' || angle + advance - 1440 >= sparkPhase - 1e-7)
  );
}

export const startStages = [
  'Starter engagement',
  'Compression',
  'First ignition',
  'Cold exhaust',
  'Settling to idle',
];
export const startStage = (t: number) =>
  t < 0.54 ? 0 : t < catchTime ? 1 : t < exhaustShot ? 2 : t < 4.94 ? 3 : 4;
export function coldStart(drive: Drive) {
  Object.assign(drive, initialDrive, { mode: 'starting', rpm: 0, ignition: 0 });
}
export function shutDown(drive: Drive) {
  drive.mode = 'stopping';
  drive.ignition = drive.pinion = drive.vapor = drive.throttle = drive.seconds = 0;
  drive.coastRpm = drive.rpm;
}
export function runEngine(drive: Drive) {
  Object.assign(drive, {
    mode: 'running',
    ignition: 1,
    pinion: 0,
    vapor: 0,
    rock: 0,
    seconds: 0,
    rpm: idle,
    throttle: 0,
  });
}

// The dial is in lb-ft and mechanical hp. These illustrative curves are not
// calibration data. The brake applies load as the pedal opens.
export function instruments(drive: Drive, build: Build) {
  const rpm = drive.rpm;
  const filling =
    0.68 + 0.32 * Math.exp(-(((rpm - 4200) / 2260) ** 2)) - 0.12 * smooth(5500, 7000, rpm);
  const multiplier =
    build === 'turbo'
      ? 1 + drive.boost * 0.62
      : build === 'roots'
        ? 1.38
        : build === 'patina'
          ? 0.79
          : build === 'classic'
            ? 0.91
            : 1;
  const torque =
    drive.ignition * drive.throttle * 398 * filling * multiplier * smooth(500, 1650, rpm);
  return { torque, power: (torque * rpm) / 5252 };
}

// A deliberately damped instrument response. Heat builds over seconds of
// sustained load and decays under coast. Neither quantity is a sensor reading.
export function advanceDrive(drive: Drive, target: number, dt: number) {
  const ease = (a: number, b: number, k: number) => a + (b - a) * (1 - Math.exp(-dt * k));
  const t = (drive.seconds += dt);
  if (drive.mode === 'starting') {
    const fire = t - catchTime;
    drive.pinion = smooth(0.08, 0.42, t) * (1 - smooth(0.11, 0.39, fire));
    drive.ignition = smooth(0, 0.055, fire);
    drive.rpm = startRPM(t);
    drive.rock =
      0.012 * drive.pinion * Math.sin(64 * t) * smooth(0.45, 0.7, t) +
      (fire > 0 ? -0.067 * Math.sin(15 * fire) * Math.exp(-2.1 * fire) : 0);
    drive.vapor = smooth(0.28, 0.82, fire) * (1 - smooth(2.21, 4.38, fire));
    if (t >= startLength) runEngine(drive);
  } else if (drive.mode === 'stopping' || drive.mode === 'off') {
    drive.rpm = drive.coastRpm * (1 - smooth(0, 1.35, t)) ** 2;
    drive.rock = 0.024 * Math.sin(t * 17) * Math.exp(-2.9 * t) * (1 - smooth(0.93, 1.35, t));
    if (!drive.rpm) drive.mode = 'off';
  } else {
    drive.throttle = ease(drive.throttle, clamp(target), 12);
    const request = idle + (maxRpm - idle) * drive.throttle;
    drive.rpm = ease(drive.rpm, request, request > drive.rpm ? 2.65 : 1.85);
  }
  const load = drive.throttle * smooth(1400, 5900, drive.rpm);
  drive.heat = ease(
    drive.heat,
    load,
    load > drive.heat ? 0.34 : drive.mode === 'off' ? 0.081 : 0.15,
  );
  drive.heatCycles = clamp(drive.heatCycles + smooth(0.45, 0.91, drive.heat) * dt * 0.037);
  drive.turbineHeat = ease(
    drive.turbineHeat,
    drive.heat,
    drive.heat > drive.turbineHeat ? 0.58 : 0.17,
  );
  drive.boost = ease(drive.boost, load, load > drive.boost ? 1.75 : 0.95);
}

// Accumulate angular travel. Changing boost while stopped must never teleport a blade.
export function turbineStep(crankTravel: number, boost: number) {
  return crankTravel * (4.7 + 12 * clamp(boost));
}

export function showcase(t: number, advance = 0) {
  const time = clamp(t, 0, showcaseLength);
  const shot = Math.min(5, Math.floor(time / 5));
  // Slow into compression and fire cylinder 1 with the camera already in place.
  const angle =
    time <= 20 ? 36 + time * 69.5 : time <= 25 ? 1426 + (time - 20) * 13 : 1491 + (time - 25) * 56;
  return {
    shot,
    angle: angle - advance,
    progress: time / showcaseLength,
    light: 0.04 + 0.96 * smooth(0, 2.5, time),
    lift: smooth(10, 12.8, time) * (1 - smooth(14.3, 16.3, time)),
    reveal: smooth(14.5, 17.5, time) * (1 - smooth(25, 26.8, time)),
    explode: smooth(25, 29.8, time),
    throttle: 0.12 + 0.66 * smooth(2, 7, time) * (1 - smooth(11, 18, time)),
  };
}

export type Service = 'dipstick' | 'filter' | 'cap' | 'timing';
export type Macro =
  | 'none'
  | 'rockers'
  | 'drive'
  | 'plugs'
  | 'starter'
  | 'induction'
  | 'brake'
  | 'fans'
  | 'turbo';
export type Session = {
  overlap: boolean;
  advance: number;
  macro: Macro;
  focus: number;
  aperture: number;
  motionBlur: boolean;
  trace: boolean;
  realTime: boolean;
  speed: number;
  service: Service | null;
  build: Build;
  room: Room;
  effects: Effects;
  drive: Drive;
  showTime: number | null;
  chamber: boolean;
  showReveal: boolean;
};
