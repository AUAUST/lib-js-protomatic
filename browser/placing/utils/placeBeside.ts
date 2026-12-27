import { clamp } from "@auaust/toolkit/math";

import type { Point } from "./readPoint.ts";

const gap = 8;

interface Size {
  width: number;
  height: number;
}

export function keepInView({ x, y }: Point, { width, height }: Size): Point {
  return {
    x: clamp(x, gap, Math.max(gap, innerWidth - width - gap)),
    y: clamp(y, gap, Math.max(gap, innerHeight - height - gap)),
  };
}

/**
 * Where a box goes to stay in view beside an element, covering it only when
 * nothing else fits. It leaves the room to grow by `reserve` where it can.
 */
export function placeBeside(
  element: DOMRect | null,
  { width, height }: Size,
  reserve = 0,
): Point {
  if (!element) {
    return keepInView(
      { x: innerWidth, y: (innerHeight - height) / 2 },
      { width, height },
    );
  }

  const { left, right, top, bottom } = element;

  const fitting = [height + reserve, height].flatMap((tall) => {
    const { x, y } = keepInView({ x: left, y: top }, { width, height: tall });

    return [
      {
        x,
        y: Math.max(bottom + gap, gap),
        fits: bottom + gap + tall + gap <= innerHeight,
      },
      {
        x,
        y: Math.min(top - gap, innerHeight - gap) - tall,
        fits: top - gap - tall >= gap,
      },
      {
        x: right + gap,
        y,
        fits: right + gap + width + gap <= innerWidth,
      },
      {
        x: left - gap - width,
        y,
        fits: left - gap - width >= gap,
      },
    ].filter(({ fits }) => fits);
  });

  return keepInView(fitting[0] ?? { x: left - gap - width, y: top }, {
    width,
    height,
  });
}
