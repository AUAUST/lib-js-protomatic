/**
 * What of the window shows the page, its scrollbars left out: the part a pinch
 * enlarged while there is one. Its place is the one elements are measured from.
 */
export function readView(): DOMRect {
  const { visualViewport: seen } = globalThis;

  if (seen && seen.scale !== 1) {
    return new DOMRect(
      seen.offsetLeft,
      seen.offsetTop,
      seen.width,
      seen.height,
    );
  }

  const isOld = document.compatMode === "BackCompat";

  const {
    clientWidth: width,
    clientHeight: height,
  } = isOld ? document.body : document.documentElement;

  return new DOMRect(0, 0, width, height);
}
