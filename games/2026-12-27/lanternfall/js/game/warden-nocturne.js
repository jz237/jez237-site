// THE NOCTURNE: the mother of the paper moths. STAND-IN: the Carillon under her name, so that the level can be flown to its end. Package B8 (mind) owns this file; the body is warden-nocturne-body.js (B7), what she does to the sky warden-nocturne-sky.js (B8).
// Outside she may go further than a chamber: level.spec.leash (metres from level.warden.pos) is this.leash in warden-kit.js and the director's too. The hour is hers while she fights: G.open.setHour / setStep. resume(n) after a relight, bot() for the autopilot, falter(s) as for the others.
import { Carillon } from './warden-carillon.js';
export class Nocturne extends Carillon { get kind() { return 'nocturne'; } get name() { return 'The Nocturne'; } get title() { return 'It is open where there is no sun'; } }
