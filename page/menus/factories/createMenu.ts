import { includes, map, some } from "@auaust/toolkit/array";

import { build } from "#page/dom";
import { style } from "#page/menus/constants";
import { createEntryTyping } from "#page/menus/factories/createEntryTyping.ts";
import { createMenuHover } from "#page/menus/factories/createMenuHover.ts";
import { createMenuLevels } from "#page/menus/factories/createMenuLevels.ts";
import { focusElement } from "#page/menus/operations/focusElement.ts";
import { takeMenuKey } from "#page/menus/operations/takeMenuKey.ts";
import { enabledIn } from "#page/menus/utils/enabledIn.ts";
import { readFocused } from "#page/menus/utils/readFocused.ts";
import type { LayerHost } from "#page/host";
import type { Menu } from "#page/menus/apis";
import type {
  DrawnEntry,
  MenuLevel,
  MenuOptions,
  MenuPlace,
} from "#page/menus/types";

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
    onMove: () => {
      return onMove?.();
    },
    onPress: press,
    onAim: (level, drawn, to) => {
      hover.aim(level, drawn, to);
    },
  });

  const typing = createEntryTyping(root, levels);

  const hover = createMenuHover(levels, typing);

  function close(): void {
    if (levels.list().length === 0) {
      return;
    }

    hover.stay();
    levels.closeFrom(0);
    onClose?.();
  }

  function press(level: MenuLevel, drawn: DrawnEntry, isByKey: boolean): void {
    typing.stop();

    if (drawn.entry.onType) {
      return void typing.start(level, drawn);
    }

    drawn.entry.run?.();

    if (!includes(levels.list(), level)) {
      return;
    }

    if (isByKey) {
      return void levels.enter(level, drawn);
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
    return some(
      [...around, ...map(levels.list(), ({ box }) => box)],
      (element) => {
        return some(path, (target) => {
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

    globalThis.addEventListener(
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
    bounds: () => map(levels.list(), ({ box }) => box.getBoundingClientRect()),
  };
}
