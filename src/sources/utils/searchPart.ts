import { createTextPattern } from "#sources/utils/createTextPattern.ts";
import { longestWritten } from "#sources/utils/longestWritten.ts";
import { searchFiles } from "#sources/utils/searchFiles.ts";
import { wordsOf } from "#sources/utils/wordsOf.ts";
import type { FoundMarkup, TextFile } from "#sources/types";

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

      return files.some((file) => file.text.match(pattern) !== null);
    });

    if (part) {
      return {
        ...searchFiles(
          files,
          `part of its text “${part.join(" ")}”`,
          createTextPattern(part),
        ),
        isPart: true,
      };
    }
  }

  return null;
}
