// The State Bedroom, the warden's chamber of the Covered House: the inside of a four-poster (world/landmarks/covered-bed.js). The rock behind the curtains is plain linen; the mattress is laid in as stone, so that what one flies over is as flat as a made bed.
export default { warden: {
  name: 'The State Bedroom', shape: 'box', form: { name: 'plain', mine: true, grain: .06 }, eco: { list: [], mix: 0 },
  solids: [{ k: 'ell', c: [0, -47, 0], r: [60, 21, 58], box: 1, rough: 0 }],
  look: { rockA: [.045, .022, .055], rockB: [.42, .30, .60], rockC: [.70, .54, .20], cut: [.50, .30, .22], cover: [.5, .47, .4, 0], own: 1, vein: 0, glint: 0, wet: 0, seep: 0, bands: 0, band: 27, mats: ['snow', 'snow', 'snow'] },
  air: { fog: [.034, .031, .038], fogDensity: .0014, haze: .40, amb: [.054, .050, .058], exposure: 1.35 },
  light: [{ kind: 'lamp', at: [0, .62, 0], color: [1, .84, .60], power: 2.0, r: 84 }, { kind: 'lamp', at: [-.62, .02, .52], color: [1, .78, .52], power: 1.2, r: 52 }, { kind: 'lamp', at: [.62, .02, .52], color: [1, .78, .52], power: 1.2, r: 52 }, { kind: 'lamp', at: [.45, .1, -.55], color: [.84, .86, 1], power: 1.0, r: 56 }],
  landmark: { use: 'statebed', at: [0, 0, 0], far: 150, reach: 60 }
} };
