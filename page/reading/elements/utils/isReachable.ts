import { includes, last } from "@auaust/toolkit/array";

import { ancestorsOf } from "#page/reading/elements/utils/ancestorsOf.ts";
import { isShown } from "#page/reading/elements/utils/isShown.ts";

/**
 * Whether an element shows, and no modal dialog stands before it.
 */
export function isReachable(element: Element): boolean {
  const modal = last([...document.querySelectorAll("dialog:modal")]);

  return (
    isShown(element) &&
    (modal === undefined || includes([element, ...ancestorsOf(element)], modal))
  );
}
