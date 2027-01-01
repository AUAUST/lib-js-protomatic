import { filter } from "@auaust/toolkit/array";

import { searchWhole } from "#project/sources/utils/searchWhole.ts";
import { wordsOf } from "#project/sources/utils/wordsOf.ts";
import type { FoundMarkup, TextFile } from "#project/sources/types";

/**
 * Fewer words may be written anywhere by chance.
 */
const fewest = 3;

/**
 * The first of these texts long enough to tell an element alone, in files nothing
 * else ties to its page.
 */
export function searchLong(
  files: readonly TextFile[],
  texts: readonly string[],
): FoundMarkup | null {
  return searchWhole(
    files,
    filter(texts, (text) => wordsOf(text).length >= fewest),
  );
}
