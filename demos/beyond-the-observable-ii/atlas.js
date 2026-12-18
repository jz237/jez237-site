import {rng,mix,floor} from './matter.js'
export const acts=['The familiar sky','The observable','The limit of the map','Something lives here','The other side of thought']
// Name, duration incl crossing, crossing duration, method, tonic, silhouette, environment, event, atlas.
const rows=[
 ["The Tidal Gate",59,14,0,38,"sea","surf","sonar","An invented ocean. The rays echo the departure in the first Beyond the Observable."],
 ["Earth at the Blue Hour",78,10,10,33,"world","orbital","storm","Earth turns beneath you in accelerated time. Surface, cloud and night maps are separate layers; the Pacific cyclone, lightning and aurorae are simulations."],
 ["The Moon's Far Side",51,9,9,40,"land","grit","hiss","Crossing the lunar limb hides Earth. The far side has day and night just like the near side. Relief is amplified."],
 ["The Sun",61,13,2,36,"fire","corona","pulse","About 109 Earth diameters fit across the Sun. The optional globe shows that scale inside the arch, not Earth’s location. The prominence evolves in accelerated time."],
 ["Mars",63,8,6,43,"land","wind","grit","Valles Marineris stretches some 4,000 km across Mars. This flight imagines one branch of the canyon system."],
 ["The Broken Mountain",43,10,1,38,"rock","grit","cavity","A fictional binary asteroid. Most of the belt is empty, even where our maps show crowded orbits."],
 ["Jupiter",73,14,2,34,"world","storm","orbital","The Great Red Spot is an immense anticyclone. Its clouds and circulation change, and this is not a live weather map."],
 ["Io",50,11,9,41,"land","corona","geyser","Tidal flexing heats Io. Its volcanic plumes can rise hundreds of kilometres above the ground. Time and vertical scale are compressed."],
 ["Europa",46,9,3,36,"land","slab","ice","Europa’s fractured crust may shelter a salty ocean. Light beneath the crack is imagined, not a detection."],
 ["Saturn",68,12,4,38,"ring","ice","eclipse","Saturn’s rings are made mostly of water ice. Sizes, separation, moon orbit and timing are compressed. The three lights and the crossing shadow are inventions."],
 ["Titan",52,11,10,43,"sea","wind","drops","Titan has rivers and seas of liquid hydrocarbons beneath an orange haze. This shoreline is a reconstruction."],
 ["Enceladus",76,16,0,33,"land","geyser","ice","Cassini flew through material from the south polar jets of Enceladus. This view follows grains away from the moon."],
 ["The Heliopause",49,12,8,40,"ship","hiss","orbital","At the heliopause the solar wind meets interstellar plasma. After the imagined probe passes, listen to 11 Voyager 1 readings from interstellar space. Electric field strength at 3.11 kHz sets the bell pitch; strength at 562 Hz changes its volume and the lines of light. This is sonification, not a microphone recording."],
 ["Proxima Centauri",54,10,1,37,"world","corona","storm","Proxima Centauri is the nearest star to the Sun. Its flares are real. The landscape and atmosphere of its planet are conjecture."],
 ["A Stellar Nursery",65,14,3,38,"cloud","vapor","pulse","Orion’s newborn stars carve cavities in their molecular cloud. Dust colors and densities are exaggerated to reveal its depth."],
 ["The Pillars of Creation",71,13,7,43,"cloud","vapor","hiss","Inside the Eagle Nebula, intense ultraviolet light erodes these columns. A simulated infrared view reveals stars behind dust."],
 ["The Veil Nebula",48,9,10,36,"wave","wind","veil","We see the Cygnus Loop shock front most brightly where our line of sight runs along the sheet. Colors represent emission bands."],
 ["The Crab Pulsar",55,12,9,41,"star","pulsar","hum","The Crab pulsar spins about thirty times a second. Its beam is slowed for viewing and translated into sound, not flashed at the real rate."],
 ["The Milky Way",76,17,8,38,"disk","galaxy","orbital","We cannot photograph the Milky Way from outside. This spiral is a model, not a view from a distant spacecraft."],
 ["Andromeda",72,13,4,33,"disk","galaxy","veil","Light from M31 has traveled roughly 2.5 million years to us. Its tilt, dark lanes and satellites inspired this reconstruction."],
 ["The Whirlpool Galaxy",56,14,2,40,"pair","galaxy","storm","A smaller companion has helped shape M51’s spectacular spiral structure. The bright bridge is seen here in compressed scale."],
 ["The Antennae",61,12,5,35,"pair","pulse","galaxy","Galaxies can collide while individual stars almost never touch. Their gas compresses into bright nurseries."],
 ["Stephan's Quintet",64,16,6,42,"group","hiss","rift","One apparent member of Stephan’s Quintet, NGC 7320, is much nearer. This flight compresses that difference so you can see it."],
 ["M87*",49,17,0,36,"abyss","abyss","rift","The jet from M87 extends thousands of light-years. The bent light and asymmetric disk here are illustrative, not a numerical relativity solution."],
 ["A Gravitational Lens",48,12,3,39,"lens","prism","hiss","A foreground concentration of mass bends light from a distant source into multiple images. Follow the same knot across the arcs."],
 ["The Deep Field",65,17,1,34,"group","galaxy","hum","A narrow field can contain thousands of distant galaxies. We see each at a different lookback time. This is a synthetic field."],
 ["The Cosmic Web",83,12,10,41,"web","hum","neural","Gravity organizes matter into sheets and filaments. The luminous connections trace structure, not glowing cables in space."],
 ["The Great Void",39,9,7,38,"void","abyss","beacon","Cosmic voids are underdense, not empty. The moving light is an imaginary visitor."],
 ["The Last Scattering",57,13,8,33,"sky","hum","hiss","The cosmic microwave background is light from about 380,000 years after the Big Bang. This false-color view uses the nine-year WMAP temperature map. It shows a time, not a wall. The bell pitches trace a circle at Galactic latitude +30°."],
 ["The Unrecorded Shore",61,15,11,40,"sea","mirror","drops","The observable horizon marks a limit on information. No measurement tells us what this crossing would look like. Fiction begins here."],
 ["The Rogue Ocean",65,14,5,37,"world","pulse","abyss","An ocean without a sunrise. Its plankton remember the last place something touched the water."],
 ["Night Without Land",48,9,9,42,"city","city","gears","A continent of lights has discovered how to switch off a district without telling its inhabitants."],
 ["The Binary Sea",67,12,2,36,"sea","surf","storm","Two moving suns tug at the same ocean. Watch the meeting point of their shadows."],
 ["The Shattered Sun",76,16,7,43,"machine","cavity","gears","A hollow skin once collected the light of this star. The missing panel is large enough to hold a continent."],
 ["The Harvesters",58,15,6,38,"abyss","gears","rift","These collectors borrow energy from a rotating abyss. One of them interrupts its work."],
 ["The Graveyard",53,10,10,35,"ship","beacon","cavity","The arks were assembled in orbit. Only one still remembers how to dock."],
 ["The Crystal Galaxy",60,15,3,42,"crystal","prism","galaxy","Light enters the crystals at one age and leaves at another. Compare the reflected arms with the real spiral."],
 ["The Twin Abyss",56,12,0,37,"abyss","abyss","rift","Two wells of darkness distort the same patch of sky. The orbital period is impossibly short."],
 ["The Living Nebula",68,14,9,33,"creature","breath","vapor","Nine streams circulate through the cloud. Count them again when they release."],
 ["The Leviathan",78,13,8,40,"creature","leviathan","breath","At first it looks like weather. Follow the faint edge that moves against the current."],
 ["The Mirror Fleet",42,9,4,34,"ship","pod","prism","Each vessel carries a different reflection of the system that made it."],
 ["The Inland Sky",62,12,6,38,"world","surf","mirror","Gravity points outwards here. The ocean above you occupies the opposite shore of the same world."],
 ["The Clockwork Reef",60,12,7,43,"reef","garden","gears","The reef builds with moving parts. Nobody knows whether it grows to let us through or to lead us somewhere."],
 ["The Star Orchard",47,11,2,36,"machine","corona","pulse","Young stars hang between the cultivators. One needs no light to cast its shadow."],
 ["The Archive of Rain",62,14,11,41,"water","drops","storm","A drop contains the light of a storm already seen from orbit."],
 ["The Intergalactic Engine",72,16,9,35,"machine","gears","cavity","Neighboring galaxies have drifted away, but the timing of this machine has not changed."],
 ["The Listening Array",50,10,10,38,"fleet","array","pod","The membranes are vast enough to measure a whisper. Watch their angle relative to you."],
 ["The Observer",63,13,5,33,"void","void","signal","You cannot see its surface. Trust the stars that are no longer visible."],
 ["The River of Time",79,17,8,40,"world","dilate","city","One world, a succession of cultures, one returning forest. Time is the moving object."],
 ["The Reverse Supernova",48,10,6,36,"fire","reverse","corona","A star reassembles itself from the elements it gave away. Cause has lost its place."],
 ["The Sea of Universes",53,14,7,42,"crystal","prism","slab","Two independent skies share a boundary no thicker than ice."],
 ["The Bent Horizon",55,12,4,37,"sea","surf","drops","There is no preferred direction for falling. Follow the water that comes back."],
 ["The Infinite Stair",50,14,5,43,"grid","bridge","veil","Every higher plane contains the path of a traveler one interval ahead."],
 ["The Dark Constellation",45,9,3,38,"sky","void","pulse","Negative space preserves an arc the eye might otherwise have missed."],
 ["The City Between Seconds",66,12,8,34,"city","city","dilate","The city exists in the change of speed rather than at any particular speed."],
 ["The Silent Choir",54,10,10,41,"star","choir","pulse","The lives of the suns are over. What remains is a rhythm with no instrument."],
 ["The Thinking Web",73,13,9,36,"web","neural","hum","The route itself moves through the structure. An old turn becomes a new connection."],
 ["The Edge of Reality",66,15,7,43,"crystal","glass","mirror","Between the last two surfaces there is room for a familiar sky."],
 ["The Answer",64,14,11,33,"memory","signal","reply","A question can be answered without words. There is no wrong way to move."],
 ["First Light, Again",67,0,0,38,"sea","return","surf","Light takes the long way home."]
]
let cursor=0
export const atlas=rows.map(([name,duration,cross,lane,key,shape,bed,cue,note],i)=>{
 let start=cursor;cursor+=duration
 return {id:i+1,idx:i,name,duration,cross,lane,key,shape,bed,cue,note,start,act:floor(i/12),category:i===0||i>=29?'Imagined':i===28?'Survey · false color · sonification':i===9||i===13||i===27?'Observation + fiction':'Artistic reconstruction'}
})
export const HOUR=cursor
export function hashSeed(s){let h=2166136261;for(let ch of String(s)){h=Math.imul(h^ch.charCodeAt(0),16777619)}return h>>>0}
export const seeded=(row,seed,endless=false)=>({...row,seed,variant:rng(seed)(),endless})
export const premiere=atlas.map((v,i)=>seeded(v,i*9173+3705))
export function clock(n){return [Math.floor(n/60),Math.floor(n%60)].map(x=>String(x).padStart(2,'0')).join(':')}
export function cycle(seed,lap=0,previous=[]){
 let f=rng(hashSeed(seed+' / '+lap)),left=atlas.slice(),tour=[],history=previous.slice(-9)
 let t=0
 while(left.length){
   let best=-1e8,index=0
   for(let i=0;i<left.length;i++){
     let v=left[i],score=f(1)
     for(let j=1;j<=history.length;j++){
       let h=history.at(-j)
       if(h.id===v.id)score-=50
       if(h.shape===v.shape)score-=j<3?10:.83/j
       if(h.act===v.act)score-=.48/j
       if(h.bed===v.bed||h.cue===v.cue)score-=j<3?3:.37/j
     }
     if(score>best){best=score;index=i}
   }
   let row=left.splice(index,1)[0]
   let lane=floor(f(12))
   while(history.slice(-3).some(h=>h.lane===lane))lane=(lane+1+floor(f(10)))%12
   const duration=Math.round(row.duration*(.82+f(.34))),span=8+floor(f(10))
   const cross=row.id===10?Math.round(duration*12/68):span
   let v=seeded({...row,start:t,duration,cross,lane,key:row.key+floor(f(5))-2,idx:lap*60+tour.length,rare:f()<.083?1+floor(f(3)):0},floor(f(4294967295)),true)
   t+=duration;tour.push(v);history.push(v);if(history.length>9)history.shift()
 }
 // A greedy bag leaves little choice at its tail. Reinsert a conflicting
 // entry between two compatible neighbors, keeping the previous cycle intact.
 const collides=(a,b)=>!!(a&&b&&(a.shape===b.shape||a.bed===b.bed||a.cue===b.cue||a.id===b.id))
 for(let i=1;i<tour.length;i++){
   if(!collides(tour[i-1],tour[i]))continue
   let item=tour[i]
   for(let j=9;j<i-2;j++){
     if(collides(tour[j-1],item)||collides(item,tour[j]))continue
     tour.splice(i,1);tour.splice(j,0,item);break
   }
 }
 let tail=previous.slice(-9)
 t=0
 for(let i=0;i<tour.length;i++){
   let row=tour[i]
   row.idx=lap*60+i;row.start=t;t+=row.duration
   let side=floor(f(6))
   for(let n=0;n<6&&tail.slice(-3).some(h=>h.companion===side);n++)side=(side+1)%6
   row.companion=side
   if(row.rare&&tail.slice(-6).some(h=>h.rare))row.rare=0
   for(let n=0;n<12&&tail.slice(-3).some(h=>h.lane===row.lane);n++)row.lane=(row.lane+1)%12
   tail.push(row)
 }
 return tour
}
export class Journey{
 constructor(seed='meridian',infinite=false){this.seed=seed;this.infinite=infinite;this.cache=new Map()}
 get(i){
   if(!this.infinite)return premiere[i]
   if(i<0)return
   let block=floor(i/60)
   if(!this.cache.has(block)){
     let start=0,prev=[]
     for(const [k,v] of this.cache)if(k<block&&k>=start){start=k+1;prev=v}
     for(let j=start;j<=block;j++){
       prev=cycle(this.seed,j,prev)
       this.cache.set(j,prev)
     }
     for(let k of this.cache.keys())if(Math.abs(k-block)>2)this.cache.delete(k)
   }
   return this.cache.get(block)?.[i%60]
 }
}
