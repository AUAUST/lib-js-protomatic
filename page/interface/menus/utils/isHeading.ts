import { every } from "@auaust/toolkit/array";
import { abs } from "@auaust/toolkit/math";

import type { Point } from "#page/interface/placing";

function sideOf(point: Point, from: Point, to: Point): number {
  return (
    (point.x - to.x) * (from.y - to.y) - (from.x - to.x) * (point.y - to.y)
  );
}

/**
 * Whether a move heads to the near side of `bounds`, going more across the menu
 * it leaves than along it.
 */
export function isHeading(
  from: Point,
  to: Point,
  { left, right, top, bottom }: DOMRect,
  isInRow: boolean,
): boolean {
  const x = abs(to.x - from.x);

  const y = abs(to.y - from.y);

  if (isInRow ? y <= x : x <= y) {
    return false;
  }

  const nearX = left >= to.x ? left : right;

  const nearY = top >= to.y ? top : bottom;

  const [start, end] = isInRow
    ? [
        { x: left, y: nearY },
        { x: right, y: nearY },
      ]
    : [
        { x: nearX, y: top },
        { x: nearX, y: bottom },
      ];

  const sides = [
    sideOf(to, from, start),
    sideOf(to, start, end),
    sideOf(to, end, from),
  ];

  return every(sides, (side) => side >= 0) || every(sides, (side) => side <= 0);
}
