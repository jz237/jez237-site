// Accumulate the original centre, four inner and four outer samples
// in order. Keep the sum in float until the final scene target.
uniform sampler2D uFirstSum,uFive,uNine;
uniform int uRow;
layout(location=0) out vec4 color;
void main(){
  ivec2 p=ivec2(gl_FragCoord.xy)-ivec2(0,uRow);
  vec4 sum=texelFetch(uFirstSum,p,0);
  if(sum.w>1.){
    p*=2;
    sum.rgb+=texelFetch(uFive,p,0).rgb;
    sum.rgb+=texelFetch(uFive,p+ivec2(1,0),0).rgb;
    sum.rgb+=texelFetch(uFive,p+ivec2(0,1),0).rgb;
    sum.rgb+=texelFetch(uFive,p+ivec2(1),0).rgb;
    if(sum.w>5.){
      sum.rgb+=texelFetch(uNine,p,0).rgb;
      sum.rgb+=texelFetch(uNine,p+ivec2(1,0),0).rgb;
      sum.rgb+=texelFetch(uNine,p+ivec2(0,1),0).rgb;
      sum.rgb+=texelFetch(uNine,p+ivec2(1),0).rgb;
    }
  }
  vec3 col=sum.rgb/sum.w;
  color=vec4(clamp(col,0.,20000.),1.);
}
