import { join, map } from "@auaust/toolkit/array";

import { writeList } from "#reporting/checks/utils/writeList.ts";
import type { EditedFile, EditStart } from "#reporting/checks/types";

/**
 * How many files are told.
 */
const most = 12;

function writeFiles(files: readonly string[]): string {
  const more = files.length - most;

  return files.length === 0
    ? "no file the pages load"
    : `${join(files.slice(0, most), "; ")}${more > 0 ? ` and ${more} more` : ""}`;
}

/**
 * The files edited, and what they and the pages are compared with.
 */
export function writeEdited(
  starts: readonly EditStart[],
  edited: readonly EditedFile[],
  pathOf: (file: string) => string,
): readonly string[] {
  const [oldest] = starts;

  const files = writeFiles(
    map(edited, ({ file, lines }) => {
      return `${pathOf(file)}${lines.length > 0 ? `:${writeList(lines)}` : ""}`;
    }),
  );

  if (!oldest) {
    return [
      `Edited since the server started: ${files}`,
      "No Send was reported since the server started, so edits made before it are not known",
    ];
  }

  return [
    `Edited since the Send of ${oldest.sent}: ${files}`,
    ...(starts.length > 1
      ? [
          "Each comment is compared with the page as it was first reported: at that Send, or at the later one it names",
        ]
      : []),
  ];
}
