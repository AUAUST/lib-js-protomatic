import { includes } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import { verdictNames } from "#notes/constants";
import type { Tag } from "#notes/types";

/**
 * Whether what it tags says something by itself, without a word.
 */
export function isReaction([name]: Tag): boolean {
  return includes(values(verdictNames), name);
}
