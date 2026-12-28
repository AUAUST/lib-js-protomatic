/**
 * The element focused, inside shadow roots included.
 */
export function readFocused(): Element | null {
  let focused = document.activeElement;

  while (focused?.shadowRoot?.activeElement) {
    focused = focused.shadowRoot.activeElement;
  }

  return focused;
}
