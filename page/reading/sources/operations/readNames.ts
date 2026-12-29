import { filter, map } from "@auaust/toolkit/array";
import { fromEntries } from "@auaust/toolkit/object";
import { startsWith } from "@auaust/toolkit/string";

import { isPrivate } from "#page/reading/privacy";
import type { ElementNames } from "#notes";

const longest = 60;

/**
 * What code may call an element by, long values and those of private
 * elements left out.
 */
export function readNames(element: Element): ElementNames {
  const isHidden = isPrivate(element);

  return {
    tag: element.localName,
    id: element.id,
    classes: [...element.classList],
    attributes: fromEntries(
      map(
        filter([...element.attributes], ({ name }) => {
          return startsWith(name, "data-");
        }),
        ({ name, value }) => {
          return [name, isHidden || value.length > longest ? "" : value];
        },
      ),
    ),
  };
}
