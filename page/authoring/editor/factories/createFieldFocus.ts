import { filter, find } from "@auaust/toolkit/array";

import type { FieldFocus } from "#page/authoring/editor/apis";
import type { PanelState } from "#page/authoring/editor/types";

export function createFieldFocus(
  root: ShadowRoot,
  box: HTMLElement,
  onStir: () => void,
): FieldFocus {
  let focused: PanelState["focus"] = null;

  function take(): void {
    const areas = filter([...box.querySelectorAll("textarea")], (area) => {
      return area.checkVisibility();
    });

    const left = focused;

    const written = find(areas, ({ value }) => value !== "");

    const same = find(areas, ({ name }) => name === left?.name);

    const first = find(areas, ({ autofocus }) => autofocus);

    (same ?? first ?? written ?? areas[0])?.focus({ preventScroll: true });

    if (same && left) {
      same.setSelectionRange(left.start, left.end, left.direction);
    }
  }

  function readHeld(): HTMLTextAreaElement | null {
    const area = root.activeElement;

    return area instanceof HTMLTextAreaElement && box.contains(area)
      ? area
      : null;
  }

  function stir(): void {
    const area = readHeld();

    if (!area) {
      return;
    }

    focused = {
      name: area.name,
      start: area.selectionStart,
      end: area.selectionEnd,
      direction: area.selectionDirection,
    };

    onStir();
  }

  for (const type of ["focusin", "selectionchange"]) {
    box.addEventListener(type, stir);
  }

  return {
    read: () => focused,
    set(left) {
      focused = left;
    },
    take,
    isHeld: () => readHeld() !== null,
    leave() {
      const held = root.activeElement;

      if (held instanceof HTMLElement && box.contains(held)) {
        held.blur();
      }
    },
  };
}
