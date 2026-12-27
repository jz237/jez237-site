import type {Mark} from './Picture';

/** The card goes away by itself after this long (ms). */
const STAY = 14000;

/** bearded-dragon-2026-12-26-14.05.09.jpg */
export function fileName(at: Date, ending: string) {
  const two = (n: number) => String(n).padStart(2, '0');
  return `bearded-dragon-${at.getFullYear()}-${two(at.getMonth() + 1)}-${two(at.getDate())}-${two(at.getHours())}.${two(at.getMinutes())}.${two(at.getSeconds())}.${ending}`;
}

/** Where it comes from, small, in the corner of a photo or a clip. */
export function sign(c: CanvasRenderingContext2D, w: number, h: number, size = Math.max(11, Math.min(w, h) * .0125)) {
  c.font = `500 ${size}px 'DM Sans', system-ui, sans-serif`; c.textAlign = 'right'; c.textBaseline = 'alphabetic';
  c.shadowColor = '#0009'; c.shadowBlur = size * .35; c.fillStyle = '#fff6e8b8'; c.fillText('jez237.com', w - size * 1.5, h - size * 1.4);
}

/** The same for a picture that is put together elsewhere: a small plate of its own, and where it goes. */
export function mark(w: number, h: number): Mark {
  const size = Math.max(11, Math.min(w, h) * .0125), canvas = document.createElement('canvas'), c = canvas.getContext('2d')!, font = `500 ${size}px 'DM Sans', system-ui, sans-serif`;
  c.font = font; canvas.width = Math.ceil(c.measureText('jez237.com').width + size * 2); canvas.height = Math.ceil(size * 2.5);
  const x = Math.floor(w - size * .5) - canvas.width, y = Math.floor(h - size * .4) - canvas.height;
  c.translate(-x, -y); sign(c, w, h, size); return {canvas, x, y};
}

/** The picture or the film just taken, in the corner, to save or to share. There is one place for it: the next takes that of the last. */
class Card {
  private card?: HTMLElement;
  private url = '';
  private timer = 0;
  private stays = STAY;

  /** `about`: a few words about a film. */
  show(file: File, about = '', stays = STAY) {
    this.close(true); this.url = URL.createObjectURL(file); this.stays = stays;
    const film = file.type.startsWith('video/'), what = film ? 'clip' : 'photo';
    const card = this.card = document.createElement('aside'), row = document.createElement('div');
    card.id = 'snap'; card.className = 'off'; card.setAttribute('aria-label', `Your ${what}`);
    const button = (text: string, act: () => void, kind = '') => {const b = document.createElement('button'); b.textContent = text; b.className = kind; b.onclick = act; row.append(b); return b;};
    button('Save', () => {const a = document.createElement('a'); a.href = this.url; a.download = file.name; document.body.append(a); a.click(); a.remove(); this.stay(film ? 6000 : 2500);});
    if (navigator.canShare?.({files: [file]})) button('Share', () => {clearTimeout(this.timer); navigator.share({files: [file], title: 'Bearded dragon'}).then(() => this.close(), () => this.stay());});
    button('✕', () => this.close(), 'shut').setAttribute('aria-label', 'Close');
    card.append(film ? this.film(about) : this.photo(), row); document.body.append(card);
    card.onpointerenter = () => clearTimeout(this.timer); card.onpointerleave = e => {if (e.pointerType === 'mouse') this.stay(5000);};
    void card.offsetWidth; card.classList.remove('off'); this.stay();
  }
  private photo() {const img = new Image(); img.src = this.url; img.alt = 'The photo just taken'; img.onclick = () => this.close(); return img;}
  /** Goes round in silence; a tap halts it. */
  private film(about: string) {
    const frame = document.createElement('figure'), video = document.createElement('video'), said = document.createElement('figcaption');
    video.muted = video.loop = video.playsInline = true; video.autoplay = !matchMedia('(prefers-reduced-motion:reduce)').matches; video.controls = !video.autoplay; video.disablePictureInPicture = true;
    video.tabIndex = 0; video.setAttribute('role', 'button'); video.setAttribute('aria-label', 'The clip just made: play or pause'); said.append(about.split(' · with')[0]); if (about.includes(' · with')) {const more = document.createElement('span'); more.textContent = ' · with' + about.split(' · with')[1]; said.append(more);}
    const turn = () => {if (video.paused) void video.play().catch(() => {}); else video.pause();};
    if (!video.controls) video.onclick = turn; video.onkeydown = e => {if (e.key === ' ' || e.key === 'Enter') {e.preventDefault(); turn();}};
    // (It can still be saved where it cannot be shown.)
    video.onerror = () => {if (video.src) {video.remove(); frame.classList.add('bare');}};
    video.src = this.url; frame.append(video, said); return frame;
  }
  private stay(ms = this.stays) {clearTimeout(this.timer); this.timer = window.setTimeout(() => this.close(), ms);}

  /** Puts the card away; false if there is none. */
  close(now = false) {
    const {card, url} = this; clearTimeout(this.timer); if (!card) return false;
    this.card = undefined; card.classList.add('off'); this.url = '';
    const end = () => {const v = card.querySelector('video'); if (v) {v.pause(); v.removeAttribute('src'); v.load();} card.remove();};
    // (A download that has just begun still needs the address.)
    if (now) end(); else setTimeout(end, 320);
    setTimeout(() => URL.revokeObjectURL(url), 20000);
    return true;
  }
}
export const card = new Card();
