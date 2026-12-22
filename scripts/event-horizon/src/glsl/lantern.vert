precision highp float;
in vec3 position,normal;
in float alloy;
uniform mat4 modelMatrix,viewMatrix,projectionMatrix;
out vec3 worldP,obj,objN;
flat out int id;
void main(){
  id=int(alloy+.5);
  obj=position;
  objN=normal;
  worldP=(modelMatrix*vec4(position,1.)).xyz;
  gl_Position=projectionMatrix*viewMatrix*vec4(worldP,1.);
}
