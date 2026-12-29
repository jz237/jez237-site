// The Housekeeper, warden of the Covered House. (The Carillon stands in for her: replace `extends Carillon` by `extends Boss` from warden-kit.js and keep the three getters.)
import { Carillon } from './warden-carillon.js';
export class Housekeeper extends Carillon { get kind() { return 'housekeeper'; } get name() { return 'The Housekeeper'; } get title() { return 'She has covered everything that moves'; } }
