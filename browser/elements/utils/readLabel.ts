import { isPrivate } from "../../privacy/index.ts";

const described = ["aria-label", "alt", "placeholder", "title"];

/**
 * What names an element showing no text, empty when the project keeps it private.
 */
export function readLabel(element: Element): string {
  if (isPrivate(element)) {
    return "";
  }

  return (
    described.map((name) => element.getAttribute(name)).find(Boolean) || ""
  );
}
