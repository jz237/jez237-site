import type {DesertTerrarium} from '../main';
import {qualityLevels} from './AdaptiveQuality';
import type {HandVisit} from './HandVisit';

/** Half of these numbers are below the first of the answer, and all but `share` of them below the second. */
export function middleAndSlow(ms: readonly number[], share = .05) {
  if (!ms.length) return null;
  const s = [...ms].sort((a, b) => a - b), at = (q: number) => s[Math.min(s.length - 1, Math.floor(s.length * q))];
  return {middle: at(.5), slow: at(1 - share), worst: s[s.length - 1]};
}
/** The graphics card's name without the words around it. */
export const cardName = (name: string) => name.replace(/^ANGLE \((.*)\)$/, '$1').replace(/\s*\(0x[\da-f]+\)/gi, '').replace(/ Direct3D.*$/, '').replace(/^[^,]+, (?=\S)/, '') || 'not told';

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

/**
 * ?report: how this device copes, on a small panel that can be photographed. It
 * counts and shows, and that is all: nothing is kept and nothing is sent. This
 * file is only fetched when it is asked for.
 */
export class Report {
  private gaps: number[] = [];
  private last = 0;
  private drawn = 0;
  private first = 0;
  private lived = {wall: 0, own: 0};
  private rate = 1;
  private lost = 0;
  private faults: string[] = [];
  private film = 'asking';
  private hands = {asked: 0, down: 0};
  private panel = document.createElement('pre');

  constructor(private app: DesertTerrarium) {
    const {panel} = this; panel.id = 'report'; panel.setAttribute('aria-label', 'How this device copes');
    panel.style.cssText = 'position:fixed;z-index:12;left:calc(8px + env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top));margin:0;padding:8px 11px;max-width:calc(100vw - 16px);border-radius:9px;background:#0d1011e0;color:#f2ede2;font:11.5px/1.42 ui-monospace,Menlo,Consolas,monospace;white-space:pre-wrap;overflow-wrap:anywhere;pointer-events:none';
    document.body.append(panel);
    app.renderer.domElement.addEventListener('webglcontextlost', () => this.lost++);
    addEventListener('error', e => this.fault(e.message)); addEventListener('unhandledrejection', e => this.fault(String((e.reason as Error)?.message ?? e.reason)));
    void this.askFilm(); const look = (now: number) => {this.count(now); requestAnimationFrame(look);}; requestAnimationFrame(look);
    setInterval(() => {panel.textContent = this.text();}, 1000);
  }
  private fault(text: string) {this.faults.push(text.slice(0, 90)); this.faults.splice(0, this.faults.length - 2);}

  private async askFilm() {
    if (typeof VideoEncoder === 'undefined') {this.film = 'no'; return;}
    const can = async (codec: string) => {try {return !!(await VideoEncoder.isConfigSupported({codec, width: 720, height: 1280, bitrate: 6e6, framerate: 30})).supported;} catch {return false;}};
    this.film = `yes: H.264 ${await can('avc1.42001f') ? 'yes' : 'no'}, VP9 ${await can('vp09.00.31.08') ? 'yes' : 'no'}`;
  }

  /** Called with every refresh of the screen; pictures are counted where one was really drawn. */
  private count(now: number) {
    const {app} = this, hands = app.features.find((f): f is HandVisit => (f as Partial<HandVisit>).called === 'your hands');
    if (hands?.wanted && !this.hands.asked) this.hands.asked = now;
    if (this.hands.asked && !this.hands.down && hands?.here) this.hands.down = now;
    if (document.hidden) {this.last = 0; return;}
    if (app.frames === this.drawn) return;
    this.drawn = app.frames; if (!this.first && document.body.classList.contains('ready')) this.first = now;
    if (this.last && this.first) {
      this.gaps.push(now - this.last); if (this.gaps.length > 900) this.gaps.splice(0, 300);
      // How much of the real time the animal lives through: less than all of it is slow motion.
      if (now - this.lived.wall > 4000) {if (this.lived.wall) this.rate = (app.time - this.lived.own) * 1000 / (now - this.lived.wall); this.lived = {wall: now, own: app.time};}
    }
    this.last = now;
  }

  private text() {
    const {app} = this, {renderer} = app, gl = renderer.getContext(), told = gl.getExtension('WEBGL_debug_renderer_info'), canvas = renderer.domElement;
    const pace = middleAndSlow(this.gaps), per = (ms: number) => (1000 / ms).toFixed(0), hands = app.features.find((f): f is HandVisit => (f as Partial<HandVisit>).called === 'your hands');
    const q = qualityLevels[app.quality.level], n = navigator as Navigator & {deviceMemory?: number}, heap = (performance as Performance & {memory?: {usedJSHeapSize: number}}).memory;
    const parts = hands?.took && [...hands.took.parts.values()].reduce((a, b) => a + b, 0), {asked, down} = this.hands;
    return [
      `Bearded Dragon, ${new Date().toISOString().slice(0, 16).replace('T', ' ')}`,
      `Screen    ${Math.round(screen.width * devicePixelRatio)} x ${Math.round(screen.height * devicePixelRatio)} (window ${innerWidth} x ${innerHeight}, ${+devicePixelRatio.toFixed(2)} to one)`,
      `Picture   ${canvas.width} x ${canvas.height}, ${new URLSearchParams(location.search).has('lite') ? 'lite' : `quality ${q.name} (${app.quality.level + 1} of ${qualityLevels.length})`}${app.modest ? ', small device' : ''}`,
      `Speed     ${pace ? `${per(pace.middle)} a second, slowest 5 %: ${per(pace.slow)}, longest wait ${pace.worst.toFixed(0)} ms` : 'not yet'}`,
      `Its time  ${Math.round(Math.min(1.25, this.rate) * 100)} % of real time`,
      `First picture after ${this.first ? seconds(this.first) : '...'}`,
      `Hands     ${hands?.took ? `made in ${seconds(hands.took.all)} (work ${seconds(parts ?? 0)})` : 'not made yet'}${asked ? down ? `, down ${seconds(down - asked)} after asking` : ', on their way' : ''}`,
      `Graphics  ${cardName(String(gl.getParameter(told ? told.UNMASKED_RENDERER_WEBGL : gl.RENDERER)))}${this.lost ? `, lost ${this.lost} times` : ''}`,
      `Memory    ${n.deviceMemory ? `${n.deviceMemory} GB or more` : 'not told'}${heap ? `, page ${Math.round(heap.usedJSHeapSize / 1e6)} MB` : ''}; ${n.hardwareConcurrency || '?'} processors`,
      `WebCodecs ${this.film}`,
      `Browser   ${navigator.userAgent.replace(/^Mozilla\/5\.0 /, '').replace(/\(KHTML, like Gecko\) /, '')}`,
      ...this.faults.map(f => `Fault     ${f}`),
    ].join('\n');
  }
}
