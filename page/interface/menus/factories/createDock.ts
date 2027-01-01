import { build } from "#page/interface/dom";
import {
  followView,
  isHandheld,
  isKeyboardOpen,
  readView,
} from "#page/interface/placing";
import type { Dock } from "#page/interface/menus/apis";
import type { MenuLevel } from "#page/interface/menus/types";

export function createDock(root: ShadowRoot): Dock {
  const dim = build("div", { className: "dim", hidden: true });

  let docked: HTMLElement | null = null;

  let hadKeyboard = false;

  function place(): void {
    if (!docked) {
      return;
    }

    const { left, bottom, width, height } = readView();

    docked.style.width = `${width}px`;
    docked.style.maxHeight = `${height}px`;
    docked.style.left = `${left}px`;
    docked.style.top = `${bottom - docked.offsetHeight}px`;
  }

  /**
   * Stands on the keyboard as the text grows.
   */
  const growing = new ResizeObserver(place);

  function put(row: MenuLevel | null): boolean {
    const isWritten = (
      isHandheld() && (row?.foot?.contains(root.activeElement) ?? false)
    );

    const box = row && isWritten ? row.box : null;

    if (box !== docked) {
      growing.disconnect();
      docked?.classList.remove("sheet");
      docked?.style.removeProperty("width");
      docked = box;
      docked?.classList.add("sheet");
      dim.hidden = docked === null;

      if (docked) {
        growing.observe(docked);
      }
    }

    place();

    return docked !== null;
  }

  function endWriting(): void {
    if (docked && root.activeElement instanceof HTMLElement) {
      root.activeElement.blur();
    }
  }

  followView(() => {
    const isOpen = isKeyboardOpen();

    if (hadKeyboard && !isOpen) {
      endWriting();
    }

    hadKeyboard = isOpen;
  });

  dim.addEventListener("click", endWriting);
  root.append(dim);

  return { dim, put };
}
