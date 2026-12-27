import { readText } from "#checks/operations/readText.ts";
import { editedLines } from "#checks/utils/editedLines.ts";
import type { EditedFile } from "#checks/types";

/**
 * The files no longer holding what `texts` says, and those only known to
 * have been `touched`.
 */
export async function findEditedFiles(
  texts: ReadonlyMap<string, string>,
  touched: ReadonlySet<string>,
): Promise<readonly EditedFile[]> {
  const edited = await Promise.all(
    [...new Set([...texts.keys(), ...touched])].map(async (file) => {
      const before = texts.get(file);

      const after = await readText(file);

      if (before === after) {
        return [];
      }

      const lines = before === undefined ? [] : editedLines(before, after);

      return [{ file, lines }];
    }),
  );

  return edited.flat();
}
