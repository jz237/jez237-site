// Scattering only along the lit shafts. In each capture the motes have a
// rest position and a deterministic response to the moving solid field.
import {clouds,rng,T} from './atelier.js?v=70'
import {mechanism} from './escapology.js?v=70'
export function eddies(scene,u,bench=false){
 const R=rng(bench?228:118)
 const drive=new T.Vector4()
 const dust=clouds(scene,{...u,spool:{value:drive}},bench?4910:7640,(add,i)=>{
  if(bench){
   const x=i%3?1.08+(i%2?1:-1)*(.51+(R()-.5)*.49):(R()-.5)*3.9
   add(x,.49-R()**1.5*7.24,(R()-.39)*1.7,i%4?0xe9a556:0x8fefff,.21+.94*R(),.003+.014*R()**3,R())
  }else{
   let r0=2.55+R()*6,a=6.283*R()
   add(Math.cos(a)*r0,Math.sin(a)*r0,(R()-.38)*5.8,i%7?0xffca80:0x82ddfc,R()*.66+.14,.012+.026*R()**3,R())
  }
 },bench?`
 vec2 delta=p.xy-vec2(1.08,0.);
 float dist=length(delta);
 float pull=exp(-3.4*abs(dist-1.1)-4.*abs(p.z-.31));
 // Entrained flow at the pinion and near the straight return of the chain.
 p.xy=vec2(1.08,0.)+rot(-pull*.31*spool.x)*delta;
 float bank=abs(p.x-1.08);
 float nearChain=exp(-6.2*abs(bank-.53)-4.*abs(p.z-.55))*ramp(-4.,-3.,p.y)*ramp(.3,-.3,p.y);
 p.y+=nearChain*sign(p.x-1.08)*.71*sin(spool.x*.53+seed);
 float push=exp(-3.*abs(p.y-spool.y))*ramp(.4,1.2,p.x)*exp(-abs(p.z+.27)*1.8);
 p.xy+=vec2(.46*sign(p.x-1.08),.37)*push*spool.z;
 float strike=clamp(t-12.,0.,2.);
 p.xy+=.48*strike*exp(-2.*length(position))*vec2(sin(29.*seed),cos(27.*seed));
 p.z+=.21*push+.067*sin(t*.47+seed*21.);
 p.y+=.086*sin(t*.3+seed*18.);
 p.x+=.094*cos(t*.24+seed*26.);
 float beam=exp(-2.*abs(.33*p.y+p.x+.41*sin(t*.28)));
 b*=.05+beam*.54+.72*pull+.61*nearChain+.53*push;
 `:`
 float R=length(position.xy);
 float bank=exp(-1.45*abs(R-4.07)-1.16*abs(p.z-.59));
 float intake=ramp(-.6,1.4,spool.y)*ramp(12.,7.,spool.y);
 float thrust=ramp(8.,12.,spool.y)*ramp(22.,13.,spool.y);
 p.xy*=rot(.23*bank*sin(t*.73+seed*2.)+.1*t*(.2+bank*.56));
 p.z+=.26*sin(t*.63+seed*18.)+.38*bank*intake+1.47*thrust*seed;
 p.xy+=bank*thrust*normalize(p.xy)*(.58+seed);
 float beam=exp(-1.5*abs(.45*p.y+p.x+(1.6+1.28*sin(t*.31))));
 b*=(.07+beam*.84+.23*bank+.36*intake)*ramp(29.,21.,spool.y);
 `)
 dust.material.vertexShader='uniform vec4 spool;\n'+dust.material.vertexShader
 return s=>{
  if(bench){
   const m=mechanism(s);drive.set(m.output,-6.11+m.h,m.velocity,m.lash)
  }else{drive.y=s;dust.visible=s<29}
 }
}
