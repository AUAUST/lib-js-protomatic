import { every } from "@auaust/toolkit/array";

import type { Tag } from "#notes/types";

/**
 * Whether `tag` is `around` or makes it more precise.
 */
export function isTagUnder(around: Tag, tag: Tag): boolean {
  return every(around, (name, index) => tag[index] === name);
}
