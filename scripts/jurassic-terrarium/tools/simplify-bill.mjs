// A handful of long edges across the lower blade can pass straight
// through the curve of the upper one when the jaw closes. Keep the
// distal bill intact through both simplification passes.
import { MeshoptSimplifier } from 'meshoptimizer';

export function reduceBill(indices, position, stride, count, error, flags, unit = 1) {
  const lock = new Uint8Array(position.length / stride);
  let tip = -Infinity;
  for (let i = 2; i < position.length; i += stride) tip = Math.max(tip, position[i]);
  for (let j = 0; j < lock.length; j++) {
    const fromEnd = (tip - position[j * stride + 2]) * unit;
    // Preserve the preening contact patch on each wrist when switching to
    // the distant index buffer. Use only the forward edge of the limb.
    const palm = unit === 1 && Math.abs(Math.abs(position[j * stride]) - 1.4) < 0.081 && fromEnd < 1.61;
    if (fromEnd < 0.724 || palm) lock[j] = 1;
  }
  return MeshoptSimplifier.simplifyWithAttributes(
    indices,
    position,
    stride,
    new Float32Array(),
    0,
    [],
    lock,
    count,
    error,
    flags,
  );
}

// Position attributes in the master GLB are on a quantized, normalized grid.
// The skin sidecar uses bind-space metres directly.
export const billSimplifier = {
  simplify: (...args) => reduceBill(...args, 2.88361333),
};
