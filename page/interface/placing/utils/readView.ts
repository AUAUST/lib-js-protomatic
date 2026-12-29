import type { Size } from "#page/interface/placing/types";

/**
 * What of the window shows the page, its scrollbars left out.
 */
export function readView(): Size {
  const isOld = document.compatMode === "BackCompat";

  const {
    clientWidth: width,
    clientHeight: height,
  } = isOld ? document.body : document.documentElement;

  return { width, height };
}
