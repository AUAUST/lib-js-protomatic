import { extname } from "node:path";

import {
  filter,
  flatMap,
  indexOf,
  map,
  toDeduplicated,
  toSorted,
} from "@auaust/toolkit/array";
import { groupByToMap } from "@auaust/toolkit/iterable";

import { createMarkPatterns } from "#project/sources/utils/createMarkPatterns.ts";
import { searchFiles } from "#project/sources/utils/searchFiles.ts";
import type { ElementNames } from "#notes";
import type { NamingScript, TextFile } from "#project/sources/types";

const pages = new Set([".html", ".htm", ".liquid", ".json", ".md"]);

/**
 * The scripts naming any of these elements, the likeliest first: a near name few
 * scripts write weighs most, then the last loaded, which may redefine.
 */
export function rankScripts(
  files: readonly TextFile[],
  elements: readonly ElementNames[],
): readonly NamingScript[] {
  const scripts = filter(files, ({ file }) => !pages.has(extname(file)));

  const named = flatMap(elements, (names, distance) => {
    return flatMap(createMarkPatterns(names), ({ trait, pattern }) => {
      const byFile = groupByToMap(
        searchFiles(scripts, trait, pattern).places,
        ({ file }) => {
          return file;
        },
      );

      return map([...byFile], ([file, [place]]) => {
        return {
          file,
          place,
          trait,
          weight: 1 / (distance + 1) / byFile.size,
        };
      });
    });
  });

  const order = map(scripts, ({ file }) => file);

  return map(
    toSorted(
      map(
        [
          ...groupByToMap(named, ({ file }) => {
            return file;
          }),
        ],
        ([file, held]) => {
          const names = toSorted(
            held,
            (one, other) => other.weight - one.weight,
          );

          return {
            place: (
              names[0]?.place ?? {
                file,
                line: 1,
                text: "",
              }
            ),
            traits: toDeduplicated(map(names, ({ trait }) => trait)),
            weight: names.reduce((sum, { weight }) => sum + weight, 0),
            rank: indexOf(order, file),
          };
        },
      ),
      (one, other) => {
        return other.weight - one.weight || other.rank - one.rank;
      },
    ),
    ({ place, traits }) => {
      return { place, traits };
    },
  );
}
