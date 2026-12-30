import { includes } from "@auaust/toolkit/array";

import { ancestorsOf } from "#page/reading/elements/utils/ancestorsOf.ts";
import { isShown } from "#page/reading/elements/utils/isShown.ts";

/**
 * Whether an element shows, and `modal`, the dialog open if any, does not
 * stand before it.
 */
export function isReachable(element: Element, modal: Element | null): boolean {
  return (
    isShown(element) &&
    (modal === null || includes([element, ...ancestorsOf(element)], modal))
  );
}
