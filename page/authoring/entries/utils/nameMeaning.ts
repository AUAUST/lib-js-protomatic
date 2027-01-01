import { join } from "@auaust/toolkit/array";

import { commentName } from "#notes/constants";
import type { Tag } from "#notes";

/**
 * A meaning as its author reads it, from the widest name.
 */
export function nameMeaning(tag: Tag): string {
  return join(tag[0] === commentName ? tag.slice(1) : tag, " › ");
}
