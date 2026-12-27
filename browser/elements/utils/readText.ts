import { readLabel } from "./readLabel.ts";
import { textsIn } from "./textsIn.ts";

const limit = 200;

export function readText(element: Element): string {
  let text = "";

  for (const piece of textsIn(element)) {
    for (const word of piece.split(/\s+/u).filter(Boolean)) {
      text = text ? `${text} ${word}` : word;

      if (text.length > limit) {
        return `${text.slice(0, limit)}…`;
      }
    }
  }

  return text || readLabel(element);
}
