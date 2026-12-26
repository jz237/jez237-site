// The road wheels turn about their own origin. Parked ones share a
// static body batch. Resolve the two coordinate systems before reading
// the raised type or the circumferential sipes, never from screen UV.
export const sidewall=`
#ifdef USE_MAP
 vec2 rim=bodyPoint.yz;
 if(vFinish>3.5)rim-=vec2(.366,sign(rim.y)*1.447);
 float rubber=length(rim);
 float angle=atan(-sign(bodyPoint.x)*rim.y,rim.x);
 float crossway=abs(bodyPoint.x)-.798;
 vec3 pos=cameraPosition-(vec4(vViewPosition,0.)*viewMatrix).xyz;
 float mm=max(.00016,max(fwidth(rim.x),fwidth(rim.y)));
 float nearRoll=1.-smoothstep(.001,.0055,mm);
 float seen=1.-smoothstep(.003,.022,mm);
 float width=min(.01,mm*.68+.00042);
 float band=smoothstep(.231-width,.231+width,rubber)*(1.-smoothstep(.306-width,.306+width,rubber));
 float outer=smoothstep(.006,.069,crossway);
 float milk=band*step(.5,mod(floor(vFinish+.5),2.))*outer;
 float narrow=1.-smoothstep(.001,.004,abs(rubber-.283));
 vec3 light=outgoingLight/max(diffuseColor.rgb,vec3(.002));
 float welt=min(abs(rubber-.2245),abs(rubber-.313));
 float roll=(1.-smoothstep(.0,.0019,welt))-.68*(1.-smoothstep(.0,.0018,abs(welt-.002)));
 vec3 shoe=mix(outgoingLight,light*vec3(.633,.554,.434),milk);
 shoe+=light*.017*outer*seen*(roll+.32*narrow);
 float roundness=1.-smoothstep(.041,.079,abs(crossway));
 // Zig-zag ribs travel around the rubber; soften to the average at a distance.
 float repeatBlock=angle*8.9126768;
 float saw=abs(fract(repeatBlock)-.5);
 float seam=abs(fract((crossway+saw*.018)*42.)-.5)*.02381;
 float pattern=1.-smoothstep(.00044,.0022+min(.0021,mm),seam);
 float ridge=1.-smoothstep(.00034,.001,abs(seam-.00228));
 float scar=(1.-smoothstep(.028,.093,abs(fract(repeatBlock+crossway*3.41)-.5)));
 float edge=smoothstep(.032,.061,abs(crossway))*(1.-smoothstep(.072,.082,abs(crossway)));
 float marks=smoothstep(.327,.344,rubber)*(scar*edge+pattern*roundness);
 shoe*=1.-nearRoll*min(.73,marks*.65);
 shoe+=vec3(.016,.016,.016)*roundness*nearRoll*ridge;
 if(outer*seen>.001&&rubber>.31&&rubber<.349){
  float badge=floor(angle*.63661977+.5);
  float x=(angle-badge*1.5707963)/.67+.5;
  float y=clamp(.5-(rubber-.329)*25.,.08,.92);
  vec2 uv=vec2(1495.+264.*clamp(x,.04,.96),1024.-680.-83.*(mod(badge,4.)+y));
  float ink=texture2D(map,uv/vec2(2048.,1024.)).r;
  float form=clamp((ink-.058)*6.,-.48,2.7);
  shoe+=form*seen*vec3(.026,.024,.019);
 }
 if(seen>.001){
  vec3 grain=texture2D(coachSkin,(rim+vec2(crossway*.4,-crossway))*2.51).rgb-vec3(.5);
  float dust=smoothstep(-.02,.287,grain.b);
  vec3 bloom=vec3(.012,.011,.009)*(1.-milk);
  shoe+=light*seen*(bloom+grain.r*.047*(1.-milk)+dust*vec3(.019,.012,.008));
  shoe*=1.+seen*(grain.r*.46-.13*dust*milk);
 }
 float height=pos.y;
 float crown=1.-smoothstep(.46,.785,height);
 float contact=smoothstep(-.015,.153,height);
 float well=(.463+.537*crown)*(.24+.76*contact);
 outgoingLight=shoe*well;
#endif
`;
