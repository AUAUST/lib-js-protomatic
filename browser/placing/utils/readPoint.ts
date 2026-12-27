import { isNumber, isPlainObject } from "@auaust/toolkit";

export interface Point {
  x: number;
  y: number;
}

export function readPoint(text: string | null): Point | null {
  const value: unknown = JSON.parse(text ?? "null");

  return isPlainObject(value) && isNumber(value.x) && isNumber(value.y)
    ? { x: value.x, y: value.y }
    : null;
}
