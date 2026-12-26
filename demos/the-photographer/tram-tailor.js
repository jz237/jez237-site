// Heights are measured from the floor of the coach, not the rails.
// The drape of a skirt or the trouser crease continues under the seat
// ahead; the passenger leans only above the lap.
import * as T from 'three';
import {hide,wood,wool,drape,PI,h} from './tram-shapes.js';
const suits=[0x20293b,0x843044,0x725840,0x537095,0xb0704a,0x172231,0x68594b,0x1b2537,0x9d795c];
const skirt=[false,true,false,true,true,false,false,true,false];
const fold=[0,-.025,.047,.068,-.027,0,-.061,.098,.048];
const shape=new T.SphereGeometry(1,14,9);
const pump=drape([
 [0,.037,.107,0,.035,.33],[.011,.045,.119,0,.039,.68],
 [.023,.044,.12,0,.039],[.043,.041,.113,0,.036],[.062,.035,.081,0,.017],
 [.083,.034,.055,0,-.005],[.079,.022,.039,0,-.004,.28]
]);
const shoe=drape([
 [0,.051,.146,0,.044,.23],[.013,.053,.154,0,.048,.51],
 [.021,.05,.151,0,.049,1.12],[.039,.05,.141,0,.051],
 [.058,.046,.13,0,.045],[.082,.044,.088,0,.012],[.112,.044,.062,0,-.017,.71],
 [.109,.037,.048,0,-.017,.4]
],16);
const pants=drape([
 [0,.065,.074,0,0,.31],[.006,.072,.076,0,0,.984],
 [.022,.071,.076,0,0,.86],[.025,.065,.07,0,0,.69],[.033,.073,.076,0,0,.97],
 [.077,.068,.074,0,.016,.74],[.15,.069,.078,0,.023,.92],
 [.212,.076,.08,0,.039,.82],[.264,.087,.094,0,.051],
 [.307,.089,.091,0,.042,1.22],[.345,.075,.088,0,.041,.82],
 [.377,.043,.046,0,.036],[.389,.005,.008,0,.034]
],14,.713);
const stocking=drape([
 [0,.024,.03],[.066,.027,.035,0,.012],
 [.149,.041,.045,0,.021],[.181,.044,.047,0,.022],
 [.193,.043,.047,0,.027,.68]
]);
const pleat=drape([
 [0,.208,.136,0,.325,.263],[.005,.211,.137,0,.325,.734],
 [.016,.211,.136,0,.326,.912],[.061,.201,.129,0,.331],
 [.098,.203,.147,0,.32,1.08],[.152,.204,.207,0,.266],
 [.208,.207,.239,0,.215],[ .259,.203,.211,0,.227,1.11],
 [.282,.19,.211,0,.19,.87],[.291,.126,.174,0,.179,.781],
 [.288,.014,.018,0,.193,.56]
],22,1.147);

export function hem(b,sitters){
 for(const [x,y,z,d,i] of sitters){
  const lady=skirt[i],pilot=i===0||i===5;
  const tone=suits[i],sway=fold[i],u=pilot?.931:.848;
  const dir=d<0?PI:0;
  if(lady)b.add(pleat,x,1.027,z,1,1,1,tone,null,[0,dir+d*sway*1.986,0],wool);
  for(const s of [-1,1]){
   const a=x+s*(lady?.067:.097),k=a+s*(lady?.01:.017)+(lady?.63:1)*sway;
   const l=z+d*(pilot?.232:lady?.299:.339);
   const toe=dir+d*(.141*s+sway*1.621);
   const leather=lady?i===3?0x313344:0x411f21:i===2?0x42291e:0x28201c;
   b.add(lady?pump:shoe,k,u,l,1,1,1,leather,null,[0,toe,0],hide);
   if(lady){
    b.add(stocking,k,.904,l,1,1,1,i===4?0x996044:0xc38e67,null,[0,toe,0],wool)
   }else{
    b.add(shape,(a+k)*.5,y+.047,z+d*(pilot?.124:.182),
     .097,.109,pilot?.211:.269,tone,null,[-.059*d,d*sway*2.031,0],wool);
    b.add(pants,k,u+.052,l,1,1,1,tone,null,[0,toe,0],wool)
   }
   if(pilot){
    b.add(shape,k,.899,l,.082,.033,.137,0x322816,null,null,wood);
    b.add(shape,k,.859,l,.039,.058,.053,0x392f24,null,null,wood)
   }
  }
 }
}
