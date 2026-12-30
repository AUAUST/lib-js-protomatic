import { filter } from "@auaust/toolkit/array";
import { split } from "@auaust/toolkit/string";

import { readLabel } from "#page/reading/elements/operations/readLabel.ts";
import { textsIn } from "#page/reading/elements/operations/textsIn.ts";

const usual = 200;

/**
 * The words of an element, cut past `limit` characters.
 */
export function readText(element: Element, limit = usual): string {
  let text = "";

  for (const piece of textsIn(element)) {
    for (const word of filter(split(piece, /\s+/u), Boolean)) {
      text = text ? `${text} ${word}` : word;

      if (text.length > limit) {
        return `${text.slice(0, limit)}…`;
      }
    }
  }

  return text || readLabel(element);
}
