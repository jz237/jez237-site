// The Old Year. STUB: the Carillon under another name, so that the hollow can be flown from end to end. Replace the whole class; only the export and the three getters are asked for elsewhere (wardens.js, ui/lore.js).
// To build on: Boss and Kit in warden-kit.js, G.season.
import { Carillon } from './warden-carillon.js';
export class OldYear extends Carillon { get kind() { return 'oldyear'; } get name() { return 'The Old Year'; } get title() { return 'It will not leave until somebody sees it out'; } }
