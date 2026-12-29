import { find } from "@auaust/toolkit/array";

import { variantParameter } from "#page/authoring/visits/constants";
import type { Variant } from "#exchange";

/**
 * The variant the address of the page names, `null` when it names none that
 * the page declares.
 */
export function readVariant(): Variant | null {
  const name = new URLSearchParams(location.search).get(variantParameter);

  return (
    find(globalThis.protomatic?.variants ?? [], (variant) => {
      return variant.name === name;
    }) ?? null
  );
}
