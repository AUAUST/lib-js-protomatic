import { filter } from "@auaust/toolkit/array";

import { childrenOf } from "#page/reading/elements/utils/childrenOf.ts";
import { isShown } from "#page/reading/elements/utils/isShown.ts";
import { parentOf } from "#page/reading/elements/utils/parentOf.ts";

/**
 * The shown elements of one parent, the one given among them, none for the body.
 */
export function neighboursOf(
  element: Element,
  ignored: Element,
): readonly Element[] {
  const parent = element === document.body ? null : parentOf(element);

  return parent
    ? filter(childrenOf(parent), (one) => {
        return one !== ignored && isShown(one);
      })
    : [];
}
