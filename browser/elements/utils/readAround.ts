import { ancestorsOf } from "./ancestorsOf.ts";
import { readText } from "./readText.ts";

export function readAround(element: Element, text: string): string {
  for (const ancestor of ancestorsOf(element)) {
    const around = readText(ancestor);

    if (around !== text) {
      return around;
    }
  }

  return "";
}
