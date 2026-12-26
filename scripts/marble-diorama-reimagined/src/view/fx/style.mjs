// How each world throws dust, sparks and confetti.
import { SHAPE } from './particles.mjs';
const S = SHAPE;
export const STYLE = {
  basic: { dust: 0xe9dcc3, chip: [0xe4d5b9, 0xb08257], paper: [0xd8432b, 0xffc23a, 0x2f8f9d, 0xfff3df, 0x3f86a8], shapes: [S.rect, S.disc], fly: 0xffd88a, column: 0xffdf9c },
  workbench: { dust: 0xead3a6, chip: [0xe8c48c, 0xc98f52, 0xf3ddb4], paper: [0xe2503a, 0xf6c244, 0x3d8f86, 0xf7ead2, 0x2f5f9e, 0xf08a5a], shapes: [S.rect, S.disc, S.star], fly: 0xffd27a, column: 0xffe2a6 },
  porcelain: { dust: 0xf4f6f8, chip: [0xffffff, 0xdfe8f2, 0x2c57a8], paper: [0xf4b8c8, 0xffe4ea, 0x2f63c0, 0xffffff, 0xf08aa6], shapes: [S.petal, S.petal, S.disc], fly: 0xfff0b0, column: 0xfff1e0 },
  clockwork: { dust: 0xb59a72, chip: [0xc79a45, 0x8b5a2b, 0x6b6f76], paper: [0xe0b04c, 0xb8752f, 0xf0d9a0, 0x9aa3ad, 0xd3662c], shapes: [S.gear, S.gear, S.disc], fly: 0xffa040, column: 0xffc25e, metal: true },
  papersky: { dust: 0xffffff, chip: [0xfff7e8, 0xf6d5c0, 0xbfe0f2], paper: [0xff7d66, 0xffd166, 0x5bb7d8, 0xffffff, 0xf4a6c0, 0x7fcfa8], shapes: [S.rect, S.rect, S.star], fly: 0xfff6d8, column: 0xffffff },
  starglass: { dust: 0x9aa8ff, chip: [0x8fb4ff, 0xd4c4ff, 0x7ff0ff], paper: [0x9ae8ff, 0xffffff, 0xc79bff, 0xffe08a, 0x7a9cff], shapes: [S.star, S.star, S.disc], fly: 0xa9e6ff, column: 0x9fc4ff, lit: 1.7 },
  sweetshop: { dust: 0xfff4f8, chip: [0xff8fb4, 0xfff1d2, 0x8be0cf, 0xffcf5a], paper: [0xff5f94, 0xffd23f, 0x46d2c0, 0xffffff, 0xa06bff, 0xff934a], shapes: [S.bar, S.bar, S.disc], fly: 0xffd9ec, column: 0xffd0e4 },
};
/** Extra behaviour of what was hit. spark = hot metal sparks, ice = glitter, goo = droplets, ring = rubbery ring. */
export const SURFACE = { metal: { spark: 1, dust: 0.25 }, glass: { ice: 1, dust: 0.1, color: 0xd9f4ff }, ice: { ice: 1, dust: 0.45, color: 0xeefbff }, sticky: { goo: 1, dust: 0.15, color: 0x6fae5c }, bouncy: { ring: 1, dust: 0.3, color: 0xff9ac0 }, rail: { spark: 0.35, dust: 0.3 } };
