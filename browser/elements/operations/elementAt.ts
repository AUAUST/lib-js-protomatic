function deepestAt(
  root: Document | ShadowRoot,
  x: number,
  y: number,
  ignored: Element,
): Element | null {
  const element = root.elementsFromPoint(x, y).find((candidate) => {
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
