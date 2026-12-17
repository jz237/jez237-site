// These are small prints of the rendered world, captured by qa/notes-art.mjs.
import octopus from './data/note-octopus.webp';
import manta from './data/note-manta.webp';
import spawn from './data/note-spawn.webp';
import lanterns from './data/note-lanterns.webp';
import carrier from './data/note-carrier.webp';
import crown from './data/note-crown.webp';
import vault from './data/note-vault.webp';
import guide from './data/note-guide.webp';

import surface from './data/note-surface.webp';
import drop from './data/note-drop.webp';
import mantle from './data/note-mantle.webp';
import wall from './data/note-wall.webp';
import shelves from './data/note-shelves.webp';
import spirals from './data/note-spirals.webp';
import offering from './data/note-offering.webp';
import pair from './data/note-pair.webp';
import anemone from './data/note-anemone.webp';
import torch from './data/note-torch.webp';
import fan from './data/note-fan.webp';
import lace from './data/note-lace.webp';
import silver from './data/note-silver.webp';
import copperband from './data/note-copperband.webp';
import probe from './data/note-probe.webp';
import graze from './data/note-graze.webp';
import clam from './data/note-clam.webp';
import urchin from './data/note-urchin.webp';
import comb from './data/note-comb.webp';
import goby from './data/note-goby.webp';
import tang from './data/note-tang.webp';
import cleaner from './data/note-cleaner.webp';
import black from './data/note-black.webp';
import yellow from './data/note-yellow.webp';
import glass from './data/note-glass.webp';
import polyps from './data/note-polyps.webp';

import photo_mandarin from './data/note-mandarin.webp';
import photo_achilles from './data/note-achilles.webp';
import photo_idol from './data/note-idol.webp';
import photo_gramma from './data/note-gramma.webp';
import photo_flame from './data/note-flame.webp';
import photo_jawfish from './data/note-jawfish.webp';
import photo_eels from './data/note-eels.webp';
import photo_harlequin from './data/note-harlequin.webp';
import pods from './data/note-pods.webp';
import photo_stars from './data/note-stars.webp';
import photo_buttons from './data/note-buttons.webp';
import photo_feathers from './data/note-feathers.webp';
const arrivals=[
 ['mandarin',photo_mandarin,'Mandarin dragonet','Watch the sand for a quick peck.'],
 ['achilles',photo_achilles,'Achilles tang','Look for the orange teardrop.'],
 ['idol',photo_idol,'Moorish idol','Follow the long white pennant.'],
 ['gramma',photo_gramma,'Royal gramma','See where violet gives way to gold.'],
 ['flame',photo_flame,'Flame angelfish','Look for the blue fringe on the fins.'],
 ['jawfish',photo_jawfish,'Blue-spotted jawfish','Wait for a retreat into the burrow.'],
 ['eels',photo_eels,'Garden eels','Tap the sand to startle the colony.'],
 ['harlequin',photo_harlequin,'Harlequin shrimp','Look closely at the paddle-shaped claws.'],
 ['pods',pods,'Under a brittle star','Watch an amphipod forage among the striped arms. Look for copepods darting overhead.'],
 ['stars',photo_stars,'Brittle stars','Follow each striped arm into the rock.'],
 ['buttons',photo_buttons,'Fluorescent buttons','Brush the tentacles to draw them in.'],
 ['feathers',photo_feathers,'Feather dusters','Look between the feathered rays.']
];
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

const details=[
 ['surface',surface,'The suspended sea','Brush the water to raise a wave.'],
 ['drop',drop,'A drop breaks free','Watch the edge fold back in.'],
 ['wall',wall,'The living wall','Look between the two plate corals.'],
 ['anemone',anemone,'Bubble-tip anemones','Follow the sway of the swollen tips.'],
 ['pair',pair,'Red-and-black anemonefish','Watch the larger fish turn for home.'],
 ['offering',offering,'A shared meal','Follow the morsel into the tentacles.'],
 ['clam',clam,'Maxima clam','Wait for a shadow to cross the blue folds.'],
 ['urchin',urchin,'Long-spined sea urchin','Count the pale spots around the orange ring.'],
 ['comb',comb,'Comb jelly','Follow a wave of colour down a comb.'],
 ['torch',torch,'Torch coral','Watch the pale tips stream past.'],
 ['shelves',shelves,'The rose shelf','Brush the polyps and watch them hide.'],
 ['mantle',mantle,'Striped nudibranch','Tap the orange gills. Wait for the plumes to return.'],
 ['spirals',spirals,'Christmas tree worms','Tap the gold plumes. Watch the lids close.'],
 ['fan',fan,'The scarlet sea fan','Find the little white polyps.'],
 ['lace',lace,'Eight white arms','Touch a feather and watch it fold.'],
 ['copperband',copperband,'Copperband butterflyfish','Find the notch in its dorsal fin.'],
 ['probe',probe,'At the worm tubes','Watch the fans fold out of reach.'],
 ['goby',goby,'Diamond watchman goby','Watch the grains fall from its gills.'],
 ['tang',tang,'The cleaning station','A regal tang tilts for the shrimp.'],
 ['cleaner',cleaner,'Cleaner shrimp','Watch its feet grip the moving scales.'],
 ['silver',silver,'Silverside','Follow the glint along its flank.'],
 ['black',black,'Black tang','Look for the white mark just ahead of the tail.'],
 ['yellow',yellow,'Yellow tang','Watch the fins fan and fold.'],
 ['graze',graze,'A mouthful of algae','Watch the tang nip and pull.'],
 ['glass',glass,'Glass shrimp','Start with its eyes.'],
 ['polyps',polyps,'Flowerpot coral','Watch the shadow pass over it.']
];

export function notes(app,book){
 const take=name=>{
   app.visit(name);
   document.getElementById('sea').focus({preventScroll:true});
 };
 const button=([id,src,title,hint])=>{
   const b=document.createElement('button'),picture=new Image();
   b.dataset.visit=id;
   picture.alt='';picture.width=72;picture.height=48;picture.src=src;
   const words=document.createElement('span'),label=document.createElement('b'),tip=document.createElement('small');
   label.textContent=title;tip.textContent=hint;
   words.append(label,tip);b.append(picture,words);
   b.addEventListener('click',()=>take(id));
   return b;
 };
 const den=document.getElementById('stay'),places=document.getElementById('places'),macro=document.getElementById('details');
 den.addEventListener('click',()=>take('den'));
 const list=pages.map(button),close=details.map(button),fresh=arrivals.map(button),newLife=document.getElementById('newLife');
 const tabs=new Map([[newLife,fresh],[places,list],[macro,close]]);
 function open(tab){
   for(const item of tabs.keys())item.setAttribute('aria-pressed',String(tab===item));
   book.setAttribute('aria-labelledby',tab.id);
   book.replaceChildren(...tabs.get(tab));
   den.hidden=tab!==places;book.parentElement.scrollTop=0;
 }
 for(const tab of tabs.keys())tab.addEventListener('click',()=>open(tab));
 open(newLife);
}
