import { filter, some } from "@auaust/toolkit/array";

import { shadowRootsIn } from "#page/reading/elements";
import { leaveOutPrivate, readPrivacy } from "#page/reading/privacy";
import type { LeftOut } from "#privacy";

/**
 * What the project keeps private that the page holds, or `written` does.
 */
export function readLeftOut(written: unknown): LeftOut {
  const parameters = new Set<string>();

  leaveOutPrivate(written, (name) => parameters.add(name));

  const { elements } = readPrivacy();

  const roots = elements.length > 0
    ? [document, ...shadowRootsIn(document)]
    : [];

  return {
    elements: filter(elements, (selector) => {
      return some(roots, (root) => root.querySelector(selector));
    }),
    parameters: [...parameters],
  };
}
