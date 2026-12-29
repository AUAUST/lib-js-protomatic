/**
 * Keeps from the page that its focus went to the layer, so that what closes on
 * losing it stays: told only once another element of the page takes the focus.
 */
export function keepFocusLoss(layer: Element): void {
  let left: Element | null = null;

  function takeLoss(event: FocusEvent): void {
    const { target, relatedTarget } = event;

    if (!(relatedTarget === layer && target instanceof Element)) {
      return;
    }

    left = target;
    event.stopImmediatePropagation();
  }

  function takeGain(event: FocusEvent): void {
    const { target, relatedTarget } = event;

    if (!left || target === layer || !(target instanceof Element)) {
      return;
    }

    if (target === left) {
      if (relatedTarget === layer) {
        event.stopImmediatePropagation();
      }

      if (event.type === "focusin") {
        left = null;
      }
    } else if (event.type === "focus") {
      const lost = left;

      left = null;
      lost.dispatchEvent(new FocusEvent("blur", { relatedTarget: target }));

      lost.dispatchEvent(
        new FocusEvent("focusout", { bubbles: true, relatedTarget: target }),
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
