import { includes } from "@auaust/toolkit/array";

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
 * Gives what does so for the focus moving within a window or a shadow root.
 */
export function keepFocusLoss(layer: Element): (within: EventTarget) => void {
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

    if (!left || includes(event.composedPath(), layer) || !gained) {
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

  return (within) => {
    for (const type of ["blur", "focusout"] as const) {
      within.addEventListener(type, takeLoss as EventListener, {
        capture: true,
      });
    }

    for (const type of ["focus", "focusin"] as const) {
      within.addEventListener(type, takeGain as EventListener, {
        capture: true,
      });
    }
  };
}
