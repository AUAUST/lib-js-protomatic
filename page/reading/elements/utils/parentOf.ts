export function parentOf(element: Element): Element | null {
  const root = element.getRootNode();

  return (
    element.parentElement ?? (root instanceof ShadowRoot ? root.host : null)
  );
}
