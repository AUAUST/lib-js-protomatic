import { find, flatMap, includes } from "@auaust/toolkit/array";

import { pickShowing } from "#reporting/checks/utils/pickShowing.ts";
import type { PageMeasure } from "#exchange";
import type { EditStart } from "#reporting/checks/types";

/**
 * The open page each comment is told on, those none shows left out.
 */
export function placeComments(
  pages: readonly PageMeasure[],
  starts: readonly EditStart[],
  ids: readonly string[],
): ReadonlyMap<string, PageMeasure> {
  return new Map(
    flatMap(ids, (id) => {
      const start = find(starts, ({ comments }) => includes(comments, id));

      const page = pickShowing(pages, id, start?.before ?? []);

      return page ? [[id, page] as const] : [];
    }),
  );
}
