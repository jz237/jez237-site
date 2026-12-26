import {film} from './filming';
import {dish,hide,sand} from './places';

film([
  {name:'basking on the ledge',seconds:30,seed:3},
  {name:'on open sand',from:sand(-.1,.2),heading:1,seconds:60,seed:4},
  {name:'on a phone',from:sand(.2,.3),heading:2.5,seconds:40,seed:5,aspect:390/844},
  {name:'in the hide',from:hide(0,.05),heading:-Math.PI/2,seconds:32,seed:6},
  {name:'asleep in the hide',from:hide(0,.05),heading:Math.PI/2,seconds:32,seed:7,ready:a=>a.b.setMode('sleep','Asleep')},
  {name:'beside the dish',from:dish(.17,-.02),heading:Math.PI,seconds:36,seed:12},
]);
