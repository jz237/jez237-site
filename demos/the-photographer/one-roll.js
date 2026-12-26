import {plateAt} from './tenants.js';
import {elevations,frontages} from './fronts.js';

// One more roll after the end. Keep the lens attached to the real bays;
// the player can move sideways to see past the uprights and curtains.
const roll=[
 ['The enlarger','camera',2,1.945],
 ['Drying prints','camera',3,.27],
 ['Red kettle','diner',1,.52],
 ['Bookbinder','books',2,-.32],
 ['Blue silk','cleaners',6,-.71],
 ['Hat blocks','flowers',6,.43],
 ['Optician','jeweler',4,-.47],
 ['The Palace','cinema',4,.65],
 ['Piano lesson','market',7,.39],
 ['The wireless','hotel',21,.55],
 ['First loaves','bakery',3,.35],
 ['Dispensary','drugstore',8,1.036],
 ['Switchboard','depot',5,.28],
 ['Hand sorted','post',4,.49],
 ['The ledger','bank',10,.47],
 ['The survey','post',1,.62],
 ['Moving day','hotel',38,.44]
];

export function imageAt(index){
 const [name,wall,bay]=roll[index];
 return {name,wall,plate:plateAt(wall,bay),frame:index+1,drawn:false,sharp:false}
}
export const windows=roll.map(([title,key,bay,deviation])=>{
 const [s,z,,H,,,,,setback=0]=frontages.find(a=>a[2]===key);
 const {crop:[l,t,r],cut,hall=4.35,upper}=elevations[key];
 const [a,b,head,sill]=upper[bay];
 const x=s*(11.25+setback);
 const h=(sill-head)*(H-hall)/(cut-t);
 const w=(b-a)*16/(r-l);
 const u=z+s*((a+b-2*l)*8/(r-l)-8);
 const c=hall+(cut-sill)*(H-hall)/(cut-t)+.15+h*.49;
 const eye=[s*2.46,Math.max(2.7,c*.467),u+s*deviation];
 return [title,eye,[x,c,u],h*1.526,w*1.25,Math.min(2.67,eye[2]+85.16,15.7-eye[2]),1.175]
});
