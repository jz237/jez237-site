// The first composer pass already draws all opaque surfaces and resolves
// them into the HDR color buffer. Keep its depth as a texture, then march
// the sky volume only as far as the nearest surface, including moving
// animals and leaves. Drawing the original box here requires no second
// render of the landscape or a depth prepass.
import { DepthTexture, Scene, UnsignedIntType } from 'three';

export function depthLight(ctx) {
  const post = ctx.post,
    pass = post?.renderPass;
  const mesh = ctx.modules.sky?.atmosphere?.mesh;
  if (!pass?.copy || !mesh || !mesh.material.uniforms.uValleyDepth) return;
  const uniforms = mesh.material.uniforms;
  const attach = (rt) => {
    if (rt.depthTexture) return;
    rt.depthBuffer = true;
    rt.depthTexture = new DepthTexture(rt.width, rt.height, UnsignedIntType);
    rt.resolveDepthBuffer = true;
  };
  if (pass.target) attach(pass.target);
  else {
    // With multisampling off, the composer has a spare full-size target
    // at this stage. Either side may be the input after a quality change.
    attach(post.composer.readBuffer);
    attach(post.composer.writeBuffer);
  }
  const volume = new Scene();
  volume.name = 'Valley light';
  const sky = mesh.parent;
  volume.add(mesh);
  const draw = pass.render;
  pass.render = function (renderer, write, read, ...args) {
    const fixed = this.target;
    const source = fixed || write;
    const clear = renderer.autoClear;
    try {
      this.target = source;
      draw.call(this, renderer, write, read, ...args);
      if (!sky.visible || !mesh.visible) return;
      uniforms.uValleyDepth.value = source.depthTexture;
      uniforms.uDepthReady.value = 1;
      renderer.autoClear = false;
      mesh.material.depthTest = false;
      renderer.render(volume, this.camera);
    } finally {
      renderer.autoClear = clear;
      this.target = fixed;
    }
  };
}
