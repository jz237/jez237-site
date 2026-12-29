// The Lay Figure, warden of the Hollow on the Table. (The Carillon stands in for it: replace `extends Carillon` by `extends Boss` from warden-kit.js and keep the three getters.)
import { Carillon } from './warden-carillon.js';
export class LayFigure extends Carillon { get kind() { return 'layfigure'; } get name() { return 'The Lay Figure'; } get title() { return 'It has been waiting to be told how to stand'; } }
