import { isHandheld } from "#page/interface/placing/utils/isHandheld.ts";

/**
 * More than the bars of a browser take as they come and go, less than any
 * keyboard, in pixels.
 */
const least = 80;

/**
 * Whether the keyboard of the screen covers the page, which only the part seen
 * tells: its shape changes, where a pinch keeps it.
 */
export function isKeyboardOpen(): boolean {
  const { visualViewport: seen } = globalThis;

  if (!seen || !isHandheld()) {
    return false;
  }

  const { clientWidth, clientHeight } = document.documentElement;

  const whole = (clientHeight * seen.width) / clientWidth;

  return (whole - seen.height) * seen.scale > least;
}
