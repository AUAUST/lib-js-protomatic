/**
 * How long the wheel rests between two notches, in milliseconds, longer than
 * between two events of one swipe.
 */
const rest = 50;

/**
 * How much a swipe grows again, in pixels, when another one follows before
 * it has faded out.
 */
const surge = 10;

/**
 * Tells the notches of a wheel, a whole swipe on a trackpad being one.
 */
export function createNotchReader(): (event: WheelEvent) => boolean {
  let last = -Infinity;

  let direction = 0;

  let peak = 0;

  let lowest = 0;

  return ({ deltaY, timeStamp }) => {
    if (deltaY === 0) {
      last = timeStamp;

      return false;
    }

    const size = Math.abs(deltaY);

    const isFading = lowest < peak / 3;

    const isNotch = (
      timeStamp - last >= rest ||
      Math.sign(deltaY) !== direction ||
      (isFading && size > lowest * 2 + surge)
    );

    last = timeStamp;
    direction = Math.sign(deltaY);
    peak = isNotch ? size : Math.max(peak, size);
    lowest = isNotch || size === peak ? size : Math.min(lowest, size);

    return isNotch;
  };
}
