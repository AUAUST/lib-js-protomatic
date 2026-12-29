import { some } from "@auaust/toolkit/array";

import { readPrivacy } from "#page/privacy/operations/readPrivacy.ts";

/**
 * Whether the project names an element, whatever holds it aside.
 */
export function isNamedPrivate(element: Element): boolean {
  return some(readPrivacy().elements, (selector) => element.matches(selector));
}
