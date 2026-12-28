export interface Size {
  width: number;
  height: number;
}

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
