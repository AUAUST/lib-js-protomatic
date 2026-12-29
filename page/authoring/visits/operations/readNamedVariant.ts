import { find, map } from "@auaust/toolkit/array";

import { variantAttribute } from "#page/authoring/visits/constants";
import { ancestorsOf } from "#page/reading/elements";

/**
 * The name of the variant the nearest container of an element draws, itself
 * included, `null` when none tells.
 */
export function readNamedVariant(element: Element): string | null {
  const names = map([element, ...ancestorsOf(element)], (each) => {
    return each.getAttribute(variantAttribute);
  });

  return (
    find(names, (name) => {
      return name !== null && name !== "";
    }) ?? null
  );
}
