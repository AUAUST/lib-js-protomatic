import { lineAt } from "#sources/utils/lineAt.ts";
import type { FoundMarkup, Place, TextFile } from "#sources/types";

const reach = 200;

function placeAt({ file, text }: TextFile, index: number): Place {
  const start = text.lastIndexOf("\n", index - 1) + 1;

  const end = text.indexOf("\n", index);

  const first = Math.max(start, index - reach);

  const last = Math.min(end === -1 ? text.length : end, index + reach);

  const excerpt = text.slice(first, last).trim();

  return {
    file,
    line: lineAt(text, index),
    text: `${first > start ? "…" : ""}${excerpt}${last < end ? "…" : ""}`,
  };
}

/**
 * The lines of these files a pattern matches, each once.
 */
export function searchFiles(
  files: readonly TextFile[],
  trait: string,
  pattern: RegExp,
): FoundMarkup {
  const places = files.flatMap((file) => {
    const found = [...file.text.matchAll(pattern)].map(({ index }) => {
      return placeAt(file, index);
    });

    return [...new Map(found.map((place) => [place.line, place])).values()];
  });

  return {
    trait,
    places,
    isPart: false,
  };
}
