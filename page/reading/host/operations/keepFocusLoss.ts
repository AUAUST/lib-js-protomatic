/**
 * The element itself, inside a component of the page too.
 */
function originOf(event: FocusEvent): Element | null {
  const [origin] = event.composedPath();

  return origin instanceof Element ? origin : null;
}

/**
 * Keeps from the page that its focus went to the layer, so that what closes on
 * losing it stays: told only once another element of the page takes the focus.
 */
export function keepFocusLoss(layer: Element): void {
  let left: Element | null = null;

  function takeLoss(event: FocusEvent): void {
    const origin = originOf(event);

    if (event.relatedTarget !== layer || !origin) {
      return;
    }

    left = origin;
    event.stopImmediatePropagation();
  }

  function takeGain(event: FocusEvent): void {
    const gained = originOf(event);

    if (!left || event.target === layer || !gained) {
      return;
    }

    if (gained === left) {
      if (event.relatedTarget === layer) {
        event.stopImmediatePropagation();
      }

      if (event.type === "focusin") {
        left = null;
      }
    } else if (event.type === "focus") {
      const lost = left;

      const told = { composed: true, relatedTarget: gained };

      left = null;
      lost.dispatchEvent(new FocusEvent("blur", told));

      lost.dispatchEvent(
        new FocusEvent("focusout", { ...told, bubbles: true }),
      );
    }
  }

  for (const type of ["blur", "focusout"] as const) {
    globalThis.addEventListener(type, takeLoss, { capture: true });
  }

  for (const type of ["focus", "focusin"] as const) {
    globalThis.addEventListener(type, takeGain, { capture: true });
  }
}
