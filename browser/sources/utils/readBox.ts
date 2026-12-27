import type { Box } from "../../../src/sources/types/Box.ts";

function round(value: number): number {
  return Math.round(value * 10) / 10;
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
