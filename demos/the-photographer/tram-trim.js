// No. 17. Cabinet work only needed when the vehicle is near enough
// to look inside. Coordinates are local, so highlights follow the ride.
import * as T from 'three';
import {canopy} from './tram-canopy.js';
import {apparatus} from './tram-console.js';
import {journal,operation} from './levers.js';
import {motormen} from './motormen.js';
import {hem} from './tram-tailor.js';
import {Batch,basic} from './batch.js';

import {wood,hide,wool,steps,h,PI,box,cushion,drape} from './tram-shapes.js';

function varnish(map,fade,gears){
 const m=basic(map,{side:T.DoubleSide});
 m.onBeforeCompile=s=>{
  s.uniforms.fade=fade;
  const decl='varying vec3 localN,station,fromHere;\n';
  s.uniforms.controller=gears;
  s.vertexShader='attribute float lever;uniform vec3 controller;\n'+decl+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   localN=normal;
   ${operation}
   station=transformed;
   fromHere=cameraPosition-(modelMatrix*vec4(transformed,1.)).xyz;`);
  s.fragmentShader='uniform float fade;'+decl+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(fade<.999&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>fade)discard;
   vec3 n=normalize(localN);
   vec3 eye=normalize(fromHere);
   if(dot(n,eye)<0.)n=-n;
   float glancing=pow(clamp(1.-dot(eye,n),0.,1.),3.);
   float top=clamp(.53+.47*n.y,0.,1.);
   vec3 p=station;
   float up=smoothstep(.81,1.99,p.y);
   float aisle=1.-smoothstep(.319,.87,abs(p.x));
   vec3 r=reflect(-eye,n);
   float gloss=mix(.25,.83,step(.5,vMapUv.y));
   float across=pow(max(0.,abs(r.x)),6.)+pow(abs(r.z),15.)*smoothstep(3.38,5.,abs(p.z));
   float sky=pow(max(0.,.57+.42*r.y),3.);
   float light=.19+.77*top+.51*up+.25*aisle+.175*n.z;
   float foot=1.-smoothstep(.9,1.24,p.y);
   outgoingLight*=light*mix(vec3(1.,.92,.81),vec3(.97,.974,.967),up);
   outgoingLight+=vec3(.55,.441,.335)*(.116*across+.085*sky+.101*glancing)*gloss*(.71+.29*up);
   outgoingLight*=1.-.35*foot*(1.-aisle);
   // Follow the same (-38,52,-28) sun vector back through the sash
   // and across to the opposite roof. From inside the moving car the
   // window stays put, but the Palace shadow slides across the seats.
   vec2 ray=vec2(52.,-28.)/38.;
   float dx=max(0.,1.171+p.x);
   vec2 pane=p.yz+ray*dx;
   float acrossRail=abs(fract(pane.y/.96+.5)-.5);
   float rail=1.-smoothstep(.367,.435,acrossRail);
   rail*=1.-smoothstep(4.171,4.32,abs(pane.y));
   float slot=smoothstep(1.575,1.637,pane.x)*(1.-smoothstep(2.225,2.33,pane.x));
   slot+=.69*smoothstep(2.353,2.417,pane.x)*(1.-smoothstep(2.497,2.581,pane.x));
   vec2 roof=p.yz+ray*(11.182+p.x);
   float along=-roof.y-(cameraPosition.z-fromHere.z-p.z);
   float palace=smoothstep(15.1,16.9,along)*(1.-smoothstep(31.1,32.9,along));
   float tall=mix(22.54,mix(12.9,17.12,palace),smoothstep(-.72,.72,along));
   float high=smoothstep(tall-.39,tall+.38,roof.x);
   float sun=rail*slot*high*max(0.,dot(n,normalize(vec3(-1.,ray))));
   float ribs=1.-smoothstep(.039,.191,abs(mod(abs(p.z)-.2,.947)-.409));
   float contact=1.-smoothstep(.89,1.061,p.y);
   float base=1.-.34*ribs*smoothstep(.18,.61,abs(p.x))*contact;
   outgoingLight*=base*vec3(.931,.956,.962)*(1.-.148*palace);
   outgoingLight+=sun*diffuseColor.rgb*vec3(.772,.562,.399);
   outgoingLight+=sun*gloss*vec3(.041,.032,.019);
   if(vMapUv.x>1.5){
    // Nickel, brass and dark japanned fittings. The lamp shades and
    // vertical divisions of the opposite sash move over the turned edge.
    vec3 shell=vColor.rgb;
    vec2 sideDir=r.yz/max(.025,abs(r.x));
    vec2 sash=p.yz+sideDir*(1.174-sign(r.x)*p.x);
    float windows=smoothstep(1.43,1.61,sash.x)*(1.-smoothstep(2.236,2.347,sash.x));
    float bars=abs(fract(sash.y*1.043+.5)-.5);
    float glimpse=smoothstep(.014,.31,abs(r.x))*windows*(1.-smoothstep(.402,.462,bars));
    float amber=pow(max(0.,dot(r,normalize(vec3(-.266,.751,-.377)))),12.);
    float rim=pow(max(0.,dot(r,normalize(vec3(.727,.527,.33)))),19.);
    float gleam=.137+.237*across+.45*top+.69*glimpse+.97*amber+.67*rim;
    outgoingLight=shell*(gleam+.13*sun)+vec3(1.,.86,.71)*(.184*glancing+.093*glimpse+.182*amber);
   }
   #include <opaque_fragment>`)
 };
 return m
}

export function finishTram(tram,map,dispatch,cards,notices){
 const gears={value:new T.Vector3(0,0,-1)};
 const b=new Batch(varnish(map,tram.userData.fade,gears));
 const levers=journal(b);
 // Oak treads over the central runner. Stagger the wear on the boards.
 for(let i=0;i<8;i++){
  b.plane(0,.861,1.27*(i-3.5),.782,1.27,0xab9478,null,[-h,0,i%2?Math.PI:0],steps)
 }
 for(const d of [-1,1]){
  b.plane(.763*d,.842,0,.733,8.32,0xa58868,null,[-h,0,0],wood);
 }
 benches(b);
 hem(b,tram.userData.sitters);
 motormen(b,levers);
 apparatus(b,dispatch,tram.userData.fade,tram.userData.sitters,notices);
 canopy(b,cards,tram.userData.fade);
 const trim=b.flush(tram,false);
 levers.bind(trim);
 tram.userData.controls=gears;
 trim.name='Joinery and upholstery';
 trim.userData.section=near=>{trim.visible=near}
}

function benches(b){
 const pad=cushion(.721,.441,.139,.052),squab=cushion(.697,.459,.101,.063);
 const panel=cushion(.73,.547,.103,.054,true);
 const arm=new T.CylinderGeometry(1,1,1,16,1);
 const brass=0xc49656;
 const uv=arm.attributes.uv;
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getY(i),uv.getX(i)*.391);
 for(const s of [-1,1]){
  const x=s*.776;
  for(let i=0;i<8;i++){
   const d=Math.sign(i-3.5),z=(i-3.5)*.947+.199*d;
   const ink=[0x81998b,0x80998e,0x7a9585,0x81a093][(i*3+(s+1))%4];
   const face=d===1?0:PI;
   // Keep the original woodwork inside. At longer focal distances
   // the shell remains even after the upholstery drops out.
   const pattern=[.512+.037*(i%2),.512+.031*(i%3),.44,(i%2?.341:.403)];
   const timber=[.009+.066*((i+3)%3),.513+.056*(i%4),.341,.283];
   b.add(pad,x,1.079,z,1,1,1,ink,null,[-h,0,face],pattern);
   b.add(panel,x,1.374,z-.194*d,1,1,1,0xb59377,null,[0,PI-face,0],timber);
   b.add(squab,x,1.396,z-.131*d,1,1,1,ink,null,[0,face,0],pattern);
   b.add(arm,x,1.646,z-.191*d,.046,.747,.046,0xba8558,null,[0,0,h],wood);
   b.add(arm,x-.345*s,1.646,z-.191*d,.048,.012,.048,brass,null,[0,0,h],wool);
   b.add(box,x,1.018,z,.704,.054,.413,0x946840,null,null,wood);
   // Pedestal plinth and shadow line around its foot.
   b.add(box,x,.862,z,.248,.03,.261,0x75604c,null,null,wood);
   b.add(box,x,.851,z,.266,.012,.279,0x342822,null,null,wood);
  }
  b.add(box,1.143*s,1.177,0,.044,.672,8.377,0x976641,null,null,wood);
  b.add(box,1.128*s,1.418,0,.066,.034,8.377,0xd19764,null,null,wood)
 }
}
