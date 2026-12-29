import { flatMap, join } from "@auaust/toolkit/array";
import { round } from "@auaust/toolkit/math";

import { nameOf, readComment, type SavedNote } from "#notes";
import { propertiesIn } from "#reporting/checks/utils/propertiesIn.ts";
import type { CommentedElement } from "#reporting/checks/types";

/**
 * Reads what a comment tells of its element, its box placed in the page by how
 * far that was scrolled.
 */
export function readCommented(saved: SavedNote): CommentedElement {
  const comment = readComment(saved);

  const { id, element, scroll, window, source } = comment;

  return {
    name: nameOf(comment) || id,
    isWholePage: element === null,
    text: element && element.path !== "" ? element.text : null,
    box: source && scroll
      ? {
          ...source.box,
          x: round((source.box.x + scroll.x) * 10) / 10,
          y: round((source.box.y + scroll.y) * 10) / 10,
        }
      : null,
    window: window?.width ?? null,
    properties: propertiesIn(
      join(
        flatMap(source?.rules ?? [], ({ declarations }) => declarations),
        ";",
      ),
    ),
  };
}
