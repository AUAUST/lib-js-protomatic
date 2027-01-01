import { find, includes } from "@auaust/toolkit/array";

import { compareElements } from "#reporting/checks/utils/compareElements.ts";
import { describeSaved } from "#reporting/checks/utils/describeSaved.ts";
import { shorten } from "#reporting/checks/utils/shorten.ts";
import type { PageMeasure } from "#exchange";
import type { CommentedElement, EditStart } from "#reporting/checks/types";

const longest = 80;

interface ElementOptions {
  starts: readonly EditStart[];
  comments: Readonly<Record<string, CommentedElement>>;
  /**
   * The properties the edited lines declare.
   */
  edited: readonly string[];
  /**
   * How many changes are told.
   */
  listed: number;
}

/**
 * How the element of a comment stands in `measure`, compared with `earlier`, or
 * with what its comment saved.
 */
export function writeElement(
  id: string,
  measure: PageMeasure,
  earlier: PageMeasure | null,
  { starts, comments, edited, listed }: ElementOptions,
): string {
  const saved = comments[id];

  const is = measure.elements[id];

  const was = earlier?.elements[id];

  const doubt = is?.isByPlace ? " (told by its place alone)" : "";

  const from = find(starts, ({ comments: ids }) => includes(ids, id));

  const since = from && from !== starts[0] ? `, since ${from.sent}` : "";

  const start = `- ${id} ${shorten(saved?.name ?? "", longest)}${doubt}${since}:`;

  if (saved?.isWholePage) {
    return `${start} opened, with no element of its own to measure`;
  }

  if (!is || !saved) {
    return `${start} does not show there now`;
  }

  return was
    ? `${start} ${compareElements(was, is, listed)}`
    : `${start} ${describeSaved(saved, { element: is, width: measure.window.width }, edited, listed)}`;
}
