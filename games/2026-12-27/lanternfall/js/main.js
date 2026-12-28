// Lanternfall: boot, the frame loop, and the switchboard every module hangs from.
import * as THREE from '../vendor/three.module.min.js';
import { Gfx, QUALITY } from './render/gfx.js'; import { World } from './world/world.js'; import { HOLLOWS, compileLevel, fathomSpec } from './world/levels.js'; import { Input } from './core/input.js'; import { loadSave } from './core/save.js'; import { Events } from './core/events.js'; import { Player } from './game/player.js';
import { createFx } from './render/fx.js'; import { createAudio } from './audio/audio.js'; import { createProps } from './world/props.js'; import { createWeapons } from './game/weapons.js'; import { createPowers } from './game/powers.js'; import { createMods } from './game/mods.js'; import { createSlip } from './game/slip.js'; import { createTwists } from './game/twists.js'; import { createBoons } from './game/boons.js'; import { createVows } from './game/vows.js'; import { createPickups } from './game/pickups.js'; import { createEnemies } from './game/enemies.js'; import { createWardens } from './game/wardens.js'; import { createDirector } from './game/director.js'; import { createShip } from './game/ship.js'; import { createBot } from './game/bot.js'; import { createHud } from './ui/hud.js'; import { createMenu } from './ui/menu.js'; import { createMap } from './ui/map.js';
const Qs = new URLSearchParams(location.search), $ = id => document.getElementById(id);
export const VERSION = '1.1.0';
class Game {
  async boot() {
    const G = this; G.version = VERSION; G.params = Qs; G.test = Qs.has('test'); G.THREE = THREE; G.save = loadSave(); G.events = new Events(); G.state = 'boot'; G.mode = null; G.time = 0; G.timeScale = 1; G.slowmo = 0; G.colliders = []; G.targets = []; G.solid = (p, r, v) => { for (const f of G.colliders) f(p, r, v); }; G.level = null; G.hollows = HOLLOWS;
    const auto = matchMedia('(pointer: coarse)').matches ? 'low' : 'high'; let q = Qs.get('q') || G.save.settings.quality; G.autoQuality = q === 'auto'; if (!QUALITY[q]) q = auto; const canvas = $('view');
    G.gfx = new Gfx(canvas, q); if (Qs.has('scale')) { G.gfx.forceScale = +Qs.get('scale'); G.gfx.resize(true); G.autoQuality = false; } if (G.test) G.autoQuality = false;
    G.input = new Input(canvas, G.save.settings); G.world = new World(G.gfx); G.gfx.gScene.add(G.world.group); G.player = new Player(G);
    G.modules = [['mods', createMods], ['audio', createAudio], ['fx', createFx], ['props', createProps], ['ship', createShip], ['pickups', createPickups], ['weapons', createWeapons], ['powers', createPowers], ['slip', createSlip], ['enemies', createEnemies], ['wardens', createWardens], ['director', createDirector], ['twists', createTwists], ['boons', createBoons], ['vows', createVows], ['bot', createBot], ['map', createMap], ['hud', createHud], ['menu', createMenu]];
    for (const [k, f] of G.modules) G[k] = f(G); G.world.onEdit.push((op, box) => G.events.emit('carve', { op, box }));
    addEventListener('resize', () => G.gfx.resize()); G.input.onLockChange = on => { if (!on && G.state === 'play' && !G.input.touch.active && !G.demo && !G.test) G.pause(); }; document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play' && !G.test) G.pause(); });
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); G.menu.fatal?.('The graphics card dropped the connection. Reload the page to fly again.'); });
    G.setState('menu'); if (!G.test) requestAnimationFrame(t => G.frame(t)); return G;
  }
  setState(s) { const was = this.state; this.state = s; this.input.enabled = s === 'play' || s === 'photo'; if (!this.input.enabled) this.input.unlock(); this.events.emit('state', { state: s, was }); }
  // mode: 'campaign' {index} | 'fathoms' {seed, depth} ; opts.demo lets the autopilot fly
  async start(mode, opts = {}) {
    const G = this; G.mode = mode; G.demo = !!opts.demo; G.run = opts; const spec = mode === 'fathoms' ? fathomSpec(opts.seed, opts.depth || 0) : HOLLOWS[opts.index || 0]; const token = G.loadToken = (G.loadToken || 0) + 1; G.setState('loading'); G.gfx.post.fade = 1; G.colliders.length = 0; G.targets.length = 0; const vox = G.gfx.quality === 'low' ? 1.9 : 1.6;
    for (const [k] of G.modules) if (k !== 'menu' && k !== 'audio') G[k].reset?.(); const level = compileLevel(spec, { vox: +Qs.get('vox') || vox }); level.vault = level.exit; level.exit = { pos: level.start.pos, r: level.nodes.start.r, node: 'start' }; G.level = level; try { await G.world.build(level, (t, p) => G.events.emit('loading', { text: t, p })); } catch (e) { if (token === G.loadToken) { console.error(e); G.menu.fatal('This hollow could not be opened. Check your connection and try again.'); } return; } if (token !== G.loadToken) return;
    G.events.emit('loading', { text: 'Lighting the lamps', p: .99 }); G.player.reset(); G.player.place(new THREE.Vector3(...level.start.pos), new THREE.Vector3(...level.start.dir)); for (const [k] of G.modules) { try { G[k].load?.(level); } catch (e) { console.error('load ' + k, e); } }
    G.player.camera(.016); await G.warm(); if (token !== G.loadToken) return; G.gfx.cut(); G.time = 0; G.timeScale = 1; G.setState('play'); G.events.emit('level-start', { level, mode, opts }); if (!G.test && !G.demo && !G.input.touch.active) G.input.lock();
  }
  // Compiles every shader the level can use while the loading screen is still up
  async warm() { const g = this.gfx, r = g.renderer; try { r.setRenderTarget(g.g); await Promise.race([r.compileAsync(g.gScene, g.camera), new Promise(f => setTimeout(f, 6000))]); r.setRenderTarget(g.hdr); await Promise.race([r.compileAsync(g.fScene, g.camera), new Promise(f => setTimeout(f, 6000))]); await g.rehearse(this.world); } catch (e) { console.warn('warm', e); } r.setRenderTarget(null); }
  pause() { if (this.state !== 'play') return; this.setState('paused'); } resume() { if (this.state !== 'paused' && this.state !== 'photo') return; this.setState('play'); if (!this.input.touch.active && !this.demo && !this.test) this.input.lock(); }
  quit() { this.loadToken = (this.loadToken || 0) + 1; this.demo = false; this.setState('menu'); }
  frame(now) { requestAnimationFrame(t => this.frame(t)); const gone = (now - (this.last ?? now - 16)) / 1000, dt = Math.min(.05, Math.max(.001, gone)); this.last = now; try { this.step(dt, true); } catch (e) { console.error(e); if ((this.errors = (this.errors || 0) + 1) === 40) this.menu.fatal?.('Something broke: ' + e.message); } if (gone < 1) this.govern(Math.max(.001, gone)); }
  // Drops or restores internal resolution to hold the frame rate
  // It judges against what the display can show (some cap at 30 or 50), and takes back cuts that did not help.
  govern(real) {
    if (!this.autoQuality && this.save.settings.quality !== 'auto') return; if (this.state !== 'play') { this.fpsN = this.fpsT = 0; return; } this.fpsT = (this.fpsT || 0) + real; this.fpsN = (this.fpsN || 0) + 1; if (this.fpsN < 70 && this.fpsT < 1.2) return;
    const f = this.fps = this.fpsN / this.fpsT, g = this.gfx, cap = this.cap || 60, floor = g.quality === 'low' ? .75 : .5, lower = { ultra: 'high', high: 'medium', medium: 'low' }[g.quality]; this.fpsN = this.fpsT = 0;
    if (f >= cap * .8) { this.tries = null; if (f > cap * 1.15) this.cap = Math.min(60, f); this.top = Math.max(f, (this.top || f) - .2); if (g.dyn < 1 && f > Math.min(cap, this.top) * .96) { if ((this.good = (this.good || 0) + 1) > (this.hold || 3)) { this.good = 0; this.raised = true; g.dyn = Math.min(1, g.dyn + .08); g.resize(); } } return; }
    this.good = 0; if (this.raised) { this.raised = false; this.hold = Math.min(40, (this.hold || 3) * 3); } const T = this.tries; if (T && f < T.f * 1.06) { if (++T.n >= 3) { this.cap = f; if (g.quality !== T.q) g.setQuality(T.q); g.dyn = T.dyn; g.resize(); this.tries = null; return; } } else this.tries = { f, q: g.quality, dyn: g.dyn, n: 0 };
    if (lower && (f < 20 || g.dyn <= floor)) { g.setQuality(lower); g.dyn = .75; g.resize(); } else if (g.dyn > floor) { g.dyn = Math.max(floor, g.dyn - (f < 30 ? .2 : .1)); g.resize(); }
  }
  step(rawDt, draw = true) {
    const G = this; G.input.poll(); const live = G.state === 'play' || G.state === 'complete' || G.state === 'dead'; if (G.slowmo > 0) G.slowmo -= rawDt; const dt = live ? rawDt * G.timeScale * (G.slowmo > 0 ? .28 : 1) : 0; G.dt = dt; G.rawDt = rawDt;
    if (live) { G.time += dt; G.gfx.time += dt; const want = G.demo ? G.bot.think(dt) : G.input.read(dt); if (!G.demo) want.boost = G.input.held('boost'); G.want = want; G.player.update(dt, G.state === 'play' ? want : { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0 });
      for (const k of ['mods', 'slip', 'weapons', 'boons', 'powers', 'enemies', 'wardens', 'pickups', 'director', 'vows', 'twists', 'props', 'ship', 'fx']) G[k].update?.(dt); G.world.update(); } else { if (G.state === 'menu') G.gfx.time += rawDt; G.menu.scene?.(rawDt); if (G.state === 'photo') G.ship.update(0); }
    G.audio.update(rawDt); G.map.update(rawDt); G.hud.update(rawDt); G.menu.update(rawDt); const p = G.gfx.post; p.hurt = G.player.hurtT; if (live) p.fade = Math.max(0, p.fade - rawDt * .9); p.blur = G.save.settings.blur; if (draw) { G.gfx.frozen = !live && G.state !== 'menu'; G.gfx.render(Math.max(rawDt, .001), G.world); } G.input.endFrame();
  }
}
const G = window.G = new Game();
addEventListener('beforeunload', e => { if (G.state === 'play' && !G.demo && !G.test) e.preventDefault(); });
G.boot().catch(e => { console.error(e); const b = $('fatal'); if (b) { b.hidden = false; b.querySelector('p').textContent = /webgl/i.test(e.message || '') ? 'Lanternfall needs WebGL 2. Turn on hardware acceleration in your browser settings, or try a newer browser or device.' : e.message || String(e); } });
