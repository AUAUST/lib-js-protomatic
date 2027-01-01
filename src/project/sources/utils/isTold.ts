import { some } from "@auaust/toolkit/array";

import type { MarkupSearch } from "#project/sources/types";

/**
 * Whether the files searched hold any trait of an element.
 */
export function isTold({
  found,
  others,
}: Pick<MarkupSearch, "found" | "others">): boolean {
  return found !== null || some(others, ({ places }) => places.length > 0);
}
