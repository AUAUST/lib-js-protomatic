import { find } from "@auaust/toolkit/array";

function deepestAt(
  root: Document | ShadowRoot,
  x: number,
  y: number,
  ignored: Element,
): Element | null {
  const element = find(root.elementsFromPoint(x, y), (candidate) => {
    return candidate !== ignored && candidate.getRootNode() === root;
  });

  return element?.shadowRoot
    ? (deepestAt(element.shadowRoot, x, y, ignored) ?? element)
    : (element ?? null);
}

export function elementAt(
  x: number,
  y: number,
  ignored: Element,
): Element | null {
  const element = deepestAt(document, x, y, ignored);

  return element?.closest("svg") ?? element;
}
