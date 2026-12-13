// These are small prints of the rendered world, captured by qa/notes-art.mjs.
import octopus from './data/note-octopus.webp';
import manta from './data/note-manta.webp';
import spawn from './data/note-spawn.webp';
import lanterns from './data/note-lanterns.webp';
import carrier from './data/note-carrier.webp';
import crown from './data/note-crown.webp';
import vault from './data/note-vault.webp';
import guide from './data/note-guide.webp';

const pages=[
 ['octopus',octopus,'A watching eye','The octopus is about to move.'],
 ['manta',manta,'A shadow on the sand','Watch the channel, then look up.'],
 ['spawn',spawn,'Coral spawning','Every evening at 8:30 in Drift.'],
 ['guide',guide,'One last swim','Let the juvenile lead you.'],
 ['lanterns',lanterns,'The night shoal','Look for pairs of flashing lights.'],
 ['crown',crown,'The feather duster','Keep still for ten seconds.'],
 ['carrier',carrier,'A borrowed roof','Follow the shell across the sand.'],
 ['vault',vault,'Under the arch','A scallop catches a sliver of light.']
];

export function notes(app,book){
 const take=name=>{
   app.visit(name);
   document.getElementById('sea').focus({preventScroll:true});
 };
 for(const [id,src,title,hint] of pages){
   const b=document.createElement('button'),picture=new Image();
   b.dataset.visit=id;
   picture.alt='';picture.width=72;picture.height=48;picture.src=src;
   const words=document.createElement('span'),label=document.createElement('b'),tip=document.createElement('small');
   label.textContent=title;tip.textContent=hint;
   words.append(label,tip);b.append(picture,words);book.append(b);
   b.addEventListener('click',()=>take(id));
 }
 const den=document.getElementById('stay');
 den.addEventListener('click',()=>take('den'));
}
