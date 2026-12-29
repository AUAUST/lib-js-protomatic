export function childrenOf(element: Element): readonly Element[] {
  return [...(element.shadowRoot?.children ?? []), ...element.children];
}
