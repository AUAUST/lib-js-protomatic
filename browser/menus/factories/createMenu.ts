import { build } from "../../dom/index.ts";
import type { LayerHost } from "../../host/index.ts";
import type { Menu, MenuOptions } from "../apis/Menu.ts";
import { style } from "../constants.ts";
import { focusElement } from "../operations/focusElement.ts";
import { takeMenuKey } from "../operations/takeMenuKey.ts";
import type { DrawnEntry } from "../types/DrawnEntry.ts";
import type { MenuLevel } from "../types/MenuLevel.ts";
import type { MenuPlace } from "../types/MenuPlace.ts";
import { enabledIn } from "../utils/enabledIn.ts";
import { readFocused } from "../utils/readFocused.ts";
import { createEntryTyping } from "./createEntryTyping.ts";
import { createMenuHover } from "./createMenuHover.ts";
import { createMenuLevels } from "./createMenuLevels.ts";

export function createMenu(
  { root, onKey }: LayerHost,
  {
    around = [],
    isHeld = () => false,
    isLasting = false,
    onMove,
    onClose,
  }: MenuOptions = {},
): Menu {
  const levels = createMenuLevels(root, {
    onAdd: listen,
    onRemove: (closing) => {
      typing.leave(closing);
    },
    onMove: () => onMove?.(),
    onPress: press,
    onAim: (level, drawn, to) => {
      hover.aim(level, drawn, to);
    },
  });

  const typing = createEntryTyping(root, levels);

  const hover = createMenuHover(levels, typing);

  function close(): void {
    if (levels.list().length > 0) {
      hover.stay();
      levels.closeFrom(0);
      onClose?.();
    }
  }

  function press(level: MenuLevel, drawn: DrawnEntry, isByKey: boolean): void {
    typing.stop();

    if (drawn.entry.onType) {
      typing.start(level, drawn);

      return;
    }

    drawn.entry.run?.();

    if (!levels.list().includes(level)) {
      return;
    }

    if (isByKey) {
      levels.enter(level, drawn);

      return;
    }

    const nested = levels.openNested(level, drawn);

    if (nested) {
      nested.isPinned = true;
    }
  }

  function open(
    read: MenuLevel["read"],
    place: MenuPlace,
    isFocused = !isLasting,
  ): void {
    close();

    const row = levels.openRow(read, place, isFocused ? readFocused() : null);

    if (isFocused) {
      focusElement(enabledIn(row)[0] ?? row.box);
    }
  }

  /**
   * Whether an event at `path` is on the menu or what stands around it.
   */
  function isOwn(path: readonly EventTarget[]): boolean {
    return [...around, ...levels.list().map(({ box }) => box)].some(
      (element) => {
        return path.some((target) => {
          return target instanceof Node && element.contains(target);
        });
      },
    );
  }

  function leaveOutside(): void {
    if (!isHeld()) {
      close();
    }
  }

  function listen({ box }: MenuLevel): void {
    box.addEventListener("pointerenter", hover.stay);

    box.addEventListener("pointerleave", ({ pointerType }) => {
      if (pointerType === "mouse") {
        hover.leave();
      }
    });

    box.addEventListener("focusout", ({ relatedTarget }) => {
      const isInLayer = (
        relatedTarget instanceof Element && relatedTarget.getRootNode() === root
      );

      if (!isLasting && isInLayer && !isOwn([relatedTarget])) {
        leaveOutside();
      }
    });
  }

  if (!isLasting) {
    onKey((event) => takeMenuKey(event, root, levels, typing, close));

    window.addEventListener(
      "pointerdown",
      (event) => {
        if (!isOwn(event.composedPath())) {
          leaveOutside();
        }
      },
      { capture: true },
    );

    window.addEventListener("blur", () => {
      if (document.activeElement instanceof HTMLIFrameElement) {
        leaveOutside();
      }
    });
  }

  root.append(build("style", { textContent: style }));
  window.addEventListener("resize", levels.refresh);

  return {
    isOpen: () => levels.list().length > 0,
    open,
    refresh: levels.refresh,
    close,
    bounds: () => levels.list().map(({ box }) => box.getBoundingClientRect()),
  };
}
