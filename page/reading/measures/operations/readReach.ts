import { filter, map, toDeduplicated } from "@auaust/toolkit/array";
import { sum } from "@auaust/toolkit/math";

import { shadowRootsIn } from "#page/reading/elements";
import { readAlike } from "#page/reading/measures/operations/readAlike.ts";
import type { ElementReach, MatchedRule } from "#notes";

/**
 * Where the style sheets of an element apply: the page, or each instance of the
 * custom element holding it.
 */
function rootsAlike(element: Element): readonly ParentNode[] {
  const root = element.getRootNode();

  // @debt a sheet several kinds of custom elements adopt is counted in one kind
  return root instanceof ShadowRoot
    ? filter(shadowRootsIn(document), ({ host }) => {
        return host.localName === root.host.localName;
      })
    : [document];
}

/**
 * Reads what a change to an element would concern in its page, from the rules
 * applying to it, `null` when the page makes it fail, which is logged.
 */
export function readReach(
  element: Element,
  rules: readonly MatchedRule[],
): ElementReach | null {
  try {
    const roots = rootsAlike(element);

    const selectors = toDeduplicated(map(rules, ({ selector }) => selector));

    return {
      rules: map(selectors, (selector) => {
        const counts = map(roots, (root) => {
          return root.querySelectorAll(selector).length;
        });

        return { selector, drawn: sum(...counts) };
      }),
      alike: readAlike(element, roots),
    };
  } catch (error) {
    console.error("protomatic: the reach is missing from a comment", error);

    return null;
  }
}
