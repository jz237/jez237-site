import {$} from './grain.js';
import {dolly} from './dolly.js';

// The darkroom makes one exact impression of this frame: laid paper,
// writing, tears, scratches and both tide marks in print coordinates.
// Copy it once: CSS and the landscape shader now use identical pixels.
export async function makePrint(){
 const el=$('#print'),im=new Image();
 im.decoding='async';im.src='plates/torn.webp';
 await Promise.all([im.decode(),document.fonts.load('46px Hand').catch(()=>{})]);
 el.width=im.naturalWidth;el.height=im.naturalHeight;
 el.getContext('2d').drawImage(im,0,0);
 const pic=$('#mount'),desk=$('#desk'),title=$('#title-card');
 const contact=$('#contact');
 const push=dolly(pic,title,contact,desk);
 push.canvas=el;return push;
}
