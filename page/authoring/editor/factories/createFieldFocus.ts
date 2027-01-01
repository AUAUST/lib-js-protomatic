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

  function stir(): void {
    const area = root.activeElement;

    if (!(area instanceof HTMLTextAreaElement) || !box.contains(area)) {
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
  };
}
