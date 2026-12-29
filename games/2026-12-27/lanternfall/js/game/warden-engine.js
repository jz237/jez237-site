// The Last Engine. STUB: the Carillon under another name, so that the hollow can be flown from end to end. Replace the whole class; only the export and the three getters are asked for elsewhere (wardens.js, ui/lore.js).
// To build on: Boss and Kit in warden-kit.js, game/train.js and level.rail.
import { Carillon } from './warden-carillon.js';
export class Engine extends Carillon { get kind() { return 'engine'; } get name() { return 'The Last Engine'; } get title() { return 'It has never once been late'; } }
