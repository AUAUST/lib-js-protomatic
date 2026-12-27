import { lineAt } from "#sources/utils/lineAt.ts";
import type { FoundMarkup, TextFile } from "#sources/types";

/**
 * The lines of these files a pattern matches, each once.
 */
export function searchFiles(
  files: readonly TextFile[],
  trait: string,
  pattern: RegExp,
): FoundMarkup {
  const places = files.flatMap(({ file, text }) => {
    const lines = [...text.matchAll(pattern)].map(({ index }) => {
      return lineAt(text, index);
    });

    return [...new Set(lines)].map((line) => {
      return { file, line };
    });
  });

  return { trait, places };
}
