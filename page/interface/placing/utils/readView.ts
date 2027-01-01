import { isKeyboardOpen } from "#page/interface/placing/utils/isKeyboardOpen.ts";

/**
 * What of the window shows the page, without its scrollbars, what a pinch left
 * out and the keyboard, placed as elements are measured.
 */
export function readView(): DOMRect {
  const { visualViewport: seen } = globalThis;

  if (seen && (seen.scale !== 1 || isKeyboardOpen())) {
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
