import { join, some } from "@auaust/toolkit/array";

import { createTextPattern } from "#project/sources/utils/createTextPattern.ts";
import { longestWritten } from "#project/sources/utils/longestWritten.ts";
import { searchFiles } from "#project/sources/utils/searchFiles.ts";
import { wordsOf } from "#project/sources/utils/wordsOf.ts";
import type { FoundMarkup, TextFile } from "#project/sources/types";

/**
 * The longest part of the first of these texts the files hold a part of.
 */
export function searchPart(
  files: readonly TextFile[],
  texts: readonly string[],
): FoundMarkup | null {
  for (const text of texts) {
    const part = longestWritten(wordsOf(text), (words) => {
      const pattern = createTextPattern(words);

      return some(files, (file) => file.text.match(pattern) !== null);
    });

    if (part) {
      return {
        ...searchFiles(
          files,
          `part of its text “${join(part, " ")}”`,
          createTextPattern(part),
        ),
        isPart: true,
      };
    }
  }

  return null;
}
