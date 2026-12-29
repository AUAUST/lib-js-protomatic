import { flatMap, map } from "@auaust/toolkit/array";
import { max, min } from "@auaust/toolkit/math";
import { trim } from "@auaust/toolkit/string";

import { lineAt } from "#project/sources/utils/lineAt.ts";
import type { FoundMarkup, Place, TextFile } from "#project/sources/types";

const reach = 200;

function placeAt({ file, text }: TextFile, index: number): Place {
  const start = text.lastIndexOf("\n", index - 1) + 1;

  const end = text.indexOf("\n", index);

  const first = max(start, index - reach);

  const last = min(end === -1 ? text.length : end, index + reach);

  const excerpt = trim(text.slice(first, last));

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
  const places = flatMap(files, (file) => {
    const found = map([...file.text.matchAll(pattern)], ({ index }) => {
      return placeAt(file, index);
    });

    return [
      ...new Map(
        map(found, (place) => {
          return [place.line, place] as const;
        }),
      ).values(),
    ];
  });

  return {
    trait,
    places,
    isPart: false,
  };
}
