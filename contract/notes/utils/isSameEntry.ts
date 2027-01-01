import { isTagUnder } from "#notes/utils/isTagUnder.ts";
import type { Entry } from "#notes/types";

/**
 * Whether two entries say the same, whenever they did.
 */
export function isSameEntry(one: Entry, other: Entry): boolean {
  return (
    one.text === other.text &&
    one.tag.length === other.tag.length &&
    isTagUnder(one.tag, other.tag)
  );
}
