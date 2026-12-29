import { flat, map, toDeduplicated } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { readText } from "#reporting/checks/operations/readText.ts";
import { editedLines } from "#reporting/checks/utils/editedLines.ts";
import type { EditedFile } from "#reporting/checks/types";

/**
 * The files no longer holding what `texts` says, and those only known to
 * have been `touched`.
 */
export async function findEditedFiles(
  texts: ReadonlyMap<string, string>,
  touched: ReadonlySet<string>,
): Promise<readonly EditedFile[]> {
  const edited = await awaitAll(
    map(toDeduplicated([...texts.keys(), ...touched]), async (file) => {
      const before = texts.get(file);

      const after = await readText(file);

      if (before === after) {
        return [];
      }

      const lines = before === undefined ? [] : editedLines(before, after);

      return [{ file, lines }];
    }),
  );

  return flat(edited);
}
