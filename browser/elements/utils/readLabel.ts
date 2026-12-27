const described = ["aria-label", "alt", "placeholder", "title"];

/**
 * What names an element showing no text.
 */
export function readLabel(element: Element): string {
  return (
    described.map((name) => element.getAttribute(name)).find(Boolean) || ""
  );
}
