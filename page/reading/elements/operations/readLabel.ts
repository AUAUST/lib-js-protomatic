import { find, map } from "@auaust/toolkit/array";

import { isPrivate } from "#page/reading/privacy";

const described = ["aria-label", "alt", "placeholder", "title"];

/**
 * What names an element showing no text, empty when the project keeps it private.
 */
export function readLabel(element: Element): string {
  if (isPrivate(element)) {
    return "";
  }

  return (
    find(
      map(described, (name) => element.getAttribute(name)),
      Boolean,
    ) || ""
  );
}
