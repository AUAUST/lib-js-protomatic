import { filter, indexOf } from "@auaust/toolkit/array";

import { childrenOf } from "#page/reading/elements/utils/childrenOf.ts";
import { isShown } from "#page/reading/elements/utils/isShown.ts";
import { parentOf } from "#page/reading/elements/utils/parentOf.ts";
import type { Direction } from "#page/reading/elements/types";

export function elementBeside(
  element: Element,
  direction: Direction,
  ignored: Element,
): Element | null {
  const parent = element === document.body ? null : parentOf(element);

  if (direction === "out") {
    return parent;
  }

  const candidates = filter(
    childrenOf(direction === "in" ? element : (parent ?? element)),
    (candidate) => {
      return candidate !== ignored && isShown(candidate);
    },
  );

  if (direction === "in") {
    return candidates[0] ?? null;
  }

  const step = direction === "next" ? 1 : -1;

  return parent
    ? (candidates[indexOf(candidates, element) + step] ?? null)
    : null;
}
