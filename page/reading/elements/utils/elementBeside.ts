import { find, indexOf } from "@auaust/toolkit/array";

import { childrenOf } from "#page/reading/elements/utils/childrenOf.ts";
import { isShown } from "#page/reading/elements/utils/isShown.ts";
import { neighboursOf } from "#page/reading/elements/utils/neighboursOf.ts";
import { parentOf } from "#page/reading/elements/utils/parentOf.ts";
import type { Direction } from "#page/reading/elements/types";

export function elementBeside(
  element: Element,
  direction: Direction,
  ignored: Element,
): Element | null {
  if (direction === "out") {
    return element === document.body ? null : parentOf(element);
  }

  if (direction === "in") {
    return (
      find(childrenOf(element), (child) => {
        return child !== ignored && isShown(child);
      }) ?? null
    );
  }

  const neighbours = neighboursOf(element, ignored);

  const step = direction === "next" ? 1 : -1;

  return neighbours[indexOf(neighbours, element) + step] ?? null;
}
