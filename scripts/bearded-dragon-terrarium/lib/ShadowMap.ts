import * as THREE from 'three';

/**
 * A lamp's shadow map of this size, in place of the one it has. three.js gives
 * each a colour picture beside the depths, four bytes a point, that nothing
 * ever looks at: here it has one byte. (At the first size that is 25 MB less
 * for two lamps, which counts on a phone.) Everything else is as three.js does it.
 */
export function castAt(light: THREE.SpotLight, size: number) {
  const {shadow} = light;
  if (shadow.map && shadow.mapSize.x === size) return;
  shadow.map?.dispose(); shadow.mapSize.setScalar(size);
  const depth = new THREE.DepthTexture(size, size, THREE.UnsignedIntType);
  depth.name = light.name + '.shadowMap'; depth.format = THREE.DepthFormat; depth.compareFunction = THREE.LessEqualCompare; depth.minFilter = depth.magFilter = THREE.LinearFilter;
  shadow.map = new THREE.WebGLRenderTarget(size, size, {format: THREE.RedFormat, type: THREE.UnsignedByteType, depthTexture: depth});
  shadow.camera.updateProjectionMatrix(); shadow.needsUpdate = true;
}
