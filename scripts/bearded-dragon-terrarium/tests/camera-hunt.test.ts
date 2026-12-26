import {film} from './filming';
import {hide,ledge,sand} from './places';

film([
  {name:'hunting on the sand',from:sand(-.3,.3),heading:0,seconds:45,seed:8,ready:a=>a.b.startHunt(a.drop(sand(.35,.35)))},
  {name:'hunting towards the hide',from:sand(.1,.12),heading:.4,seconds:45,seed:9,ready:a=>a.b.startHunt(a.drop(hide(.02,.22)))},
  {name:'hunting down from the ledge',seconds:45,seed:10,ready:a=>a.b.startHunt(a.drop(ledge(.38,.24)))},
  {name:'hunting on a phone',from:sand(.3,.2),heading:Math.PI,seconds:45,seed:11,aspect:390/844,ready:a=>a.b.startHunt(a.drop(sand(-.2,.15)))},
  {name:'without moves',from:sand(.1,.25),heading:.5,seconds:45,seed:13,calm:true,ready:a=>a.b.startHunt(a.drop(sand(.5,.3)))},
]);
