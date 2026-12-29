import { createTextPattern } from "#project/sources/utils/createTextPattern.ts";
import { searchFiles } from "#project/sources/utils/searchFiles.ts";
import { wordsOf } from "#project/sources/utils/wordsOf.ts";
import type { FoundMarkup, TextFile } from "#project/sources/types";

/**
 * The first of these texts the files hold whole, `null` when they hold none.
 */
export function searchWhole(
  files: readonly TextFile[],
  texts: readonly string[],
): FoundMarkup | null {
  for (const text of texts) {
    const pattern = createTextPattern(wordsOf(text));

    const found = searchFiles(files, `text “${text}”`, pattern);

    if (found.places.length > 0) {
      return { ...found, isPart: texts.length > 1 };
    }
  }

  return null;
}
