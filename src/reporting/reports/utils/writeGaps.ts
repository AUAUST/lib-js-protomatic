import { isString } from "@auaust/toolkit";
import { filter, join } from "@auaust/toolkit/array";

import type { LocatedComment } from "#reporting/reports/types";

export function writeGaps({
  element,
  source,
  markup,
  reach,
}: LocatedComment): readonly string[] {
  if (!element) {
    return [];
  }

  const gaps = [
    source &&
      source.unread.length > 0 &&
      `Style sheets not read, of another origin: ${join(source.unread, ", ")}`,
    !source &&
      "Rules not found: the page recorded none, or an earlier version saved this",
    source &&
      !reach &&
      "Reach in its page not told: the page recorded none, or an earlier version saved this",
    !markup && "Places not found: no Send told where the files are",
  ];

  return filter(gaps, isString);
}
