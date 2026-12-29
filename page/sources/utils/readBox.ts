import { round as toolkitRound } from "@auaust/toolkit/math";

import type { Box } from "#notes";

function round(value: number): number {
  return toolkitRound(value * 10) / 10;
}

export function readBox(element: Element): Box {
  const { x, y, width, height } = element.getBoundingClientRect();

  return {
    x: round(x),
    y: round(y),
    width: round(width),
    height: round(height),
  };
}
