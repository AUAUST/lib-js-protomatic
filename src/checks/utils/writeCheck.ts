import { join, map } from "@auaust/toolkit/array";

import { compareBoxes } from "#checks/utils/compareBoxes.ts";
import { compareElements } from "#checks/utils/compareElements.ts";
import type { EditCheck, EditError, PageMeasure } from "#checks/types";

interface CheckOptions {
  /**
   * What to call the element of a comment.
   */
  nameOf(id: string): string;
  pathOf(file: string): string;
}

const listed = 5;

const mostErrors = 3;

function writeLines(lines: readonly number[]): string {
  const shown = join(lines.slice(0, listed), ", ");

  return lines.length > listed ? `${shown} and more` : shown;
}

function writeElement(
  id: string,
  name: string,
  before: PageMeasure,
  after: PageMeasure,
): string {
  const was = before.elements[id];

  const is = after.elements[id];

  if (!is) {
    return was
      ? `${name}: no longer shows`
      : `${name}: not in the page open, so not measured`;
  }

  if (!was) {
    return `${name}: shows now, was not in the page at the report`;
  }

  const doubt = is.isByPlace ? " (told by its place alone)" : "";

  return `${name}${doubt}: ${compareElements(was, is)}`;
}

/**
 * Writes for an agent what its edits did, errors first.
 */
export function writeCheck(
  { comments, errors, edited, before, after }: EditCheck,
  { nameOf, pathOf }: CheckOptions,
): string {
  function writeError({ message, file, lines }: EditError): string {
    const place = file === null ? "no file told" : pathOf(file);

    const at = lines.length === 1 ? `:${lines[0]}` : "";

    const among = lines.length > 1
      ? ` (edited lines ${writeLines(lines)})`
      : "";

    return `Error in ${place}${at}${among}: ${message}`;
  }

  function writeMeasures(): readonly string[] {
    if (comments === null) {
      return [
        "Nothing to compare with: no Send was reported since the server started",
      ];
    }

    if (comments.length === 0) {
      return ["The last Send held no comment to measure"];
    }

    if (errors.length > 0 && !after) {
      return ["Not measured: the page cannot take the edit until it is fixed"];
    }

    if (!after) {
      return ["Not measured: no page of this server is open, or none answered"];
    }

    if (!before) {
      return ["Not compared: no page was open when the Send was reported"];
    }

    const isResized = before.window.width !== after.window.width;

    const shifted = [
      ...new Set(before.shifting).symmetricDifference(new Set(after.shifting)),
    ];

    const around = compareBoxes(before.boxes, after.boxes);

    return [
      ...(isResized
        ? [
            `The window went from ${before.window.width} to ${after.window.width} wide, which may explain changes`,
          ]
        : []),
      ...map(comments, (id) => writeElement(id, nameOf(id), before, after)),
      ...around,
      ...(shifted.length > 0 && around.length > 0
        ? [
            `Sizes and moves may come from focus or hover, which changed under ${join(shifted.slice(0, listed), " | ")}`,
          ]
        : []),
    ];
  }

  const files = map(edited, ({ file, lines }) => {
    return `${pathOf(file)}${lines.length > 0 ? `:${writeLines(lines)}` : ""}`;
  });

  return join(
    [
      ...map(errors.slice(0, mostErrors), writeError),
      ...(errors.length > mostErrors
        ? [
            `${errors.length - mostErrors} more errors, which may follow from these`,
          ]
        : []),
      `Edited since the report: ${join(files, "; ") || "no file the pages load"}`,
      ...writeMeasures(),
      "",
    ],
    "\n",
  );
}
