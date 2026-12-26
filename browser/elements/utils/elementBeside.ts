import type { Direction } from "../types/Direction.ts";
import { childrenOf } from "./childrenOf.ts";
import { isShown } from "./isShown.ts";
import { parentOf } from "./parentOf.ts";

export function elementBeside(
  element: Element,
  direction: Direction,
  ignored: Element,
): Element | null {
  const parent = element === document.body ? null : parentOf(element);

  if (direction === "out") {
    return parent;
  }

  const candidates = childrenOf(
    direction === "in" ? element : (parent ?? element),
  ).filter((candidate) => candidate !== ignored && isShown(candidate));

  if (direction === "in") {
    return candidates[0] ?? null;
  }

  const step = direction === "next" ? 1 : -1;

  return parent
    ? (candidates[candidates.indexOf(element) + step] ?? null)
    : null;
}
