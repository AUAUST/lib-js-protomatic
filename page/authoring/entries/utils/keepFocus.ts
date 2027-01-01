/**
 * Keeps the focus in the text as `element` is pressed, a phone closing its
 * keyboard otherwise.
 */
export function keepFocus(element: HTMLElement): void {
  element.addEventListener("mousedown", (event) => {
    if (!(event.target instanceof HTMLInputElement)) {
      event.preventDefault();
    }
  });
}
