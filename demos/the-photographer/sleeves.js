import {plateView} from './loupe.js';

// One object and the piece of paper kept with it. Never fetch the
// attachments on the walk; a second exposure is optional, not a sixth gate.
const papers=[
 ['Café proof','Frame 16. Two striped cups, flowers and cherry pie in the diner window. On the margin: “The table by the window.” The same underlined W.'],
 ['Work slip','Market Street Cleaners. No. 417. Due Tuesday June 18, 1946 at 8:45 a.m. Miss Rose Bell, blue silk, steam and press, twenty cents. Sew the spare button inside the hem.'],
 ['Order envelope','The Jeweler, order C 317-B. One wedding band, 14 karat yellow gold. Collect June 18 before nine. Engrave inside, W to R. As above, please. Signed with an underlined W. Paid.'],
 ['Clipping','The Morning Ledger. Last block on Market to come down Wednesday. The shops must clear their windows tonight. The last car leaves for City Hall at nine. The waitress said a young couple had spoken for a little table by the front window. They paid a dollar for it and the two chairs go with it.'],
 ['Transfer','Last car to City Hall, 9 a.m. Tuesday, June 18, 1946. Present token at door. Market Street, westbound transfer 17, punched for nine.']
];
export function sleeve(host,o,src){
 const [title,desc]=papers[o.i];
 const nav=document.createElement('nav');
 nav.className='pair';nav.setAttribute('aria-label','Two photographs of this clue');
 const extra='plates/extra'+(o.i+1)+'.webp';
 let dispose,selected;
 const tabs=[o.name,title].map((label,i)=>{
  const b=document.createElement('button');
  b.textContent=label;b.onclick=()=>view(i);nav.append(b);
  return b
 });
 function view(i){
  if(i===selected)return;
  selected=i;dispose?.();
  host.replaceChildren(nav);
  for(let j=0;j<tabs.length;j++)tabs[j].setAttribute('aria-pressed',String(j===i));
  dispose=plateView(host,i?extra:src,i?desc:o.name)
 }
 view(0);
 const next=new Image();next.fetchPriority='low';next.src=extra;
 return ()=>dispose?.()
}
