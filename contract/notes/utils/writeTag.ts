import { join } from "@auaust/toolkit/array";

import type { Tag } from "#notes/types";

/**
 * A tag as its author reads it.
 */
export function writeTag(tag: Tag): string {
  return join(tag, " · ");
}
