import { some } from "@auaust/toolkit/array";

import { childrenOf } from "#page/reading/elements/utils/childrenOf.ts";

export function isShown(element: Element): boolean {
  return element.checkVisibility() || some(childrenOf(element), isShown);
}
