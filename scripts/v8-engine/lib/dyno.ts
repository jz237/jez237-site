export const builds = {
  injection: ['Sport injection', 'Individual port injectors and a forward-facing throttle body.'],
  classic: ['Classic V8', 'A round pleated air cleaner over a four-barrel carburetor.'],
  roots: [
    'Roots supercharger',
    'A crank-driven blower with a twin-rotor intake and a three-port scoop.',
  ],
  turbo: ['Twin turbo', 'One turbine per bank, with paired compressors feeding a common intake.'],
  chrome: ['Show chrome', 'Polished castings, bright induction hardware and mirror-finish covers.'],
  patina: ['High mileage', 'Worn paint, oxidized fasteners, oil stains and heat-cycled steel.'],
} as const;
export type Build = keyof typeof builds;

export const rooms = {
  studio: 'Premium Studio',
  garage: 'Performance Garage',
  lab: 'Engineering Laboratory',
  dyno: 'Midnight Dyno',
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
};
export const initialDrive: Drive = { rpm: idle, throttle: 0, heat: 0, boost: 0 };

// A deliberately damped instrument response. Heat builds over seconds of
// sustained load and decays under coast. Neither quantity is a sensor reading.
export function advanceDrive(drive: Drive, target: number, dt: number) {
  const ease = (a: number, b: number, k: number) => a + (b - a) * (1 - Math.exp(-dt * k));
  drive.throttle = ease(drive.throttle, clamp(target), 12);
  const request = idle + (maxRpm - idle) * drive.throttle;
  drive.rpm = ease(drive.rpm, request, request > drive.rpm ? 2.65 : 1.85);
  const load = drive.throttle * smooth(1400, 5900, drive.rpm);
  drive.heat = ease(drive.heat, load, load > drive.heat ? 0.34 : 0.15);
  drive.boost = ease(drive.boost, load, load > drive.boost ? 1.75 : 0.95);
}

// Accumulate angular travel. Changing boost while stopped must never teleport a blade.
export function turbineStep(crankTravel: number, boost: number) {
  return crankTravel * (4.7 + 12 * clamp(boost));
}

export function showcase(t: number) {
  const time = clamp(t, 0, showcaseLength);
  const shot = Math.min(5, Math.floor(time / 5));
  // Slow into compression and fire cylinder 1 with the camera already in place.
  const angle =
    time <= 20 ? 36 + time * 69.5 : time <= 25 ? 1426 + (time - 20) * 13 : 1491 + (time - 25) * 56;
  return {
    shot,
    angle,
    progress: time / showcaseLength,
    light: 0.04 + 0.96 * smooth(0, 2.5, time),
    lift: smooth(10, 12.8, time) * (1 - smooth(14.3, 16.3, time)),
    reveal: smooth(14.5, 17.5, time) * (1 - smooth(25, 26.8, time)),
    explode: smooth(25, 29.8, time),
    throttle: 0.12 + 0.66 * smooth(2, 7, time) * (1 - smooth(11, 18, time)),
  };
}

export type Service = 'dipstick' | 'filter' | 'cap';
export type Session = {
  service: Service | null;
  build: Build;
  room: Room;
  effects: Effects;
  drive: Drive;
  showTime: number | null;
  chamber: boolean;
  showReveal: boolean;
};
