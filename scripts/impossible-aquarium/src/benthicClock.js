import {TAU} from './base.js';
export const clamTime=174.16,passTime=621.26,interval=43.6;
// The heading and both finite-difference velocity samples use the
// same orbit. Its centreline crosses the ray from mantle to sun.
export function overhang(p,light,e){
 const a=(e-passTime)*TAU/interval;
 const turn=1-Math.cos(a),s=Math.sin(a);
 p.copy(light);
 p.x+=1.721*s+.317*Math.sin(2*a)+.957*turn;
 p.z+=1.379*turn+.119*s;
 p.y+=.897*turn+.141*s+.084*Math.sin(3*a);
 return p;
}
