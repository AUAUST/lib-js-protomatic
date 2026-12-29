import { find } from "@auaust/toolkit/array";

import { variantParameter } from "#page/authoring/visits/constants";
import { listVariants } from "#page/authoring/visits/operations/listVariants.ts";
import type { Variant } from "#exchange";

/**
 * The variant the address of the page names, `null` when it names none that
 * the page declares.
 */
export function readVariant(): Variant | null {
  const name = new URLSearchParams(location.search).get(variantParameter);

  return (
    find(listVariants(), (variant) => {
      return variant.name === name;
    }) ?? null
  );
}
