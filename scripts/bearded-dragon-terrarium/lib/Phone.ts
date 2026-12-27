import '../phone.css';

/** Something in the page that is really scrolled or pulled along by a finger. */
const moves = (e: Event) => !!(e.target as Element | null)?.closest?.('input,.list,[data-scrolls]');

/**
 * Keeps the page still under the fingers. The scene takes its own touches, and
 * `touch-action` settles the rest in most browsers; Safari on a phone zooms and
 * pulls the page about all the same, so there it is told not to. (With a mouse
 * or by the keyboard the page can be enlarged as ever.)
 */
export class Phone {
  constructor(app: {renderer: {domElement: HTMLElement}; sound: {touched(): void}}) {
    // Safari's own names for a pinch.
    for (const name of ['gesturestart', 'gesturechange']) document.addEventListener(name, e => e.preventDefault(), {passive: false});
    document.addEventListener('touchmove', e => {if (e.cancelable && (e.touches.length > 1 || !moves(e))) e.preventDefault();}, {passive: false});
    // Two quick taps on a button are two taps.
    let last = 0; document.addEventListener('touchend', e => {app.sound.touched(); const {timeStamp: t} = e; if (t - last < 320 && e.cancelable && !(e.target as Element).closest?.('input,button,a')) e.preventDefault(); last = t;}, {passive: false});
    // Another app may have needed the graphics card meanwhile. Safari does not always give it back: then only a fresh start helps, and is offered.
    let gone = 0;
    app.renderer.domElement.addEventListener('webglcontextlost', () => {
      clearTimeout(gone);
      const wait = () => {gone = window.setTimeout(() => {if (document.hidden) wait(); else this.offer();}, 5000);}; wait();
    });
    app.renderer.domElement.addEventListener('webglcontextrestored', () => {clearTimeout(gone); document.getElementById('again')?.remove();});
  }
  private offer() {
    if (document.getElementById('again')) return;
    const b = document.createElement('button'); b.id = 'again'; b.textContent = 'The picture did not come back. Tap to start again.'; b.onclick = () => location.reload();
    b.style.cssText = 'position:fixed;z-index:20;left:50%;top:50%;transform:translate(-50%,-50%);min-height:44px;padding:16px 22px;border-radius:20px;background:#171b20;font-size:14px;line-height:1.5;max-width:86vw';
    document.body.append(b);
  }
}
