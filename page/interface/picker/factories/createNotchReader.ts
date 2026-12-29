import { abs, max, min, sign } from "@auaust/toolkit/math";

import type { NotchReader } from "#page/interface/picker/types";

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
export function createNotchReader(): NotchReader {
  let last = -Infinity;

  let direction = 0;

  let peak = 0;

  let lowest = 0;

  return ({ deltaY, timeStamp }) => {
    const isStart = timeStamp - last >= rest;

    last = timeStamp;

    if (isStart) {
      direction = 0;
    }

    if (deltaY === 0) {
      return { isNotch: false, isStart };
    }

    const size = abs(deltaY);

    const isFading = lowest < peak / 3;

    const isNotch = (
      sign(deltaY) !== direction || (isFading && size > lowest * 2 + surge)
    );

    direction = sign(deltaY);
    peak = isNotch ? size : max(peak, size);
    lowest = isNotch || size === peak ? size : min(lowest, size);

    return { isNotch, isStart };
  };
}
