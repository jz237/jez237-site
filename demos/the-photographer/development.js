// Local waves travel through the negative. Their deposited color depends
// on *which* object was found, not just the distance from the first clue.
export const bath=`
 float fade=1.-restored;
 float deposit=0.,ring=0.,windowLight=0.;
 if(macro<.999){
  vec2 st=p.xz;
  float bloom=clouds(st*.44+vec2(14.,3.))*2.55;
  for(int i=0;i<5;i++){
   float strength=heal[i];
   if(strength>0.){
    float d=length((st-origin[i])*vec2(.85,1.))+bloom+.41*max(0.,p.y-2.);
    float spread=(i==0?14.:16.5)*strength-d;
    float wet=smoothstep(-3.,2.3,spread)*smoothstep(0.,.18,strength);
    float flash=smoothstep(-2.45,-.4,spread)*(1.-smoothstep(-.4,1.3,spread));
    ring+=flash*(1.-smoothstep(.73,1.,strength));
    if(i==0)windowLight=wet;
    deposit=max(deposit,(i==0?.061:i==1?.136:i==2?.308:i==3?.62:.45)*wet);
   }
  }
 }
`;
export const dyes=`
 float glass=heal[0],silk=heal[1],people=heal[2],paintwork=heal[3],morning=heal[4];
 float life=1.-macro,finish=smoothstep(.80,1.,restored);
 float x=abs(p.x),y=p.y;
 float foot=smoothstep(.08,.32,y)*(1.-smoothstep(2.05,2.8,y));
 float walk=foot*smoothstep(6.15,6.7,x)*(1.-smoothstep(10.61,11.21,x));
 float road=smoothstep(.0,.47,y)*(1.-smoothstep(2.5,3.9,y))*(1.-smoothstep(5.65,6.72,x));
 float centre=1.-smoothstep(1.25,1.8,x);
 float wall=smoothstep(10.32,11.64,x)*(1.-smoothstep(19.,26.,y));
 float high=smoothstep(10.,35.,y)+.35*smoothstep(87.,163.,range);
 // Lift the silver, deepen the glass, but keep faces and brick monochrome.
 float shine=glass*life*(.48+.52*windowLight);
 float silverGrain=grey+.083*(grey-.48);
 vec3 chrome=vec3(silverGrain)*vec3(1.009,.999,.981);
 chrome+=vec3(.052,.048,.036)*smoothstep(.48,.97,grey);
 silver=mix(silver,chrome,shine*.79);
 float special=windowLight*smoothstep(10.5,11.4,x);
 silver+=vec3(.04,.043,.044)*special*(.3+grey);
 // Blue dye appears first behind the cleaner's glass. At this distance
 // the cotton collar, white hat and the sidewalk stay nearly silver.
 float windowBox=smoothstep(10.34,11.06,p.x)*(1.-smoothstep(1.93,3.48,abs(p.z+21.29)));
 float blue=smoothstep(.025,.147,grade.b-max(grade.r,grade.g));
 float thread=blue*windowBox*silk;
 float base=.021+.022*glass+.043*silk+.116*people+.196*paintwork+.133*morning;
 float alive=base+deposit*.76;
 // The first colored print is carried across the still-silver block.
 // These are marks in the exposure, not masks stuck to the screen.
 if(glass>0.){
  float dz=abs(p.z-packageAt.y);
  float man=abs(p.x-packageAt.x-.122);
  float woman=abs(p.x-packageAt.z+.092);
  float shape=length(max(vec2(min(man,woman)-.311,dz-.143),vec2(0.)));
  float cotton=(1.-smoothstep(.165,.297,shape))*smoothstep(-.004,.114,y)*(1.-smoothstep(2.,2.3,y));
  float dest=smoothstep(.46,1.64,packageAt.w);
  float red=1.-smoothstep(1.5,4.5,abs(p.z+9.49));
  float shop=1.-smoothstep(2.2,4.7,abs(p.z+6.27));
  float glasswork=smoothstep(10.51,11.25,x)*(1.-smoothstep(2.92,4.74,y));
  float door=glasswork*(p.x<0.?shop*windowLight*.82:red*dest*.91);
  alive=max(alive,max(cotton,door)*smoothstep(.19,.863,glass));
 }
 alive=max(alive,thread*1.078);
 alive=max(alive,walk*people*(.87+.08*paintwork));
 alive=max(alive,road*mix(paintwork,morning,centre)*.942);
 alive=max(alive,wall*paintwork*(.62+.155*people));
 alive=max(alive,min(1.,high)*morning*(.56+.27*paintwork));
 alive=life*mix(clamp(alive,0.,1.),1.,finish);
 vec3 col=mix(silver,grade,alive);
 col+=vec3(.016,.061,.089)*thread*life*(1.-finish);
`;
