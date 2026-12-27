// The optical centre and sensor corners remain fixed. Output-to-ray
// coordinates are also used by picking; the inverse is for thin whiskers
// and projected markers. Coordinates are in NDC throughout.
export function rayAt(v){
  const f=.9868+.0066*(v.x*v.x+v.y*v.y);
  v.x*=f;v.y*=f;return v;
}
export function onFilm(v){
  const x=v.x,y=v.y;
  for(let i=0;i<3;i++){
    const f=.9868+.0066*(v.x*v.x+v.y*v.y);
    v.x=x/f;v.y=y/f;
  }
  return v;
}
export const curvature=`
vec2 plateRay(vec2 p){return p*(.9868+.0066*dot(p,p));}
vec2 plateMark(vec2 p){
  vec2 q=p;
  for(int i=0;i<3;i++)q=p/(.9868+.0066*dot(q,q));
  return q;
}
`;
