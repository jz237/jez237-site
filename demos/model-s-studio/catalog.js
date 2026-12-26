// IDs are the one-based visual groups in model-s.glb v2. One material can
// include unrelated objects (including tires and trim), so classify by geometry.
const names = new Map();
function name(start, list) {
 list.split('|').forEach((label,i)=>names.set(start+i,label));
}
// @ follows the artist's left/right convention (+X is the left of the car).
name(1,'@ front turn signal|@ front turn signal|Center touchscreen|Front armrest seam|Charge port surround|Instrument panel|Console indicator|Yoke center stitch|Center tunnel trim');
name(10,'@ outer taillight|@ outer taillight|@ liftgate taillight|@ liftgate taillight|Rear bumper reflectors|Dashboard and cabin seams|@ side seams|@ side seams|Cabin cross trim|Cabin floor carpet');
name(20,'Dashboard accent strip|Rear light strip|Front lighting cluster|Driver footwell pedals|@ front door seam|@ front door seam|@ rear door seam|@ rear door seam|Floor trim|Steering yoke seam|Console edge seam|@ lower light insert|@ lower light insert|License plate faces');
name(34,'Dashboard center trim|Center armrest trim|Right front door trim|Driver controls and steering yoke trim|Front badge trim|Rear badge and fascia trim|@ rear beltline trim|@ rear beltline trim|@ rear seat latch trim|@ front belt trim|@ front belt trim|Right rear seat latch trim|@ headlight surround|@ headlight surround|Left front door trim');
name(49,'Rear center armrest|@ front seat upholstery|@ front seat upholstery|@ rear seat backrest|@ rear seat backrest|@ front seat cushion|@ front seat cushion|@ front seat backrest|@ front seat backrest|@ rear seat cushion|@ rear seat cushion|@ rear seat headrest|@ rear seat headrest|@ front seat headrest|@ front seat headrest');
name(64,'@ front footwell|@ front footwell|@ rear seat cushion insert|@ rear seat cushion insert|Passenger dashboard|@ front door armrest|@ front door armrest|Center console lid|@ rear door armrest|@ rear door armrest|Rear center seat cushion|@ rear seat center bolster|@ rear seat center bolster|@ rear side padding|@ rear side padding|Center armrest base|@ door pillar lining|@ door pillar lining|Rear footwell floor mat|Rear armrest lid|Driver dashboard|Center seat bolster|@ rear seat inner bolster|@ rear seat inner bolster|@ rear seat outer cushion|@ rear seat outer cushion|@ rear seat outer bolster|@ rear seat outer bolster');
name(92,'Main body shell|Lower body and sills|Sculpted hood|@ door surround|@ door surround|Rear liftgate|@ rear door skin|@ rear door skin|Right front door skin|Rear fascia panel|Left front door lower panel|@ front door lower hinge|@ front door lower hinge|Right front door lower panel|Liftgate inner panel|@ front door upper hinge|@ front door upper hinge|@ side mirror cap|@ side mirror cap|@ rear door hinge|@ rear door hinge|Right front door inner panel|@ hood hinge|@ hood hinge|@ front door panel|@ front door panel|Right hood bracket');
name(119,'@ rear wheel rim|@ front wheel rim|@ rear wheel rim|@ front wheel rim|@ front wheel spoke|@ rear wheel spoke|@ front wheel spoke|@ rear wheel spoke');
name(127,'Rear window|Panoramic roof glass|Windshield|@ front door window|@ front door window|@ quarter window|@ quarter window|@ rear door window|@ rear door window|Headliner and pillars|Passenger sun visor|@ rear seat side trim|@ rear seat side trim|Passenger cabin lining');
name(141,'@ front seat base|@ front seat base|@ rear door frame|@ rear door frame|@ front door frame|@ front door frame|Driver footwell trim|Rear valance insert|@ front seat rear shell|@ front seat rear shell|Left front door pocket|@ rear window surround|@ rear window surround|Liftgate lining|Right front door pocket|Right front door hinge trim|Front fascia lining|Right headlight housing|@ rear door liner|@ rear door liner|@ rear door hinge trim|@ rear door hinge trim|Passenger dash trim|Rear armrest insert|Center console recess|Console tunnel|@ sill trim|@ sill trim|@ front door liner|@ front door liner|@ liftgate side trim|@ liftgate side trim|Right door seals|Rearview mirror mount|Center display base|@ rear lamp housing|@ rear lamp housing|@ front wheel well|@ front wheel well|Rearview mirror');
name(181,'@ rear bumper insert|@ rear bumper insert|Left rear door pocket|Right rear door pocket|Passenger seat rail trim|Console base|Driver controls and column|Left door seals|Dashboard top|Rear center seat trim|@ rear lip trim|@ rear lip trim|Left rear pillar trim|@ side mirror mount|@ side mirror mount|@ rear door edge|@ rear door edge|Liftgate window trim|Left taillight frame|Right taillight frame');
name(201,'Front splitter|Rear diffuser|Roof and windshield surround|@ front window sill|@ front window sill|Left taillight insert|Display and steering yoke bezel|@ window surround|@ window surround|Front intake trim|@ lower front fascia|@ lower front fascia|Underbody trim|@ front fender trim|@ front fender trim|Rear garnish insert|Tailgate center trim|Rear cabin surround|Left rear side trim|Charge port trim|@ mirror glass|@ mirror glass|Tailgate applique|@ rear lamp trim|@ rear lamp trim|Rear undertray');
name(227,'Console recess seam|Center console stitching|Rear armrest seam|@ front door upper stitching|@ front door upper stitching|Liftgate edge detail|Dashboard stitching|@ rear door upper stitching|@ rear door upper stitching|@ rear brake disc|@ front brake disc|@ rear brake disc|@ front brake disc|Hood liner|Left wheel arch liner|Left rear wheel hub|Right wheel arch liner|Right rear wheel hub|Front trunk lining|Windshield cowl');
name(247,'@ taillight lens|@ taillight lens|@ front headlight lens|@ front headlight lens|@ headlight inner lens|@ headlight inner lens|@ front corner light|@ front corner light|@ lower driving light|@ lower driving light');
name(257,'@ rear brake rotor face|@ front brake rotor face|@ front brake rotor face|@ rear brake rotor face|@ front brake assembly|@ rear brake assembly|@ front brake assembly|@ rear brake assembly');
name(265,'Steering yoke and driver trim|Liftgate upholstery|@ cargo area trim|@ cargo area trim|Rear seat upholstery|Upper cabin trim|Dashboard padding|@ seat and console side|@ seat and console side|@ center pillar padding|@ center pillar padding|@ rear door padding|@ rear door padding|@ rear door handle trim|@ rear door handle trim|@ front door padding|@ front door padding|Steering yoke hub|Left front door upper padding|@ rear door upper padding|@ rear door upper padding|Rear brake light assembly|@ front door speaker|@ front door speaker|@ rear door speaker|@ rear door speaker|Dashboard speaker grille|@ pillar speaker grille|@ pillar speaker grille|@ rear tire|@ rear tire|@ front tire|@ front tire');

const families = [
 [/hood|front trunk/i,'bonnet frunk front trunk', 'The hood covers the front storage compartment. The panel lifts from the edge near the headlights.'],
 [/liftgate|tailgate|cargo/i,'hatch trunk boot tailgate liftgate rear cargo','The rear hatch lifts with the glass to give access to the cargo area. Its seams follow the roof and rear lamps.'],
 [/mirror/i,'mirrors wing side view rearview', 'The mirror gives a view behind the vehicle. The exterior housings pivot toward the side windows when folded.'],
 [/window|windshield|roof glass/i,'glazing windows glass','The glass follows the passenger compartment. The frameless door panes lower into the doors while the roof stays fixed.'],
 [/headlight|front turn signal|front lighting|driving light|corner light/i,'headlights headlamp headlamps lamps headlight light indicator','The front lighting assembly combines a clear cover, turn signal and inner optics. Separate the layers to see how they nest.'],
 [/taillight|rear lamp|rear light|brake light|reflector/i,'taillights tail light rear lamps stop light lights','The red lighting surfaces span the body and liftgate. The brake light signals slowing, while reflectors return light from other vehicles.'],
 [/speaker/i,'audio speakers sound grille','Speaker grilles protect the drivers and let sound pass through the surrounding cabin trim.'],
 [/door/i,'doors side panel','The door combines a painted outer skin with a window, inner frame and cabin trim. Its front edge swings on hinges.'],
 [/yoke|driver controls/i,'steering wheel yoke steering column controls','The driver turns the yoke to steer the front wheels. Some controls and trim share a single surface in this model.'],
 [/display|touchscreen|instrument/i,'screen monitor dashboard display','The instrument cluster sits ahead of the driver. The center display puts navigation and vehicle controls within reach of both front occupants.'],
 [/seat|headrest/i,'seats chair cushion upholstery backrest','The seat combines a supporting base with a shaped cushion, backrest and head restraint. Separate surfaces define the bolsters and upholstery.'],
 [/console|armrest|tunnel/i,'center console storage armrest','The center console runs between the front seats and combines storage areas with a padded armrest.'],
 [/dashboard|dash /i,'dashboard dash instrument panel','The dashboard spans the cabin below the windshield, supporting the displays and framing the ventilation outlets.'],
 [/footwell|pedal|floor/i,'floor pedals carpet footwell','The footwell is the space below the dashboard. The driver uses the brake and accelerator pedals here.'],
 [/tire/i,'tires tyre tyres rubber wheels','The tire surrounds the wheel rim. Its tread is the contact surface between the car and the road.'],
 [/brake|rotor/i,'brakes rotor disc disk caliper wheels','The disc rotates with the wheel. Pads clamp against it to slow the wheel by friction. Regenerative braking uses the motors instead.'],
 [/wheel rim|spoke|wheel hub/i,'wheels rims alloy hub','The wheel supports the tire and connects it to the hub. The brake disc is visible through the spokes.'],
 [/shell|body|sill/i,'frame bodywork chassis body shell','The body surrounds the passenger compartment. The sills run below the doors between the wheel arches.'],
 [/splitter|diffuser|fascia|valance|bumper|undertray/i,'bumper aero air lower trim','These surfaces shape the lower edge of the vehicle where air flows around the body and under the floor.']
];
const specific = {
 3:['touchscreen touch screen infotainment','This is the center display. In the driver’s seat you can try the simulated navigation, climate and charging controls.'],
 6:['speedometer gauges cluster','The display behind the yoke shows speed and vehicle status in the cabin simulation.'],
 23:['accelerator brake pedal','The pedal surfaces sit below the steering column in the driver’s footwell.'],
 128:['panorama panoramic sunroof','The fixed tinted glass spans the cabin. Its shallow curve continues the line of the windshield toward the rear window.'],
 129:['windscreen front glass windshield','The sloped front windshield joins the hood line to the roof, giving the driver a forward view.'],
 249:['left lamp lens','This curved outer lens sits between the hood and the left front bumper. The inner light surfaces sit just behind it.'],
 250:['right lamp lens','This curved outer lens sits between the hood and the right front bumper. The inner light surfaces sit just behind it.']
};
const clean = s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
export function describe(part){
 const id=part.id+1;
 const side=part.center.x>0?'Left':'Right';
 const name=names.get(id)?.replace('@',side) || part.name;
 if((id>=257&&id<=264)||id===242||id===244||id>=294&&id<=297)part.group='Wheels';
 if(id===31||id===32)part.group='Lighting';
 const family=families.find(([pattern])=>pattern.test(name));
 const extra=specific[id];
 part.name=name;
 part.label=name+' · '+String(id).padStart(3,'0');
 part.description=part.description || extra?.[1] || family?.[2];
 const alias=[
   family?.[1],extra?.[0],id===129?'windscreen':null,part.group==='Battery'?'pack high voltage hv battery':null,
   /glass|window/i.test(name)?'glass glazing window':null,
   /door/i.test(name)?'door doors':null,
   /seam|stitch/.test(name)?'stitching thread upholstery':null,
   /front seat/.test(name)?(side==='Left'?'driver':'passenger'):null,
   /lamp|light|signal/.test(name)?'lamp light':null,
   /left|right/i.test(name)?(side==='Left'?'driver side':'passenger side'):null
 ];
 part.terms=clean([part.label,part.group,...alias].join(' '));
}
// Prefer the visible assembly over fasteners, seams and trim on a broad
// search. An exact label or piece number still wins, and every matching
// subcomponent remains available. Numbers follow the public parts board.
const principal=[
 [/\bdoors?\b/,[116,100,99,98,117,95,96]],
 [/\b(seats?|chairs?)\b/,[51,50,54,55,56,57,58,59]],
 [/\b(headlights?|headlamps?|head lights?)\b/,[249,250]],
 [/\b(yoke|steering)\b/,[265,282]],
 [/\b(hatch|tailgate|liftgate|boot|trunk)\b/,[97]],
 [/\b(hood|bonnet|frunk)\b/,[94]],
 [/\bmirrors?\b/,[221,222,180,109,110]],
 [/\b(windshield|windscreen)\b/,[129]],
 [/\b(roof|sunroof)\b/,[128]]
];
export function findParts(parts,query){
 const normalized=clean(query.replace(/['’]s\b/gi,''));
 if(!normalized)return parts;
 const words=normalized.split(' ');
 const order=principal.find(([test])=>test.test(normalized))?.[1]||[];
 const score=p=>{
  const label=clean(p.name);
  if(label===normalized||String(p.id+1)===normalized)return -2;
  const rank=order.indexOf(p.id+1);
  if(rank>=0)return rank;
  return order.length+(label.includes(normalized)?0:1);
 };
 return parts.filter(p=>words.every(w=>p.terms.includes(w))||String(p.id+1)===normalized)
  .map(p=>({p,rank:score(p)})).sort((a,b)=>a.rank-b.rank||a.p.id-b.p.id).map(entry=>entry.p);
}
export function inSystem(p,state){
 return (state.system==='all'||p.group===state.system)&&(!state.cabin||!['Body','Glass'].includes(p.group));
}
export const systems={Body:'Body & paint',Glass:'Glass & glazing',Wheels:'Wheels & brakes',Battery:'Battery · schematic',Cabin:'Cabin & controls',Lighting:'Lighting',Trim:'Trim & details'};
