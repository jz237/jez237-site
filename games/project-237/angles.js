/* Secondary photographic setups for long reports. The original shot stays
   on the production log as the wide camera. A matching insert takes its place
   only in the listed feeds. The linked studio calls share their exact picture. */
window.Angles237={
  2:{90:'trolley',360:'plug',405:'steps',840:'break',1035:'plug',1350:'bobbin',1470:'steps',1740:'trolley'},
  4:{105:'wing',135:'wing',345:'plume',390:'plume',465:'plume',555:'reeds',855:'reeds',900:'wirebird',1065:'wirebird',1230:'reeds',1455:'reeds',1545:'wing',1605:'plume',1635:'wirebird'},
  6:{150:'radio',300:'bunks',375:'bunks',495:'lunch',525:'seat',630:'landing',750:'radio',810:'landing',930:'pier',1065:'passage',1080:'bunks',1140:'seat',1245:'fare',1260:'passage',1275:'seat',1335:'bunks',1545:'fare',1590:'pier',1635:'seat',1695:'landing'},
  11:{45:'lamphall',120:'bobbin',330:'lamphall',585:'spool',645:'spool',675:'bobbin',780:'spool',1050:'lamphall',1155:'lamphall',1260:'sauce',1335:'spool',1440:'sauce',1545:'bobbin',1635:'spool'},
  20:{1275:'plug',1515:'steps',1590:'plug'},
  237:{150:'sauce',390:'steps',555:'plug',1005:'spool',1185:'plug',1575:'steps',1740:'plug'}
};
// Illumination and pressure-printed labels must follow the physical lens too.
window.Lens237=function(a,key=a.cue.shot){
  if(a.insert||a.ending||a.calls||a.cue.kind!=='program'||key!==a.cue.shot)return key;
  return window.Angles237[a.ch]?.[a.cue.at]||key
};
// The same angle always gets the same take on the wall and on a recording.
// A visiting camera can have selective appointments without replacing the
// usual unmoving image between visits.
window.Take237=function(bank,key,a){
  const rack=bank[key];
  if(!rack)return null;
  if(key.startsWith('host')){
    if(a.cue.shot!==key||!a.cue.line||a.cue.kind==='id')return null;
    return rack.find(d=>d.voice===a.stamp)||null
  }
  if(!a.ending&&!a.insert&&!a.calls){
    const mark=a.ch+'_'+a.cue.at;
    const chosen=rack.find(d=>d.picks?.includes(mark));
    if(chosen)return chosen
  }
  return rack.find(d=>d.id===key)||null
};
