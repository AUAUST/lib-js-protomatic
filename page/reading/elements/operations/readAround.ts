import { readText } from "#page/reading/elements/operations/readText.ts";
import { ancestorsOf } from "#page/reading/elements/utils/ancestorsOf.ts";

export function readAround(element: Element, text: string): string {
  for (const ancestor of ancestorsOf(element)) {
    const around = readText(ancestor);

    if (around !== text) {
      return around;
    }
  }

  return "";
}
