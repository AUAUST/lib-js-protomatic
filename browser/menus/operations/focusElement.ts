/**
 * Focuses an element without moving the page, when it can take the focus.
 */
export function focusElement(element: Element | null | undefined): void {
  if (element instanceof HTMLElement || element instanceof SVGElement) {
    element.focus({ preventScroll: true });
  }
}
