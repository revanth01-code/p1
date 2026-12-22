// Confirm WebGL once per document rather than creating a probe per viewer.
let supported: boolean | undefined;
export function canRender() {
  const device = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (
    device.connection?.saveData ||
    (device.deviceMemory ?? 8) <= 2 ||
    !window.WebGL2RenderingContext
  )
    return false;
  if (supported === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    supported = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return supported;
}

export function pixelRatioLimit() {
  const mobile = matchMedia("(pointer:coarse)").matches;
  const limited = navigator.hardwareConcurrency <= 4;
  return mobile ? (limited ? 1.15 : 1.25) : limited ? 1.4 : 1.6;
}
