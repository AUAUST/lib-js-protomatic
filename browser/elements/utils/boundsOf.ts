export function boundsOf(element: Element): DOMRect {
  if (element.getClientRects().length > 0) {
    return element.getBoundingClientRect();
  }

  const range = document.createRange();

  range.selectNodeContents(element.shadowRoot ?? element);

  return range.getBoundingClientRect();
}
