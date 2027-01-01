import { trim } from "@auaust/toolkit/string";

import { isReaction } from "#notes/utils/isReaction.ts";
import type { Entry } from "#notes/types";

/**
 * Whether an entry says nothing.
 */
export function isBlank({ tag, text }: Pick<Entry, "tag" | "text">): boolean {
  return trim(text) === "" && !isReaction(tag);
}
