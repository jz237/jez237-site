// The lost WebGL context owns the old native names. On restoration r181
// builds fresh caches, but a still-live texture (e.g. the pavement) can
// retain its old dispose hook. The next resolution change would then try
// to delete both generations of texture from the new context.
//
// Only this game's private Three objects go through here. One renderer,
// no app-level 'dispose' subscriptions. The pinned EventDispatcher exposes
// no public iterator; use its table for enumeration, the public API for
// removal. Never patch a prototype or skip normal disposal on a live GPU.
// A uniform bound during shader compilation rather than on the material.
const extra=new WeakMap();
export function sampledBy(material,uniform){extra.set(material,uniform)}
export function unbind(...roots){
 const seen=new Set();
 function visit(o){
  if(!o||typeof o!=='object'||seen.has(o))return;
  seen.add(o);
  if(Array.isArray(o)){for(const v of o)visit(v);return}
  const old=o._listeners?.dispose;
  if(old)for(const callback of old.slice())o.removeEventListener('dispose',callback);
  if(o.isObject3D){
   visit(o.material);visit(o.geometry);visit(o.customDepthMaterial);
   visit(o.shadow?.map);visit(o.shadow?.mapPass);
   for(const n of o.children)visit(n)
  }else if(o.isMaterial){
   visit(extra.get(o)?.value);
   for(const key in o)if(o[key]?.isTexture)visit(o[key]);
   for(const k in o.uniforms)visit(o.uniforms[k].value)
  }else if(o.isTexture)visit(o.renderTarget);
  else if(o.isRenderTarget){visit(o.textures);visit(o.depthTexture)}
 }
 for(const resource of roots)visit(resource)
}
