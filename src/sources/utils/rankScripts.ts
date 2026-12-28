import { extname } from "node:path";

import { createMarkPatterns } from "#sources/utils/createMarkPatterns.ts";
import { searchFiles } from "#sources/utils/searchFiles.ts";
import type { ElementNames, NamingScript, TextFile } from "#sources/types";

const pages = new Set([".html", ".htm", ".liquid", ".json", ".md"]);

/**
 * The scripts naming any of these elements, the nearest first in the list. A
 * name weighs more the nearer its element and the fewer scripts write it, and
 * the script loaded last goes first among equals, as it may redefine the others.
 */
export function rankScripts(
  files: readonly TextFile[],
  elements: readonly ElementNames[],
): readonly NamingScript[] {
  const scripts = files.filter(({ file }) => !pages.has(extname(file)));

  const named = elements.flatMap((names, distance) => {
    return createMarkPatterns(names).flatMap(({ trait, pattern }) => {
      const byFile = Map.groupBy(
        searchFiles(scripts, trait, pattern).places,
        ({ file }) => file,
      );

      return [...byFile].map(([file, [place]]) => {
        return {
          file,
          place,
          trait,
          weight: 1 / (distance + 1) / byFile.size,
        };
      });
    });
  });

  const order = scripts.map(({ file }) => file);

  return [...Map.groupBy(named, ({ file }) => file)]
    .map(([file, held]) => {
      const names = held.toSorted((one, other) => other.weight - one.weight);

      return {
        place: (
          names[0]?.place ?? {
            file,
            line: 1,
            text: "",
          }
        ),
        traits: [...new Set(names.map(({ trait }) => trait))],
        weight: names.reduce((sum, { weight }) => sum + weight, 0),
        rank: order.indexOf(file),
      };
    })
    .toSorted((one, other) => {
      return other.weight - one.weight || other.rank - one.rank;
    })
    .map(({ place, traits }) => {
      return { place, traits };
    });
}
